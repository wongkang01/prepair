// DSA-M1.2 Topological Sort: written from its outline in CURRICULUM.md.
import { py, type SubconceptInput } from "../../../schema";

export default {
  id: "dsa.graphs.topological-sort",
  code: "DSA-M1.2",
  track: "dsa",
  tier: "master",
  subtier: 1,
  pattern: "Graphs",
  name: "Topological Sort",
  summary:
    'Turn "this must come before that" into directed edges, then place nodes once nothing is left waiting on them, and report a cycle when some nodes can never be placed.',
  buildsOn: ["dsa.graphs.adjacency-list-traversal"],
  followedBy: [],

  triggers: [
    "prerequisites",
    "must come before",
    "order of tasks",
    "depends on",
    "is it possible to finish all",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Dependencies form a directed graph. An edge from u to v means u must come before v. A topological order lists every node so that every edge points forward. Check which way round an input lists its pairs before you draw an edge.",
      },
      {
        kind: "text",
        text: "Kahn's algorithm counts each node's in-degree, the number of edges coming in. Every node with in-degree zero goes into a queue. Take a node off, append it to the order, and decrement the in-degree of each node it points to; a node that reaches zero joins the queue.",
      },
      {
        kind: "text",
        text: "Sometimes the queue runs dry before every node is placed. What that tells you about the graph, and how to report it, is yours to work out from the drills.",
      },
      {
        kind: "text",
        text: "The depth-first version gives each node one of three states: new, active or done. Mark a node active on entry, visit its new neighbours, then mark it done and append it to a list; the reversed list is an order. Meeting an active neighbour means a cycle.",
      },
      {
        kind: "text",
        text: "A cycle rules out any order: x before y before z before x would put x before itself.",
      },
    ],
    links: [
      {
        title: "Topological Sort",
        url: "https://www.hellointerview.com/learn/code/graphs/topological-sort",
      },
      {
        title: "Course Schedule",
        url: "https://www.hellointerview.com/learn/code/graphs/course-schedule",
        note: "the cycle check by counting placed nodes",
      },
      {
        title: "Course Schedule II",
        url: "https://www.hellointerview.com/learn/code/graphs/course-schedule-ii",
        note: "returning the order itself",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "edge-direction",
        title: "Edge direction",
        statement: "Model dependencies as a directed graph and state which way the edges point.",
        opening:
          '"A build tool lists, for each module, the modules it imports. Draw the edge for one import and say which way it points if you want a build order."',
        level4:
          "\"From the imported module to the module that imports it: an edge from u to v means u is built before v. Then, when I place u, the modules it unlocks are its outgoing edges, and a module's in-degree is the number of imports it still waits on. The input lists each module's imports, so I reverse every pair as I build the graph. If I point the edges the other way, the algorithm still runs but gives the order reversed, the top module first. I read the direction from each statement, because inputs list dependencies in different ways.\"",
        belowLevel4:
          "The player cannot say what an edge means, or builds the edges backwards and does not notice the reversed order.",
      },
      {
        id: "kahn",
        title: "Kahn's algorithm",
        statement: "Run Kahn's algorithm with in-degrees and a queue.",
        opening:
          '"A garage restores a car. Strip comes before weld and before rewire, weld comes before prime, and prime and rewire both come before polish. Walk me through Kahn\'s algorithm on it."',
        level4:
          '"Edges point from each job to the jobs after it, so the in-degrees are strip 0, weld 1, rewire 1, prime 1 and polish 2. Only strip starts in the queue. Placing strip drops weld and rewire to 0, so both join. Weld drops prime to 0, rewire drops polish to 1, and prime drops polish to 0. The order is strip, weld, rewire, prime, polish. In general I put every node with in-degree zero in a queue, take a node off, append it to the order and decrement the in-degree of each node it points to. A node that reaches zero has all its prerequisites placed, so it joins the queue. Each node and each edge is handled once, so it is O(V + E) time and O(V) extra space. The queue could be a stack or a heap, because any node with in-degree zero may go next. A heap gives the alphabetically smallest order when one particular order is required."',
        belowLevel4:
          "The player starts from one zero in-degree node instead of all of them, or queues a node before its in-degree reaches zero.",
      },
      {
        id: "cycle-check",
        title: "Cycle check",
        statement: "Detect a cycle when fewer than all nodes are output.",
        opening:
          '"A book has five jobs. Proof waits on edit, typeset waits on proof, binding waits on typeset, the cover waits on nothing, and after a late change edit waits on typeset. How does Kahn\'s algorithm tell you these cannot all be done?"',
        level4:
          '"The queue runs dry before every node is placed. Only the cover starts at in-degree zero, placing it unlocks nothing, and the order ends with one job of five. Edit, proof and typeset each wait on another job of that cycle, so none of them reaches in-degree zero, and nor does binding, which depends on typeset. So I compare the length of the order with the number of nodes: fewer means a cycle, and the nodes still holding a positive in-degree are the cycle and everything behind it, here edit, proof, typeset and binding. That needs no second pass, so it stays O(V + E)."',
        belowLevel4:
          "The player returns the partial order as if it were complete, or adds a separate search for cycles.",
      },
      {
        id: "dfs-three-states",
        title: "DFS with three states",
        statement: "Write the DFS version with three node states.",
        opening:
          '"Now do it with depth-first search on four lessons: scales comes before chords and before arpeggios, and chords and arpeggios both come before improvise. Why are two states, visited and not visited, not enough?"',
        level4:
          "\"From scales I go to chords and then improvise, which finishes first, then chords finishes. Back at scales I go to arpeggios, which meets improvise again. Improvise is done, not active, so that edge is the second path into the bottom of a diamond, not a cycle; one visited set could not tell it from an edge back to scales, which is still on the path. Each node is new, active or done. On entry I mark it active and visit its new neighbours, then I mark it done and append it to a list. Reversed, that list is an order, because a node is appended only after everything it points to: here the list is improvise, chords, arpeggios, scales, so the order is scales, arpeggios, chords, improvise. An active neighbour is on the current path, so the edge closes a cycle. It is O(V + E), and a very long chain can hit Python's recursion limit, where Kahn's algorithm cannot.\"",
        belowLevel4:
          "The player uses one visited set and reports a cycle in a diamond, or forgets to reverse the finished list.",
      },
      {
        id: "why-dag",
        title: "Why no cycle",
        statement: "Explain why a valid order exists only for a graph with no directed cycle.",
        opening:
          '"Why can a graph with a cycle have no valid order, and why does a graph without one always have one?"',
        level4:
          '"On a cycle a, b, c, a the order needs a before b, b before c and c before a, so a before a, which is impossible. Without a cycle some node has in-degree zero: otherwise I could keep stepping backwards along incoming edges, and with finitely many nodes I would meet one again, which is a cycle. I place that node and remove it, and what is left still has no cycle, so I can repeat. That argument is Kahn\'s algorithm. When two nodes have in-degree zero at the same time, more than one valid order exists."',
        belowLevel4:
          "The player says a cycle makes the algorithm loop forever, or cannot say why a node with in-degree zero must exist.",
      },
    ],
  },

  drills: [
    {
      id: "prep-order",
      type: "trace",
      title: "Kahn's algorithm over a kitchen prep list",
      subskills: ["kahn", "edge-direction"],
      prompt: [
        "`needs` maps each prep task to the tasks that must be done before it.",
        "Trace the program by hand and answer each question.",
      ],
      tag: "trace:algorithm",
      program: py`
        from collections import deque


        def prep_order(needs):
            unlocks = {task: [] for task in needs}
            waiting = {task: len(needs[task]) for task in needs}
            for task in needs:
                for first in needs[task]:
                    unlocks[first].append(task)
            queue = deque(t for t in needs if waiting[t] == 0)
            order = []
            while queue:
                t = queue.popleft()
                order.append(t)
                for nxt in unlocks[t]:
                    waiting[nxt] -= 1
                    if waiting[nxt] == 0:
                        queue.append(nxt)
            if len(order) < len(needs):
                return None
            return order


        needs = {
            "plate": ["sear", "sauce"],
            "sear": ["season"],
            "sauce": ["chop", "season"],
            "chop": [],
            "season": [],
        }
        print(prep_order(needs))
      `,
      checkpoints: [
        {
          question: "What is `waiting` once line 6 has run?",
          answer: "plate 2, sear 1, sauce 2, chop 0, season 0.",
          check: {
            kind: "value",
            expr: "waiting",
            expected: '{"plate": 2, "sear": 1, "sauce": 2, "chop": 0, "season": 0}',
            at: { line: 6, moment: "after" },
          },
        },
        {
          question: 'What is `unlocks["season"]` once every task has been read?',
          answer: '`["sear", "sauce"]`',
          check: {
            kind: "value",
            expr: 'unlocks["season"]',
            expected: '["sear", "sauce"]',
            at: { line: 10 },
          },
        },
        {
          question: "What is in the queue before the loop starts?",
          answer: '`["chop", "season"]`',
          check: {
            kind: "value",
            expr: "list(queue)",
            expected: '["chop", "season"]',
            at: { line: 11 },
          },
        },
        {
          question:
            "What is in the queue once `season` has been placed and its neighbours updated?",
          answer:
            '`["sear", "sauce"]`. Chop had already lowered sauce to 1, so season brings both sear and sauce to 0.',
          check: {
            kind: "value",
            expr: "list(queue)",
            expected: '["sear", "sauce"]',
            at: { line: 12, when: 'order == ["chop", "season"]' },
          },
        },
        {
          question: "What is printed?",
          answer: "`['chop', 'season', 'sear', 'sauce', 'plate']`",
          check: {
            kind: "stdout",
            expected: "['chop', 'season', 'sear', 'sauce', 'plate']\n",
          },
        },
        {
          question:
            '`needs["sauce"]` holds `"chop"`. Which way does the edge point in `unlocks`, and why that way?',
          answer:
            "From chop to sauce. Placing chop must lower the count of every task waiting on it, so its list holds the tasks it unlocks.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "cake-cycle",
      type: "predict",
      title: "Kahn's algorithm on a cycle",
      subskills: ["why-dag", "cycle-check"],
      prompt: ["Give the output without running the code."],
      program: py`
        from collections import deque


        def kahn(graph):
            indegree = {node: 0 for node in graph}
            for node in graph:
                for nxt in graph[node]:
                    indegree[nxt] += 1
            queue = deque(node for node in graph if indegree[node] == 0)
            order = []
            while queue:
                node = queue.popleft()
                order.append(node)
                for nxt in graph[node]:
                    indegree[nxt] -= 1
                    if indegree[nxt] == 0:
                        queue.append(nxt)
            return order


        steps = {"mix": ["bake"], "bake": ["ice"], "ice": ["taste"], "taste": ["bake"], "shop": ["mix"]}
        order = kahn(steps)
        print(order)
        print(len(order), "of", len(steps))
      `,
      expected: { kind: "prints", stdout: "['shop', 'mix']\n2 of 5\n" },
      explanation: [
        "bake waits on mix and on taste. Placing mix lowers bake to 1, and taste waits on ice, which waits on bake, so none of the three ever reaches 0.",
        "The loop ends quietly with two of five nodes placed. Only the length check tells you there was a cycle.",
        "No order exists at all: bake before ice before taste before bake would put bake before itself.",
      ],
      followUps: [
        {
          question: "Change line 21 so that taste leads nowhere, and every step is placed.",
          line: 21,
          replacement:
            'steps = {"mix": ["bake"], "bake": ["ice"], "ice": ["taste"], "taste": [], "shop": ["mix"]}',
          expected: {
            kind: "prints",
            stdout: "['shop', 'mix', 'bake', 'ice', 'taste']\n5 of 5\n",
          },
        },
      ],
    },
    {
      id: "pairs-read-backwards",
      type: "predict",
      title: "Pairs read the wrong way round",
      subskills: ["edge-direction"],
      prompt: [
        'Each pair in `before` means "the first task must happen before the second".',
        "Give the output without running the code.",
      ],
      program: py`
        from collections import deque


        def order_tasks(tasks, before):
            graph = {t: [] for t in tasks}
            indegree = {t: 0 for t in tasks}
            for then, first in before:
                graph[first].append(then)
                indegree[then] += 1
            queue = deque(t for t in tasks if indegree[t] == 0)
            order = []
            while queue:
                t = queue.popleft()
                order.append(t)
                for nxt in graph[t]:
                    indegree[nxt] -= 1
                    if indegree[nxt] == 0:
                        queue.append(nxt)
            return order


        print(order_tasks(["dig", "pour", "build", "roof"], [("dig", "pour"), ("pour", "build"), ("build", "roof")]))
      `,
      expected: { kind: "prints", stdout: "['roof', 'build', 'pour', 'dig']\n" },
      explanation: [
        'The loop unpacks each pair as `then, first`, so `("dig", "pour")` becomes an edge from pour to dig. Every edge points backwards.',
        "Nothing fails. The algorithm finds a valid order for the reversed graph, which is the true order backwards.",
      ],
      followUps: [
        {
          question: "Change one line so that the program prints the order the builders need.",
          line: 7,
          replacement: "for first, then in before:",
          expected: { kind: "prints", stdout: "['dig', 'pour', 'build', 'roof']\n" },
        },
      ],
    },
    {
      id: "queue-or-stack",
      type: "predict",
      title: "Kahn's algorithm with a stack",
      subskills: ["kahn", "why-dag"],
      prompt: ["Give the output without running the code."],
      program: py`
        def kahn(graph, take):
            indegree = {node: 0 for node in graph}
            for node in graph:
                for nxt in graph[node]:
                    indegree[nxt] += 1
            ready = [node for node in graph if indegree[node] == 0]
            order = []
            while ready:
                node = take(ready)
                order.append(node)
                for nxt in graph[node]:
                    indegree[nxt] -= 1
                    if indegree[nxt] == 0:
                        ready.append(nxt)
            return order


        def valid(order, graph):
            place = {node: i for i, node in enumerate(order)}
            return len(order) == len(graph) and all(
                place[a] < place[b] for a in graph for b in graph[a]
            )


        graph = {"a": ["c"], "b": ["c", "d"], "c": ["e"], "d": ["e"], "e": []}
        fifo = kahn(graph, lambda ready: ready.pop(0))
        lifo = kahn(graph, lambda ready: ready.pop())
        print(fifo, valid(fifo, graph))
        print(lifo, valid(lifo, graph))
      `,
      expected: {
        kind: "prints",
        stdout: "['a', 'b', 'c', 'd', 'e'] True\n['b', 'd', 'a', 'c', 'e'] True\n",
      },
      explanation: [
        "Taking from the end makes `ready` a stack, so the order changes, but both orders are valid.",
        "Any node with in-degree 0 has nothing left to wait on, so it may go next. The queue is a convention, not a requirement. A graph can have many valid orders.",
      ],
    },
    {
      id: "in-degree-update",
      type: "implement",
      title: "The in-degree update in waves",
      subskills: ["kahn", "cycle-check"],
      prompt: [
        "`waves(depends)` plans a build in waves. `depends` maps each part to the list of parts it depends on, and every part is a key. The first wave holds every part that depends on nothing. Each later wave holds the parts whose last dependency was built in the wave before. Each wave is a sorted list, and `waves` returns the list of waves, or raises `ValueError` when some parts can never be built.",
        "Everything is written except the body of the loop over the parts that `part` unlocks. Replace `pass` with the in-degree update.",
      ],
      starter: py`
        def waves(depends):
            unlocks = {part: [] for part in depends}
            waiting = {part: len(depends[part]) for part in depends}
            for part in depends:
                for need in depends[part]:
                    unlocks[need].append(part)
            current = sorted(p for p in depends if waiting[p] == 0)
            result = []
            while current:
                result.append(current)
                upcoming = []
                for part in current:
                    for later in unlocks[part]:
                        pass
                current = sorted(upcoming)
            if sum(len(wave) for wave in result) < len(depends):
                raise ValueError("some parts wait on a cycle")
            return result
      `,
      tests: [
        {
          call: 'waves({"frame": [], "wire": ["frame"], "pipe": ["frame"], "paint": ["wire", "pipe"]})',
          expected: '[["frame"], ["pipe", "wire"], ["paint"]]',
        },
        {
          call: 'waves({"deck": ["hull"], "mast": ["deck"], "hull": [], "sail": ["mast", "hull"]})',
          expected: '[["hull"], ["deck"], ["mast"], ["sail"]]',
        },
        { call: 'waves({"m": [], "n": []})', expected: '[["m", "n"]]' },
        { call: 'waves({"x": ["y"], "y": ["x"]})', raises: "ValueError" },
        { call: 'waves({"p": [], "q": ["p", "r"], "r": ["q"]})', raises: "ValueError" },
        { call: "waves({})", expected: "[]" },
      ],
      reference: py`
        def waves(depends):
            unlocks = {part: [] for part in depends}
            waiting = {part: len(depends[part]) for part in depends}
            for part in depends:
                for need in depends[part]:
                    unlocks[need].append(part)
            current = sorted(p for p in depends if waiting[p] == 0)
            result = []
            while current:
                result.append(current)
                upcoming = []
                for part in current:
                    for later in unlocks[part]:
                        waiting[later] -= 1
                        if waiting[later] == 0:
                            upcoming.append(later)
                current = sorted(upcoming)
            if sum(len(wave) for wave in result) < len(depends):
                raise ValueError("some parts wait on a cycle")
            return result
      `,
      wrong: [
        {
          why: "Adds a part to the next wave as soon as one of its dependencies is built, so a part with two dependencies comes too early, and twice.",
          code: py`
            def waves(depends):
                unlocks = {part: [] for part in depends}
                waiting = {part: len(depends[part]) for part in depends}
                for part in depends:
                    for need in depends[part]:
                        unlocks[need].append(part)
                current = sorted(p for p in depends if waiting[p] == 0)
                result = []
                while current:
                    result.append(current)
                    upcoming = []
                    for part in current:
                        for later in unlocks[part]:
                            waiting[later] -= 1
                            upcoming.append(later)
                    current = sorted(upcoming)
                if sum(len(wave) for wave in result) < len(depends):
                    raise ValueError("some parts wait on a cycle")
                return result
          `,
        },
        {
          why: "Tests for zero before decrementing, so a part whose last dependency was just built is never added, and a valid plan stops early.",
          code: py`
            def waves(depends):
                unlocks = {part: [] for part in depends}
                waiting = {part: len(depends[part]) for part in depends}
                for part in depends:
                    for need in depends[part]:
                        unlocks[need].append(part)
                current = sorted(p for p in depends if waiting[p] == 0)
                result = []
                while current:
                    result.append(current)
                    upcoming = []
                    for part in current:
                        for later in unlocks[part]:
                            if waiting[later] == 0:
                                upcoming.append(later)
                            waiting[later] -= 1
                    current = sorted(upcoming)
                if sum(len(wave) for wave in result) < len(depends):
                    raise ValueError("some parts wait on a cycle")
                return result
          `,
        },
        {
          why: "Adds a freed part to the wave being built instead of the next one, so the whole build lands in one wave.",
          code: py`
            def waves(depends):
                unlocks = {part: [] for part in depends}
                waiting = {part: len(depends[part]) for part in depends}
                for part in depends:
                    for need in depends[part]:
                        unlocks[need].append(part)
                current = sorted(p for p in depends if waiting[p] == 0)
                result = []
                while current:
                    result.append(current)
                    upcoming = []
                    for part in current:
                        for later in unlocks[part]:
                            waiting[later] -= 1
                            if waiting[later] == 0:
                                current.append(later)
                    current = sorted(upcoming)
                if sum(len(wave) for wave in result) < len(depends):
                    raise ValueError("some parts wait on a cycle")
                return result
          `,
        },
      ],
    },
    {
      id: "three-states",
      type: "implement",
      title: "has_cycle(graph) with three states",
      subskills: ["dfs-three-states", "cycle-check"],
      prompt: [
        "`graph` is a dictionary from each node to the list of nodes it points to. Every node is a key.",
        "Write `has_cycle(graph)` with depth-first search, giving each node one of three states, and return whether the graph has a directed cycle.",
      ],
      starter: py`
        def has_cycle(graph):
            pass
      `,
      tests: [
        { call: 'has_cycle({"a": ["b"], "b": ["c"], "c": ["a"]})', expected: "True" },
        {
          call: 'has_cycle({"a": ["b", "c"], "b": ["d"], "c": ["d"], "d": []})',
          expected: "False",
        },
        { call: 'has_cycle({"a": ["a"]})', expected: "True" },
        { call: 'has_cycle({"a": ["b"], "b": [], "c": ["d"], "d": ["c"]})', expected: "True" },
        { call: 'has_cycle({"x": ["y"], "y": []})', expected: "False" },
      ],
      reference: py`
        def has_cycle(graph):
            state = {node: "new" for node in graph}

            def visit(node):
                state[node] = "active"
                for nxt in graph[node]:
                    if state[nxt] == "active":
                        return True
                    if state[nxt] == "new" and visit(nxt):
                        return True
                state[node] = "done"
                return False

            return any(state[node] == "new" and visit(node) for node in graph)
      `,
      alsoAccepted: [
        py`
          def has_cycle(graph):
              on_path = set()
              finished = set()

              def visit(node):
                  on_path.add(node)
                  for nxt in graph[node]:
                      if nxt in on_path:
                          return True
                      if nxt not in finished and visit(nxt):
                          return True
                  on_path.remove(node)
                  finished.add(node)
                  return False

              for node in graph:
                  if node not in finished and visit(node):
                      return True
              return False
        `,
      ],
      wrong: [
        {
          why: "Keeps one visited set, so the second path into the bottom of a diamond looks like a cycle.",
          code: py`
            def has_cycle(graph):
                seen = set()

                def visit(node):
                    seen.add(node)
                    for nxt in graph[node]:
                        if nxt in seen or visit(nxt):
                            return True
                    return False

                return any(node not in seen and visit(node) for node in graph)
          `,
        },
        {
          why: "Never marks a node done, so a node finished by one branch still looks active to the next.",
          code: py`
            def has_cycle(graph):
                state = {node: "new" for node in graph}

                def visit(node):
                    state[node] = "active"
                    for nxt in graph[node]:
                        if state[nxt] == "active":
                            return True
                        if state[nxt] == "new" and visit(nxt):
                            return True
                    return False

                return any(state[node] == "new" and visit(node) for node in graph)
          `,
        },
      ],
    },
    {
      id: "tea-dfs",
      type: "trace",
      title: "Depth-first order for making tea",
      subskills: ["dfs-three-states", "why-dag"],
      prompt: ["Trace the program by hand and answer each question."],
      tag: "trace:algorithm",
      program: py`
        def topo(graph):
            state = {node: "new" for node in graph}
            order = []

            def visit(node):
                state[node] = "active"
                for nxt in graph[node]:
                    if state[nxt] == "active":
                        raise ValueError("cycle through " + nxt)
                    if state[nxt] == "new":
                        visit(nxt)
                state[node] = "done"
                order.append(node)

            for node in graph:
                if state[node] == "new":
                    visit(node)
            return order[::-1]


        tea = {"boil": ["steep"], "cup": ["steep", "pour"], "steep": ["pour"], "pour": ["serve"], "serve": []}
        print(topo(tea))
        tea["serve"].append("boil")
        print(topo(tea))
      `,
      checkpoints: [
        {
          question: "Which node is the first to be marked done?",
          answer: "`serve`",
          check: { kind: "value", expr: "node", expected: '"serve"', at: { line: 12, hit: 1 } },
        },
        {
          question:
            "In the first call, what is `state` just before the first node is marked done? Give each node with its state.",
          answer: "boil, steep, pour and serve are active, and cup is still new.",
          check: {
            kind: "value",
            expr: "state",
            expected:
              '{"boil": "active", "cup": "new", "steep": "active", "pour": "active", "serve": "active"}',
            at: { line: 12, hit: 1 },
          },
        },
        {
          question: 'When `visit("cup")` starts its loop, what states do steep and pour have?',
          answer: "Both are done, so cup visits neither of them again.",
          check: {
            kind: "value",
            expr: '(state["steep"], state["pour"])',
            expected: '("done", "done")',
            accept: ["'done'", "'both are done'", "{'steep': 'done', 'pour': 'done'}"],
            at: { line: 7, when: 'node == "cup"', hit: 1 },
          },
        },
        {
          question: "What is printed before the run ends?",
          answer: "`['cup', 'boil', 'steep', 'pour', 'serve']`",
          check: { kind: "stdout", expected: "['cup', 'boil', 'steep', 'pour', 'serve']\n" },
        },
        {
          question: "How does the second call to `topo` end, and on which line?",
          answer: "It raises `ValueError` on line 9.",
          check: { kind: "raises", exception: "ValueError", line: 9 },
        },
        {
          question:
            "Which nodes are active when the second call raises, and why does that prove there is no valid order?",
          answer:
            "boil, steep, pour and serve. They are the current path, and serve's new edge points back to boil, so boil must come both before and after serve.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "spot-the-order",
      type: "trigger",
      title: "Eight unlabelled statements",
      subskills: ["edge-direction", "cycle-check"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the pattern and the words that decided it.",
      ],
      statements: [
        {
          text: "A recipe app lists its steps and, for some pairs of steps, which one must come before the other. Print an order of tasks a cook can follow.",
          answer: "Topological sort",
          subconcept: "dsa.graphs.topological-sort",
          why: '"Must come before" is an ordering constraint: an edge from the earlier step to the later one.',
        },
        {
          text: "Each spreadsheet cell depends on other cells. List the cells that can never be computed.",
          answer: "Topological sort",
          subconcept: "dsa.graphs.topological-sort",
          why: '"Depends on": a cell that can never be computed sits on a directed cycle or waits on one, so it is left over when the order stops.',
        },
        {
          text: "A training plan lists, for each drill, its prerequisites. A new coach adds three more rules. Is it possible to finish all the drills now?",
          answer: "Topological sort",
          subconcept: "dsa.graphs.topological-sort",
          why: '"Is it possible to finish all" with "prerequisites": an order exists exactly when there is no cycle.',
        },
        {
          text: "A chess club records who beat whom, and the results never contradict each other. Produce a ranking in which every winner must come before each player they beat.",
          answer: "Topological sort",
          subconcept: "dsa.graphs.topological-sort",
          why: "Each result says one player must come before another, an edge from winner to loser.",
        },
        {
          text: "A list of pairs says which students share a dorm room. Give the number of groups of students connected by rooms.",
          answer: "Graph traversal and connectivity",
          subconcept: "dsa.graphs.adjacency-list-traversal",
          why: '"Number of groups": sharing is symmetric and nothing must come first, so this is connected components, DSA-M1.1.',
        },
        {
          text: "A meeting room's calendar holds booked time ranges. Merge the ranges that overlap into as few blocks as possible.",
          answer: "Interval merging and scheduling",
          subconcept: "dsa.intervals.sort-and-merge",
          why: '"Merge the ranges" on a line of time is DSA-D2.1, not a set of dependencies.',
        },
        {
          text: "Delivery orders come in through the evening, each with a distance. Whenever a rider is free, always process the smallest available distance first.",
          answer: "Heap scheduling and k-way merge",
          subconcept: "dsa.heaps.heap-scheduling-and-k-way-merge",
          why: '"Always process the smallest available" is a heap of what has arrived, DSA-M7.1.',
        },
        {
          text: "Roads between depots have tolls. Find the cheapest route from the main depot to every other depot.",
          answer: "Weighted shortest paths",
          subconcept: "dsa.graphs.weighted-shortest-paths",
          why: '"Cheapest route" over weighted edges is Dijkstra, DSA-M1.3. Nothing has to come before anything.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "graph", type: "graph" },
      { id: "tables", type: "mapping" },
    ],
    programs: [
      {
        id: "kahn",
        code: py`
          from collections import deque


          def kahn(graph):
              indegree = {node: 0 for node in graph}
              for node in graph:
                  for nxt in graph[node]:
                      indegree[nxt] += 1
              queue = deque(node for node in graph if indegree[node] == 0)
              order = []
              while queue:
                  node = queue.popleft()
                  order.append(node)
                  for nxt in graph[node]:
                      indegree[nxt] -= 1
                      if indegree[nxt] == 0:
                          queue.append(nxt)
              return order if len(order) == len(graph) else None
        `,
        bind: [
          { type: "graph", edges: "graph", values: "indegree" },
          {
            type: "mapping",
            tables: [
              { kind: "table", expr: "[[node] for node in queue]" },
              { kind: "table", expr: "[[i + 1, node] for i, node in enumerate(order)]" },
            ],
          },
        ],
      },
      {
        id: "dfs",
        code: py`
          def dfs_order(graph):
              state = {node: "new" for node in graph}
              order = []

              def visit(node):
                  state[node] = "active"
                  for nxt in graph[node]:
                      if state[nxt] == "active":
                          raise ValueError("cycle")
                      if state[nxt] == "new":
                          visit(nxt)
                  state[node] = "done"
                  order.append(node)

              for node in graph:
                  if state[node] == "new":
                      visit(node)
              return order[::-1]
        `,
        bind: [
          {
            type: "graph",
            edges: "graph",
            values: "state",
            marks: '{n: s for n, s in state.items() if s != "new"}',
          },
          {
            type: "mapping",
            tables: [{ kind: "table", expr: "[[i + 1, node] for i, node in enumerate(order)]" }],
          },
        ],
      },
    ],
    presets: [
      {
        id: "A",
        label: "Kahn's algorithm on a morning routine",
        program: "kahn",
        setup: py`
          routine = {
              "wake": ["shower", "coffee"],
              "shower": ["dress"],
              "coffee": ["breakfast"],
              "dress": ["leave"],
              "breakfast": ["leave"],
              "leave": [],
          }
        `,
        call: "kahn(routine)",
        lines: "selected",
        steps: [
          {
            line: 8,
            caption: "Edge wake to shower: shower now waits on 1 task.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                  },
                  {
                    id: "shower",
                    value: 1,
                  },
                  {
                    id: "coffee",
                    value: 0,
                  },
                  {
                    id: "dress",
                    value: 0,
                  },
                  {
                    id: "breakfast",
                    value: 0,
                  },
                  {
                    id: "leave",
                    value: 0,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Edge wake to coffee: coffee now waits on 1 task.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                  },
                  {
                    id: "shower",
                    value: 1,
                  },
                  {
                    id: "coffee",
                    value: 1,
                  },
                  {
                    id: "dress",
                    value: 0,
                  },
                  {
                    id: "breakfast",
                    value: 0,
                  },
                  {
                    id: "leave",
                    value: 0,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Edge shower to dress: dress now waits on 1 task.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                  },
                  {
                    id: "shower",
                    value: 1,
                  },
                  {
                    id: "coffee",
                    value: 1,
                  },
                  {
                    id: "dress",
                    value: 1,
                  },
                  {
                    id: "breakfast",
                    value: 0,
                  },
                  {
                    id: "leave",
                    value: 0,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Edge coffee to breakfast: breakfast now waits on 1 task.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                  },
                  {
                    id: "shower",
                    value: 1,
                  },
                  {
                    id: "coffee",
                    value: 1,
                  },
                  {
                    id: "dress",
                    value: 1,
                  },
                  {
                    id: "breakfast",
                    value: 1,
                  },
                  {
                    id: "leave",
                    value: 0,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Edge dress to leave: leave now waits on 1 task.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                  },
                  {
                    id: "shower",
                    value: 1,
                  },
                  {
                    id: "coffee",
                    value: 1,
                  },
                  {
                    id: "dress",
                    value: 1,
                  },
                  {
                    id: "breakfast",
                    value: 1,
                  },
                  {
                    id: "leave",
                    value: 1,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Edge breakfast to leave: leave now waits on 2 tasks.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                  },
                  {
                    id: "shower",
                    value: 1,
                  },
                  {
                    id: "coffee",
                    value: 1,
                  },
                  {
                    id: "dress",
                    value: 1,
                  },
                  {
                    id: "breakfast",
                    value: 1,
                  },
                  {
                    id: "leave",
                    value: 2,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Queue every node with in-degree 0: wake.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "shower",
                    value: 1,
                  },
                  {
                    id: "coffee",
                    value: 1,
                  },
                  {
                    id: "dress",
                    value: 1,
                  },
                  {
                    id: "breakfast",
                    value: 1,
                  },
                  {
                    id: "leave",
                    value: 2,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [["wake"]],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Take wake off the queue. It goes next in the order.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "shower",
                    value: 1,
                  },
                  {
                    id: "coffee",
                    value: 1,
                  },
                  {
                    id: "dress",
                    value: 1,
                  },
                  {
                    id: "breakfast",
                    value: 1,
                  },
                  {
                    id: "leave",
                    value: 2,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "wake is placed, so shower waits on one fewer: 0 left.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                  },
                  {
                    id: "coffee",
                    value: 1,
                  },
                  {
                    id: "dress",
                    value: 1,
                  },
                  {
                    id: "breakfast",
                    value: 1,
                  },
                  {
                    id: "leave",
                    value: 2,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [[1, "wake"]],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "shower has nothing left to wait on, so it joins the queue.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "coffee",
                    value: 1,
                  },
                  {
                    id: "dress",
                    value: 1,
                  },
                  {
                    id: "breakfast",
                    value: 1,
                  },
                  {
                    id: "leave",
                    value: 2,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [["shower"]],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [[1, "wake"]],
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "wake is placed, so coffee waits on one fewer: 0 left.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "coffee",
                    value: 0,
                  },
                  {
                    id: "dress",
                    value: 1,
                  },
                  {
                    id: "breakfast",
                    value: 1,
                  },
                  {
                    id: "leave",
                    value: 2,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [["shower"]],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [[1, "wake"]],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "coffee has nothing left to wait on, so it joins the queue.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "coffee",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "dress",
                    value: 1,
                  },
                  {
                    id: "breakfast",
                    value: 1,
                  },
                  {
                    id: "leave",
                    value: 2,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [["shower"], ["coffee"]],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [[1, "wake"]],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Take shower off the queue. It goes next in the order.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "coffee",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "dress",
                    value: 1,
                  },
                  {
                    id: "breakfast",
                    value: 1,
                  },
                  {
                    id: "leave",
                    value: 2,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [["coffee"]],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [[1, "wake"]],
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "shower is placed, so dress waits on one fewer: 0 left.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "dress",
                    value: 0,
                  },
                  {
                    id: "breakfast",
                    value: 1,
                  },
                  {
                    id: "leave",
                    value: 2,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [["coffee"]],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [
                      [1, "wake"],
                      [2, "shower"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "dress has nothing left to wait on, so it joins the queue.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "dress",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "breakfast",
                    value: 1,
                  },
                  {
                    id: "leave",
                    value: 2,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [["coffee"], ["dress"]],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [
                      [1, "wake"],
                      [2, "shower"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Take coffee off the queue. It goes next in the order.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "dress",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "breakfast",
                    value: 1,
                  },
                  {
                    id: "leave",
                    value: 2,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [["dress"]],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [
                      [1, "wake"],
                      [2, "shower"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "coffee is placed, so breakfast waits on one fewer: 0 left.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "dress",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "breakfast",
                    value: 0,
                  },
                  {
                    id: "leave",
                    value: 2,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [["dress"]],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [
                      [1, "wake"],
                      [2, "shower"],
                      [3, "coffee"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "breakfast has nothing left to wait on, so it joins the queue.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "dress",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "breakfast",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "leave",
                    value: 2,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [["dress"], ["breakfast"]],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [
                      [1, "wake"],
                      [2, "shower"],
                      [3, "coffee"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Take dress off the queue. It goes next in the order.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "dress",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "breakfast",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "leave",
                    value: 2,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [["breakfast"]],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [
                      [1, "wake"],
                      [2, "shower"],
                      [3, "coffee"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "dress is placed, so leave waits on one fewer: 1 left.",
            ask: {
              kind: "value",
              prompt: "dress is placed. What is leave's in-degree now?",
              answer: "1, because it still waits on breakfast.",
              check: {
                expr: "indegree['leave']",
                expected: "1",
              },
            },
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "dress",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "breakfast",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "leave",
                    value: 1,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [["breakfast"]],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [
                      [1, "wake"],
                      [2, "shower"],
                      [3, "coffee"],
                      [4, "dress"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Take breakfast off the queue. It goes next in the order.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "dress",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "breakfast",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "leave",
                    value: 1,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [
                      [1, "wake"],
                      [2, "shower"],
                      [3, "coffee"],
                      [4, "dress"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption: "breakfast is placed, so leave waits on one fewer: 0 left.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "dress",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "breakfast",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "leave",
                    value: 0,
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [
                      [1, "wake"],
                      [2, "shower"],
                      [3, "coffee"],
                      [4, "dress"],
                      [5, "breakfast"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 17,
            caption: "leave has nothing left to wait on, so it joins the queue.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "dress",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "breakfast",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "leave",
                    value: 0,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [["leave"]],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [
                      [1, "wake"],
                      [2, "shower"],
                      [3, "coffee"],
                      [4, "dress"],
                      [5, "breakfast"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Take leave off the queue. It goes next in the order.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "dress",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "breakfast",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "leave",
                    value: 0,
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [
                      [1, "wake"],
                      [2, "shower"],
                      [3, "coffee"],
                      [4, "dress"],
                      [5, "breakfast"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "All six tasks are placed, so return the order.",
            ask: {
              kind: "value",
              prompt: "What does the function return?",
              answer: "wake, shower, coffee, dress, breakfast, leave",
              check: {
                expr: "returning",
                expected: "['wake', 'shower', 'coffee', 'dress', 'breakfast', 'leave']",
              },
            },
            returns: ["wake", "shower", "coffee", "dress", "breakfast", "leave"],
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "dress",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "breakfast",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "leave",
                    value: 0,
                    mark: "done",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [
                      [1, "wake"],
                      [2, "shower"],
                      [3, "coffee"],
                      [4, "dress"],
                      [5, "breakfast"],
                      [6, "leave"],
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
        label: "Kahn's algorithm on a graph with a cycle",
        program: "kahn",
        setup: py`
          looped = {"a": ["b"], "b": ["c"], "c": ["d"], "d": ["b", "e"], "e": []}
        `,
        call: "kahn(looped)",
        lines: "selected",
        steps: [
          {
            line: 8,
            caption: "Edge a to b: b now waits on 1 task.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                  },
                  {
                    id: "b",
                    value: 1,
                  },
                  {
                    id: "c",
                    value: 0,
                  },
                  {
                    id: "d",
                    value: 0,
                  },
                  {
                    id: "e",
                    value: 0,
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "b",
                    to: "c",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "b",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Edge b to c: c now waits on 1 task.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                  },
                  {
                    id: "b",
                    value: 1,
                  },
                  {
                    id: "c",
                    value: 1,
                  },
                  {
                    id: "d",
                    value: 0,
                  },
                  {
                    id: "e",
                    value: 0,
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "b",
                    to: "c",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "b",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Edge c to d: d now waits on 1 task.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                  },
                  {
                    id: "b",
                    value: 1,
                  },
                  {
                    id: "c",
                    value: 1,
                  },
                  {
                    id: "d",
                    value: 1,
                  },
                  {
                    id: "e",
                    value: 0,
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "b",
                    to: "c",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "b",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Edge d to b: b now waits on 2 tasks.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                  },
                  {
                    id: "b",
                    value: 2,
                  },
                  {
                    id: "c",
                    value: 1,
                  },
                  {
                    id: "d",
                    value: 1,
                  },
                  {
                    id: "e",
                    value: 0,
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "b",
                    to: "c",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "b",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 8,
            caption: "Edge d to e: e now waits on 1 task.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                  },
                  {
                    id: "b",
                    value: 2,
                  },
                  {
                    id: "c",
                    value: 1,
                  },
                  {
                    id: "d",
                    value: 1,
                  },
                  {
                    id: "e",
                    value: 1,
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "b",
                    to: "c",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "b",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            caption: "Queue every node with in-degree 0: a.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "b",
                    value: 2,
                  },
                  {
                    id: "c",
                    value: 1,
                  },
                  {
                    id: "d",
                    value: 1,
                  },
                  {
                    id: "e",
                    value: 1,
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "b",
                    to: "c",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "b",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [["a"]],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 12,
            caption: "Take a off the queue. It goes next in the order.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "active",
                  },
                  {
                    id: "b",
                    value: 2,
                  },
                  {
                    id: "c",
                    value: 1,
                  },
                  {
                    id: "d",
                    value: 1,
                  },
                  {
                    id: "e",
                    value: 1,
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "b",
                    to: "c",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "b",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 15,
            caption:
              "a is placed, so b waits on one fewer: 1 left. That last one is d, which sits on the cycle.",
            ask: {
              kind: "choice",
              prompt: "a is placed and b's in-degree drops. Does b join the queue?",
              options: ["Yes", "No"],
              answer: "No",
              check: {
                expr: "indegree['b'] == 0",
                expected: "False",
              },
            },
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                  },
                  {
                    id: "c",
                    value: 1,
                  },
                  {
                    id: "d",
                    value: 1,
                  },
                  {
                    id: "e",
                    value: 1,
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "b",
                    to: "c",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "b",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [[1, "a"]],
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption:
              "The queue is empty with only a placed. b, c and d each wait on another of the three, and e waits on d, so return None.",
            ask: {
              kind: "value",
              prompt: "How many of the five nodes were placed?",
              answer: "1",
              check: {
                expr: "len(order)",
                expected: "1",
              },
            },
            returns: null,
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "a",
                    value: 0,
                    mark: "done",
                  },
                  {
                    id: "b",
                    value: 1,
                  },
                  {
                    id: "c",
                    value: 1,
                  },
                  {
                    id: "d",
                    value: 1,
                  },
                  {
                    id: "e",
                    value: 1,
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "b",
                    to: "c",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "b",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "queue",
                    columns: ["queue"],
                    rows: [],
                  },
                  {
                    kind: "table",
                    name: "order",
                    columns: ["position", "task"],
                    rows: [[1, "a"]],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: "Depth-first search on the morning routine",
        program: "dfs",
        setup: py`
          routine = {
              "wake": ["shower", "coffee"],
              "shower": ["dress"],
              "coffee": ["breakfast"],
              "dress": ["leave"],
              "breakfast": ["leave"],
              "leave": [],
          }
        `,
        call: "dfs_order(routine)",
        lines: "selected",
        steps: [
          {
            line: 6,
            stack: [
              {
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 6,
              },
            ],
            caption: "Enter wake and mark it active.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "shower",
                    value: "new",
                  },
                  {
                    id: "coffee",
                    value: "new",
                  },
                  {
                    id: "dress",
                    value: "new",
                  },
                  {
                    id: "breakfast",
                    value: "new",
                  },
                  {
                    id: "leave",
                    value: "new",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 6,
              },
            ],
            caption: "Enter shower and mark it active.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "shower",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "coffee",
                    value: "new",
                  },
                  {
                    id: "dress",
                    value: "new",
                  },
                  {
                    id: "breakfast",
                    value: "new",
                  },
                  {
                    id: "leave",
                    value: "new",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 6,
              },
            ],
            caption: "Enter dress and mark it active.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "shower",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "coffee",
                    value: "new",
                  },
                  {
                    id: "dress",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "breakfast",
                    value: "new",
                  },
                  {
                    id: "leave",
                    value: "new",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 6,
              },
            ],
            caption: "Enter leave and mark it active.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "shower",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "coffee",
                    value: "new",
                  },
                  {
                    id: "dress",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "breakfast",
                    value: "new",
                  },
                  {
                    id: "leave",
                    value: "active",
                    mark: "active",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            stack: [
              {
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 13,
              },
            ],
            caption: "leave points to nothing, so mark it done and append it.",
            returns: null,
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "shower",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "coffee",
                    value: "new",
                  },
                  {
                    id: "dress",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "breakfast",
                    value: "new",
                  },
                  {
                    id: "leave",
                    value: "done",
                    mark: "done",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [[1, "leave"]],
                  },
                ],
              },
            ],
          },
          {
            line: 13,
            stack: [
              {
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 13,
              },
            ],
            caption: "Everything dress points to is finished, so mark it done and append it.",
            returns: null,
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "shower",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "coffee",
                    value: "new",
                  },
                  {
                    id: "dress",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "breakfast",
                    value: "new",
                  },
                  {
                    id: "leave",
                    value: "done",
                    mark: "done",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [
                      [1, "leave"],
                      [2, "dress"],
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
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 13,
              },
            ],
            caption: "Everything shower points to is finished, so mark it done and append it.",
            returns: null,
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "shower",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: "new",
                  },
                  {
                    id: "dress",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "breakfast",
                    value: "new",
                  },
                  {
                    id: "leave",
                    value: "done",
                    mark: "done",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [
                      [1, "leave"],
                      [2, "dress"],
                      [3, "shower"],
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
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 6,
              },
            ],
            caption: "Enter coffee and mark it active.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "shower",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "dress",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "breakfast",
                    value: "new",
                  },
                  {
                    id: "leave",
                    value: "done",
                    mark: "done",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [
                      [1, "leave"],
                      [2, "dress"],
                      [3, "shower"],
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
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 6,
              },
            ],
            caption: "Enter breakfast and mark it active.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "shower",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "dress",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "breakfast",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "leave",
                    value: "done",
                    mark: "done",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [
                      [1, "leave"],
                      [2, "dress"],
                      [3, "shower"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 10,
            stack: [
              {
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 10,
              },
            ],
            caption:
              "breakfast's neighbour leave is already done, finished by the branch through dress. That is not a cycle, so skip it.",
            ask: {
              kind: "choice",
              prompt: "breakfast looks at leave. What state is leave in?",
              options: ["new", "active", "done"],
              answer: "done",
              check: {
                expr: "state['leave']",
                expected: "'done'",
              },
            },
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "shower",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "dress",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "breakfast",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "leave",
                    value: "done",
                    mark: "done",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [
                      [1, "leave"],
                      [2, "dress"],
                      [3, "shower"],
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
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 13,
              },
            ],
            caption: "Everything breakfast points to is finished, so mark it done and append it.",
            returns: null,
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "shower",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "dress",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "breakfast",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "leave",
                    value: "done",
                    mark: "done",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [
                      [1, "leave"],
                      [2, "dress"],
                      [3, "shower"],
                      [4, "breakfast"],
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
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 13,
              },
            ],
            caption: "Everything coffee points to is finished, so mark it done and append it.",
            returns: null,
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "shower",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "dress",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "breakfast",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "leave",
                    value: "done",
                    mark: "done",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [
                      [1, "leave"],
                      [2, "dress"],
                      [3, "shower"],
                      [4, "breakfast"],
                      [5, "coffee"],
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
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 13,
              },
            ],
            caption: "Everything wake points to is finished, so mark it done and append it.",
            returns: null,
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "dress",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "breakfast",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "leave",
                    value: "done",
                    mark: "done",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [
                      [1, "leave"],
                      [2, "dress"],
                      [3, "shower"],
                      [4, "breakfast"],
                      [5, "coffee"],
                      [6, "wake"],
                    ],
                  },
                ],
              },
            ],
          },
          {
            line: 18,
            caption: "Reverse the finished list to get the order.",
            ask: {
              kind: "value",
              prompt: "What does the function return?",
              answer: "wake, coffee, breakfast, shower, dress, leave",
              check: {
                expr: "returning",
                expected: "['wake', 'coffee', 'breakfast', 'shower', 'dress', 'leave']",
              },
            },
            returns: ["wake", "coffee", "breakfast", "shower", "dress", "leave"],
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "wake",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "shower",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "coffee",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "dress",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "breakfast",
                    value: "done",
                    mark: "done",
                  },
                  {
                    id: "leave",
                    value: "done",
                    mark: "done",
                  },
                ],
                edges: [
                  {
                    from: "wake",
                    to: "shower",
                  },
                  {
                    from: "wake",
                    to: "coffee",
                  },
                  {
                    from: "shower",
                    to: "dress",
                  },
                  {
                    from: "coffee",
                    to: "breakfast",
                  },
                  {
                    from: "dress",
                    to: "leave",
                  },
                  {
                    from: "breakfast",
                    to: "leave",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [
                      [1, "leave"],
                      [2, "dress"],
                      [3, "shower"],
                      [4, "breakfast"],
                      [5, "coffee"],
                      [6, "wake"],
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "D",
        label: "Depth-first search on the graph with a cycle",
        program: "dfs",
        setup: py`
          looped = {"a": ["b"], "b": ["c"], "c": ["d"], "d": ["b", "e"], "e": []}
        `,
        call: "dfs_order(looped)",
        lines: "selected",
        steps: [
          {
            line: 6,
            stack: [
              {
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 6,
              },
            ],
            caption: "Enter a and mark it active.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "a",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "b",
                    value: "new",
                  },
                  {
                    id: "c",
                    value: "new",
                  },
                  {
                    id: "d",
                    value: "new",
                  },
                  {
                    id: "e",
                    value: "new",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "b",
                    to: "c",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "b",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 6,
              },
            ],
            caption: "Enter b and mark it active.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "a",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "b",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "c",
                    value: "new",
                  },
                  {
                    id: "d",
                    value: "new",
                  },
                  {
                    id: "e",
                    value: "new",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "b",
                    to: "c",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "b",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 6,
              },
            ],
            caption: "Enter c and mark it active.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "a",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "b",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "c",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "d",
                    value: "new",
                  },
                  {
                    id: "e",
                    value: "new",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "b",
                    to: "c",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "b",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 6,
            stack: [
              {
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 6,
              },
            ],
            caption: "Enter d and mark it active.",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "a",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "b",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "c",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "d",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "e",
                    value: "new",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "b",
                    to: "c",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "b",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [],
                  },
                ],
              },
            ],
          },
          {
            line: 9,
            stack: [
              {
                function: "dfs_order",
                line: 17,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 11,
              },
              {
                function: "visit",
                line: 9,
              },
            ],
            caption:
              "d's neighbour b is still active, so b is on the current path a, b, c, d. The edge d to b closes a cycle: raise.",
            ask: {
              kind: "choice",
              prompt: "d looks at its neighbour b. What state is b in?",
              options: ["new", "active", "done"],
              answer: "active",
              check: {
                expr: "state['b']",
                expected: "'active'",
              },
            },
            raises: "ValueError",
            views: [
              {
                type: "graph",
                directed: true,
                nodes: [
                  {
                    id: "a",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "b",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "c",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "d",
                    value: "active",
                    mark: "active",
                  },
                  {
                    id: "e",
                    value: "new",
                  },
                ],
                edges: [
                  {
                    from: "a",
                    to: "b",
                  },
                  {
                    from: "b",
                    to: "c",
                  },
                  {
                    from: "c",
                    to: "d",
                  },
                  {
                    from: "d",
                    to: "b",
                  },
                  {
                    from: "d",
                    to: "e",
                  },
                ],
              },
              {
                type: "mapping",
                tables: [
                  {
                    kind: "table",
                    name: "finished",
                    columns: ["position", "node"],
                    rows: [],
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
      number: 207,
      title: "Course Schedule",
      url: "https://leetcode.com/problems/course-schedule/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Detecting whether a valid order exists.",
    },
    {
      order: 2,
      number: 210,
      title: "Course Schedule II",
      url: "https://leetcode.com/problems/course-schedule-ii/",
      difficulty: "medium",
      lists: ["NC", "TI"],
      reason: "Producing the order.",
    },
  ],

  defence: [
    '"Which way do your edges point, and what would the output look like if they pointed the other way?"',
    '"What is the time and space complexity?"',
    '"How does your code know the tasks cannot all be finished?"',
    '"Several tasks are ready at once, and the answer must be the smallest order alphabetically. What changes?"',
  ],
} satisfies SubconceptInput;
