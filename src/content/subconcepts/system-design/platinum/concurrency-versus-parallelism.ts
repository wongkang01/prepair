// SD-P1.1 Concurrency versus Parallelism, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Entry = { kind: "action"; lane: string; text: string; time: number };
type Var = { name: string; value: string | number };

/** An action on a lane at a time on the lanes' time axis, in ms. */
const at = (time: number, lane: string, text: string): Entry => ({
  kind: "action",
  lane,
  text,
  time,
});

/** A lanes state in ms: one lane per core, an optional waiting lane, and shared state. */
function cores(
  defs: { id: string; label: string; vars: Var[] }[],
  timeline: Entry[],
  shared: Var[],
) {
  return { type: "lanes" as const, lanes: defs, timeUnit: "ms" as const, timeline, shared };
}

const holds = (task: string): Var[] => [{ name: "holds", value: task }];
const queued = (ready: string, finished: string): Var[] => [
  { name: "ready", value: ready },
  { name: "finished", value: finished },
];

// Preset A: P computes 1 ms, waits 3 ms, computes 1 ms. Q computes 2 ms, waits 2 ms, computes
// 1 ms. R computes 2 ms. A task keeps its core until it starts a wait or finishes.

const aOne: Entry[] = [
  at(0, "core1", "P runs"),
  at(1, "net", "P waits until 4 ms"),
  at(1, "core1", "Q runs"),
  at(3, "net", "Q waits until 5 ms"),
  at(3, "core1", "R runs"),
  at(4, "net", "P is ready again"),
  at(5, "core1", "R finishes"),
  at(5, "net", "Q is ready again"),
  at(5, "core1", "P runs"),
  at(6, "core1", "P finishes"),
  at(6, "core1", "Q runs"),
  at(7, "core1", "Q finishes"),
];

function oneCore(n: number, task: string, waiting: string, ready: string, finished: string) {
  return cores(
    [
      { id: "core1", label: "Core 1", vars: holds(task) },
      { id: "net", label: "Waiting on the network", vars: [{ name: "waiting", value: waiting }] },
    ],
    aOne.slice(0, n),
    queued(ready, finished),
  );
}

const aTwo: Entry[] = [
  at(0, "core1", "P runs"),
  at(0, "core2", "Q runs"),
  at(1, "net", "P waits until 4 ms"),
  at(1, "core1", "R runs"),
  at(2, "net", "Q waits until 4 ms"),
  at(2, "core2", "Idle: nothing is ready"),
  at(3, "core1", "R finishes"),
  at(4, "net", "P and Q are ready again"),
  at(4, "core1", "P runs"),
  at(4, "core2", "Q runs"),
  at(5, "core1", "P finishes"),
  at(5, "core2", "Q finishes"),
];

function twoCores(
  n: number,
  one: string,
  two: string,
  waiting: string,
  ready: string,
  finished: string,
) {
  return cores(
    [
      { id: "core1", label: "Core 1", vars: holds(one) },
      { id: "core2", label: "Core 2", vars: holds(two) },
      { id: "net", label: "Waiting on the network", vars: [{ name: "waiting", value: waiting }] },
    ],
    aTwo.slice(0, n),
    queued(ready, finished),
  );
}

// Preset B: two threads of pure-Python work, 10 ms each, on the standard CPython build, which
// swaps the global interpreter lock about every 5 ms.

const bThreads: Entry[] = [
  at(0, "core1", "T1 takes the GIL and runs"),
  at(0, "core2", "T2 waits for the GIL"),
  at(5, "core1", "T1 gives up the GIL"),
  at(5, "core2", "T2 takes the GIL and runs"),
  at(10, "core2", "T2 gives up the GIL"),
  at(10, "core1", "T1 takes the GIL and runs"),
  at(15, "core1", "T1 finishes"),
  at(15, "core2", "T2 takes the GIL and runs"),
  at(20, "core2", "T2 finishes"),
];

function gilThreads(n: number, one: string, two: string, gil: string, done: string) {
  return cores(
    [
      { id: "core1", label: "Core 1", vars: holds(one) },
      { id: "core2", label: "Core 2", vars: holds(two) },
    ],
    bThreads.slice(0, n),
    [
      { name: "GIL held by", value: gil },
      { name: "finished", value: done },
    ],
  );
}

const bProcesses: Entry[] = [
  at(0, "core1", "Process 1 runs with its own interpreter and GIL"),
  at(0, "core2", "Process 2 runs with its own interpreter and GIL"),
  at(10, "core1", "Process 1 finishes"),
  at(10, "core2", "Process 2 finishes"),
];

function gilProcesses(n: number, one: string, two: string, done: string) {
  return cores(
    [
      { id: "core1", label: "Core 1", vars: holds(one) },
      { id: "core2", label: "Core 2", vars: holds(two) },
    ],
    bProcesses.slice(0, n),
    [
      { name: "GILs", value: "one per process" },
      { name: "finished", value: done },
    ],
  );
}

export default {
  id: "system-design.concurrency.concurrency-versus-parallelism",
  code: "SD-P1.1",
  track: "system-design",
  tier: "platinum",
  subtier: 1,
  pattern: "Concurrency",
  name: "Concurrency versus Parallelism",
  summary:
    "Tell work that waits from work that computes, and pick the model that fits: threads or an event loop to overlap waiting, processes to use several cores in Python, and an honest bound on what more cores can buy.",
  buildsOn: ["system-design.processes-and-threads.processes-versus-threads"],
  followedBy: ["system-design.concurrency.synchronisation-primitives"],

  triggers: [
    "waiting on the network",
    "CPU-heavy",
    "use all the cores",
    "many connections at once",
    "should this be multithreaded",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Concurrency is making progress on several tasks over the same stretch of time by taking turns. Parallelism is running at the same instant on several cores. A cook who stirs a sauce while the rice simmers is concurrent; two cooks at two stoves are parallel.",
      },
      {
        kind: "text",
        text: "A task is I/O-bound when most of its time goes on waiting for a disk, a database or the network, and CPU-bound when the processor is busy throughout. Measure before deciding.",
      },
      {
        kind: "text",
        text: "In the standard CPython build, the global interpreter lock (GIL) lets one thread at a time run Python code in a process, and a thread waiting on I/O releases it. So threads or an `asyncio` event loop suit waiting, while CPU-heavy Python needs separate processes, each with its own GIL. Free-threaded builds of Python 3.13 and later drop the GIL, but are not the default.",
      },
      {
        kind: "text",
        text: "If a fraction s of the work must run in order, n cores give a speedup of at most 1 / (s + (1 - s) / n), and no number of cores passes 1 / s.",
      },
      {
        kind: "text",
        text: "Each extra thread costs memory for its stack, time for the operating system to switch threads, and more orders in which things can happen. Why a fixed pool usually beats a thread per task is yours to work out.",
      },
    ],
    links: [],
    references: [
      {
        title: "Python library: threading",
        url: "https://docs.python.org/3/library/threading.html",
      },
      { title: "Python library: asyncio", url: "https://docs.python.org/3/library/asyncio.html" },
      {
        title: "Python library: multiprocessing",
        url: "https://docs.python.org/3/library/multiprocessing.html",
      },
    ],
  },

  rubric: {
    subskills: [
      {
        id: "definitions",
        title: "Concurrent or parallel",
        statement:
          "Define concurrency as making progress on several tasks by interleaving, and parallelism as running at the same instant on several cores.",
        opening:
          '"A barista takes an order, starts the milk steaming, and takes the next order while it heats. Is that concurrency, parallelism, or both? What would make it the other one?"',
        level4:
          '"Concurrency: one barista makes progress on two orders by switching between them, and the steamer does its part without her. Nothing happens at the same instant that needs two baristas. It becomes parallel when a second barista pulls a shot at the same moment the first takes an order. The two ideas answer different questions. Concurrency is how the work is structured, so it can run on one core; parallelism is how it is executed, and it needs several cores. A web server on one core with an event loop is concurrent and not parallel. The edge case is the steamer itself: it runs alongside her, which is like a disk or the network doing work while the CPU does something else, and it is why waiting work gains from concurrency even on one core."',
        belowLevel4:
          'The player uses the two words as synonyms, or says one core "runs several tasks at once".',
      },
      {
        id: "io-or-cpu",
        title: "I/O-bound or CPU-bound",
        statement: "Classify a workload as I/O-bound or CPU-bound.",
        opening:
          '"A thumbnail endpoint takes 900 ms. How would you find out whether it is I/O-bound or CPU-bound, and what would you do in each case?"',
        level4:
          '"I would measure where the time goes, not guess. I compare wall time with CPU time for one request, or watch a core while it runs. If the CPU time is a small part of the 900 ms, the request is waiting, on the storage read or the database, and it is I/O-bound: more requests in flight on the same core will help, through threads or an event loop. If the CPU time is close to the whole 900 ms, it is CPU-bound: only more cores, a faster algorithm or less work will help, and adding threads in Python will not. The ratio also tells me how many requests one core can usefully hold: wall time over CPU time. The edge case is a request that is both, such as a slow read followed by a heavy resize; I treat the two halves separately."',
        belowLevel4: 'The player calls anything slow "CPU-bound", or decides without measuring.',
      },
      {
        id: "python-model",
        title: "The Python model and the GIL",
        statement:
          "Choose threads or an event loop for I/O-bound work and processes for CPU-bound work in Python, and explain the global interpreter lock.",
        opening:
          '"Your Python service parses large XML files with a pure-Python parser and also calls three slow partner APIs per request. Which concurrency model do you use for each part, and why?"',
        level4:
          '"The partner calls are waiting, so I overlap them with an event loop, awaiting all three together, or with a small thread pool. Either way the wait releases the GIL and the calls finish in about the time of the slowest one. The pure-Python parsing is CPU-bound, and in the standard CPython build the GIL lets only one thread run Python code at a time, so threads would take turns and finish no sooner. I would send the parsing to a process pool, where each process has its own interpreter and GIL and gets its own core. The cost is that arguments and results are copied between processes, so I send file paths, not parsed trees. One edge case: if the parser were a C extension that releases the GIL, threads could run it in parallel, and a free-threaded build of 3.13 or later changes the picture too, so I would measure on the build we ship."',
        belowLevel4:
          "The player picks threads for CPU-bound Python, or cannot say what the GIL serialises.",
        followUps: [
          {
            when: "The player says threads will use all the cores for the parsing.",
            ask: '"Four threads each parse one file in pure Python on four cores. How long does that take compared with parsing the four files one after another?"',
          },
        ],
      },
      {
        id: "serial-fraction",
        title: "The serial fraction",
        statement: "Bound the speedup from more cores by the fraction of the work that is serial.",
        opening:
          '"A report takes 39 minutes on one core, and 13 of those minutes must run in order. What is the best it can do on 13 cores, and on as many cores as you like?"',
        level4:
          '"The serial 13 minutes stay 13 minutes. The other 26 split across 13 cores into 2 minutes, so the best case is 15 minutes, a speedup of 2.6. With unlimited cores the parallel part shrinks towards nothing and the time towards 13 minutes, so the speedup can never pass 3, which is one over the serial fraction of a third. That is Amdahl\'s law, and it is a ceiling: real runs lose more to start-up, copying data and uneven pieces. So before buying cores I would shrink the serial part: doubling to 26 cores saves one minute, while making half of the serial part run in parallel saves six."',
        belowLevel4:
          "The player divides the whole time by the number of cores, or believes enough cores make any job as fast as wanted.",
      },
      {
        id: "thread-costs",
        title: "What threads cost",
        statement: "Name the costs of more threads: memory, switching, and harder reasoning.",
        opening:
          '"A nightly import reads a CSV of 180,000 rows and starts a new thread for every row. Each row needs under a millisecond of pure-Python parsing, and every thread appends its result to one shared list. A teammate says the threads make it fast. What do you say?"',
        level4:
          '"Each thread has its own stack, so 180,000 threads cost memory, and creating, scheduling and switching them costs more than the parsing they do. The parsing is CPU-bound pure Python, so on the standard build the GIL lets one thread run it at a time: the threads add cost and no speed. And every thread touches the shared list, which adds orders in which it can change, so bugs get rarer and harder to reproduce rather than gone. I would parse on one thread, or, if that is too slow, send the rows to a process pool with one process per core, in large chunks so the copying is paid per chunk, not per row. The edge case is a row that also waits on a network call: then a bounded thread pool, sized to what the remote side can take, overlaps the waits, still not one thread per row."',
        belowLevel4:
          "The player treats threads as free once created, or names memory but not switching and reasoning.",
      },
    ],
  },

  drills: [
    {
      id: "tasks-on-cores",
      type: "trace",
      title: "Three handlers on one core, then two",
      subskills: ["definitions", "io-or-cpu"],
      prompt: [
        "Three request handlers are ready at 0 ms. A computes for 2 ms, waits 4 ms on the network, then computes for 1 ms. B computes for 1 ms, waits 2 ms, then computes for 2 ms. C computes for 3 ms.",
        "The scheduler's rules: a task keeps its core until it starts a wait or finishes. A free core takes the task that has been ready longest, and ties go in the order A, B, C. With two free cores, core 1 is filled first. Switching takes no time.",
        "Answer each question, in ms from the start where it asks for a time.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "One core: which task holds the core while A and B are both waiting?",
            cells: {
              answer: "C",
              why: "C needs no wait, so it fills the gap the other two leave.",
            },
          },
          {
            prompt: "One core: when does C finish?",
            cells: { answer: "6", why: "A runs 0 to 2, B runs 2 to 3, C runs 3 to 6." },
            calc: { answer: "2 + 1 + 3", why: ["2", "2 + 1", "2 + 1 + 3"] },
          },
          {
            prompt: "One core: when does B finish?",
            cells: {
              answer: "8",
              why: "B was ready again at 5 and A only at 6, so B takes the core at 6 and runs 2 ms.",
            },
            calc: { answer: "6 + 2", why: ["3 + 2", "2 + 4"] },
          },
          {
            prompt: "One core: when does A finish?",
            cells: {
              answer: "9",
              why: "It runs its last 1 ms from 8. The three need 9 ms of computing between them, and the core was never idle.",
            },
            calc: { answer: "8 + 1", why: ["6 + 2", "2 + 1 + 1 + 2 + 3"] },
          },
          {
            prompt:
              "One core with no interleaving: each task runs to the end, waits included, before the next starts. When does the last one finish?",
            cells: {
              answer: "15",
              why: "The core sits idle through every wait. Interleaving saved 6 ms on the same single core.",
            },
            calc: { answer: "(2 + 4 + 1) + (1 + 2 + 2) + 3", why: "15 - 9" },
          },
          {
            prompt: "Two cores: when does C finish?",
            cells: {
              answer: "4",
              why: "C takes core 2 at 1, when B starts its wait, and runs 3 ms.",
            },
            calc: { answer: "1 + 3", why: "0 + 1" },
          },
          {
            prompt: "Two cores: when does B finish?",
            cells: {
              answer: "5",
              why: "B is ready again at 3, and core 1 has been free since A started waiting at 2.",
            },
            calc: { answer: "3 + 2", why: ["1 + 2", "0 + 2"] },
          },
          {
            prompt: "Two cores: when does A finish?",
            cells: {
              answer: "7",
              why: "A's own chain is 2 + 4 + 1 ms. A second core cannot shorten a wait, so A ends at 7 however many cores there are.",
            },
            calc: { answer: "2 + 4 + 1", why: ["2", "4", "1", "2 + 4 + 1"] },
          },
          {
            prompt: "Two cores: do two tasks ever compute at the same instant?",
            cells: {
              answer: "Yes",
              why: "A and B from 0 to 1, A and C from 1 to 2, and B and C from 3 to 4. That is parallelism; the one-core run was only concurrency.",
            },
            calc: { why: ["0 + 1", "0 + 2", "1 + 2", "1 + 3"] },
          },
        ],
      },
    },
    {
      id: "concurrent-or-parallel",
      type: "predict",
      title: "Concurrent, parallel or neither",
      subskills: ["definitions"],
      prompt: [
        "Unless a row says otherwise, Python means the standard CPython build, with its global interpreter lock.",
        "For each situation, say whether it is concurrent but not parallel, parallel, or neither, and why.",
      ],
      table: {
        promptLabel: "Situation",
        columns: [
          {
            id: "kind",
            label: "Kind",
            marking: "choice",
            options: ["Concurrent, not parallel", "Parallel", "Neither"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A laptop with one core keeps its editor responsive while a large download continues.",
            cells: {
              kind: "Concurrent, not parallel",
              why: "Both make progress over the same minutes, but one core can only take turns.",
            },
          },
          {
            prompt:
              "One Python thread runs an `asyncio` event loop that serves 3,000 open sockets.",
            cells: {
              kind: "Concurrent, not parallel",
              why: "The loop switches between sockets whenever one would wait, on a single thread.",
            },
          },
          {
            prompt:
              "On a 4-core machine, four processes each resize a quarter of a folder of photos.",
            cells: {
              kind: "Parallel",
              why: "Four interpreters compute on four cores at the same instant.",
            },
          },
          {
            prompt: "On an 8-core machine, two Python threads both run long pure-Python loops.",
            cells: {
              kind: "Concurrent, not parallel",
              why: "The GIL lets one of them run Python code at a time, so they take turns despite the spare cores.",
            },
          },
          {
            prompt:
              "A script downloads one file, then parses it, then uploads the result, each step after the last has finished.",
            cells: {
              kind: "Neither",
              why: "One task, one step at a time. Nothing else makes progress while it waits.",
            },
          },
          {
            prompt:
              "A database server runs one query's sort on core 1 while another query's join runs on core 2.",
            cells: { kind: "Parallel", why: "Two pieces of work compute at the same instant." },
          },
        ],
      },
    },
    {
      id: "wait-or-compute",
      type: "predict",
      title: "Where five requests spend their time",
      subskills: ["io-or-cpu"],
      prompt: [
        "Each row is one kind of request, measured on its own: the time it spends waiting on I/O and the time it spends computing.",
        "Say whether it is I/O-bound or CPU-bound. Then give the share of one core it keeps busy when requests run one at a time, back to back, as a whole percentage, and how many requests one core needs in flight to stay busy, rounded to a whole number.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          {
            id: "bound",
            label: "Bound",
            marking: "choice",
            options: ["I/O-bound", "CPU-bound", "Neither dominates"],
          },
          { id: "busy", label: "Core busy (%)", marking: "exact" },
          { id: "in-flight", label: "In flight per core", marking: "exact" },
        ],
        rows: [
          {
            prompt: "Waits 95 ms on the database, computes for 5 ms.",
            cells: { bound: "I/O-bound", busy: "5", "in-flight": "20" },
            calc: { busy: "5 / (95 + 5) * 100", "in-flight": "(95 + 5) / 5" },
          },
          {
            prompt: "Waits 290 ms on a partner API, computes for 10 ms.",
            cells: { bound: "I/O-bound", busy: "3", "in-flight": "30" },
            calc: { busy: "round(10 / (290 + 10) * 100)", "in-flight": "(290 + 10) / 10" },
          },
          {
            prompt: "Waits 30 ms on a cache, computes for 30 ms.",
            cells: { bound: "Neither dominates", busy: "50", "in-flight": "2" },
            calc: { busy: "30 / (30 + 30) * 100", "in-flight": "(30 + 30) / 30" },
          },
          {
            prompt: "Reads a file for 0.2 s, then encodes video for 8 s.",
            cells: { bound: "CPU-bound", busy: "98", "in-flight": "1" },
            calc: { busy: "round(8 / (0.2 + 8) * 100)", "in-flight": "round((0.2 + 8) / 8)" },
          },
          {
            prompt: "Computes a price for 40 ms and touches no disk or network.",
            cells: { bound: "CPU-bound", busy: "100", "in-flight": "1" },
            calc: { busy: "40 / (0 + 40) * 100", "in-flight": "(0 + 40) / 40" },
          },
        ],
      },
    },
    {
      id: "python-wall-times",
      type: "predict",
      title: "Four jobs under threads, processes and a loop",
      subskills: ["python-model"],
      prompt: [
        "The machine has 4 cores and runs the standard CPython build. `crunch()` is a pure-Python loop that takes 3 s of CPU on its own. `fetch()` waits 3 s for a network reply and uses almost no CPU.",
        "Ignore start-up and switching costs. For each way of running the jobs, give the wall time until the last job finishes, and why.",
      ],
      table: {
        promptLabel: "How the jobs run",
        columns: [
          { id: "time", label: "Wall time (s)", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`crunch()` four times, one after another, on one thread.",
            cells: { time: "12", why: "Four runs of 3 s in a row." },
            calc: { time: "4 * 3" },
          },
          {
            prompt: "`crunch()` four times, on four threads.",
            cells: {
              time: "12",
              why: "The GIL lets one thread run Python code at a time, so the four take turns on what is in effect one core.",
            },
            calc: { time: "4 * 3" },
          },
          {
            prompt: "`crunch()` four times, on four processes.",
            cells: {
              time: "3",
              why: "Each process has its own interpreter and GIL and gets a core.",
            },
            calc: { time: "4 * 3 / 4" },
          },
          {
            prompt: "`crunch()` eight times, on a pool of four processes.",
            cells: { time: "6", why: "Two rounds of four, because there are only four cores." },
            calc: { time: "8 * 3 / 4" },
          },
          {
            prompt: "`fetch()` four times, on four threads.",
            cells: {
              time: "3",
              why: "A thread that waits on the network releases the GIL, so the four waits overlap.",
            },
            calc: { time: "3" },
          },
          {
            prompt:
              "`fetch()` four times, as coroutines on one `asyncio` event loop, each awaiting its reply.",
            cells: {
              time: "3",
              why: "Each `await` hands the loop to the next coroutine, so the waits overlap on one thread.",
            },
            calc: { time: "3" },
          },
          {
            prompt:
              "Four coroutines on one event loop, each calling a blocking version of `fetch()` that does not `await`.",
            cells: {
              time: "12",
              why: "A blocking call never hands the loop back, so the waits run one after another.",
            },
            calc: { time: "4 * 3" },
          },
          {
            prompt: "`crunch()` four times, as coroutines on one event loop.",
            cells: {
              time: "12",
              why: "An event loop is one thread. CPU work never awaits, so it runs in turn and stalls everything else on the loop.",
            },
            calc: { time: "4 * 3" },
          },
        ],
      },
    },
    {
      id: "six-workloads",
      type: "implement",
      title: "A model for six workloads",
      subskills: ["io-or-cpu", "python-model"],
      prompt: [
        "Each workload runs in Python on the standard CPython build, on a server with 8 cores. Any computing is done in pure Python.",
        "For each one, say whether it is I/O-bound, CPU-bound or both, choose a model, and give the reason.",
      ],
      answer: {
        promptLabel: "Workload",
        columns: [
          {
            id: "bound",
            label: "Bound",
            marking: "choice",
            options: ["I/O-bound", "CPU-bound", "Both"],
          },
          {
            id: "model",
            label: "Model",
            marking: "choice",
            options: [
              "Threads",
              "Event loop",
              "Processes",
              "Event loop with a process pool",
              "One thread, no concurrency",
            ],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Fetch 2,000 product pages from partner sites. Each reply takes about a second, and parsing is light.",
            cells: {
              bound: "I/O-bound",
              model: "Threads",
              why: "Almost all the time is waiting, which releases the GIL. A bounded pool of threads overlaps the waits.",
            },
            accept: { model: ["Event loop"] },
          },
          {
            prompt: "Hold 15,000 mostly idle WebSocket connections and relay small messages.",
            cells: {
              bound: "I/O-bound",
              model: "Event loop",
              why: "One thread per connection would cost 15,000 stacks for connections that mostly sit idle.",
            },
          },
          {
            prompt: "Render 500 charts to images, each taking 2 s of computing.",
            cells: {
              bound: "CPU-bound",
              model: "Processes",
              why: "Threads would take turns on the GIL. Eight processes use all the cores: about 125 s instead of 1,000 s.",
            },
            calc: { why: ["500 * 2 / 8", "500 * 2"] },
          },
          {
            prompt:
              "Run a simulation for a million steps, where each step needs the result of the step before.",
            cells: {
              bound: "CPU-bound",
              model: "One thread, no concurrency",
              why: "The work is entirely serial, so no model makes it faster. Only a faster step helps.",
            },
          },
          {
            prompt:
              "For each request, call three internal services, wait for all three, and combine the answers.",
            cells: {
              bound: "I/O-bound",
              model: "Event loop",
              why: "Awaiting the three calls together makes each request take as long as the slowest call, not the sum.",
            },
            accept: { model: ["Threads"] },
          },
          {
            prompt:
              "For each request, wait 80 ms on the database, then run a 300 ms scoring routine.",
            cells: {
              bound: "Both",
              model: "Event loop with a process pool",
              why: "The loop overlaps the database waits, and the scoring goes to processes so it neither stalls the loop nor queues for the GIL.",
            },
            accept: { bound: ["CPU-bound"], model: ["Processes"] },
          },
        ],
      },
      markingNotes: [
        "Threads and an event loop are both accepted for plain I/O-bound work. The player should name the bound on concurrency, such as a pool size, in the first row.",
        "Threads for the WebSocket row are marked down unless the player names the memory cost and caps it.",
        "Processes for the simulation row fail subskill 3: the steps depend on each other, so there is nothing to split.",
        "A player who says threads for any CPU-bound row without naming the GIL fails subskill 3. A player who names a C extension that releases the GIL, or a free-threaded build, and says so, is credited.",
        "In the last row, Processes passes when the player says each worker sits idle for the 80 ms wait, or runs more workers than cores to cover it.",
      ],
    },
    {
      id: "serial-fraction",
      type: "predict",
      title: "What more cores can buy",
      subskills: ["serial-fraction"],
      prompt: [
        "A batch job takes 90 s on one core. Part of it must run in order; the rest splits evenly across cores with no other cost.",
        "For each case, give the best speedup and the best time in seconds, each to two decimal places where it is not whole.",
      ],
      table: {
        promptLabel: "Case",
        columns: [
          { id: "speedup", label: "Best speedup", marking: "exact" },
          { id: "time", label: "Best time (s)", marking: "exact" },
        ],
        rows: [
          {
            prompt: "20 percent serial, 4 cores",
            cells: { speedup: "2.5", time: "36" },
            calc: { speedup: "1 / (0.2 + 0.8 / 4)", time: "0.2 * 90 + 0.8 * 90 / 4" },
          },
          {
            prompt: "20 percent serial, 2 cores",
            cells: { speedup: "1.67", time: "54" },
            accept: { speedup: ["1.7"] },
            calc: { speedup: "round(1 / (0.2 + 0.8 / 2), 2)", time: "0.2 * 90 + 0.8 * 90 / 2" },
          },
          {
            prompt: "20 percent serial, 50 cores",
            cells: { speedup: "4.63", time: "19.44" },
            accept: { speedup: ["4.6"], time: ["19.4"] },
            calc: {
              speedup: "round(1 / (0.2 + 0.8 / 50), 2)",
              time: "round(0.2 * 90 + 0.8 * 90 / 50, 2)",
            },
          },
          {
            prompt: "20 percent serial, as many cores as you like",
            cells: { speedup: "5", time: "18" },
            calc: { speedup: "1 / 0.2", time: "0.2 * 90" },
          },
          {
            prompt: "10 percent serial, 4 cores",
            cells: { speedup: "3.08", time: "29.25" },
            accept: { speedup: ["3.1"], time: ["29.3"] },
            calc: {
              speedup: "round(1 / (0.1 + 0.9 / 4), 2)",
              time: "0.1 * 90 + 0.9 * 90 / 4",
            },
          },
          {
            prompt: "No serial part, 4 cores",
            cells: { speedup: "4", time: "22.5" },
            calc: { speedup: "1 / (0 + 1 / 4)", time: "90 / 4" },
          },
        ],
      },
    },
    {
      id: "pool-or-flood",
      type: "predict",
      title: "A thread per call or a pool",
      subskills: ["thread-costs"],
      prompt: [
        "A service must make 600 calls to a partner API. Each call waits 3 s on the network and uses almost no CPU. The partner serves at most 30 calls at once and queues the rest, and a queued call's 3 s starts only when the partner takes it.",
        "Assume each thread costs 1 MB of memory. Give each value and why.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "value", label: "Value", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "One thread per call: memory for the threads, in MB",
            cells: { value: "600", why: "600 threads at 1 MB each." },
            calc: { value: "600 * 1" },
          },
          {
            prompt: "One thread per call: seconds until the last call is answered",
            cells: {
              value: "60",
              why: "The partner takes 30 at a time, so 20 rounds of 3 s, however many threads wait.",
            },
            calc: { value: "600 / 30 * 3", why: ["600 / 30", "3"] },
          },
          {
            prompt: "One thread per call: threads waiting in the partner's queue at the start",
            cells: {
              value: "570",
              why: "Only 30 are being served. The rest hold memory and do nothing useful.",
            },
            calc: { value: "600 - 30" },
          },
          {
            prompt: "Pool of 30 threads: memory for the threads, in MB",
            cells: { value: "30", why: "30 threads at 1 MB each." },
            calc: { value: "30 * 1" },
          },
          {
            prompt: "Pool of 30 threads: seconds until the last call is answered",
            cells: {
              value: "60",
              why: "The same as one thread per call, because the partner was the limit all along.",
            },
            calc: { value: "600 / 30 * 3" },
          },
          {
            prompt: "Pool of 10 threads: seconds until the last call is answered",
            cells: {
              value: "180",
              why: "Too small a pool wastes the partner's capacity: 60 rounds of 3 s.",
            },
            calc: { value: "600 / 10 * 3", why: "600 / 10" },
          },
        ],
      },
    },
    {
      id: "interleavings",
      type: "predict",
      title: "How many orders to reason about",
      subskills: ["thread-costs"],
      prompt: [
        "Each thread runs its own steps in order, but the scheduler may interleave the threads' steps in any way. Two orders differ if any position holds a step from a different thread.",
        "Give the number of possible orders for each case, and say what it means for testing.",
      ],
      table: {
        promptLabel: "Case",
        columns: [
          { id: "orders", label: "Orders", marking: "exact" },
          { id: "meaning", label: "What it means", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Two threads, 3 steps each",
            cells: {
              orders: "20",
              meaning: "Choose which 3 of the 6 positions belong to the first thread.",
            },
            calc: { orders: "(6 * 5 * 4) / (3 * 2 * 1)", meaning: ["3", "3 + 3"] },
          },
          {
            prompt: "Two threads, 4 steps each",
            cells: { orders: "70", meaning: "One more step each more than triples the orders." },
            calc: { orders: "(8 * 7 * 6 * 5) / (4 * 3 * 2 * 1)" },
          },
          {
            prompt: "Three threads, 2 steps each",
            cells: {
              orders: "90",
              meaning:
                "The same 6 steps as the first row, split three ways, give over four times as many orders.",
            },
            calc: { orders: "(6 * 5 * 4 * 3 * 2 * 1) / (2 * 2 * 2)", meaning: "6" },
          },
          {
            prompt: "Three threads, 3 steps each",
            cells: {
              orders: "1,680",
              meaning:
                "No test run will visit them all, so a bug that needs one rare order can pass every test.",
            },
            calc: { orders: "(9 * 8 * 7 * 6 * 5 * 4 * 3 * 2 * 1) / (6 * 6 * 6)" },
          },
          {
            prompt:
              "Two threads each run `x += 1` as read, add, write on a shared `x` that starts at 0. How many of the orders end with `x` at 1?",
            cells: {
              orders: "18",
              meaning:
                "Only the 2 orders where one thread finishes before the other reads give 2. Every other order loses an update.",
            },
            calc: { orders: "20 - 2", meaning: "2" },
          },
        ],
      },
    },
    {
      id: "does-threading-help",
      type: "trigger",
      title: "Eight unlabelled requirements",
      subskills: ["io-or-cpu", "python-model", "serial-fraction", "thread-costs"],
      prompt: [
        "Each requirement is shown without a label. The code is Python on the standard CPython build.",
        "Say whether more threads would help, what to use instead if not, and the words that decided it.",
      ],
      statements: [
        {
          text: "Every quote request spends most of its time waiting on the network for a partner's price API, and requests queue behind each other.",
          answer: "Yes: threads or an event loop to overlap the waits",
          subconcept: "system-design.concurrency.concurrency-versus-parallelism",
          why: '"Waiting on the network" is I/O-bound work, and waiting releases the GIL.',
        },
        {
          text: "The nightly risk report is CPU-heavy pure Python and takes four hours on one core of a 32-core server. We want it to use all the cores.",
          answer: "No: processes, one per core",
          subconcept: "system-design.concurrency.concurrency-versus-parallelism",
          why: '"CPU-heavy" pure Python with "use all the cores" needs several interpreters, because threads take turns on the GIL.',
        },
        {
          text: "The chat gateway must hold many connections at once, and most of them are idle at any moment.",
          answer: "No: an event loop",
          subconcept: "system-design.concurrency.concurrency-versus-parallelism",
          why: '"Many connections at once", mostly idle, would cost a stack per thread for no work.',
        },
        {
          text: "Should this be multithreaded? The tool replays a ledger, and each entry's balance needs the balance after the entry before.",
          answer: "No: nothing to split, so one thread",
          subconcept: "system-design.concurrency.concurrency-versus-parallelism",
          why: "Every step depends on the last, so the serial fraction is the whole job.",
        },
        {
          text: "Two requests at the same time sometimes leave the shared counter of page views one short.",
          answer: "Not more threads: a lock around the update",
          subconcept: "system-design.processes-and-threads.race-conditions-and-mutual-exclusion",
          why: '"Two requests at the same time" and a "shared counter" describe a race, which SD-G3.2 covers.',
        },
        {
          text: "Each customer's plug-in must be isolated from each other, so a crash in one cannot take down the rest.",
          answer: "Not threads: a process per plug-in",
          subconcept: "system-design.processes-and-threads.processes-versus-threads",
          why: '"Isolated from each other" asks for separate address spaces, which SD-G3.1 covers.',
        },
        {
          text: "The shop gets more traffic than one server can take, even with every core of the biggest machine busy.",
          answer: "Not more threads: more servers behind a load balancer",
          subconcept: "system-design.scaling-a-service.load-balancing",
          why: "One machine is the limit, not how its cores are used, which SD-P2.2 covers.",
        },
        {
          text: "Building the year-end tax report takes too long to do in the request, so users stare at a spinner for 40 seconds.",
          answer: "Not more threads in the request: a queue and a background worker",
          subconcept: "system-design.building-blocks.queues-and-streams",
          why: '"Takes too long to do in the request" moves the work out of the request, which SD-D3.2 covers.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "cores", type: "lanes" }],
    presets: [
      {
        id: "A",
        label: "Three tasks that wait, on one core",
        steps: [
          {
            caption:
              "P computes 1 ms, waits 3 ms, computes 1 ms. Q computes 2 ms, waits 2 ms, computes 1 ms. R computes 2 ms.",
            views: [oneCore(0, "nothing", "nobody", "P, Q, R", "none")],
          },
          {
            caption: "P takes the core.",
            views: [oneCore(1, "P", "nobody", "Q, R", "none")],
          },
          {
            caption: "P starts its wait and gives up the core.",
            views: [oneCore(2, "nothing", "P", "Q, R", "none")],
          },
          {
            caption: "Q takes the core while P waits.",
            views: [oneCore(3, "Q", "P", "R", "none")],
          },
          {
            caption: "Q starts its wait.",
            views: [oneCore(4, "nothing", "P, Q", "R", "none")],
          },
          {
            caption: "R takes the core.",
            ask: {
              kind: "value",
              prompt: "P and Q are both waiting. Does the core sit idle?",
              answer: "No. R needs no wait and is ready, so it takes the core.",
            },
            views: [oneCore(5, "R", "P, Q", "none", "none")],
          },
          {
            caption: "P's wait ends, but R still holds the core.",
            views: [oneCore(6, "R", "Q", "P", "none")],
          },
          {
            caption: "R finishes.",
            views: [oneCore(7, "nothing", "Q", "P", "R")],
          },
          {
            caption: "Q's wait ends.",
            views: [oneCore(8, "nothing", "nobody", "P, Q", "R")],
          },
          {
            caption: "P has been ready longest, so it takes the core.",
            ask: {
              kind: "choice",
              prompt: "P and Q are both ready. Which takes the core?",
              options: ["P", "Q"],
              answer: "P",
            },
            views: [oneCore(9, "P", "nobody", "Q", "R")],
          },
          {
            caption: "P finishes.",
            views: [oneCore(10, "nothing", "nobody", "Q", "R, P")],
          },
          {
            caption: "Q takes the core.",
            views: [oneCore(11, "Q", "nobody", "none", "R, P")],
          },
          {
            caption: "Q finishes. The core was never idle, so no one-core schedule ends sooner.",
            ask: {
              kind: "value",
              prompt:
                "How long would one core take if each task ran to the end, waits included, before the next began?",
              answer: "12 ms: 5 for P, 5 for Q and 2 for R, with the core idle through every wait.",
            },
            views: [oneCore(12, "nothing", "nobody", "none", "R, P, Q")],
          },
        ],
        switches: [
          {
            id: "two-cores",
            label: "Run the same tasks on two cores",
            steps: [
              {
                caption: "The same three tasks, now with two cores. Core 1 is filled first.",
                views: [twoCores(0, "nothing", "nothing", "nobody", "P, Q, R", "none")],
              },
              {
                caption: "P takes core 1.",
                views: [twoCores(1, "P", "nothing", "nobody", "Q, R", "none")],
              },
              {
                caption: "Q takes core 2.",
                ask: {
                  kind: "choice",
                  prompt: "Q now takes core 2. Are P and Q running in parallel?",
                  options: ["Yes", "No"],
                  answer: "Yes",
                },
                views: [twoCores(2, "P", "Q", "nobody", "R", "none")],
              },
              {
                caption: "P starts its wait.",
                views: [twoCores(3, "nothing", "Q", "P", "R", "none")],
              },
              {
                caption: "R takes core 1.",
                views: [twoCores(4, "R", "Q", "P", "none", "none")],
              },
              {
                caption: "Q starts its wait.",
                views: [twoCores(5, "R", "nothing", "P, Q", "none", "none")],
              },
              {
                caption: "Core 2 has nothing to run.",
                views: [twoCores(6, "R", "idle", "P, Q", "none", "none")],
              },
              {
                caption: "R finishes.",
                views: [twoCores(7, "nothing", "idle", "P, Q", "none", "R")],
              },
              {
                caption: "Both waits end together.",
                views: [twoCores(8, "nothing", "nothing", "nobody", "P, Q", "R")],
              },
              {
                caption: "P takes core 1.",
                views: [twoCores(9, "P", "nothing", "nobody", "Q", "R")],
              },
              {
                caption: "Q takes core 2.",
                views: [twoCores(10, "P", "Q", "nobody", "none", "R")],
              },
              {
                caption: "P finishes.",
                views: [twoCores(11, "nothing", "Q", "nobody", "none", "R, P")],
              },
              {
                caption: "Q finishes, 2 ms sooner than on one core.",
                ask: {
                  kind: "value",
                  prompt: "Would a third core make P finish sooner?",
                  answer: "No. P's own chain is 1 + 3 + 1 ms, and no core can shorten its wait.",
                },
                views: [twoCores(12, "nothing", "nothing", "nobody", "none", "R, P, Q")],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Two CPU-heavy Python threads on two cores",
        steps: [
          {
            caption:
              "Standard CPython build. T1 and T2 each need 10 ms of pure-Python work, and the GIL changes hands about every 5 ms.",
            views: [gilThreads(0, "nothing", "nothing", "nobody", "none")],
          },
          {
            caption: "T1 takes the GIL and runs on core 1.",
            views: [gilThreads(1, "T1", "nothing", "T1", "none")],
          },
          {
            caption: "T2 is on core 2 but must wait for the GIL.",
            ask: {
              kind: "choice",
              prompt: "T2 is on core 2 while T1 holds the GIL. Can T2 compute?",
              options: ["Yes", "No"],
              answer: "No",
            },
            views: [gilThreads(2, "T1", "T2, waiting", "T1", "none")],
          },
          {
            caption: "After its turn, T1 gives up the GIL.",
            views: [gilThreads(3, "T1, waiting", "T2, waiting", "nobody", "none")],
          },
          {
            caption: "T2 takes the GIL and runs.",
            views: [gilThreads(4, "T1, waiting", "T2", "T2", "none")],
          },
          {
            caption: "T2 gives up the GIL.",
            views: [gilThreads(5, "T1, waiting", "T2, waiting", "nobody", "none")],
          },
          {
            caption: "T1 takes it back.",
            views: [gilThreads(6, "T1", "T2, waiting", "T1", "none")],
          },
          {
            caption: "T1 finishes its 10 ms of work.",
            views: [gilThreads(7, "nothing", "T2, waiting", "nobody", "T1")],
          },
          {
            caption: "T2 takes the GIL for its last turn.",
            views: [gilThreads(8, "nothing", "T2", "T2", "T1")],
          },
          {
            caption: "T2 finishes. Two cores did the work of one.",
            ask: {
              kind: "value",
              prompt:
                "How long did the pair take, and how long would one thread doing both jobs take?",
              answer: "20 ms each way. The second core added nothing.",
            },
            views: [gilThreads(9, "nothing", "nothing", "nobody", "T1, T2")],
          },
        ],
        switches: [
          {
            id: "processes",
            label: "Use two processes instead",
            steps: [
              {
                caption: "The same two jobs, each in its own process with its own interpreter.",
                views: [gilProcesses(0, "nothing", "nothing", "none")],
              },
              {
                caption: "Process 1 runs on core 1.",
                views: [gilProcesses(1, "process 1", "nothing", "none")],
              },
              {
                caption: "Process 2 runs on core 2 at the same instant.",
                views: [gilProcesses(2, "process 1", "process 2", "none")],
              },
              {
                caption: "Process 1 finishes.",
                views: [gilProcesses(3, "nothing", "process 2", "process 1")],
              },
              {
                caption: "Process 2 finishes, at 10 ms instead of 20.",
                ask: {
                  kind: "value",
                  prompt: "What does the speedup cost?",
                  answer:
                    "A second interpreter's memory and start-up, and any data passed between the processes is copied.",
                },
                views: [gilProcesses(4, "nothing", "nothing", "process 1, process 2")],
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
        id: "phone-music",
        subskill: "definitions",
        question:
          "A phone with a single core keeps playing music while an app update installs. Which describes it?",
        options: [
          { correct: true, text: "Concurrent, not parallel" },
          {
            correct: false,
            text: "Parallel, because two things are happening",
            wrongIdea: "Concurrency and parallelism are the same thing.",
          },
          {
            correct: false,
            text: "Concurrent and parallel, since the words mean the same",
            wrongIdea: "Concurrency and parallelism are the same thing.",
          },
          {
            correct: false,
            text: "Neither, because one core does one thing for good",
            wrongIdea: "A single core cannot switch between tasks.",
          },
        ],
      },
      {
        id: "needs-cores",
        subskill: "definitions",
        question: "Which one needs more than one core?",
        options: [
          {
            correct: false,
            text: "Concurrency",
            wrongIdea: "Concurrency and parallelism are the same thing.",
          },
          { correct: true, text: "Parallelism" },
          {
            correct: false,
            text: "Both of them",
            wrongIdea: "Concurrency and parallelism are the same thing.",
          },
          {
            correct: false,
            text: "Neither, if there are enough threads",
            wrongIdea: "More threads always means more speed.",
          },
        ],
      },
      {
        id: "search-request",
        subskill: "io-or-cpu",
        question:
          "A search request spends 340 ms waiting for an index server and 6 ms ranking the results. What is it?",
        options: [
          {
            correct: false,
            text: "CPU-bound, because the CPU ranks the results",
            wrongIdea: "Any work that touches the CPU is CPU-bound.",
          },
          { correct: true, text: "I/O-bound" },
          {
            correct: false,
            text: "CPU-bound, so more cores will make each request faster",
            wrongIdea: "More threads always means more speed.",
          },
          {
            correct: false,
            text: "Neither: it just needs more threads",
            wrongIdea: "More threads always means more speed.",
          },
        ],
      },
      {
        id: "cpu-bound-sign",
        subskill: "io-or-cpu",
        question: "Which observation says a job is CPU-bound?",
        options: [
          {
            correct: false,
            text: "It takes several seconds.",
            wrongIdea: "Slow means CPU-bound.",
          },
          {
            correct: true,
            text: "One core stays near 100 percent busy for the whole run, and a faster core makes it faster.",
          },
          {
            correct: false,
            text: "Its threads spend most of their time blocked on a socket.",
            wrongIdea: "Blocked threads are working threads.",
          },
          {
            correct: false,
            text: "Adding threads made it faster.",
            wrongIdea: "Python threads run CPU-bound code on several cores at once.",
          },
        ],
      },
      {
        id: "four-threads-pure-python",
        subskill: "python-model",
        question:
          "On the standard CPython build, six threads each run a pure-Python loop on a 6-core machine. Compared with running the loops one after another, the threads take:",
        options: [
          {
            correct: false,
            text: "about a sixth of the time, one core each",
            wrongIdea: "Python threads run CPU-bound code on several cores at once.",
          },
          {
            correct: false,
            text: "about half the time, as two cores share the work",
            wrongIdea: "Python threads run CPU-bound code on several cores at once.",
          },
          {
            correct: true,
            text: "about the same time, because one thread at a time holds the GIL",
          },
          {
            correct: false,
            text: "six times as long, because each thread repeats the work",
            wrongIdea: "Threads copy the program's work.",
          },
        ],
      },
      {
        id: "gil-released",
        subskill: "python-model",
        question:
          "When does a thread on the standard CPython build let other threads run Python code?",
        options: [
          {
            correct: true,
            text: "While it waits on I/O, and every few milliseconds even when it is computing",
          },
          {
            correct: false,
            text: "Never: other threads run only once it finishes",
            wrongIdea: "The GIL is held until a thread ends.",
          },
          {
            correct: false,
            text: "Always: each thread has its own core and its own GIL",
            wrongIdea: "Python threads run CPU-bound code on several cores at once.",
          },
          {
            correct: false,
            text: "Only inside an `asyncio` event loop",
            wrongIdea: "Only an event loop can overlap waiting.",
          },
        ],
      },
      {
        id: "forty-five-percent-eleven-cores",
        subskill: "serial-fraction",
        question:
          "A job is 45 percent serial, and the rest splits perfectly. What is the best speedup on 11 cores?",
        options: [
          {
            correct: false,
            text: "11",
            wrongIdea: "More threads always means more speed.",
          },
          {
            correct: false,
            text: "6.05",
            wrongIdea:
              "Multiplies the cores by the parallel fraction instead of dividing the parallel time.",
          },
          { correct: true, text: "2" },
          {
            correct: false,
            text: "2.22",
            wrongIdea: "Gives the limit for unlimited cores.",
          },
        ],
      },
      {
        id: "thirty-five-percent-limit",
        subskill: "serial-fraction",
        question:
          "A job is 35 percent serial. With as many cores as you like, what is the most it can speed up, to two decimal places?",
        options: [
          {
            correct: false,
            text: "No limit, given enough cores",
            wrongIdea: "More threads always means more speed.",
          },
          { correct: true, text: "2.86" },
          {
            correct: false,
            text: "1.54",
            wrongIdea: "Divides by the parallel fraction instead of the serial one.",
          },
          {
            correct: false,
            text: "65",
            wrongIdea: "Treats the parallel percentage as the speedup.",
          },
        ],
      },
      {
        id: "bigger-pool",
        subskill: "thread-costs",
        question:
          "A service raises its thread pool from 48 to 400 to call a partner API that accepts 48 calls at once. What happens?",
        options: [
          {
            correct: false,
            text: "Calls finish several times sooner.",
            wrongIdea: "More threads always means more speed.",
          },
          {
            correct: true,
            text: "Calls finish no sooner, and the extra threads cost memory and switching while they wait.",
          },
          {
            correct: false,
            text: "Calls finish sooner, because the GIL is shared among more threads.",
            wrongIdea: "Python threads run CPU-bound code on several cores at once.",
          },
          {
            correct: false,
            text: "Nothing changes, because idle threads cost nothing.",
            wrongIdea: "Threads are free once created.",
          },
        ],
      },
      {
        id: "thread-cost-list",
        subskill: "thread-costs",
        question: "Which list names the costs of adding threads?",
        options: [
          {
            correct: true,
            text: "A stack's memory each, time spent switching between them, and more orders to reason about",
          },
          {
            correct: false,
            text: "None worth counting: more threads always finish the work sooner",
            wrongIdea: "More threads always means more speed.",
          },
          {
            correct: false,
            text: "Memory only, since switching is free",
            wrongIdea: "Threads are free once created.",
          },
          {
            correct: false,
            text: "A separate address space each, which makes sharing slow",
            wrongIdea: "Confuses threads with processes.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "workloads",
        fields: [
          {
            id: "bound",
            label: "Bound",
            asks: "One line per workload: I/O-bound, CPU-bound or both, and the evidence.",
            subskills: ["io-or-cpu"],
          },
          {
            id: "model",
            label: "Model",
            asks: "One line per workload: threads, an event loop, processes or none.",
            subskills: ["python-model"],
          },
          {
            id: "reason",
            label: "Reason",
            asks: "Why each choice fits, naming the GIL where it matters.",
            subskills: ["python-model", "thread-costs"],
          },
        ],
      },
      {
        id: "explanation",
        fields: [
          {
            id: "cause",
            label: "Cause",
            asks: "What is going on, in two or three sentences.",
            subskills: ["python-model", "io-or-cpu", "thread-costs"],
          },
          {
            id: "numbers",
            label: "Numbers",
            asks: "The arithmetic or the measurement that supports it.",
            subskills: ["io-or-cpu", "thread-costs"],
          },
          {
            id: "fix",
            label: "Fix",
            asks: "What you would change, and what the change costs.",
            subskills: ["python-model", "thread-costs"],
          },
        ],
      },
      {
        id: "estimate",
        fields: [
          {
            id: "working",
            label: "Working",
            asks: "The formula and the numbers put into it.",
            subskills: ["serial-fraction"],
          },
          {
            id: "answer",
            label: "Answer",
            asks: "The best speedup, and the limit with unlimited cores.",
            subskills: ["serial-fraction"],
          },
          {
            id: "meaning",
            label: "What it means",
            asks: "What you would do next to make the job faster.",
            subskills: ["serial-fraction", "definitions"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "six-workloads",
        form: "workloads",
        prompt:
          "All six run in Python on the standard CPython build, and any computing is pure Python. For each, say I/O-bound or CPU-bound and choose threads, an event loop or processes: a proxy that streams files from cloud storage to users; compressing 10,000 log files; a bot that polls 300 news feeds every minute; fitting a model with pure-Python loops; a webhook receiver that writes each event to a database; extracting text from 20,000 PDF files.",
        judgeLooksFor: [
          "The proxy, the feed bot and the webhook receiver as I/O-bound, with threads or an event loop.",
          "Compression, model fitting and PDF extraction as CPU-bound, with processes.",
          "The GIL named as the reason threads do not help the CPU-bound three.",
        ],
      },
      {
        id: "image-resizing",
        form: "explanation",
        prompt:
          "An image-resizing job in Python does not get faster with threads. The resize loop is pure Python, on the standard CPython build. Explain why and fix it.",
        judgeLooksFor: [
          "Resizing as CPU-bound work.",
          "The GIL letting one thread at a time run Python code, so the threads take turns.",
          "A fix that gets round the GIL, such as a process pool of about one process per core, or native code that releases it.",
          "The cost of the fix chosen, such as start-up, memory and copying images between processes.",
        ],
      },
      {
        id: "thousand-threads",
        form: "explanation",
        prompt: "Explain why 1,000 threads for 1,000 slow HTTP calls is worse than a pool of 50.",
        judgeLooksFor: [
          "Memory for 1,000 stacks against 50.",
          "Switching cost and contention once many threads are runnable.",
          "That the remote side or the network sets the real limit, so threads past it only wait.",
          "That a pool of 50 bounds the load sent to the remote service.",
        ],
      },
      {
        id: "quarter-serial",
        form: "estimate",
        prompt:
          "Estimate the best possible speedup on 8 cores when a quarter of the work is serial.",
        judgeLooksFor: [
          "1 / (0.25 + 0.75 / 8), about 2.9.",
          "The limit of 4 with unlimited cores.",
          "Shrinking the serial part as the better lever than adding cores.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Is your system concurrent, parallel, or both? Point to where."',
    '"Which part of your design is CPU-bound, and how do you know?"',
    '"Why not threads for that part, and what would change on a free-threaded build?"',
    '"How many workers did you choose, and which number set that limit?"',
  ],
} satisfies SubconceptInput;
