// SD-P1.2 Synchronisation and Deadlock, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Entry = { kind: "action"; lane: string; text: string };
type Var = { name: string; value: string | number };
type Mark = "active" | "done" | "found" | "dim";

const act = (lane: string, text: string): Entry => ({ kind: "action", lane, text });

function lanes(
  defs: { id: string; label: string; vars: Var[] }[],
  timeline: Entry[],
  shared: Var[],
) {
  return { type: "lanes" as const, lanes: defs, timeline, shared };
}

/** A wait-for graph: one node per id, an edge from each waiter to what it waits for. */
function waits(ids: string[], edges: [string, string][], marks: Record<string, Mark> = {}) {
  return {
    type: "graph" as const,
    directed: true,
    nodes: ids.map((id) => {
      const mark = marks[id];
      return mark ? { id, mark } : { id };
    }),
    edges: edges.map(([from, to]) => ({ from, to, label: "waits for" })),
  };
}

// Preset A: T1 takes A then B, T2 takes B then C, T3 takes C then A.

const threeThreads = ["T1", "T2", "T3"];

const aCycle: Entry[] = [
  act("t1", "Takes lock A"),
  act("t2", "Takes lock B"),
  act("t3", "Takes lock C"),
  act("t1", "Asks for lock B, and blocks"),
  act("t2", "Asks for lock C, and blocks"),
  act("t3", "Asks for lock A, and blocks"),
];

/** Each thread's state as [holds, waits for]. */
type Threads = [[string, string], [string, string], [string, string]];

function lockLanes(timeline: Entry[], t: Threads, a: string, b: string, c: string) {
  const lane = (i: 0 | 1 | 2) => ({
    id: `t${i + 1}`,
    label: `T${i + 1}`,
    vars: [
      { name: "holds", value: t[i][0] },
      { name: "waits for", value: t[i][1] },
    ],
  });
  return lanes([lane(0), lane(1), lane(2)], timeline, [
    { name: "lock A", value: a },
    { name: "lock B", value: b },
    { name: "lock C", value: c },
  ]);
}

const idle: [string, string] = ["nothing", "nothing"];

// The switch of preset A: T3 now takes A before C, so every thread follows the order A, B, C.

const aOrdered: Entry[] = [
  act("t1", "Takes lock A"),
  act("t2", "Takes lock B"),
  act("t3", "Asks for lock A first, and blocks holding nothing"),
  act("t2", "Takes lock C"),
  act("t1", "Asks for lock B, and blocks"),
  act("t2", "Finishes, and releases B and C"),
  act("t1", "Takes lock B"),
  act("t1", "Finishes, and releases A and B"),
  act("t3", "Takes lock A"),
  act("t3", "Takes lock C"),
  act("t3", "Finishes, and releases A and C"),
];

// Preset B: a buffer that holds one item, two producers and one consumer. Each change to the
// buffer wakes one waiter, which runs only when its turn comes.

const bufferNodes = ["P1", "P2", "C", "not full", "not empty"];

const bSteps: Entry[] = [
  act("c", "Calls get: the buffer is empty, so C waits and gives up the lock"),
  act("p1", "Puts x, and wakes C"),
  act("p2", "Calls put with y: the buffer is full, so P2 waits"),
  act("c", "Gets the lock back, rechecks, takes x, and wakes P2"),
  act("p1", "Puts z: there is room, so z goes in"),
  act("p2", "Gets the lock back and rechecks: full again, so it waits again"),
  act("c", "Calls get: takes z, and wakes P2"),
  act("p2", "Gets the lock back, rechecks, and puts y"),
];

const bIfSteps: Entry[] = [
  ...bSteps.slice(0, 5),
  act("p2", "Gets the lock back and does not recheck: puts y"),
];

function bufferLanes(timeline: Entry[], p1: string, p2: string, c: string, items: string) {
  const lane = (id: string, label: string, state: string) => ({
    id,
    label,
    vars: [{ name: "state", value: state }],
  });
  return lanes(
    [lane("p1", "Producer P1", p1), lane("p2", "Producer P2", p2), lane("c", "Consumer C", c)],
    timeline,
    [
      { name: "buffer", value: items },
      { name: "capacity", value: 1 },
    ],
  );
}

export default {
  id: "system-design.concurrency.synchronisation-primitives",
  code: "SD-P1.2",
  track: "system-design",
  tier: "platinum",
  subtier: 1,
  pattern: "Concurrency",
  name: "Synchronisation and Deadlock",
  summary:
    "Pick the right tool for threads that must coordinate: a mutex, a counting semaphore, a condition variable or a thread-safe queue. Then find a deadlock in a wait-for graph and prevent it with a lock order or a timeout.",
  buildsOn: [
    "system-design.processes-and-threads.race-conditions-and-mutual-exclusion",
    "system-design.concurrency.concurrency-versus-parallelism",
  ],
  followedBy: [],

  triggers: [
    "at most N at once",
    "producer and consumer",
    "hangs under load",
    "each is waiting for the other",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A mutex lets one thread at a time into a section of code. A counting semaphore holds a number: acquiring takes one and waits at zero, and releasing gives one back. A semaphore of four could guard a reading room with four desks.",
      },
      {
        kind: "text",
        text: "A condition variable lets a thread sleep until shared state changes. The thread holds the lock, checks the state, and waits if it is not ready; waiting gives up the lock until the thread wakes. Another thread changes the state under the lock and notifies. Write the check as a `while` loop; why is yours to work out.",
      },
      {
        kind: "text",
        text: "To hand work from producers to consumers in one process, use `queue.Queue`, which does the locking and the waiting for you. With a `maxsize`, `put` blocks while the queue is full.",
      },
      {
        kind: "text",
        text: "A deadlock needs four conditions at once: mutual exclusion, hold and wait, no preemption, and circular wait. To find one, draw a wait-for graph, with an arrow from each blocked thread to the thread holding what it wants. A cycle is a deadlock.",
      },
      {
        kind: "text",
        text: "Break any one condition and no deadlock can form. The usual fixes are one global order for taking locks, or a timeout after which a thread releases everything and retries after a random wait. Threads that keep retrying without progress are livelocked, not deadlocked.",
      },
    ],
    links: [
      {
        title: "Operating Systems: Three Easy Pieces, chapter 30, Condition Variables (PDF)",
        url: "https://pages.cs.wisc.edu/~remzi/OSTEP/threads-cv.pdf",
      },
      {
        title: "Operating Systems: Three Easy Pieces, chapter 31, Semaphores (PDF)",
        url: "https://pages.cs.wisc.edu/~remzi/OSTEP/threads-sema.pdf",
      },
      {
        title:
          "Operating Systems: Three Easy Pieces, chapter 32, Common Concurrency Problems (PDF)",
        url: "https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf",
      },
      {
        title: "Python library: threading",
        url: "https://docs.python.org/3/library/threading.html",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "mutex-or-semaphore",
        title: "Mutex or semaphore",
        statement: "Tell a mutex from a counting semaphore and give one use for each.",
        opening:
          '"A print shop has seven printers shared by many threads, and one job-number counter that every job reads and then increments to number its output. What protects each, and why not the same thing for both?"',
        level4:
          '"The counter needs a mutex: the read and the increment must happen as one step, or two jobs get the same number. The printers need a counting semaphore that starts at seven: each job acquires a permit before it prints and releases it after, so at most seven print at once and the eighth waits. A semaphore of one would work like a mutex for the counter, but a mutex of seven makes no sense, because a mutex has no count. I would use a bounded semaphore, so a bug that releases twice raises an error instead of quietly letting an eighth job in, and I would release in a finally block. The semaphore only says how many; it does not say which printer, so a job still needs a free list, guarded by a mutex, to pick one."',
        belowLevel4:
          "The player treats the two as interchangeable, or cannot give a use for a count above one.",
      },
      {
        id: "condition-wait",
        title: "Waiting on a condition",
        statement:
          "Explain that waiting on a condition variable releases the lock, and that the condition must be rechecked in a loop.",
        opening:
          '"A matching thread must sleep until the order book holds at least one buy and one sell. Write the wait, and tell me what happens to the lock while it sleeps."',
        level4:
          '"With the lock held: while there is no buy or no sell, wait on the condition. The wait releases the lock while the thread sleeps, so the threads that add orders can get in, and it takes the lock back before it returns. Whoever adds an order notifies under the same lock. The check must be a loop, not an if, because waking only means something changed: another matcher may have taken the orders between the notify and this thread getting the lock back, notify_all wakes everyone for one change, and wake-ups can be spurious. The loop costs nothing when the condition holds. If I used an if, the bug would pass most tests, because it needs a second thread to get in at exactly the wrong moment."',
        belowLevel4:
          'The player says the lock is kept while waiting, or uses "if" because "the notify means it is ready".',
        followUps: [
          {
            when: 'The player writes "if" around the wait.',
            ask: '"Two matchers are asleep, one sell arrives, and the adder calls notify_all. What does the second matcher do when it gets the lock?"',
          },
        ],
      },
      {
        id: "use-a-queue",
        title: "Use a queue",
        statement:
          "Prefer a thread-safe queue to hand-written locking for a producer and a consumer.",
        opening:
          '"A logging library has application threads that emit lines and one thread that writes them to disk. How do you connect them, and what happens when the disk is slow?"',
        level4:
          '"A `queue.Queue` between them. The application threads put, and the writer gets, blocking while it is empty, so it uses no CPU when there is nothing to write. The queue does the lock and the loop around each wait for me, which is exactly the code people get wrong by hand. When the disk is slow the queue grows, so I give it a maxsize and choose what happens when it is full: block the caller, which slows the application down, or put with no wait and drop lines and count the drops, which is what most logging should do. For shutdown I put one sentinel value per writer thread. Hand-written locking is only worth it for a rule the queue cannot express, such as waiting for a full batch."',
        belowLevel4:
          "The player builds a list with a lock and a polling loop, or leaves the queue unbounded with no word about a slow consumer.",
      },
      {
        id: "four-conditions",
        title: "Four conditions",
        statement: "State the four conditions that must all hold for a deadlock.",
        opening:
          '"Nine diners sit round a table with one fork between each pair, and each picks up the left fork and then the right. Which of the four deadlock conditions hold, and which would you break?"',
        level4:
          '"All four can hold. Mutual exclusion: a fork is held by one diner at a time. Hold and wait: a diner holds the left fork while waiting for the right. No preemption: nobody takes a fork from another diner. Circular wait: if all nine pick up their left fork together, each waits for the neighbour on the right, round the table. All four must hold, so breaking any one prevents the deadlock. The cheapest to break is the circular wait: number the forks and have every diner pick up the lower-numbered fork first, so one diner reaches for the right fork first and the cycle cannot close. I would not call it livelock: deadlocked diners sit still, while livelocked ones keep putting forks down and picking them up without eating."',
        belowLevel4:
          "The player names two or three of the conditions, or calls any long wait a deadlock.",
      },
      {
        id: "wait-for-graph",
        title: "Wait-for graph",
        statement: "Build a wait-for graph and find the cycle.",
        opening:
          '"In a thread dump, worker Q holds the invoice lock and wants the ledger lock, R holds the ledger lock and wants the tax lock, and S holds the tax lock and is running. Draw the wait-for graph. Is anyone deadlocked?"',
        level4:
          '"An arrow goes from each blocked thread to the thread that holds what it wants: Q to R, because R holds the ledger lock, and R to S, because S holds the tax lock. S waits for nothing. That is a chain, not a cycle, so nobody is deadlocked: S finishes and releases tax, R gets it and finishes, then Q. If S were waiting for the invoice lock, the arrow S to Q would close a cycle of three, and all three would be stuck for good, along with any thread waiting on one of them. To find a cycle in a large dump I follow arrows from any blocked thread until I either reach a running thread or come back to one I have seen. Each thread waits for at most one thing, so each has at most one outgoing arrow, and that walk takes one pass."',
        belowLevel4:
          "The player draws arrows to locks without saying who holds them, or calls any thread that waits deadlocked.",
      },
      {
        id: "prevention",
        title: "Prevent deadlock",
        statement:
          "Prevent deadlock by acquiring locks in one global order, or with a timeout and a retry.",
        opening:
          '"Users can merge any two of their playlists, and a merge locks both. How do you stop two merges from deadlocking?"',
        level4:
          '"Two merges of the same pair in opposite directions are the classic opposite-order deadlock. I would take the two locks in one global order, the lower playlist ID first, whatever the direction of the merge. Then no cycle can form, and it costs nothing at run time. If the code that takes the locks is spread out and an order is hard to enforce, the fallback is to try the second lock with a timeout, and on failure release the first, wait a random time and retry. That breaks no preemption instead of circular wait. The random wait matters: two merges that back off and retry in step can fail forever without blocking, which is livelock. The edge case is a merge of a playlist with itself, which must take its one lock once, because a plain lock taken twice by one thread waits for itself."',
        belowLevel4:
          'The player adds sleeps between the two locks, or suggests "detect it and restart the server".',
      },
    ],
  },

  drills: [
    {
      id: "semaphore-counter",
      type: "trace",
      title: "Five downloads, three permits",
      subskills: ["mutex-or-semaphore"],
      prompt: [
        "Downloads are guarded by `threading.BoundedSemaphore(3)`. Each download acquires a permit before it starts and releases it when it ends. A bounded semaphore raises `ValueError` if a release would push its count above the starting value.",
        "Five downloads, J, K, L, M and N, run in the order given. After each event, give the semaphore's count, once any waiting download that can go ahead has taken its permit, and say who is downloading.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "count", label: "Count afterwards", marking: "exact" },
          { id: "state", label: "Downloading, and waiting", marking: "judged" },
        ],
        rows: [
          {
            prompt: "J acquires.",
            cells: { count: "2", state: "J downloads." },
            calc: { count: "3 - 1" },
          },
          {
            prompt: "K acquires, then L acquires.",
            cells: { count: "0", state: "J, K and L download." },
            calc: { count: "3 - 1 - 1 - 1" },
          },
          {
            prompt: "M calls acquire.",
            cells: { count: "0", state: "M blocks. J, K and L download." },
            calc: { count: "3 - 3" },
          },
          {
            prompt: "K finishes and releases.",
            cells: {
              count: "0",
              state: "The release wakes M, which takes the permit. J, L and M download.",
            },
            calc: { count: "0 + 1 - 1" },
          },
          {
            prompt: "N calls acquire, then J finishes and releases.",
            cells: { count: "0", state: "N waits, then takes J's permit. L, M and N download." },
            calc: { count: "0 + 1 - 1" },
          },
          {
            prompt: "L finishes and releases.",
            cells: { count: "1", state: "M and N download." },
            calc: { count: "0 + 1" },
          },
          {
            prompt: "M finishes, and a bug makes it release twice.",
            cells: {
              count: "3",
              state:
                "No error yet: the count reaches 3, the starting value, while N still holds a permit.",
            },
            calc: { count: "1 + 1 + 1", state: "1 + 1 + 1" },
          },
          {
            prompt: "N finishes and releases.",
            cells: {
              count: "3",
              state:
                "`ValueError`. The error surfaces in N, the innocent caller, not in M, where the bug is.",
            },
            calc: { count: "3" },
          },
          {
            prompt:
              "The same run with a plain `threading.Semaphore(3)`: the count after N releases.",
            cells: {
              count: "4",
              state: "No error, and from now on four downloads can run at once.",
            },
            calc: { count: "3 + 1" },
          },
          {
            prompt: "If a mutex guarded the downloads instead, how many could run at once?",
            cells: { count: "1", state: "A mutex has no count: one holder at a time." },
            calc: { count: "1" },
          },
        ],
      },
    },
    {
      id: "buffer-schedule",
      type: "trace",
      title: "A buffer of two, one producer, two consumers",
      subskills: ["condition-wait", "use-a-queue"],
      prompt: [
        "Producer P and consumers C1 and C2 share a bounded buffer that holds 2 items, such as a `queue.Queue(maxsize=2)`. `get` waits while the buffer is empty and `put` waits while it is full, each in a `while` loop. Each change to the buffer wakes one thread waiting for the other kind of change. A woken thread does nothing until the schedule says it runs, and then it rechecks.",
        "Follow the schedule. After each event, give the number of items in the buffer, and say what the thread did and who is waiting.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "items", label: "Items afterwards", marking: "exact" },
          { id: "what", label: "What happened, and who waits", marking: "judged" },
        ],
        rows: [
          {
            prompt: "C1 calls get.",
            cells: { items: "0", what: "The buffer is empty, so C1 waits and releases the lock." },
            calc: { items: "0" },
          },
          {
            prompt: "P puts a.",
            cells: { items: "1", what: "The buffer holds a. C1 is woken but has not run yet." },
            calc: { items: "0 + 1" },
          },
          {
            prompt: "P puts b.",
            cells: {
              items: "2",
              what: "The buffer holds a and b. No thread is asleep: C1 has been woken but has not run yet.",
            },
            calc: { items: "1 + 1" },
          },
          {
            prompt: "P puts c.",
            cells: { items: "2", what: "The buffer is full, so P waits." },
            calc: { items: "2" },
          },
          {
            prompt: "C2 calls get.",
            cells: {
              items: "1",
              what: "C2 takes a, the oldest item, and wakes P. The buffer holds b.",
            },
            calc: { items: "2 - 1" },
          },
          {
            prompt: "C1 runs.",
            cells: {
              items: "0",
              what: "C1 rechecks, finds b and takes it. It asked first but got the second item.",
            },
            calc: { items: "1 - 1" },
          },
          {
            prompt: "P runs.",
            cells: { items: "1", what: "P rechecks, finds room, and puts c." },
            calc: { items: "0 + 1" },
          },
          {
            prompt: "C2 calls get, then C1 calls get.",
            cells: { items: "0", what: "C2 takes c. The buffer is empty, so C1 waits again." },
            calc: { items: "1 - 1" },
          },
        ],
      },
    },
    {
      id: "if-or-while",
      type: "predict",
      title: "An if where a while belongs",
      subskills: ["condition-wait"],
      prompt: [
        "Consumers share a list `items` and a `threading.Condition` called `cond`. Version one waits with `if not items: cond.wait()`; version two with `while not items: cond.wait()`. After the wait, each takes `items.pop(0)`.",
        "For each schedule, say whether each version works, and what happens.",
      ],
      table: {
        promptLabel: "Schedule",
        columns: [
          { id: "if", label: "With if", marking: "choice", options: ["Works", "Fails"] },
          { id: "while", label: "With while", marking: "choice", options: ["Works", "Fails"] },
          { id: "what", label: "What happens", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "C1 waits on an empty list. The producer appends one item and calls `notify()`. Before C1 gets the lock back, consumer C2 arrives, finds the item and takes it. Then C1 runs.",
            cells: {
              if: "Fails",
              while: "Works",
              what: "With `if`, C1 does not look again and pops from an empty list: `IndexError`. With `while`, it sees the list is empty and waits again.",
            },
          },
          {
            prompt: "C1 and C2 both wait. The producer appends one item and calls `notify_all()`.",
            cells: {
              if: "Fails",
              while: "Works",
              what: "Both wake. Whichever gets the lock second finds the list empty: with `if` it raises `IndexError`, with `while` it waits again.",
            },
          },
          {
            prompt:
              "Only C1 waits. The producer appends one item and calls `notify()`, and no other thread runs before C1.",
            cells: {
              if: "Works",
              while: "Works",
              what: "C1 takes the item either way. This is the schedule most tests produce, which is why the `if` bug survives them.",
            },
          },
          {
            prompt: "While C1 is inside `cond.wait()`, the producer runs `with cond:` to append.",
            cells: {
              if: "Works",
              while: "Works",
              what: "The producer gets the lock at once, because waiting released it.",
            },
          },
          {
            prompt: "C1 calls `cond.wait()` without first entering `with cond:`.",
            cells: {
              if: "Fails",
              while: "Fails",
              what: "`RuntimeError`: a thread must hold the lock to wait, so that the check and the wait cannot be split by another thread.",
            },
          },
        ],
      },
    },
    {
      id: "queue-or-hand-rolled",
      type: "predict",
      title: "A hand-made buffer against a queue",
      subskills: ["use-a-queue"],
      prompt: [
        "Request threads hand image jobs to worker threads in one Python process. Version one is a list guarded by a lock, which workers check, and if it is empty they sleep 200 ms and check again. Version two is `queue.Queue(maxsize=500)`.",
        "For each situation, say what each version does.",
      ],
      table: {
        promptLabel: "Situation",
        columns: [
          { id: "hand", label: "List, lock and sleep", marking: "judged" },
          { id: "queue", label: "queue.Queue(maxsize=500)", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A job arrives while every worker is asleep.",
            cells: {
              hand: "It waits up to 200 ms for a worker to wake and look.",
              queue: "A worker blocked in `get` wakes at once.",
            },
            calc: { hand: "200" },
          },
          {
            prompt: "No jobs arrive for an hour.",
            cells: {
              hand: "Each worker wakes 5 times a second to find nothing: 18,000 empty checks each.",
              queue: "The workers sleep in `get` and use no CPU.",
            },
            calc: { hand: ["1000 / 200", "60 * 60 * 1000 / 200"] },
          },
          {
            prompt: "Jobs arrive faster than the workers finish them, for an hour.",
            cells: {
              hand: "The list grows without limit, and memory with it.",
              queue:
                "Once 500 jobs wait, `put` blocks, which slows the request threads: back-pressure.",
            },
            calc: { queue: "500" },
          },
          {
            prompt:
              "A new developer adds a second kind of worker and writes `if jobs: job = jobs.pop(0)` without taking the lock.",
            cells: {
              hand: "Two workers can both see one job and both pop: one gets `IndexError`. The rule lives in every caller.",
              queue: "Nothing to get wrong: `get` does the check and the take under one lock.",
            },
          },
          {
            prompt: "The service shuts down and the workers must stop.",
            cells: {
              hand: "A stop flag that each worker notices only on its next wake.",
              queue:
                "Put one sentinel, such as `None`, per worker; each worker stops when it gets one.",
            },
          },
        ],
      },
    },
    {
      id: "opposite-trades",
      type: "trace",
      title: "Two trades in opposite directions",
      subskills: ["four-conditions", "wait-for-graph", "prevention"],
      prompt: [
        "In a game, Ada holds 60 gems and Bo holds 25. Each player's inventory has its own lock. Trade T1 gives 6 gems from Ada to Bo, and trade T2 gives 11 gems from Bo to Ada. A trade locks the giver's inventory, then the receiver's, moves the gems, then releases both.",
        "Rows 1 to 4 run with plain locks. Rows 5 to 8 continue from row 4 with one change: each trade asks for its second lock with a 1 s timeout, and when it times out it releases what it holds, waits a random time and starts again. For each event, say who is blocked, and give the wait-for edges or the gems afterwards.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          {
            id: "blocked",
            label: "Blocked",
            marking: "choice",
            options: ["No one", "T1", "T2", "Both"],
          },
          { id: "after", label: "Edges or gems afterwards", marking: "judged" },
        ],
        rows: [
          {
            prompt: "1. T1 locks Ada's inventory.",
            cells: { blocked: "No one", after: "No edges." },
          },
          {
            prompt: "2. T2 locks Bo's inventory.",
            cells: { blocked: "No one", after: "No edges. Each trade holds one lock." },
          },
          {
            prompt: "3. T1 asks for Bo's inventory.",
            cells: { blocked: "T1", after: "T1 to T2, because T2 holds Bo's inventory." },
          },
          {
            prompt: "4. T2 asks for Ada's inventory.",
            cells: {
              blocked: "Both",
              after:
                "T1 to T2 and T2 to T1: a cycle. With plain locks this is a deadlock, and Ada and Bo keep 60 and 25 gems for good.",
            },
          },
          {
            prompt:
              "5. With timeouts: T2's 1 s runs out first, so it releases Bo's inventory and starts its random wait.",
            cells: {
              blocked: "No one",
              after:
                "No edges. T1 gets Bo's inventory as soon as it is free. The timeout broke no preemption: T2 gave up a lock it held. Its random wait keeps the two trades from retrying in step.",
            },
          },
          {
            prompt: "6. T1 moves the gems and releases both inventories.",
            cells: { blocked: "No one", after: "No edges. Ada holds 54 gems and Bo holds 31." },
            calc: { after: ["60 - 6", "25 + 6"] },
          },
          {
            prompt: "7. T2's wait ends. It locks Bo's inventory, then Ada's.",
            cells: { blocked: "No one", after: "No edges. T2 holds both locks." },
          },
          {
            prompt: "8. T2 moves the gems and releases both inventories.",
            cells: { blocked: "No one", after: "No edges. Ada holds 65 gems and Bo holds 20." },
            calc: { after: ["54 + 11", "31 - 11"] },
          },
        ],
      },
    },
    {
      id: "does-it-deadlock",
      type: "predict",
      title: "Eight schedules: deadlock or not",
      subskills: ["four-conditions", "wait-for-graph", "prevention"],
      prompt: [
        "Locks are `threading.Lock` objects unless a row says otherwise. A thread that holds a lock keeps it until it finishes, unless a row says it releases it.",
        "For each schedule, say whether the threads deadlock, and why.",
      ],
      table: {
        promptLabel: "Schedule",
        columns: [
          { id: "deadlock", label: "Deadlock", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "T1 takes A then B; T2 takes B then A. T1 takes A and B, finishes and releases both, and only then does T2 start.",
            cells: {
              deadlock: "No",
              why: "The code can deadlock, but this schedule never has both holding one lock each.",
            },
          },
          {
            prompt: "The same code. T1 takes A, T2 takes B, T1 asks for B, T2 asks for A.",
            cells: { deadlock: "Yes", why: "T1 waits for T2 and T2 waits for T1: a cycle." },
          },
          {
            prompt:
              "Both take A then B. T1 takes A, T2 asks for A and waits, T1 takes B and finishes.",
            cells: {
              deadlock: "No",
              why: "T2 waits holding nothing, so the edge T2 to T1 has no partner and T1 finishes.",
            },
          },
          {
            prompt:
              "Four threads: T1 takes A then B, T2 takes B then C, T3 takes C then D, T4 takes D then A. Each takes its first lock, then each asks for its second.",
            cells: {
              deadlock: "Yes",
              why: "T1 to T2, T2 to T3, T3 to T4 and T4 to T1: a cycle of four.",
            },
          },
          {
            prompt:
              "The same four, except T4 takes A then D. T1 takes A, T2 takes B, T3 takes C, then T4 asks for A.",
            cells: {
              deadlock: "No",
              why: "Every thread now follows the order A, B, C, D. T4 waits holding nothing, so T3 takes D and finishes, then T2, then T1, then T4.",
            },
          },
          {
            prompt:
              "T1 takes A then B; T2 takes B then A. Each tries its second lock with a 1 s timeout; on failure it releases its first lock, waits a random time and starts again. T1 takes A, T2 takes B, both ask for their second.",
            cells: {
              deadlock: "No",
              why: "A timeout fires and that thread lets go of what it holds, so the other goes ahead. No preemption no longer holds.",
            },
          },
          {
            prompt:
              "The same, but each starts again at once with no wait, and the scheduler keeps the two exactly in step.",
            cells: {
              deadlock: "No",
              why: "Neither is ever blocked for good, but neither gets both locks: livelock. The random wait is what breaks the step.",
            },
          },
          {
            prompt: "One thread takes lock A, then calls a helper that also takes lock A.",
            cells: {
              deadlock: "Yes",
              why: "A plain lock does not know its holder, so the thread waits for itself: a cycle of one. A `threading.RLock` would let it in.",
            },
          },
        ],
      },
    },
    {
      id: "wait-for-snapshot",
      type: "trace",
      title: "A thread dump of six workers",
      subskills: ["wait-for-graph"],
      prompt: [
        "A thread dump shows six workers and the locks named `cart`, `stock`, `price`, `log` and `users`. A holds `cart` and waits for `stock`. B holds `stock` and waits for `price`. C holds `price` and waits for `log`. D holds `log` and waits for `stock`. E holds `users` and is running. F holds nothing and waits for `cart`.",
        "Build the wait-for graph. For each worker, give the worker it waits for, or nobody, whether it can never finish, and whether it is on the cycle.",
      ],
      table: {
        promptLabel: "Worker",
        columns: [
          { id: "waits-for", label: "Waits for", marking: "exact" },
          { id: "stuck", label: "Never finishes", marking: "choice", options: ["Yes", "No"] },
          { id: "cycle", label: "On the cycle", marking: "choice", options: ["Yes", "No"] },
        ],
        rows: [
          { prompt: "A", cells: { "waits-for": "B", stuck: "Yes", cycle: "No" } },
          { prompt: "B", cells: { "waits-for": "C", stuck: "Yes", cycle: "Yes" } },
          { prompt: "C", cells: { "waits-for": "D", stuck: "Yes", cycle: "Yes" } },
          { prompt: "D", cells: { "waits-for": "B", stuck: "Yes", cycle: "Yes" } },
          { prompt: "E", cells: { "waits-for": "nobody", stuck: "No", cycle: "No" } },
          { prompt: "F", cells: { "waits-for": "A", stuck: "Yes", cycle: "No" } },
        ],
      },
    },
    {
      id: "which-condition",
      type: "predict",
      title: "Which condition each fix removes",
      subskills: ["four-conditions", "prevention"],
      prompt: [
        "Use the four conditions as Operating Systems: Three Easy Pieces, chapter 32, names them.",
        "For each change, name the deadlock condition it removes, or none, and why.",
      ],
      table: {
        promptLabel: "Change",
        columns: [
          {
            id: "condition",
            label: "Removes",
            marking: "choice",
            options: [
              "Mutual exclusion",
              "Hold and wait",
              "No preemption",
              "Circular wait",
              "None",
            ],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Every thread takes locks in one global order.",
            cells: {
              condition: "Circular wait",
              why: "Waits only point from lower locks to higher ones, so no arrow can lead back.",
            },
          },
          {
            prompt:
              "A thread that cannot get its second lock within a timeout releases its first and retries after a random wait.",
            cells: {
              condition: "No preemption",
              why: "The thread gives up a lock it holds rather than keep it until it finishes.",
            },
            accept: { condition: ["Hold and wait"] },
          },
          {
            prompt:
              "A thread takes a single gate lock, then every lock it needs, then releases the gate.",
            cells: {
              condition: "Hold and wait",
              why: "Taking all the locks happens as one step, so no thread holds some while waiting for the rest.",
            },
          },
          {
            prompt:
              "A shared counter is updated with an atomic compare-and-swap, an instruction that writes a new value only if nobody changed the old one, instead of a lock.",
            cells: {
              condition: "Mutual exclusion",
              why: "No thread ever holds anything exclusively, so nobody can wait on it.",
            },
          },
          {
            prompt: "The pool of worker threads is doubled.",
            cells: {
              condition: "None",
              why: "More threads holding and waiting add more chances for a cycle, not fewer.",
            },
          },
          {
            prompt: "Each job lists every lock it will need and takes them all before it starts.",
            cells: {
              condition: "Hold and wait",
              why: "A job never holds one lock while it waits for another.",
            },
          },
        ],
      },
    },
    {
      id: "ten-callers",
      type: "implement",
      title: "At most ten callers of a function",
      subskills: ["mutex-or-semaphore", "prevention"],
      prompt: [
        "`render_pdf(doc)` runs on many threads in one Python process. The PDF engine crashes if more than ten renders run at once.",
        "Make sure at most ten run at a time. A caller that has waited 2 s without a slot must give up with an error. Write each part, and why.",
      ],
      answer: {
        promptLabel: "Part",
        columns: [
          { id: "code", label: "Code", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The guard",
            cells: {
              code: "`slots = threading.BoundedSemaphore(10)`, created once at module level",
              why: "A semaphore counts ten permits; a lock would admit one. One shared object, or each call would get its own ten.",
            },
          },
          {
            prompt: "Taking a slot",
            cells: {
              code: "`if not slots.acquire(timeout=2): raise Busy()`",
              why: "`acquire` with a timeout returns `False` instead of waiting for ever.",
            },
          },
          {
            prompt: "Doing the work and giving the slot back",
            cells: {
              code: "`try:` render, then `finally: slots.release()`",
              why: "The permit comes back even when the render raises. Without the `finally`, each failure loses a slot for good.",
            },
          },
          {
            prompt: "The eleventh caller",
            cells: {
              code: "Blocks in `acquire` until one of the ten releases, or for 2 s",
              why: "That wait is the limit working, and the timeout bounds it.",
            },
          },
          {
            prompt: "Why bounded",
            cells: {
              code: "`BoundedSemaphore`, not `Semaphore`",
              why: "A stray extra release raises `ValueError` instead of quietly raising the limit to eleven.",
            },
          },
          {
            prompt: "In words: which renders can this guard not limit?",
            cells: {
              code: "Renders in other processes or on other servers",
              why: "The count lives in one process's memory. A limit across machines needs a shared counter, which SD-M6.1 covers.",
            },
          },
        ],
      },
      markingNotes: [
        "`with slots:` alone is marked down on the taking row: it waits with no timeout, so the 2 s rule is lost.",
        "A plain `Semaphore(10)` passes subskill 1 but is marked down on the bounded row.",
        "A `Lock` or a counter checked with `if count < 10` fails subskill 1: the check and the increment can be split by another thread.",
        "Releasing outside `finally` fails the work row.",
      ],
    },
    {
      id: "pick-the-primitive",
      type: "trigger",
      title: "Eight unlabelled requirements",
      subskills: ["mutex-or-semaphore", "condition-wait", "use-a-queue", "prevention"],
      prompt: [
        "Each requirement is shown without a label.",
        "Name the tool it calls for, a lock, a semaphore, a condition variable, a queue or something else, and the words that decided it.",
      ],
      statements: [
        {
          text: "The label printer driver misbehaves when more than six jobs talk to it, so allow at most six at once.",
          answer: "A counting semaphore of six",
          subconcept: "system-design.concurrency.synchronisation-primitives",
          why: '"At most six at once" is a count of holders, which is what a semaphore keeps.',
        },
        {
          text: "Uploads arrive on request threads, and one thread scans each file for viruses: a producer and consumer inside one process.",
          answer: "A thread-safe queue",
          subconcept: "system-design.concurrency.synchronisation-primitives",
          why: '"Producer and consumer" in one process: `queue.Queue` does the locking and waiting.',
        },
        {
          text: "A producer and consumer share a batch, and the consumer must sleep until at least 50 rows have arrived, then take them all.",
          answer: "A condition variable, waiting in a loop until there are 50 rows",
          subconcept: "system-design.concurrency.synchronisation-primitives",
          why: "A queue wakes a consumer per item; waiting for a custom condition needs a condition variable.",
        },
        {
          text: "Since the second cache was added, the service hangs under load: requests stop finishing, CPU sits near zero, and nothing is logged.",
          answer: "A deadlock: find the cycle, then fix the lock order",
          subconcept: "system-design.concurrency.synchronisation-primitives",
          why: '"Hangs under load" with idle CPU means threads are blocked, not busy. A thread dump shows who waits for whom.',
        },
        {
          text: "Two nightly jobs each lock a table. On bad nights both stop for good, and each is waiting for the other.",
          answer: "A deadlock: find the cycle, then fix the lock order",
          subconcept: "system-design.concurrency.synchronisation-primitives",
          why: '"Each is waiting for the other" is a cycle of two in the wait-for graph. One global order for the locks prevents it.',
        },
        {
          text: "The in-memory tally of likes on each photo is right in every test, but wrong only under load, where it ends up below the number of likes in the log.",
          answer: "A lock around the read, add and write",
          subconcept: "system-design.processes-and-threads.race-conditions-and-mutual-exclusion",
          why: '"Wrong only under load", always short, is a lost update between threads, which SD-G3.2 covers.',
        },
        {
          text: "Set a limit per user of 100 requests a minute, counted across all our servers.",
          answer: "A rate limiter",
          subconcept: "system-design.infrastructure-components.rate-limiter-and-distributed-cache",
          why: '"Limit per user" over time and across servers is a rate, not a count of calls in one process, which SD-M6.1 covers.',
        },
        {
          text: "Only one person can book it: two fans who click the last seat at the same moment must not both get it.",
          answer:
            "Contention handled where the data lives, such as a database lock or a conditional write",
          subconcept: "system-design.correctness-patterns.dealing-with-contention",
          why: "The fans reach different servers, so an in-process lock cannot see both, which SD-M3.1 covers.",
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "threads", type: "lanes" },
      { id: "waits", type: "graph" },
    ],
    presets: [
      {
        id: "A",
        label: "Three threads, three locks, a cycle",
        steps: [
          {
            caption:
              "T1 takes A then B, T2 takes B then C, and T3 takes C then A. All locks are free.",
            views: [
              lockLanes([], [idle, idle, idle], "free", "free", "free"),
              waits(threeThreads, []),
            ],
          },
          {
            caption: "T1 takes lock A.",
            views: [
              lockLanes(aCycle.slice(0, 1), [["A", "nothing"], idle, idle], "T1", "free", "free"),
              waits(threeThreads, [], { T1: "active" }),
            ],
          },
          {
            caption: "T2 takes lock B.",
            views: [
              lockLanes(
                aCycle.slice(0, 2),
                [["A", "nothing"], ["B", "nothing"], idle],
                "T1",
                "T2",
                "free",
              ),
              waits(threeThreads, [], { T2: "active" }),
            ],
          },
          {
            caption: "T3 takes lock C. Each thread holds one lock.",
            views: [
              lockLanes(
                aCycle.slice(0, 3),
                [
                  ["A", "nothing"],
                  ["B", "nothing"],
                  ["C", "nothing"],
                ],
                "T1",
                "T2",
                "T3",
              ),
              waits(threeThreads, [], { T3: "active" }),
            ],
          },
          {
            caption: "T1 asks for B, which T2 holds, so the graph gains T1 to T2.",
            ask: {
              kind: "choice",
              prompt: "T1 now asks for B. Is that a deadlock?",
              options: ["Yes", "No"],
              answer: "No",
            },
            views: [
              lockLanes(
                aCycle.slice(0, 4),
                [
                  ["A", "B"],
                  ["B", "nothing"],
                  ["C", "nothing"],
                ],
                "T1",
                "T2",
                "T3",
              ),
              waits(threeThreads, [["T1", "T2"]], { T1: "dim" }),
            ],
          },
          {
            caption: "T2 asks for C, which T3 holds, so the graph gains T2 to T3.",
            views: [
              lockLanes(
                aCycle.slice(0, 5),
                [
                  ["A", "B"],
                  ["B", "C"],
                  ["C", "nothing"],
                ],
                "T1",
                "T2",
                "T3",
              ),
              waits(
                threeThreads,
                [
                  ["T1", "T2"],
                  ["T2", "T3"],
                ],
                { T1: "dim", T2: "dim" },
              ),
            ],
          },
          {
            caption: "T3 asks for A, which T1 holds. The cycle closes, and no thread can move.",
            ask: {
              kind: "value",
              prompt: "T3 now asks for A. What happens to the graph?",
              answer: "It gains T3 to T1, which closes the cycle.",
            },
            views: [
              lockLanes(
                aCycle,
                [
                  ["A", "B"],
                  ["B", "C"],
                  ["C", "A"],
                ],
                "T1",
                "T2",
                "T3",
              ),
              waits(
                threeThreads,
                [
                  ["T1", "T2"],
                  ["T2", "T3"],
                  ["T3", "T1"],
                ],
                { T1: "found", T2: "found", T3: "found" },
              ),
            ],
          },
        ],
        switches: [
          {
            id: "one-order",
            label: "T3 takes A before C, so all follow A, B, C",
            steps: [
              {
                caption: "T1 takes A then B, T2 takes B then C, and T3 now takes A then C.",
                views: [
                  lockLanes([], [idle, idle, idle], "free", "free", "free"),
                  waits(threeThreads, []),
                ],
              },
              {
                caption: "T1 takes lock A.",
                views: [
                  lockLanes(
                    aOrdered.slice(0, 1),
                    [["A", "nothing"], idle, idle],
                    "T1",
                    "free",
                    "free",
                  ),
                  waits(threeThreads, [], { T1: "active" }),
                ],
              },
              {
                caption: "T2 takes lock B.",
                views: [
                  lockLanes(
                    aOrdered.slice(0, 2),
                    [["A", "nothing"], ["B", "nothing"], idle],
                    "T1",
                    "T2",
                    "free",
                  ),
                  waits(threeThreads, [], { T2: "active" }),
                ],
              },
              {
                caption: "T3 asks for A first, and waits holding nothing.",
                ask: {
                  kind: "value",
                  prompt:
                    "T3 now asks for A, which T1 holds. Afterwards, can any thread be waiting for T3?",
                  answer: "No. T3 holds no lock, so no arrow can point at it.",
                },
                views: [
                  lockLanes(
                    aOrdered.slice(0, 3),
                    [
                      ["A", "nothing"],
                      ["B", "nothing"],
                      ["nothing", "A"],
                    ],
                    "T1",
                    "T2",
                    "free",
                  ),
                  waits(threeThreads, [["T3", "T1"]], { T3: "dim" }),
                ],
              },
              {
                caption: "T2 takes lock C, which is still free.",
                views: [
                  lockLanes(
                    aOrdered.slice(0, 4),
                    [
                      ["A", "nothing"],
                      ["B, C", "nothing"],
                      ["nothing", "A"],
                    ],
                    "T1",
                    "T2",
                    "T2",
                  ),
                  waits(threeThreads, [["T3", "T1"]], { T2: "active", T3: "dim" }),
                ],
              },
              {
                caption: "T1 asks for B, which T2 holds.",
                views: [
                  lockLanes(
                    aOrdered.slice(0, 5),
                    [
                      ["A", "B"],
                      ["B, C", "nothing"],
                      ["nothing", "A"],
                    ],
                    "T1",
                    "T2",
                    "T2",
                  ),
                  waits(
                    threeThreads,
                    [
                      ["T3", "T1"],
                      ["T1", "T2"],
                    ],
                    { T1: "dim", T3: "dim" },
                  ),
                ],
              },
              {
                caption: "T2 finishes and releases B and C, so T1's arrow goes.",
                views: [
                  lockLanes(
                    aOrdered.slice(0, 6),
                    [
                      ["A", "B"],
                      ["nothing", "nothing"],
                      ["nothing", "A"],
                    ],
                    "T1",
                    "free",
                    "free",
                  ),
                  waits(threeThreads, [["T3", "T1"]], { T2: "done", T3: "dim" }),
                ],
              },
              {
                caption: "T1 takes lock B.",
                views: [
                  lockLanes(
                    aOrdered.slice(0, 7),
                    [
                      ["A, B", "nothing"],
                      ["nothing", "nothing"],
                      ["nothing", "A"],
                    ],
                    "T1",
                    "T1",
                    "free",
                  ),
                  waits(threeThreads, [["T3", "T1"]], { T1: "active", T2: "done", T3: "dim" }),
                ],
              },
              {
                caption: "T1 finishes and releases A and B, so T3's arrow goes.",
                views: [
                  lockLanes(
                    aOrdered.slice(0, 8),
                    [idle, idle, ["nothing", "A"]],
                    "free",
                    "free",
                    "free",
                  ),
                  waits(threeThreads, [], { T1: "done", T2: "done" }),
                ],
              },
              {
                caption: "T3 takes lock A.",
                views: [
                  lockLanes(
                    aOrdered.slice(0, 9),
                    [idle, idle, ["A", "nothing"]],
                    "T3",
                    "free",
                    "free",
                  ),
                  waits(threeThreads, [], { T1: "done", T2: "done", T3: "active" }),
                ],
              },
              {
                caption: "T3 takes lock C.",
                views: [
                  lockLanes(
                    aOrdered.slice(0, 10),
                    [idle, idle, ["A, C", "nothing"]],
                    "T3",
                    "free",
                    "T3",
                  ),
                  waits(threeThreads, [], { T1: "done", T2: "done", T3: "active" }),
                ],
              },
              {
                caption: "T3 finishes. The graph never held a cycle.",
                views: [
                  lockLanes(aOrdered, [idle, idle, idle], "free", "free", "free"),
                  waits(threeThreads, [], { T1: "done", T2: "done", T3: "done" }),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "A buffer of one, two producers, one consumer",
        steps: [
          {
            caption:
              "The buffer holds one item. Each change wakes one waiter, which runs only when its turn comes and then rechecks in a `while` loop.",
            views: [bufferLanes([], "ready", "ready", "ready", "empty"), waits(bufferNodes, [])],
          },
          {
            caption: "C finds the buffer empty and waits, giving up the lock.",
            views: [
              bufferLanes(bSteps.slice(0, 1), "ready", "ready", "waiting", "empty"),
              waits(bufferNodes, [["C", "not empty"]], { C: "dim" }),
            ],
          },
          {
            caption: "P1 puts x and wakes C, which has not run yet.",
            ask: {
              kind: "choice",
              prompt: "P1 now puts x and wakes C. Does C hold the lock as soon as it is woken?",
              options: ["Yes", "No"],
              answer: "No",
            },
            views: [
              bufferLanes(bSteps.slice(0, 2), "ready", "ready", "woken", "x"),
              waits(bufferNodes, [], { P1: "active" }),
            ],
          },
          {
            caption: "P2 finds the buffer full and waits.",
            views: [
              bufferLanes(bSteps.slice(0, 3), "ready", "waiting", "woken", "x"),
              waits(bufferNodes, [["P2", "not full"]], { P2: "dim" }),
            ],
          },
          {
            caption: "C runs, rechecks, takes x and wakes P2.",
            views: [
              bufferLanes(bSteps.slice(0, 4), "ready", "woken", "ready", "empty"),
              waits(bufferNodes, [], { C: "active" }),
            ],
          },
          {
            caption: "P1 gets in before P2 runs, and puts z.",
            views: [
              bufferLanes(bSteps.slice(0, 5), "ready", "woken", "ready", "z"),
              waits(bufferNodes, [], { P1: "active" }),
            ],
          },
          {
            caption: "P2 runs, rechecks, finds the buffer full again, and waits again.",
            ask: {
              kind: "value",
              prompt:
                "P2 was woken because there was room, and now it runs. What does it find, and what does it do?",
              answer: "A full buffer, because P1 used the room first, so it waits again.",
            },
            views: [
              bufferLanes(bSteps.slice(0, 6), "ready", "waiting", "ready", "z"),
              waits(bufferNodes, [["P2", "not full"]], { P2: "dim" }),
            ],
          },
          {
            caption: "C takes z and wakes P2.",
            views: [
              bufferLanes(bSteps.slice(0, 7), "ready", "woken", "ready", "empty"),
              waits(bufferNodes, [], { C: "active" }),
            ],
          },
          {
            caption: "P2 runs, rechecks, finds room, and puts y.",
            views: [
              bufferLanes(bSteps, "ready", "ready", "ready", "y"),
              waits(bufferNodes, [], { P2: "active" }),
            ],
          },
        ],
        switches: [
          {
            id: "if-not-while",
            label: "Producers check with if instead of while",
            steps: [
              {
                caption:
                  "The same buffer and schedule, but each producer checks for room once, with `if`, before it waits.",
                views: [
                  bufferLanes([], "ready", "ready", "ready", "empty"),
                  waits(bufferNodes, []),
                ],
              },
              {
                caption: "C finds the buffer empty and waits, giving up the lock.",
                views: [
                  bufferLanes(bIfSteps.slice(0, 1), "ready", "ready", "waiting", "empty"),
                  waits(bufferNodes, [["C", "not empty"]], { C: "dim" }),
                ],
              },
              {
                caption: "P1 puts x and wakes C.",
                views: [
                  bufferLanes(bIfSteps.slice(0, 2), "ready", "ready", "woken", "x"),
                  waits(bufferNodes, [], { P1: "active" }),
                ],
              },
              {
                caption: "P2 finds the buffer full and waits.",
                views: [
                  bufferLanes(bIfSteps.slice(0, 3), "ready", "waiting", "woken", "x"),
                  waits(bufferNodes, [["P2", "not full"]], { P2: "dim" }),
                ],
              },
              {
                caption: "C runs, takes x and wakes P2.",
                views: [
                  bufferLanes(bIfSteps.slice(0, 4), "ready", "woken", "ready", "empty"),
                  waits(bufferNodes, [], { C: "active" }),
                ],
              },
              {
                caption: "P1 gets in first and puts z.",
                views: [
                  bufferLanes(bIfSteps.slice(0, 5), "ready", "woken", "ready", "z"),
                  waits(bufferNodes, [], { P1: "active" }),
                ],
              },
              {
                caption:
                  "P2 runs and does not look again. The buffer now holds two items, one more than it has room for.",
                ask: {
                  kind: "value",
                  prompt: "Why did the tests pass before this schedule?",
                  answer:
                    "In most runs nobody gets in between the wake-up and P2 running, so the room is still there.",
                },
                views: [
                  bufferLanes(bIfSteps, "ready", "ready", "ready", "z, y"),
                  waits(bufferNodes, [], { P2: "found" }),
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  questions: {
    multipleChoice: [
      {
        id: "connection-pool",
        subskill: "mutex-or-semaphore",
        question:
          "A process may hold at most 8 database connections at once, shared by 40 threads. What guards the pool?",
        options: [
          {
            correct: false,
            text: "One mutex around the pool",
            wrongIdea: "A mutex and a semaphore are interchangeable.",
          },
          { correct: true, text: "A counting semaphore that starts at 8" },
          {
            correct: false,
            text: "A semaphore that starts at 1",
            wrongIdea: "A mutex and a semaphore are interchangeable.",
          },
          {
            correct: false,
            text: "Nothing: the database refuses a ninth connection",
            wrongIdea: "Pushes the limit onto another system and turns it into errors.",
          },
        ],
      },
      {
        id: "shared-log",
        subskill: "mutex-or-semaphore",
        question:
          "Many threads append lines to one log file, and no two lines may interleave. What fits best?",
        options: [
          { correct: true, text: "A mutex around each append" },
          {
            correct: false,
            text: "A semaphore of 5, so five threads can write at once",
            wrongIdea: "A mutex and a semaphore are interchangeable.",
          },
          {
            correct: false,
            text: "A condition variable with no lock",
            wrongIdea: "A condition variable works without its lock.",
          },
          {
            correct: false,
            text: "Nothing: each write call is one step",
            wrongIdea: "One call means one indivisible step.",
          },
        ],
      },
      {
        id: "lock-while-waiting",
        subskill: "condition-wait",
        question: "What happens to the lock while a thread waits on a condition variable?",
        options: [
          {
            correct: false,
            text: "It is kept, so no other thread can change the state",
            wrongIdea: "Waiting holds the lock.",
          },
          { correct: true, text: "It is released, and taken back before the wait returns" },
          {
            correct: false,
            text: "It is released for good, and the thread must take it again by hand",
            wrongIdea: "The wait does not take the lock back.",
          },
          {
            correct: false,
            text: "It does not matter, because a woken thread can assume its condition holds",
            wrongIdea: "A woken thread can assume its condition holds.",
          },
        ],
      },
      {
        id: "why-loop",
        subskill: "condition-wait",
        question:
          "A consumer waits for a non-empty list. Why is the check written as a `while` loop rather than an `if`?",
        options: [
          {
            correct: true,
            text: "Another thread may take the item between the wake-up and the consumer getting the lock back, and wake-ups can be spurious.",
          },
          {
            correct: false,
            text: "It is only style: a woken thread can assume its condition holds.",
            wrongIdea: "A woken thread can assume its condition holds.",
          },
          {
            correct: false,
            text: "A notify promises the item is still there, so `if` is enough; the loop guards against typos.",
            wrongIdea: "A woken thread can assume its condition holds.",
          },
          {
            correct: false,
            text: "The loop makes the wait return sooner.",
            wrongIdea: "The loop is about speed.",
          },
        ],
      },
      {
        id: "resize-hand-off",
        subskill: "use-a-queue",
        question:
          "Web handlers pass resize jobs to three worker threads in the same process. What should connect them?",
        options: [
          {
            correct: false,
            text: "A list that the workers check every 250 ms, under a lock",
            wrongIdea: "Polling is as good as blocking.",
          },
          { correct: true, text: "A `queue.Queue` with a `maxsize`" },
          {
            correct: false,
            text: "A list with no lock, since each append is a single call",
            wrongIdea: "One call means one indivisible step.",
          },
          {
            correct: false,
            text: "A message broker on another server",
            wrongIdea: "Uses a building block for many machines inside one process.",
          },
        ],
      },
      {
        id: "why-queue",
        subskill: "use-a-queue",
        question: "Why prefer `queue.Queue` to a list guarded by a lock and a condition variable?",
        options: [
          {
            correct: true,
            text: "It already does the locking and the looped waits, and with a `maxsize` it blocks producers when consumers fall behind.",
          },
          {
            correct: false,
            text: "It uses no lock at all, so it is faster.",
            wrongIdea: "A thread-safe queue is lock-free.",
          },
          {
            correct: false,
            text: "A woken consumer can assume an item is there, which a list cannot promise.",
            wrongIdea: "A woken thread can assume its condition holds.",
          },
          {
            correct: false,
            text: "It shares items between processes on different servers.",
            wrongIdea: "Uses a building block for many machines inside one process.",
          },
        ],
      },
      {
        id: "the-four",
        subskill: "four-conditions",
        question: "Which list gives the conditions that must all hold for a deadlock?",
        options: [
          {
            correct: false,
            text: "Mutual exclusion and circular wait; the other two do not matter",
            wrongIdea: "Two of the four conditions are enough for a deadlock.",
          },
          {
            correct: true,
            text: "Mutual exclusion, hold and wait, no preemption, and circular wait",
          },
          {
            correct: false,
            text: "Mutual exclusion, hold and wait, starvation, and livelock",
            wrongIdea: "Deadlock and livelock are the same thing.",
          },
          {
            correct: false,
            text: "A race condition, a lost update, a shared counter, and load",
            wrongIdea: "Any concurrency bug is a deadlock.",
          },
        ],
      },
      {
        id: "ordered-locks",
        subskill: "four-conditions",
        question:
          "Locks are exclusive, threads hold one lock while waiting for another, and nothing takes a lock away, but every thread takes its locks in one global order. Can they deadlock?",
        options: [
          {
            correct: false,
            text: "Yes: three of the four conditions hold, and two are enough",
            wrongIdea: "Two of the four conditions are enough for a deadlock.",
          },
          { correct: true, text: "No: no cycle of waits can form" },
          {
            correct: false,
            text: "Yes: mutual exclusion and hold and wait are enough on their own",
            wrongIdea: "Two of the four conditions are enough for a deadlock.",
          },
          {
            correct: false,
            text: "Only under heavy load",
            wrongIdea: "Load decides whether a deadlock is possible.",
          },
        ],
      },
      {
        id: "livelock-or-deadlock",
        subskill: "four-conditions",
        question: "What tells livelock from deadlock?",
        options: [
          {
            correct: false,
            text: "Nothing: the two words mean the same",
            wrongIdea: "Deadlock and livelock are the same thing.",
          },
          {
            correct: true,
            text: "Deadlocked threads are blocked and do nothing; livelocked threads keep running and changing state without making progress.",
          },
          {
            correct: false,
            text: "A livelock always clears itself after a timeout, like a deadlock",
            wrongIdea: "Deadlock and livelock are the same thing.",
          },
          {
            correct: false,
            text: "Livelock needs only one thread",
            wrongIdea: "Confuses livelock with a thread that loops on its own.",
          },
        ],
      },
      {
        id: "fan-in-waits",
        subskill: "wait-for-graph",
        question: "G and H both wait for J, and J is running. Who is deadlocked?",
        options: [
          {
            correct: false,
            text: "G, H and J, because they are all involved",
            wrongIdea: "Any thread that waits is deadlocked.",
          },
          { correct: true, text: "Nobody: J finishes, then G and H go ahead" },
          {
            correct: false,
            text: "G and H, because two arrows meet at J",
            wrongIdea: "Arrows that meet make a cycle.",
          },
          {
            correct: false,
            text: "G and H, until the load drops",
            wrongIdea: "Load decides whether a deadlock is possible.",
          },
        ],
      },
      {
        id: "stuck-beyond-cycle",
        subskill: "wait-for-graph",
        question:
          "G waits for H, H waits for J, J waits for H, and K waits for G. Which threads will never finish?",
        options: [
          {
            correct: false,
            text: "H and J only",
            wrongIdea: "Only threads on the cycle are stuck.",
          },
          { correct: true, text: "G, H, J and K" },
          { correct: false, text: "K only", wrongIdea: "Reads the arrows backwards." },
          {
            correct: false,
            text: "None of them: they will keep retrying",
            wrongIdea: "Deadlock and livelock are the same thing.",
          },
        ],
      },
      {
        id: "freezing-transfers",
        subskill: "prevention",
        question:
          "Two kinds of transfer lock the same pair of accounts in opposite orders, and now and then both freeze. Which change prevents it?",
        options: [
          {
            correct: false,
            text: "A short sleep between taking the two locks",
            wrongIdea: "Making a deadlock rarer prevents it.",
          },
          { correct: true, text: "Both take the lock of the lower account number first" },
          {
            correct: false,
            text: "More worker threads",
            wrongIdea: "More threads clear a deadlock.",
          },
          {
            correct: false,
            text: "Retry the second lock in a loop while still holding the first",
            wrongIdea: "Holding while retrying still holds and waits.",
          },
        ],
      },
      {
        id: "retry-in-step",
        subskill: "prevention",
        question:
          "Two threads try for each other's lock with a timeout. On failure each releases its own lock and retries at once. Under load they keep failing but never block. What is this, and what fixes it?",
        options: [
          {
            correct: false,
            text: "A deadlock; fix it with a longer timeout",
            wrongIdea: "Deadlock and livelock are the same thing.",
          },
          { correct: true, text: "Livelock; fix it with a random wait before each retry" },
          {
            correct: false,
            text: "A deadlock; fix it with more threads",
            wrongIdea: "Deadlock and livelock are the same thing.",
          },
          {
            correct: false,
            text: "A race condition; fix it with a lock around the retry",
            wrongIdea: "Any concurrency bug is a race.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "limit",
        fields: [
          {
            id: "primitive",
            label: "Primitive",
            asks: "What enforces the limit, and where it is created.",
            subskills: ["mutex-or-semaphore"],
          },
          {
            id: "placement",
            label: "Acquire and release",
            asks: "Where each download takes and gives back its slot, including on an error.",
            subskills: ["mutex-or-semaphore", "prevention"],
          },
          {
            id: "waiting",
            label: "The eleventh download",
            asks: "What a download does when all slots are taken, and for how long.",
            subskills: ["mutex-or-semaphore", "use-a-queue"],
          },
          {
            id: "scope",
            label: "Scope",
            asks: "What the limit does not cover.",
            subskills: ["mutex-or-semaphore"],
          },
        ],
      },
      {
        id: "buffer",
        fields: [
          {
            id: "states",
            label: "Buffer after each step",
            asks: "One line per step: the items in the buffer.",
            subskills: ["condition-wait", "use-a-queue"],
          },
          {
            id: "waiters",
            label: "Waiting and woken",
            asks: "One line per step: who waits, who is woken, and who rechecks.",
            subskills: ["condition-wait"],
          },
          {
            id: "lesson",
            label: "What it shows",
            asks: "One thing the trace shows about waking and rechecking.",
            subskills: ["condition-wait"],
          },
        ],
      },
      {
        id: "deadlock",
        fields: [
          {
            id: "schedule",
            label: "Schedule",
            asks: "The numbered steps that end in deadlock.",
            subskills: ["four-conditions"],
          },
          {
            id: "graph",
            label: "Wait-for graph",
            asks: "The edges at the end, and the cycle.",
            subskills: ["wait-for-graph"],
          },
          {
            id: "conditions",
            label: "Conditions",
            asks: "How each of the four conditions holds here.",
            subskills: ["four-conditions"],
          },
          {
            id: "fix",
            label: "Fix",
            asks: "The lock order, and the same schedule run again under it.",
            subskills: ["prevention", "wait-for-graph"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "crawler-limit",
        form: "limit",
        prompt:
          "Limit a crawler to ten downloads at a time. The crawler runs 50 download threads in one Python process.",
        judgeLooksFor: [
          "One counting semaphore of ten, bounded, shared by all 50 threads.",
          "Acquire before each download and release in a `finally` or a `with` block.",
          "The eleventh thread blocks until a slot frees, ideally with a timeout.",
          "That the limit covers one process only, and a crawler on several machines needs a shared limit.",
        ],
      },
      {
        id: "buffer-trace",
        form: "buffer",
        prompt:
          "A buffer holds 3 items. Producers P1 and P2 and consumer C use it; `put` waits while it is full and `get` while it is empty, each in a `while` loop. Each change wakes the thread that has waited longest for that change, and a woken thread runs only when the schedule says. Trace this schedule: P1 puts a; P1 puts b; P2 puts c; P2 puts d; P1 puts e; C gets; C gets; P1 runs; P2 runs; C gets.",
        judgeLooksFor: [
          "a, then a b, then a b c.",
          "P2 waits with d, then P1 waits with e.",
          "C takes a and wakes P2; C takes b and wakes P1.",
          "P1 runs first and puts e, then P2 puts d, so the buffer holds c e d.",
          "C's last get takes c, leaving e d.",
          "That d, put first, now sits behind e: being woken first is not running first.",
        ],
      },
      {
        id: "opposite-transfers",
        form: "deadlock",
        prompt:
          "Show the schedule that deadlocks two opposite transfers, then fix it with lock ordering.",
        judgeLooksFor: [
          "Each transfer locks its source account, then the other one.",
          "A schedule where each takes its first lock before either takes its second.",
          "The cycle of two in the wait-for graph.",
          "All four conditions named for this case.",
          "Both transfers taking the lower-numbered account first, and the same schedule shown to finish.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Which primitive did you choose, and why not the one next to it?"',
    '"Show me the loop around your wait, and the schedule that breaks it without the loop."',
    '"Draw the wait-for graph for the worst moment in your design."',
    '"Which deadlock condition does your design remove, and what enforces it?"',
  ],
} satisfies SubconceptInput;
