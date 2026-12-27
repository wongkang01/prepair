// DSA-M1.3 Weighted Shortest Paths: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.graphs.weighted-shortest-paths",
  code: "DSA-M1.3",
  track: "dsa",
  tier: "master",
  subtier: 1,
  pattern: "Graphs",
  name: "Weighted Shortest Paths",
  summary:
    "Find the cheapest path when edges carry costs: Dijkstra with a heap for non-negative weights, Bellman-Ford for negative weights or a limit on the number of edges, and either one with a different meaning of distance.",
  buildsOn: ["dsa.graphs.adjacency-list-traversal", "dsa.array-patterns.heap-basics"],
  followedBy: [],

  triggers: [
    "cheapest route",
    "minimum time for a signal to reach every node",
    "at most k stops",
    "minimise the largest step",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "When edges carry weights, the shortest path is the cheapest one, not the one with the fewest edges. If every edge costs the same, use breadth-first search. If weights differ but none is negative, use Dijkstra. If some weight is negative, or the path may use at most k edges, use Bellman-Ford.",
      },
      {
        kind: "text",
        text: "Dijkstra keeps the best known distance to every node, starting at infinity, and a min-heap of `(distance, node)` pairs, starting with `(0, source)`. Pop the smallest pair, then relax its edges: if `d + w` beats a neighbour's distance, record it and push the new pair.",
      },
      {
        kind: "text",
        text: "`heapq` cannot lower a key already in the heap, so a node can sit there more than once. Skip a pop of a node already settled, or one whose distance is above the recorded one; those entries are stale.",
      },
      {
        kind: "text",
        text: "Bellman-Ford relaxes every edge, round after round. After round i it knows the best path of at most i edges, as long as each round reads the distances the previous round left.",
      },
      {
        kind: "text",
        text: '"Distance" can mean another path cost, such as the largest single step: extend a path with `max(d, w)` instead of `d + w`. Why the first pop of a node is final, and when that stops being true, is yours to work out.',
      },
    ],
    links: [
      {
        title: "CP-Algorithms: Dijkstra Algorithm",
        url: "https://cp-algorithms.com/graph/dijkstra.html",
        note: "the algorithm and its proof; the code there is C++",
      },
      {
        title: "CP-Algorithms: Bellman-Ford Algorithm",
        url: "https://cp-algorithms.com/graph/bellman_ford.html",
        note: "the plain algorithm and the check for a negative cycle",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "choose-algorithm",
        title: "Choosing the algorithm",
        statement:
          "Choose BFS for unit weights, Dijkstra for non-negative weights, and Bellman-Ford for negative weights or a limit on edges.",
        opening:
          '"Three route questions. Every road takes one hour. Roads take different times. Some legs pay you back, or you may use at most k legs. Which algorithm for each?"',
        level4:
          '"Equal weights: breadth-first search, because the first time it reaches a node uses the fewest edges, in O(V + E). Different non-negative weights: Dijkstra with a heap, O((V + E) log V). Negative weights, or at most k edges: Bellman-Ford, which relaxes every edge once per round, so after round i it knows the best path of at most i edges. With a limit of k edges it runs k rounds and reads each round from a copy of the last one, O(k times E). Plain Dijkstra cannot take the limit, because it settles a node at its cheapest cost even when that path uses too many edges, and a dearer path with fewer edges may be the one that fits. Dijkstra over pairs of node and edges used can, with k + 1 copies of each node."',
        belowLevel4:
          "The player uses Dijkstra for every weighted graph, or breadth-first search on weighted edges.",
      },
      {
        id: "dijkstra-heap",
        title: "Dijkstra with a heap",
        statement: "Run Dijkstra with a min-heap and skip stale heap entries.",
        opening:
          '"Run Dijkstra with `heapq` from dock, where dock to mill costs 6, dock to farm 1, farm to mill 2 and mill to inn 1. Which node goes into the heap twice, and what do you do about the extra entry?"',
        level4:
          '"Mill. Popping dock pushes (6, mill) and (1, farm). Popping farm finds mill at 3, records it and pushes (3, mill), while (6, mill) stays in the heap. I settle mill at 3, then inn at 4, and when (6, mill) comes off last, mill is already settled, so I skip it. In general I keep the best known distance for each node and a heap of (distance, node) pairs, starting with (0, source). I pop the smallest. If that node is already settled, the entry is stale, left behind when a shorter path was found later, so I skip it. Otherwise I settle it and relax each edge: if d plus w beats the neighbour\'s distance, I update it and push the new pair. `heapq` has no way to lower a key, so pushing a duplicate and skipping it later is the usual fix. The first pop of a node is final because every other entry is at least as large and no weight is negative."',
        belowLevel4:
          "The player does not skip stale entries, or settles a node when it is pushed instead of when it is popped.",
      },
      {
        id: "negative-edge",
        title: "Negative edges",
        statement: "Explain why Dijkstra fails with a negative edge.",
        opening:
          '"From s, the edges are s to x costing 1, s to y costing 3, y to x costing minus 3, and x to z costing 2. What does Dijkstra give for z, and why does the negative edge matter?"',
        level4:
          '"Dijkstra treats the first pop of a node as final, on the reasoning that any other path to it runs through a node at least as far away and can only get longer. A negative edge breaks that guarantee: a path through a farther node can come back cheaper. The version that keeps a settled set fixes x at 1 and z at 3, and when y later offers x at 0 it never revisits x, so z stays wrong at 3. The lazy version, which skips only pops above the recorded distance, pops x again and gets z right at 2, but it may pop nodes many times and loses its O((V + E) log V) bound. Bellman-Ford makes no such assumption. It relaxes every edge V minus 1 times, O(V times E), and one more round that still improves a distance shows a negative cycle."',
        belowLevel4:
          'The player says "negative numbers break the heap", or cannot give a small graph where Dijkstra fails.',
        followUps: [
          {
            when: "The player says their Dijkstra gets the right answer on a graph with a negative edge.",
            ask: '"Does your version skip a node it has settled, or only a pop above the recorded distance? How many times can it pop the same node, and what does that do to the cost?"',
          },
        ],
      },
      {
        id: "redefine-distance",
        title: "Changing distance",
        statement:
          'Change what "distance" means, such as the largest edge on the path, and keep the same algorithm.',
        opening:
          '"Find the network route whose slowest single link is as fast as possible. What changes in Dijkstra?"',
        level4:
          '"Only the line that extends a path and the order of the heap. The value of a path becomes its slowest link, so adding a link of speed w to a path of value d gives min(d, w) instead of d plus w, and I pop the largest value first, pushing negated values into `heapq`. That value never goes up as a path grows, which is the mirror of what Dijkstra needs, so the first pop is still final, and the stale check and O((V + E) log V) all stay. The same move with max in place of plus minimises the largest step. Binary search on the answer with a breadth-first search check also works, at O((V + E) log W) for W distinct speeds."',
        belowLevel4: "The player rewrites the algorithm from scratch, or keeps adding the weights.",
      },
      {
        id: "dijkstra-cost",
        title: "Cost of Dijkstra",
        statement: "Give O((V + E) log V) for heap-based Dijkstra.",
        opening:
          '"A city map has 2,000 junctions and 9,000 one-way streets. What does heap-based Dijkstra cost on it, and where does each factor come from?"',
        level4:
          '"O((V + E) log V), here 11,000 times about 11, so roughly 120,000 steps. Each node is settled once, and each edge is relaxed once, from its settled end, so there are at most E pushes and as many pops, each O(log E). Since E is at most V squared, log E is at most 2 log V, so that is O(log V). The heap can hold up to E entries, so the space is O(V + E). On a dense graph, scanning an array for the closest node instead of using a heap gives O(V squared), which can be better; with 9,000 streets against 4 million possible pairs of junctions, this map is far from dense. Breadth-first search is O(V + E) because a queue needs no ordering."',
        belowLevel4:
          "The player gives O(V log V) and forgets the edges, or cannot say where the log comes from.",
      },
    ],
  },

  drills: [
    {
      id: "five-towns",
      type: "trace",
      title: "Dijkstra over five towns",
      subskills: ["dijkstra-heap", "dijkstra-cost"],
      prompt: [
        "When a question asks for the heap, list its entries smallest first.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        import heapq


        def dijkstra(graph, source):
            dist = {node: float("inf") for node in graph}
            dist[source] = 0
            heap = [(0, source)]
            done = set()
            stale = 0
            while heap:
                d, node = heapq.heappop(heap)
                if node in done:
                    stale += 1
                    continue
                done.add(node)
                for nxt, w in graph[node]:
                    if d + w < dist[nxt]:
                        dist[nxt] = d + w
                        heapq.heappush(heap, (d + w, nxt))
            return dist, stale


        towns = {
            "A": [("B", 7), ("C", 2)],
            "B": [("D", 1)],
            "C": [("B", 3), ("D", 8), ("E", 10)],
            "D": [("E", 2)],
            "E": [],
        }
        dist, stale = dijkstra(towns, "A")
        print(dist)
        print(stale)
      `,
      checkpoints: [
        {
          question: "What is in the heap just after the third pop?",
          answer: '`[(7, "B"), (10, "D"), (12, "E")]`',
          check: {
            kind: "value",
            expr: "sorted(heap)",
            expected: '[(7, "B"), (10, "D"), (12, "E")]',
            at: { line: 12, hit: 3 },
          },
        },
        {
          question: "What is `dist` just after the third pop?",
          answer: "A 0, B 5, C 2, D 10, E 12.",
          check: {
            kind: "value",
            expr: "dist",
            expected: '{"A": 0, "B": 5, "C": 2, "D": 10, "E": 12}',
            at: { line: 12, hit: 3 },
          },
        },
        {
          question: "Which popped entries are skipped as stale, in order?",
          answer: '`(7, "B")`, `(10, "D")` and `(12, "E")`.',
          check: {
            kind: "value",
            expr: "(d, node)",
            expected: '[(7, "B"), (10, "D"), (12, "E")]',
            at: { line: 13, hit: "all" },
          },
        },
        {
          question: "At what distance is E settled?",
          answer: "8, by A, C, B, D, E.",
          check: { kind: "value", expr: "d", expected: "8", at: { line: 15, when: 'node == "E"' } },
        },
        {
          question: "What is printed?",
          answer: "`{'A': 0, 'B': 5, 'C': 2, 'D': 6, 'E': 8}`, then `3`.",
          check: { kind: "stdout", expected: "{'A': 0, 'B': 5, 'C': 2, 'D': 6, 'E': 8}\n3\n" },
        },
        {
          question: "What does this cost for V nodes and E edges, and why is there a log?",
          answer:
            "O((V + E) log V). Each edge causes at most one push and one pop, and each heap operation is O(log E), which is O(log V).",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "one-negative-edge",
      type: "predict",
      title: "Two versions of Dijkstra and a rebate",
      subskills: ["negative-edge"],
      prompt: [
        "`settled_dijkstra` skips any node it has popped before. `lazy_dijkstra` skips only a pop whose distance is above the recorded one, and counts the pops it uses.",
        "Give the output without running the code.",
      ],
      program: py`
        import heapq


        def settled_dijkstra(graph, source):
            dist = {node: float("inf") for node in graph}
            dist[source] = 0
            heap = [(0, source)]
            done = set()
            while heap:
                d, node = heapq.heappop(heap)
                if node in done:
                    continue
                done.add(node)
                for nxt, w in graph[node]:
                    if d + w < dist[nxt]:
                        dist[nxt] = d + w
                        heapq.heappush(heap, (d + w, nxt))
            return dist


        def lazy_dijkstra(graph, source):
            dist = {node: float("inf") for node in graph}
            dist[source] = 0
            heap = [(0, source)]
            pops = 0
            while heap:
                d, node = heapq.heappop(heap)
                if d > dist[node]:
                    continue
                pops += 1
                for nxt, w in graph[node]:
                    if d + w < dist[nxt]:
                        dist[nxt] = d + w
                        heapq.heappush(heap, (d + w, nxt))
            return dist, pops


        g = {"s": [("a", 2), ("b", 5)], "a": [("c", 1)], "b": [("a", -4)], "c": []}
        one = settled_dijkstra(g, "s")
        two, pops = lazy_dijkstra(g, "s")
        print(one["a"], one["c"])
        print(two["a"], two["c"], pops)
      `,
      expected: { kind: "prints", stdout: "1 3\n1 2 6\n" },
      explanation: [
        "The settled version fixes a at 2 and c at 3. Only then does it pop b and find s, b, a costing 1. It records 1 for a, but a is settled and never popped again, so c keeps 3.",
        "The lazy version pops a again at 1 and carries it on to c, so it gets 2. It used 6 useful pops for 4 nodes: a negative edge removes the guarantee that a popped node is final, so a node can be popped many times and the O((V + E) log V) bound is gone.",
        "Bellman-Ford is the algorithm built for negative edges.",
      ],
    },
    {
      id: "legs-or-cost",
      type: "predict",
      title: "Fewest ferries or cheapest crossing",
      subskills: ["choose-algorithm"],
      prompt: ["Each edge is a ferry with its fare. Give the output without running the code."],
      program: py`
        import heapq
        from collections import deque


        def fewest_legs(graph, source, target):
            legs = {source: 0}
            queue = deque([source])
            while queue:
                node = queue.popleft()
                for nxt, _ in graph[node]:
                    if nxt not in legs:
                        legs[nxt] = legs[node] + 1
                        queue.append(nxt)
            return legs[target]


        def cheapest(graph, source, target):
            dist = {node: float("inf") for node in graph}
            dist[source] = 0
            heap = [(0, source)]
            done = set()
            while heap:
                d, node = heapq.heappop(heap)
                if node == target:
                    return d
                if node in done:
                    continue
                done.add(node)
                for nxt, w in graph[node]:
                    if d + w < dist[nxt]:
                        dist[nxt] = d + w
                        heapq.heappush(heap, (d + w, nxt))
            return -1


        ferries = {
            "port": [("isle", 30), ("cove", 5)],
            "cove": [("bay", 5)],
            "bay": [("isle", 5)],
            "isle": [],
        }
        print(fewest_legs(ferries, "port", "isle"))
        print(cheapest(ferries, "port", "isle"))
      `,
      expected: { kind: "prints", stdout: "1\n15\n" },
      explanation: [
        "Breadth-first search ignores the fares and finds the direct ferry: one leg, costing 30.",
        "Dijkstra finds port, cove, bay, isle: three legs for 15. When fares differ, the fewest legs is not the cheapest route.",
      ],
    },
    {
      id: "fares-without-copy",
      type: "predict",
      title: "A leg limit with no copy",
      subskills: ["choose-algorithm"],
      prompt: [
        "`legs_within_budget(fares, start, goal, budget)` returns the fewest bus legs that reach `goal` at a total fare within `budget`, or -1. Round i should know the cheapest fare to each town using at most i legs.",
        "Give the output without running the code.",
      ],
      program: py`
        def legs_within_budget(fares, start, goal, budget):
            cost = {town: float("inf") for town in fares}
            cost[start] = 0
            for legs in range(1, len(fares)):
                new = cost
                for town in fares:
                    for nxt, fare in fares[town]:
                        if cost[town] + fare < new[nxt]:
                            new[nxt] = cost[town] + fare
                cost = new
                if cost[goal] <= budget:
                    return legs
            return -1


        fares = {"A": [("B", 4), ("D", 30)], "B": [("C", 4), ("D", 20)], "C": [("D", 4)], "D": []}
        print(legs_within_budget(fares, "A", "D", 15))
      `,
      expected: { kind: "prints", stdout: "1\n" },
      explanation: [
        "`new = cost` makes both names refer to one dictionary. In round 1, A writes 4 for B, and B's edges read that 4 straight away, then C's read 8, so one round chains three legs and D reaches 12.",
        "The cheapest single leg to D costs 30, so the true answer needs three legs, A, B, C, D, for 12.",
      ],
      followUps: [
        {
          question: "Change one line so that the program prints `3`.",
          line: 5,
          replacement: "new = dict(cost)",
          expected: { kind: "prints", stdout: "3\n" },
        },
      ],
    },
    {
      id: "rounds-of-fares",
      type: "trace",
      title: "Bellman-Ford rounds under a fare budget",
      subskills: ["choose-algorithm"],
      prompt: [
        "`legs_within_budget(fares, start, goal, budget)` returns the fewest bus legs that reach `goal` at a total fare within `budget`, or -1. Each round reads the fares the previous round left.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        def legs_within_budget(fares, start, goal, budget):
            cost = {town: float("inf") for town in fares}
            cost[start] = 0
            for legs in range(1, len(fares)):
                new = dict(cost)
                for town in fares:
                    for nxt, fare in fares[town]:
                        if cost[town] + fare < new[nxt]:
                            new[nxt] = cost[town] + fare
                cost = new
                if cost[goal] <= budget:
                    return legs
            return -1


        fares = {"A": [("B", 4), ("D", 30)], "B": [("C", 4), ("D", 20)], "C": [("D", 4)], "D": []}
        print(legs_within_budget(fares, "A", "D", 25))
        print(legs_within_budget(fares, "A", "D", 15))
        print(legs_within_budget(fares, "A", "D", 10))
      `,
      checkpoints: [
        {
          question: "In the first call, what is `cost` after round 1?",
          answer: "A 0, B 4, C infinity, D 30.",
          check: {
            kind: "value",
            expr: "cost",
            expected: '{"A": 0, "B": 4, "C": float("inf"), "D": 30}',
            at: { line: 10, moment: "after", hit: 1 },
          },
        },
        {
          question: "In the first call, what is `cost` after round 2?",
          answer: "A 0, B 4, C 8, D 24. 24 is within 25, so it returns 2.",
          check: {
            kind: "value",
            expr: "cost",
            expected: '{"A": 0, "B": 4, "C": 8, "D": 24}',
            at: { line: 10, moment: "after", hit: 2 },
          },
        },
        {
          question:
            "In round 2 of the first call, the leg from C to D is checked. Which fare for C does it read, 8 or infinity?",
          answer:
            "Infinity, from round 1. 8 was found in this round, and using it would chain three legs into round 2.",
          check: {
            kind: "value",
            expr: 'cost["C"]',
            expected: 'float("inf")',
            at: { line: 8, when: '(town, nxt) == ("C", "D")', hit: 2 },
          },
        },
        {
          question: "What is printed?",
          answer: "`2`, `3` and `-1`.",
          check: { kind: "stdout", expected: "2\n3\n-1\n" },
        },
        {
          question: "Why can a plain Dijkstra not answer this question?",
          answer:
            "Dijkstra keeps only the cheapest fare to each town, whatever the number of legs. The cheapest route to D uses three legs; the answer within 25 needs the dearer two-leg route, which Dijkstra never keeps.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "relax-edge",
      type: "implement",
      title: "The relaxation step in cheapest_route",
      subskills: ["dijkstra-heap"],
      prompt: [
        "`cheapest_route(graph, source, target)` takes a dictionary from each stop to its `(next stop, price)` pairs. It returns the cheapest price and the stops along that route, as `(price, [source, ..., target])`, or `None` when the target cannot be reached.",
        "Everything is written except the body of the loop over `node`'s edges. Replace `pass` with the relaxation step, which must also record where each best price came from.",
      ],
      starter: py`
        import heapq


        def cheapest_route(graph, source, target):
            dist = {node: float("inf") for node in graph}
            prev = {}
            dist[source] = 0
            heap = [(0, source)]
            done = set()
            while heap:
                d, node = heapq.heappop(heap)
                if node in done:
                    continue
                done.add(node)
                for nxt, w in graph[node]:
                    pass
            if dist[target] == float("inf"):
                return None
            path = [target]
            while path[-1] != source:
                path.append(prev[path[-1]])
            return dist[target], path[::-1]
      `,
      tests: [
        {
          call: 'cheapest_route({"a": [("b", 4), ("c", 1)], "b": [("d", 1)], "c": [("b", 2)], "d": []}, "a", "d")',
          expected: '(4, ["a", "c", "b", "d"])',
        },
        {
          call: 'cheapest_route({"a": [("b", 1), ("c", 2)], "b": [("d", 1)], "c": [("d", 5)], "d": []}, "a", "d")',
          expected: '(2, ["a", "b", "d"])',
        },
        { call: 'cheapest_route({"a": [], "b": [("a", 1)]}, "a", "b")', expected: "None" },
        { call: 'cheapest_route({"a": [("b", 3)], "b": []}, "a", "a")', expected: '(0, ["a"])' },
      ],
      reference: py`
        import heapq


        def cheapest_route(graph, source, target):
            dist = {node: float("inf") for node in graph}
            prev = {}
            dist[source] = 0
            heap = [(0, source)]
            done = set()
            while heap:
                d, node = heapq.heappop(heap)
                if node in done:
                    continue
                done.add(node)
                for nxt, w in graph[node]:
                    if d + w < dist[nxt]:
                        dist[nxt] = d + w
                        prev[nxt] = node
                        heapq.heappush(heap, (d + w, nxt))
            if dist[target] == float("inf"):
                return None
            path = [target]
            while path[-1] != source:
                path.append(prev[path[-1]])
            return dist[target], path[::-1]
      `,
      wrong: [
        {
          why: "Records the better price but never pushes it, so no stop beyond the source is ever popped and relaxed.",
          code: py`
            import heapq


            def cheapest_route(graph, source, target):
                dist = {node: float("inf") for node in graph}
                prev = {}
                dist[source] = 0
                heap = [(0, source)]
                done = set()
                while heap:
                    d, node = heapq.heappop(heap)
                    if node in done:
                        continue
                    done.add(node)
                    for nxt, w in graph[node]:
                        if d + w < dist[nxt]:
                            dist[nxt] = d + w
                            prev[nxt] = node
                if dist[target] == float("inf"):
                    return None
                path = [target]
                while path[-1] != source:
                    path.append(prev[path[-1]])
                return dist[target], path[::-1]
          `,
        },
        {
          why: "Writes every candidate without comparing, so a later, dearer route overwrites a cheaper one.",
          code: py`
            import heapq


            def cheapest_route(graph, source, target):
                dist = {node: float("inf") for node in graph}
                prev = {}
                dist[source] = 0
                heap = [(0, source)]
                done = set()
                while heap:
                    d, node = heapq.heappop(heap)
                    if node in done:
                        continue
                    done.add(node)
                    for nxt, w in graph[node]:
                        dist[nxt] = d + w
                        prev[nxt] = node
                        heapq.heappush(heap, (d + w, nxt))
                if dist[target] == float("inf"):
                    return None
                path = [target]
                while path[-1] != source:
                    path.append(prev[path[-1]])
                return dist[target], path[::-1]
          `,
        },
        {
          why: "Updates the price but not `prev`, so the route cannot be rebuilt and the walk back raises `KeyError`.",
          code: py`
            import heapq


            def cheapest_route(graph, source, target):
                dist = {node: float("inf") for node in graph}
                prev = {}
                dist[source] = 0
                heap = [(0, source)]
                done = set()
                while heap:
                    d, node = heapq.heappop(heap)
                    if node in done:
                        continue
                    done.add(node)
                    for nxt, w in graph[node]:
                        if d + w < dist[nxt]:
                            dist[nxt] = d + w
                            heapq.heappush(heap, (d + w, nxt))
                if dist[target] == float("inf"):
                    return None
                path = [target]
                while path[-1] != source:
                    path.append(prev[path[-1]])
                return dist[target], path[::-1]
          `,
        },
      ],
    },
    {
      id: "heap-work",
      type: "trace",
      title: "Counting Dijkstra's work",
      subskills: ["dijkstra-cost"],
      prompt: [
        "Count the work this run does, then turn the counts into a bound.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        import heapq


        def dijkstra(graph, source):
            dist = {node: float("inf") for node in graph}
            dist[source] = 0
            heap = [(0, source)]
            done = set()
            while heap:
                d, node = heapq.heappop(heap)
                if node in done:
                    continue
                done.add(node)
                for nxt, w in graph[node]:
                    if d + w < dist[nxt]:
                        dist[nxt] = d + w
                        heapq.heappush(heap, (d + w, nxt))
            return dist


        ring = {"p": [("q", 9), ("r", 1)], "q": [("s", 1)], "r": [("q", 1), ("s", 9)], "s": [("p", 1)]}
        edges = sum(len(out) for out in ring.values())
        print(dijkstra(ring, "p"), edges)
      `,
      checkpoints: [
        {
          question: "What is printed?",
          answer: "`{'p': 0, 'q': 2, 'r': 1, 's': 3} 6`",
          check: { kind: "stdout", expected: "{'p': 0, 'q': 2, 'r': 1, 's': 3} 6\n" },
        },
        {
          question: "How many times does the relax test on line 15 run?",
          answer:
            "6, once for each edge: every node is settled once, and each edge is looked at only from its settled start.",
          check: { kind: "runs", line: 15, expected: 6 },
        },
        {
          question: "How many pushes does line 17 make?",
          answer:
            "5: each push follows a relax test that succeeded, so there are at most E of them.",
          check: { kind: "runs", line: 17, expected: 5 },
        },
        {
          question: "How many pops does line 10 make?",
          answer:
            "6: one for the starting pair and one for each of the 5 pushes. Two of them are stale.",
          check: { kind: "runs", line: 10, expected: 6 },
        },
        {
          question:
            "Turn the counts of relax tests (line 15), heap pushes (line 17) and pops (line 10) into a time bound for V nodes and E edges.",
          answer:
            "At most E + 1 pushes and pops, each O(log E) on a heap of at most E + 1 entries, plus O(V) to set up and O(E) relax tests. log E is at most 2 log V, so the total is O((V + E) log V), with O(V + E) space for the heap.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "steepest-climb",
      type: "implement",
      title: "easiest_route(n, trails, start, end)",
      subskills: ["redefine-distance", "dijkstra-heap"],
      prompt: [
        "Huts are numbered 0 to n - 1. Each trail `(a, b, climb)` joins two huts both ways, and `climb` is how hard it is.",
        "Write `easiest_route(n, trails, start, end)`, which returns the smallest possible value of the hardest single climb on a route from `start` to `end`, 0 if they are the same hut, or -1 if no route exists.",
      ],
      starter: py`
        def easiest_route(n, trails, start, end):
            pass
      `,
      tests: [
        {
          call: "easiest_route(4, [(0, 1, 5), (1, 3, 5), (0, 2, 2), (2, 3, 4)], 0, 3)",
          expected: "4",
        },
        {
          call: "easiest_route(4, [(0, 1, 3), (1, 2, 3), (2, 3, 3), (0, 3, 4)], 0, 3)",
          expected: "3",
        },
        { call: "easiest_route(2, [], 1, 1)", expected: "0" },
        { call: "easiest_route(3, [(0, 1, 2)], 0, 2)", expected: "-1" },
      ],
      reference: py`
        import heapq


        def easiest_route(n, trails, start, end):
            graph = [[] for _ in range(n)]
            for a, b, climb in trails:
                graph[a].append((b, climb))
                graph[b].append((a, climb))
            best = [float("inf")] * n
            best[start] = 0
            heap = [(0, start)]
            done = set()
            while heap:
                worst, node = heapq.heappop(heap)
                if node == end:
                    return worst
                if node in done:
                    continue
                done.add(node)
                for nxt, climb in graph[node]:
                    cand = max(worst, climb)
                    if cand < best[nxt]:
                        best[nxt] = cand
                        heapq.heappush(heap, (cand, nxt))
            return -1
      `,
      wrong: [
        {
          why: "Adds the climbs, so it finds the route with the least total climbing, not the smallest hardest climb.",
          code: py`
            import heapq


            def easiest_route(n, trails, start, end):
                graph = [[] for _ in range(n)]
                for a, b, climb in trails:
                    graph[a].append((b, climb))
                    graph[b].append((a, climb))
                best = [float("inf")] * n
                best[start] = 0
                heap = [(0, start)]
                done = set()
                while heap:
                    worst, node = heapq.heappop(heap)
                    if node == end:
                        return worst
                    if node in done:
                        continue
                    done.add(node)
                    for nxt, climb in graph[node]:
                        cand = worst + climb
                        if cand < best[nxt]:
                            best[nxt] = cand
                            heapq.heappush(heap, (cand, nxt))
                return -1
          `,
        },
        {
          why: "Takes the route with the fewest trails, found by breadth-first search, and reports its hardest climb.",
          code: py`
            from collections import deque


            def easiest_route(n, trails, start, end):
                graph = [[] for _ in range(n)]
                for a, b, climb in trails:
                    graph[a].append((b, climb))
                    graph[b].append((a, climb))
                worst = {start: 0}
                queue = deque([start])
                while queue:
                    node = queue.popleft()
                    for nxt, climb in graph[node]:
                        if nxt not in worst:
                            worst[nxt] = max(worst[node], climb)
                            queue.append(nxt)
                return worst.get(end, -1)
          `,
        },
      ],
    },
    {
      id: "pick-the-algorithm",
      type: "trigger",
      title: "Eight unlabelled statements",
      subskills: ["choose-algorithm", "redefine-distance"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "Each relay in a network forwards a signal along one-way links with their own delays. Choose the relay to start from so that the minimum time for a signal to reach every node is as small as possible.",
          answer: "Weighted shortest paths",
          subconcept: "dsa.graphs.weighted-shortest-paths",
          why: '"Minimum time for a signal to reach every node" with different non-negative delays: Dijkstra from each candidate relay.',
        },
        {
          text: "A delivery van may make at most 3 stops before it must charge. List every depot it can reach that way, with the lowest toll to each.",
          answer: "Weighted shortest paths",
          subconcept: "dsa.graphs.weighted-shortest-paths",
          why: '"At most 3 stops" limits the number of edges, so Bellman-Ford with one round per edge allowed, each read from a copy. Count the rounds from the stops with care.',
        },
        {
          text: "A hiking map gives the climb of each trail. Pick a route between two huts that will minimise the largest step up.",
          answer: "Weighted shortest paths",
          subconcept: "dsa.graphs.weighted-shortest-paths",
          why: '"Minimise the largest step": Dijkstra with max in place of plus.',
        },
        {
          text: "Some currency exchanges pay a bonus, recorded as a negative fee. Find the cheapest route from pounds to yen.",
          answer: "Weighted shortest paths",
          subconcept: "dsa.graphs.weighted-shortest-paths",
          why: '"Cheapest route" with a negative fee is a negative edge, so Bellman-Ford, not Dijkstra.',
        },
        {
          text: "Every hop between two stations is one move. Find the minimum number of moves from Ashford to Brill.",
          answer: "Graph traversal and connectivity",
          subconcept: "dsa.graphs.adjacency-list-traversal",
          why: '"Minimum number of moves" when every hop costs the same is breadth-first search, DSA-M1.1. A heap would add a log factor for nothing.',
        },
        {
          text: "A banquet menu lists, for each dish, the sauces and stocks it depends on, and each takes some minutes to make. Give a cooking order that works.",
          answer: "Topological sort",
          subconcept: "dsa.graphs.topological-sort",
          why: '"Depends on" asks for an order, DSA-M1.2. The minutes do not change the order.',
        },
        {
          text: "A word game scores each guess by the minimum edits to turn one string into another, inserting, deleting or changing one letter at a time.",
          answer: "Two-dimensional DP",
          subconcept: "dsa.dynamic-programming.grid-dp",
          why: '"Minimum edits to turn one string into another" is a table over prefixes of the two words, DSA-M3.2. Each cell reads three fixed neighbours, so no heap is needed.',
        },
        {
          text: "Several queues of orders are each sorted by time. Merge k sorted queues into one stream in time order.",
          answer: "Heap scheduling and k-way merge",
          subconcept: "dsa.heaps.heap-scheduling-and-k-way-merge",
          why: '"Merge k sorted" is a heap of the head of each queue, DSA-M7.1. There is no graph.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "graph", type: "graph" },
      { id: "heap", type: "mapping" },
    ],
    programs: [
      {
        id: "dijkstra",
        code: py`
          import heapq


          def dijkstra(graph, source):
              dist = {node: float("inf") for node in graph}
              dist[source] = 0
              heap = [(0, source)]
              done = set()
              while heap:
                  d, node = heapq.heappop(heap)
                  if node in done:
                      continue
                  done.add(node)
                  for nxt, w in graph[node]:
                      if d + w < dist[nxt]:
                          dist[nxt] = d + w
                          heapq.heappush(heap, (d + w, nxt))
              return dist
        `,
        bind: [
          { type: "graph", edges: "graph", values: "dist" },
          {
            type: "mapping",
            tables: [
              { kind: "table", expr: "sorted(heap)" },
              { kind: "set", expr: "done" },
            ],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "Five towns from s",
        program: "dijkstra",
        setup: py`
          towns = {
              "s": [("a", 4), ("b", 1)],
              "b": [("a", 2), ("c", 6)],
              "a": [("c", 1), ("d", 5)],
              "c": [("d", 2)],
              "d": [],
          }
        `,
        call: 'dijkstra(towns, "s")',
        lines: "selected",
        steps: [
          {
            line: 8,
            caption: "s starts at 0 and every other node at infinity. The heap holds (0, s).",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "a",
                    value: { float: "inf" },
                  },
                  {
                    id: "b",
                    value: { float: "inf" },
                  },
                  {
                    id: "c",
                    value: { float: "inf" },
                  },
                  {
                    id: "d",
                    value: { float: "inf" },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [[0, "s"]],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop (0, s), the smallest entry in the heap.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "a",
                    value: { float: "inf" },
                  },
                  {
                    id: "b",
                    value: { float: "inf" },
                  },
                  {
                    id: "c",
                    value: { float: "inf" },
                  },
                  {
                    id: "d",
                    value: { float: "inf" },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "s is settled at 0. Now relax its edges.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "a",
                    value: { float: "inf" },
                  },
                  {
                    id: "b",
                    value: { float: "inf" },
                  },
                  {
                    id: "c",
                    value: { float: "inf" },
                  },
                  {
                    id: "d",
                    value: { float: "inf" },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["s"],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "s to a: 0 + 4 = 4, better than infinity. Record it and push (4, a).",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "a",
                    value: 4,
                  },
                  {
                    id: "b",
                    value: { float: "inf" },
                  },
                  {
                    id: "c",
                    value: { float: "inf" },
                  },
                  {
                    id: "d",
                    value: { float: "inf" },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [[4, "a"]],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["s"],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "s to b: 0 + 1 = 1, better than infinity. Record it and push (1, b).",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "a",
                    value: 4,
                  },
                  {
                    id: "b",
                    value: 1,
                  },
                  {
                    id: "c",
                    value: { float: "inf" },
                  },
                  {
                    id: "d",
                    value: { float: "inf" },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [
                      [1, "b"],
                      [4, "a"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["s"],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop (1, b), the smallest entry in the heap.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 4,
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "c",
                    value: { float: "inf" },
                  },
                  {
                    id: "d",
                    value: { float: "inf" },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [[4, "a"]],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["s"],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "b is settled at 1. Now relax its edges.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 4,
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "c",
                    value: { float: "inf" },
                  },
                  {
                    id: "d",
                    value: { float: "inf" },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [[4, "a"]],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["b", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "b to a: 1 + 2 = 3, better than 4. Record it and push (3, a).",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "c",
                    value: { float: "inf" },
                  },
                  {
                    id: "d",
                    value: { float: "inf" },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [
                      [3, "a"],
                      [4, "a"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["b", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "b to c: 1 + 6 = 7, better than infinity. Record it and push (7, c).",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "active",
                  },
                  {
                    id: "c",
                    value: 7,
                  },
                  {
                    id: "d",
                    value: { float: "inf" },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [
                      [3, "a"],
                      [4, "a"],
                      [7, "c"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["b", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop (3, a), the smallest entry in the heap.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 7,
                  },
                  {
                    id: "d",
                    value: { float: "inf" },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [
                      [4, "a"],
                      [7, "c"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["b", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "a is settled at 3. Now relax its edges.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 7,
                  },
                  {
                    id: "d",
                    value: { float: "inf" },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [
                      [4, "a"],
                      [7, "c"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["a", "b", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "a to c: 3 + 1 = 4, better than 7. Record it and push (4, c).",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 4,
                  },
                  {
                    id: "d",
                    value: { float: "inf" },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [
                      [4, "a"],
                      [4, "c"],
                      [7, "c"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["a", "b", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "a to d: 3 + 5 = 8, better than infinity. Record it and push (8, d).",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 4,
                  },
                  {
                    id: "d",
                    value: 8,
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [
                      [4, "a"],
                      [4, "c"],
                      [7, "c"],
                      [8, "d"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["a", "b", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop (4, a), the smallest entry in the heap.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "active",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 4,
                  },
                  {
                    id: "d",
                    value: 8,
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [
                      [4, "c"],
                      [7, "c"],
                      [8, "d"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["a", "b", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "a is already settled, so (4, a) is stale. Skip it.",
            ask: {
              kind: "choice",
              prompt: "(4, a) comes off the heap. Is it used?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "node in done",
                expected: "True",
              },
            },
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 4,
                  },
                  {
                    id: "d",
                    value: 8,
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [
                      [4, "c"],
                      [7, "c"],
                      [8, "d"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["a", "b", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop (4, c), the smallest entry in the heap.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 4,
                    mark: "active",
                  },
                  {
                    id: "d",
                    value: 8,
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [
                      [7, "c"],
                      [8, "d"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["a", "b", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "c is settled at 4. Now relax its edges.",
            ask: {
              kind: "value",
              prompt: "At what distance is c settled?",
              answer: "4, by s, b, a, c.",
              check: {
                expr: "d",
                expected: "4",
              },
            },
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 4,
                    mark: "active",
                  },
                  {
                    id: "d",
                    value: 8,
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [
                      [7, "c"],
                      [8, "d"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["a", "b", "c", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "c to d: 4 + 2 = 6, better than 8. Record it and push (6, d).",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 4,
                    mark: "active",
                  },
                  {
                    id: "d",
                    value: 6,
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [
                      [6, "d"],
                      [7, "c"],
                      [8, "d"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["a", "b", "c", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop (6, d), the smallest entry in the heap.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 4,
                    mark: "done",
                  },
                  {
                    id: "d",
                    value: 6,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [
                      [7, "c"],
                      [8, "d"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["a", "b", "c", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "d is settled at 6. It has no outgoing edges.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 4,
                    mark: "done",
                  },
                  {
                    id: "d",
                    value: 6,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [
                      [7, "c"],
                      [8, "d"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["a", "b", "c", "d", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop (7, c), the smallest entry in the heap.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 4,
                    mark: "active",
                  },
                  {
                    id: "d",
                    value: 6,
                    mark: "done",
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [[8, "d"]],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["a", "b", "c", "d", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "c is already settled, so (7, c) is stale. Skip it.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 4,
                    mark: "done",
                  },
                  {
                    id: "d",
                    value: 6,
                    mark: "done",
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [[8, "d"]],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["a", "b", "c", "d", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop (8, d), the smallest entry in the heap.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 4,
                    mark: "done",
                  },
                  {
                    id: "d",
                    value: 6,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["a", "b", "c", "d", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "d is already settled, so (8, d) is stale. Skip it.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 4,
                    mark: "done",
                  },
                  {
                    id: "d",
                    value: 6,
                    mark: "done",
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["a", "b", "c", "d", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "The heap is empty. Every distance is final.",
            ask: {
              kind: "value",
              prompt: "What is the distance to d?",
              answer: "6, by s, b, a, c, d.",
              check: {
                expr: "returning['d']",
                expected: "6",
              },
            },
            returns: [
              ["s", 0],
              ["b", 1],
              ["a", 3],
              ["c", 4],
              ["d", 6],
            ],
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "a",
                    value: 3,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                    mark: "done",
                  },
                  {
                    id: "c",
                    value: 4,
                    mark: "done",
                  },
                  {
                    id: "d",
                    value: 6,
                    mark: "done",
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "a",
                    label: 4,
                  },
                  {
                    from: "s",
                    to: "b",
                    label: 1,
                  },
                  {
                    from: "b",
                    to: "a",
                    label: 2,
                  },
                  {
                    from: "b",
                    to: "c",
                    label: 6,
                  },
                  {
                    from: "a",
                    to: "c",
                    label: 1,
                  },
                  {
                    from: "a",
                    to: "d",
                    label: 5,
                  },
                  {
                    from: "c",
                    to: "d",
                    label: 2,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "heap",
                    columns: ["distance", "node"],
                    rows: [],
                  },
                  {
                    kind: "set",
                    name: "settled",
                    items: ["a", "b", "c", "d", "s"],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "One negative edge, settled-set version",
        program: "dijkstra",
        setup: py`
          rebate = {"s": [("m", 3), ("n", 6)], "m": [("t", 2)], "n": [("m", -5)], "t": []}
        `,
        call: 'dijkstra(rebate, "s")',
        lines: "selected",
        steps: [
          {
            line: 8,
            caption: "s starts at 0 and every other node at infinity. The heap holds (0, s).",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: {
                      float: "inf",
                    },
                  },
                  {
                    id: "n",
                    value: {
                      float: "inf",
                    },
                  },
                  {
                    id: "t",
                    value: {
                      float: "inf",
                    },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [[0, "s"]],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop (0, s), the smallest entry in the heap.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: {
                      float: "inf",
                    },
                  },
                  {
                    id: "n",
                    value: {
                      float: "inf",
                    },
                  },
                  {
                    id: "t",
                    value: {
                      float: "inf",
                    },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "s is settled at 0. Now relax its edges.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: {
                      float: "inf",
                    },
                  },
                  {
                    id: "n",
                    value: {
                      float: "inf",
                    },
                  },
                  {
                    id: "t",
                    value: {
                      float: "inf",
                    },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: ["s"],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "s to m: 0 + 3 = 3, better than infinity. Record it and push (3, m).",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: 3,
                  },
                  {
                    id: "n",
                    value: {
                      float: "inf",
                    },
                  },
                  {
                    id: "t",
                    value: {
                      float: "inf",
                    },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [[3, "m"]],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: ["s"],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "s to n: 0 + 6 = 6, better than infinity. Record it and push (6, n).",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: 3,
                  },
                  {
                    id: "n",
                    value: 6,
                  },
                  {
                    id: "t",
                    value: {
                      float: "inf",
                    },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [
                      [3, "m"],
                      [6, "n"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: ["s"],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop (3, m), the smallest entry in the heap.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: 3,
                  },
                  {
                    id: "n",
                    value: 6,
                  },
                  {
                    id: "t",
                    value: {
                      float: "inf",
                    },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [[6, "n"]],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: ["s"],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "m is settled at 3. This version never reopens a settled node.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: 3,
                  },
                  {
                    id: "n",
                    value: 6,
                  },
                  {
                    id: "t",
                    value: {
                      float: "inf",
                    },
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [[6, "n"]],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: ["m", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "m to t: 3 + 2 = 5, better than infinity. Record it and push (5, t).",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: 3,
                  },
                  {
                    id: "n",
                    value: 6,
                  },
                  {
                    id: "t",
                    value: 5,
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [
                      [5, "t"],
                      [6, "n"],
                    ],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: ["m", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop (5, t).",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: 3,
                  },
                  {
                    id: "n",
                    value: 6,
                  },
                  {
                    id: "t",
                    value: 5,
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [[6, "n"]],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: ["m", "s"],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "t is settled at 5. It has no outgoing edges.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: 3,
                  },
                  {
                    id: "n",
                    value: 6,
                  },
                  {
                    id: "t",
                    value: 5,
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [[6, "n"]],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: ["m", "s", "t"],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop (6, n).",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: 3,
                  },
                  {
                    id: "n",
                    value: 6,
                  },
                  {
                    id: "t",
                    value: 5,
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: ["m", "s", "t"],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            caption: "n is settled at 6. Now relax its edges.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: 3,
                  },
                  {
                    id: "n",
                    value: 6,
                  },
                  {
                    id: "t",
                    value: 5,
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: ["m", "n", "s", "t"],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "n to m has weight -5: 6 - 5 = 1 beats 3, so record 1 and push (1, m).",
            ask: {
              kind: "value",
              prompt: "n to m has weight -5. What does m's distance become?",
              answer: "1",
              check: {
                expr: "dist['m']",
                expected: "1",
              },
            },
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: 1,
                  },
                  {
                    id: "n",
                    value: 6,
                  },
                  {
                    id: "t",
                    value: 5,
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [[1, "m"]],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: ["m", "n", "s", "t"],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            caption: "Pop (1, m). m is already settled.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: 1,
                  },
                  {
                    id: "n",
                    value: 6,
                  },
                  {
                    id: "t",
                    value: 5,
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: ["m", "n", "s", "t"],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Skip it: this version treats m as final, so t never hears of the cheaper m.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: 1,
                  },
                  {
                    id: "n",
                    value: 6,
                  },
                  {
                    id: "t",
                    value: 5,
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: ["m", "n", "s", "t"],
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "Return the distances. t says 5, but s, n, m, t costs 6 - 5 + 2 = 3.",
            ask: {
              kind: "value",
              prompt: "What distance does the function give for t?",
              answer: "5, though the true cost is 3.",
              check: {
                expr: "returning['t']",
                expected: "5",
              },
            },
            returns: [
              ["s", 0],
              ["m", 1],
              ["n", 6],
              ["t", 5],
            ],
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "s",
                    value: 0,
                  },
                  {
                    id: "m",
                    value: 1,
                  },
                  {
                    id: "n",
                    value: 6,
                  },
                  {
                    id: "t",
                    value: 5,
                  },
                ],
                edges: [
                  {
                    from: "s",
                    to: "m",
                    label: 3,
                  },
                  {
                    from: "s",
                    to: "n",
                    label: 6,
                  },
                  {
                    from: "m",
                    to: "t",
                    label: 2,
                  },
                  {
                    from: "n",
                    to: "m",
                    label: -5,
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "sorted(heap)",
                    columns: ["distance", "node"],
                    rows: [],
                  },
                  {
                    kind: "set",
                    name: "done",
                    items: ["m", "n", "s", "t"],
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
      number: 743,
      title: "Network Delay Time",
      url: "https://leetcode.com/problems/network-delay-time/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "Dijkstra with a heap.",
    },
    {
      order: 2,
      number: 787,
      title: "Cheapest Flights Within K Stops",
      url: "https://leetcode.com/problems/cheapest-flights-within-k-stops/",
      difficulty: "medium",
      lists: ["NC"],
      reason: "A limit on the number of edges, which changes the algorithm.",
    },
  ],

  defence: [
    '"Why Dijkstra and not breadth-first search or Bellman-Ford?"',
    '"What is the time and space complexity, and where does the log come from?"',
    '"Why can you skip a node the second time it comes off the heap?"',
    '"One edge now has a negative weight. What breaks, and what do you use instead?"',
  ],
} satisfies SubconceptInput;
