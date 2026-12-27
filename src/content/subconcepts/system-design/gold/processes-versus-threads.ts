// SD-G3.1 Processes versus Threads, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type FrameValue = string | number | boolean | null | { ref: string };
type Frame = { name: string; vars: { name: string; value: FrameValue }[] };
type HeapObject =
  | { id: string; kind: "dict"; entries: [FrameValue, FrameValue][] }
  | { id: string; kind: "list"; items: FrameValue[] };
type Entry = { kind: "action"; lane: string; text: string };

const act = (lane: string, text: string): Entry => ({ kind: "action", lane, text });

function memory(frames: Frame[], objects: HeapObject[], highlight: string[] = []) {
  return { type: "frames" as const, frames, objects, highlight };
}

// Preset A: a server process P1 with a main thread and two worker threads, T1 and T2, and a
// second process P2 started from the same program. Both have the globals `hits` and `cache`.

type AState = {
  p1Hits: number;
  p1Cache: [string, string][];
  t2Page: string | null;
  p2Hits: number;
  p2Cache: [string, string][];
  /** Present when P2's work runs as a third thread of P1, in the switch. */
  t3?: boolean;
};

function aMemory(s: AState, highlight: string[] = []) {
  const frames: Frame[] = [
    {
      name: "P1 globals",
      vars: [
        { name: "hits", value: s.p1Hits },
        { name: "cache", value: { ref: "o1" } },
      ],
    },
    { name: "P1 main stack", vars: [] },
    { name: "P1 T1 stack", vars: [{ name: "path", value: "/home" }] },
    {
      name: "P1 T2 stack",
      vars: [
        { name: "path", value: "/home" },
        { name: "page", value: s.t2Page },
      ],
    },
  ];
  const objects: HeapObject[] = [{ id: "o1", kind: "dict", entries: s.p1Cache }];
  if (s.t3) {
    frames.push({ name: "P1 T3 stack", vars: [{ name: "path", value: "/home" }] });
  } else {
    frames.push(
      {
        name: "P2 globals",
        vars: [
          { name: "hits", value: s.p2Hits },
          { name: "cache", value: { ref: "o2" } },
        ],
      },
      { name: "P2 main stack", vars: [{ name: "path", value: "/home" }] },
    );
    objects.push({ id: "o2", kind: "dict", entries: s.p2Cache });
  }
  return memory(frames, objects, highlight);
}

function aLanes(s: AState, timeline: Entry[]) {
  const seen = (hits: number) => [{ name: "hits", value: hits }];
  const lanes = [
    { id: "p1-main", label: "P1 main thread", vars: seen(s.p1Hits) },
    { id: "p1-t1", label: "P1 thread T1", vars: seen(s.p1Hits) },
    { id: "p1-t2", label: "P1 thread T2", vars: seen(s.p1Hits) },
    s.t3
      ? { id: "p1-t3", label: "P1 thread T3", vars: seen(s.p1Hits) }
      : { id: "p2-main", label: "P2 main thread", vars: seen(s.p2Hits) },
  ];
  return { type: "lanes" as const, lanes, timeline };
}

const aStart: AState = { p1Hits: 0, p1Cache: [], t2Page: null, p2Hits: 0, p2Cache: [] };
const aT1Hit: AState = { ...aStart, p1Hits: 1 };
const aT1Cache: AState = { ...aT1Hit, p1Cache: [["/home", "page v1"]] };
const aT2Hit: AState = { ...aT1Cache, p1Hits: 2 };
const aT2Page: AState = { ...aT2Hit, t2Page: "page v1" };
const aP2Hit: AState = { ...aT2Page, p2Hits: 1 };
const aP2Cache: AState = { ...aP2Hit, p2Cache: [["/home", "page v2"]] };
const aReset: AState = { ...aP2Cache, p1Hits: 0 };

const aTimeline: Entry[] = [
  act("p1-t1", "hits += 1"),
  act("p1-t1", 'cache["/home"] = "page v1"'),
  act("p1-t2", "hits += 1"),
  act("p1-t2", 'page = cache["/home"]'),
  act("p2-main", "hits += 1"),
  act("p2-main", 'cache["/home"] = "page v2"'),
  act("p1-main", "hits = 0"),
];

const t3Start: AState = { ...aStart, t3: true };
const t3T1Hit: AState = { ...t3Start, p1Hits: 1 };
const t3T1Cache: AState = { ...t3T1Hit, p1Cache: [["/home", "page v1"]] };
const t3T2Hit: AState = { ...t3T1Cache, p1Hits: 2 };
const t3T2Page: AState = { ...t3T2Hit, t2Page: "page v1" };
const t3Hit: AState = { ...t3T2Page, p1Hits: 3 };
const t3Cache: AState = { ...t3Hit, p1Cache: [["/home", "page v2"]] };
const t3Reset: AState = { ...t3Cache, p1Hits: 0 };

const t3Timeline: Entry[] = [
  act("p1-t1", "hits += 1"),
  act("p1-t1", 'cache["/home"] = "page v1"'),
  act("p1-t2", "hits += 1"),
  act("p1-t2", 'page = cache["/home"]'),
  act("p1-t3", "hits += 1"),
  act("p1-t3", 'cache["/home"] = "page v2"'),
  act("p1-main", "hits = 0"),
];

// Preset B: an import job. P1 has a main thread and two worker threads that add rows to a
// shared list; P2 is a second process with its own list.

type BState = {
  p1Rows: string[] | null;
  t1Alive: boolean;
  mainCount: number | null;
  p2Rows: string[] | null;
};

function bMemory(s: BState, highlight: string[] = []) {
  const frames: Frame[] = [];
  const objects: HeapObject[] = [];
  if (s.p1Rows) {
    frames.push(
      { name: "P1 globals", vars: [{ name: "rows", value: { ref: "o1" } }] },
      { name: "P1 main stack", vars: [{ name: "count", value: s.mainCount }] },
    );
    if (s.t1Alive) frames.push({ name: "P1 T1 stack", vars: [{ name: "item", value: "row 1" }] });
    frames.push({ name: "P1 T2 stack", vars: [{ name: "item", value: "row 2" }] });
    objects.push({ id: "o1", kind: "list", items: s.p1Rows });
  }
  if (s.p2Rows) {
    frames.push(
      { name: "P2 globals", vars: [{ name: "rows", value: { ref: "o2" } }] },
      { name: "P2 main stack", vars: [{ name: "item", value: "row 3" }] },
    );
    objects.push({ id: "o2", kind: "list", items: s.p2Rows });
  }
  return memory(frames, objects, highlight);
}

function bLanes(s: BState, timeline: Entry[]) {
  const status = (alive: boolean) => [{ name: "status", value: alive ? "running" : "gone" }];
  const p1 = s.p1Rows !== null;
  return {
    type: "lanes" as const,
    lanes: [
      { id: "p1-main", label: "P1 main thread", vars: status(p1) },
      { id: "p1-t1", label: "P1 thread T1", vars: status(p1 && s.t1Alive) },
      { id: "p1-t2", label: "P1 thread T2", vars: status(p1) },
      { id: "p2-main", label: "P2 main thread", vars: status(s.p2Rows !== null) },
    ],
    timeline,
  };
}

const bStart: BState = { p1Rows: [], t1Alive: true, mainCount: null, p2Rows: [] };
const bHalf: BState = { ...bStart, p1Rows: ["row 1, half written"] };
const bRaised: BState = { ...bHalf, t1Alive: false };
const bCounted: BState = { ...bRaised, mainCount: 1 };
const bKilled: BState = { ...bCounted, p2Rows: null };
const bT2: BState = { ...bKilled, p1Rows: ["row 1, half written", "row 2"] };

const bTimeline: Entry[] = [
  act("p1-t1", 'rows.append("row 1, half written")'),
  act("p1-t1", "raises ValueError, which nothing catches"),
  act("p1-main", "count = len(rows)"),
  act("p1-main", "kills P2"),
  act("p1-t2", 'rows.append("row 2")'),
];

const segvHalf = bHalf;
const segvGone: BState = { ...bHalf, p1Rows: null, t1Alive: false };
const segvP2: BState = { ...segvGone, p2Rows: ["row 3"] };

const segvTimeline: Entry[] = [
  act("p1-t1", 'rows.append("row 1, half written")'),
  act("p1-t1", "segmentation fault in a C extension"),
  act("p2-main", 'rows.append("row 3")'),
];

export default {
  id: "system-design.processes-and-threads.processes-versus-threads",
  code: "SD-G3.1",
  track: "system-design",
  tier: "gold",
  subtier: 3,
  pattern: "Processes and Threads",
  name: "Processes versus Threads",
  summary:
    "Know what a process and a thread each own, what they cost to create, switch and talk between, and choose between them by weighing isolation against cheap sharing.",
  buildsOn: ["system-design.networking-fundamentals.request-lifecycle"],
  followedBy: [
    "system-design.processes-and-threads.race-conditions-and-mutual-exclusion",
    "system-design.concurrency.concurrency-versus-parallelism",
  ],

  triggers: [
    "isolated from each other",
    "shares memory",
    "one crash takes everything down",
    "context switch",
    "spawn a worker",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A program is a file on disk. A process is one running copy of it, with its own address space: its code, globals, heap and stacks sit in memory that no other process can touch. Open a text editor twice and you have two processes. They can only exchange data through the operating system, with pipes, sockets or files.",
      },
      {
        kind: "text",
        text: "A thread is a path of execution inside a process, and every process starts with one. Extra threads share the process's heap and globals. Each thread has its own stack, so its local variables and its place in the code are its own.",
      },
      {
        kind: "text",
        text: "A thread brings no new address space, so creating one, switching to one and handing it data all cost less than for a process. How much less, and where each cost comes from, is yours to work out from the drills.",
      },
      {
        kind: "text",
        text: "Cheap sharing has a price. Threads trust each other with all of their process's memory, while the operating system walls processes off from each other. Choosing between them is choosing which of those you need more.",
      },
      {
        kind: "text",
        text: "In Python, `threading.Thread(target=f, args=(a,))` makes a thread and `multiprocessing.Process(target=f, args=(a,))` makes a process. `start()` sets either one running `f(a)`, and `join()` waits for it to finish.",
      },
    ],
    links: [
      {
        title: "Operating Systems: Three Easy Pieces, chapter 4, The Process (PDF)",
        url: "https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-intro.pdf",
      },
      {
        title:
          "Operating Systems: Three Easy Pieces, chapter 26, Concurrency: An Introduction (PDF)",
        url: "https://pages.cs.wisc.edu/~remzi/OSTEP/threads-intro.pdf",
      },
      {
        title: "Python library: threading",
        url: "https://docs.python.org/3/library/threading.html",
      },
      {
        title: "Python library: multiprocessing",
        url: "https://docs.python.org/3/library/multiprocessing.html",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "process",
        title: "A process",
        statement: "Define a process as a running program with its own address space.",
        opening:
          '"A music player is running on your laptop, and you start a second copy of it. How many programs and how many processes is that, and what does each copy have of its own?"',
        level4:
          '"One program, two processes. The program is the file on disk; each process is a running copy with its own address space, so its code, globals, heap and stacks are private, plus its own program counter, registers and open files, kept by the kernel in a process control block. If the second copy changes its volume setting in memory, the first never sees it, because they share no memory unless they ask the operating system for a pipe, a socket or a shared memory segment. Starting a process costs milliseconds, because the kernel has to build that address space. The edge case is a child made with fork: it starts as a copy of the parent\'s memory at that moment, and from then on the two copies change separately."',
        belowLevel4:
          "The player treats a process as the program itself, or thinks two processes of one program share their variables.",
      },
      {
        id: "thread",
        title: "A thread",
        statement:
          "Define a thread as a path of execution inside a process that shares the heap and has its own stack.",
        opening:
          '"A spreadsheet app recalculates on one thread while another thread autosaves the open sheet. Which of the app\'s memory can both threads touch, and what belongs to one thread alone?"',
        level4:
          "\"Both threads live in one process, so they share its address space: the globals, the heap, and every object either can reach, including the sheet itself. Each has its own stack, so each call's local variables are its own, and its own program counter and registers, which is what makes it a separate path through the code. So the autosave thread can read the sheet while the recalculation thread is halfway through changing it, and nothing in the definition of a thread stops that. A local name is private, but if it refers to an object that is reachable from a global, the object is shared. If I wanted the two to be unable to touch each other's data, I would need two processes.\"",
        belowLevel4:
          "The player says each thread has its own heap or its own copy of the globals, or cannot say what a thread owns.",
      },
      {
        id: "costs",
        title: "Costs",
        statement: "Compare the cost of creating, switching and communicating for each.",
        opening:
          '"An e-book service converts about 300 uploads a minute, each taking a few seconds. Would you start a new process per upload, a new thread per upload, or something else? Talk me through the costs."',
        level4:
          '"Creating a process means building a whole address space, which takes milliseconds, against tens of microseconds for a thread. At five uploads a second that is affordable either way, so start-up cost alone does not decide it; at thousands a second it would, and I would use a pool started once. Switching between threads of one process keeps the same address space, so only registers and the stack change; a process switch also changes the memory map and leaves caches and the TLB cold for the new process. Communicating is the biggest gap: a thread hands over a reference, while a process must serialise and copy the data through the kernel. A converted book of a few megabytes copies in milliseconds, so I would still use a small pool of worker processes, because a converter that crashes on a bad file then takes down only one worker."',
        belowLevel4:
          'The player says "threads are faster" without naming creation, switching and communication, or misses that processes must copy data to share it.',
      },
      {
        id: "isolation",
        title: "Isolation or sharing",
        statement: "Explain the trade between isolation and cheap sharing.",
        opening:
          '"A chat app lets users install plug-ins written by strangers. Do the plug-ins run as threads inside the app or as separate processes?"',
        level4:
          "\"Separate processes. A plug-in thread could read every message in the app's memory, overwrite the app's data, or crash in native code and take the whole app with it, because threads trust each other with all of the process's memory. A plug-in process can only reach the app through the messages the app chooses to accept, and if it crashes the app notices and carries on. I pay for that with slower start-up and with copying every message across, which for chat-sized messages is cheap. If the plug-ins were our own code and needed to read a large shared index many times a second, I would weigh it the other way and might accept threads. A middle path is one process for all plug-ins, which isolates the app but not the plug-ins from each other.\"",
        belowLevel4:
          "The player picks threads because they are cheaper and calls that safer, or cannot say what isolation protects against.",
      },
      {
        id: "shared-variables",
        title: "What threads share",
        statement: "Say which variables two threads of one program share.",
        opening:
          '"Two threads both run `def census(words): counts = {}` and then add their counts into a module-level dict called `TOTALS`. Which names and objects do the two threads share?"',
        level4:
          '"They share `TOTALS`, because module globals live in the process\'s memory and every thread sees the same dict. `words` and `counts` are local names, so each call has its own on its own stack, and each `counts` is a new dict, so those are not shared. The edge is that names and objects differ: if both threads were passed the same list as `words`, the names would be separate but the list would be shared. Class attributes are shared, attributes of an object both threads hold are shared, and only something like `threading.local()` gives a value per thread. Since both threads write to `TOTALS`, that is the dict that needs protecting, which is the next subconcept."',
        belowLevel4:
          "The player says local variables are shared, or says a list passed to both threads is copied for each.",
      },
    ],
  },

  drills: [
    {
      id: "who-sees-the-write",
      type: "trace",
      title: "Two threads and a process write to globals",
      subskills: ["process", "thread", "shared-variables"],
      prompt: [
        "Trace this program. The threads and the process run one at a time, because each is joined before the next starts.",
        '```python\nimport threading\nimport multiprocessing\n\nvisits = 0\nnames = []\n\ndef visit(name):\n    global visits\n    visits += 1\n    names.append(name)\n\nif __name__ == "__main__":\n    a = threading.Thread(target=visit, args=("a",))\n    a.start()\n    a.join()\n    p = multiprocessing.Process(target=visit, args=("p",))\n    p.start()\n    p.join()\n    b = threading.Thread(target=visit, args=("b",))\n    b.start()\n    b.join()\n    print(visits, names)\n```',
        "For each moment, give `visits` and `names` as the main thread sees them, and say why.",
      ],
      table: {
        promptLabel: "Moment",
        columns: [
          { id: "visits", label: "visits", marking: "exact" },
          { id: "names", label: "names, or printed line", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Just after `a.join()`",
            cells: {
              visits: "1",
              names: "`['a']`",
              why: "Thread `a` runs inside the main thread's process, so its writes to the globals are the main thread's globals.",
            },
            calc: { visits: "0 + 1" },
          },
          {
            prompt: "Just after `p.join()`",
            cells: {
              visits: "1",
              names: "`['a']`",
              why: "Process `p` has its own address space. It added one to its own `visits` and appended to its own `names`, and the parent never sees either write.",
            },
            calc: { visits: "0 + 1" },
          },
          {
            prompt: "Just after `b.join()`",
            cells: {
              visits: "2",
              names: "`['a', 'b']`",
              why: "Thread `b` writes to the same globals as `a` did, so it builds on `a`'s write and knows nothing of `p`'s.",
            },
            calc: { visits: "1 + 1" },
          },
          {
            prompt: "What the last line prints",
            cells: {
              visits: "2",
              names: "`2 ['a', 'b']`",
              why: "Two of the three calls ran in the main thread's process.",
            },
            calc: { visits: "1 + 1" },
          },
          {
            prompt:
              'Change line 16 to `p = threading.Thread(target=visit, args=("p",))`. What does the last line print now?',
            cells: {
              visits: "3",
              names: "`3 ['a', 'p', 'b']`",
              why: "All three calls now run as threads of one process and share both globals.",
            },
            calc: { visits: "1 + 1 + 1" },
          },
        ],
      },
    },
    {
      id: "what-each-owns",
      type: "predict",
      title: "What a process and a thread each own",
      subskills: ["process", "thread"],
      prompt: [
        "A process runs three threads.",
        "For each item, say whether every thread has its own, or whether there is one per process that all its threads share. Then say why.",
      ],
      table: {
        promptLabel: "Item",
        columns: [
          {
            id: "owner",
            label: "One per",
            marking: "choice",
            options: ["Thread", "Process"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The program counter, which says what runs next",
            cells: {
              owner: "Thread",
              why: "Each thread is its own path through the code, so each needs its own place in it.",
            },
          },
          {
            prompt: "The ID that `threading.get_ident()` returns",
            cells: {
              owner: "Thread",
              why: "It names the thread, so two threads of one process get different IDs.",
            },
          },
          {
            prompt: "The CPU registers",
            cells: {
              owner: "Thread",
              why: "They hold a thread's working values, so they are saved and restored with the thread.",
            },
          },
          {
            prompt: "The ID that `os.getpid()` returns",
            cells: {
              owner: "Process",
              why: "Every thread of a process reports the same process ID.",
            },
          },
          {
            prompt: "The current working directory, which `os.chdir` changes",
            cells: {
              owner: "Process",
              why: "One thread's `os.chdir` changes where every other thread's relative paths point.",
            },
          },
          {
            prompt: "The address space, the map of memory the code may touch",
            cells: {
              owner: "Process",
              why: "This is what makes a process a process. Threads inside it use one map.",
            },
          },
          {
            prompt: "Open files and network sockets",
            cells: {
              owner: "Process",
              why: "A file one thread opens can be read or closed by another thread of the same process.",
            },
          },
        ],
      },
    },
    {
      id: "crash-or-kill",
      type: "predict",
      title: "What survives a failure",
      subskills: ["isolation"],
      prompt: [
        "A Python program, run on Linux or macOS, has a main thread, a worker thread `t`, and a child process `p`. The global list `rows` starts empty. Each row describes something going wrong; everything else in the program works.",
        "For each row, say what keeps running, and what the main thread can see afterwards. `os._exit(n)` ends the calling process at once with status `n`, without any clean-up.",
      ],
      table: {
        promptLabel: "What goes wrong",
        columns: [
          { id: "survives", label: "What keeps running", marking: "judged" },
          { id: "sees", label: "What the main thread sees", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              '`t` runs `rows.append("half")` and then raises `ValueError`, which nothing catches.',
            cells: {
              survives:
                "Everything except `t`. In Python an unhandled exception ends only its own thread, and a traceback is printed.",
              sees: "`rows` is `['half']`. The half-finished work stays in the shared list.",
            },
          },
          {
            prompt: "`t` calls `sys.exit(3)`.",
            cells: {
              survives:
                "Everything except `t`. In a thread, `sys.exit` only ends that thread, silently.",
              sees: "Nothing changes, and the process does not exit with status 3.",
            },
          },
          {
            prompt: "`t` calls `os._exit(4)`.",
            cells: {
              survives:
                "Nothing in this process. The main thread and `t` end together, and the process exits with status 4. The child `p`, being a separate process, is not ended by it.",
              sees: "Nothing: the main thread no longer runs.",
            },
          },
          {
            prompt: "`t` calls into a C extension that reads address 0 and crashes.",
            cells: {
              survives:
                "Nothing in this process. A segmentation fault kills the whole process, every thread with it.",
              sees: "Nothing: the process is gone.",
            },
          },
          {
            prompt:
              '`p` runs `rows.append("child")` and then raises `ValueError`, which nothing catches. Say also whether `p.exitcode` is 0.',
            cells: {
              survives: "Everything except `p`.",
              sees: "`rows` is still empty, because `p` appended to its own copy, and `p.exitcode` is not 0 (it is 1).",
            },
          },
          {
            prompt:
              "The main thread calls `p.kill()` while `p` is busy, then `p.join()`. Say also whether `p.exitcode` is 0.",
            cells: {
              survives: "The main thread and `t`. Only `p` is killed.",
              sees: "`p.exitcode` is not 0 (it is -9, the negative of the signal that killed it, `SIGKILL`).",
            },
          },
        ],
      },
    },
    {
      id: "start-up-bill",
      type: "predict",
      title: "The bill for creating, switching and copying",
      subskills: ["costs"],
      prompt: [
        "A server handles 400 requests a second. On its machine, starting a process takes 20 ms of CPU time and starting a thread takes 0.05 ms. A switch between two processes costs 5 µs, and a switch between two threads of one process costs 2 µs, before any cache effects. Copying data between processes runs at 2,000 MB a second.",
        "Work out each cost, and say what it tells you.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "value", label: "Value", marking: "exact" },
          { id: "meaning", label: "What it tells you", marking: "judged" },
        ],
        rows: [
          {
            prompt: "CPU time spent each second starting one new process per request, in ms",
            cells: {
              value: "8,000",
              meaning:
                "8 seconds of CPU every second: eight cores doing nothing but starting processes.",
            },
            calc: { value: "400 * 20", meaning: "400 * 20 / 1000" },
          },
          {
            prompt: "CPU time spent each second starting one new thread per request, in ms",
            cells: {
              value: "20",
              meaning: "2 percent of one core, which is affordable.",
            },
            calc: { value: "400 * 0.05", meaning: "400 * 0.05 / 1000 * 100" },
          },
          {
            prompt: "How many times more a process costs to start than a thread",
            cells: {
              value: "400",
              meaning: "The address space is what costs: a thread needs only a stack.",
            },
            calc: { value: "20 / 0.05" },
          },
          {
            prompt: "Start-up cost, in ms, of a pool of 16 worker processes started once",
            cells: {
              value: "320",
              meaning:
                "Paid once at start-up instead of every second. A pool removes the creation cost from the request path.",
            },
            calc: { value: "16 * 20" },
          },
          {
            prompt: "CPU time each second, in ms, for 10,000 process switches",
            cells: {
              value: "50",
              meaning:
                "5 percent of a core, before the cold caches and TLB that a change of address space leaves behind.",
            },
            calc: { value: "10_000 * 5 / 1000", meaning: "10_000 * 5 / 1000 / 1000 * 100" },
          },
          {
            prompt: "CPU time each second, in ms, for 10,000 thread switches",
            cells: {
              value: "20",
              meaning:
                "2 percent of a core, and the caches stay useful because the memory is the same.",
            },
            calc: { value: "10_000 * 2 / 1000", meaning: "10_000 * 2 / 1000 / 1000 * 100" },
          },
          {
            prompt: "Time, in ms, to hand a 40 MB result from a worker process to its parent",
            cells: {
              value: "20",
              meaning:
                "Plus the time to serialise it. A worker thread hands over a reference to the same object and copies nothing.",
            },
            calc: { value: "40 / 2000 * 1000" },
          },
        ],
      },
    },
    {
      id: "switch-saves",
      type: "predict",
      title: "What a context switch changes",
      subskills: ["costs", "process"],
      prompt: [
        "The CPU stops running one thread and starts another. In case A both threads belong to the same process. In case B they belong to different processes.",
        "For each item, say whether it is saved for the old thread and loaded for the new one in each case.",
      ],
      table: {
        promptLabel: "Item",
        columns: [
          { id: "same", label: "A: same process", marking: "choice", options: ["Yes", "No"] },
          { id: "other", label: "B: other process", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The program counter",
            cells: {
              same: "Yes",
              other: "Yes",
              why: "Every thread has its own place in the code.",
            },
          },
          {
            prompt: "The other CPU registers, including the stack pointer",
            cells: {
              same: "Yes",
              other: "Yes",
              why: "They hold the thread's working values and say which stack is in use.",
            },
          },
          {
            prompt: "The memory map, which says what the addresses mean",
            cells: {
              same: "No",
              other: "Yes",
              why: "Threads of one process use one map. A new process brings its own, so the kernel switches maps.",
            },
          },
          {
            prompt: "The contents of the heap",
            cells: {
              same: "No",
              other: "No",
              why: "Memory is never copied on a switch. A process switch changes which memory is visible, not what is in it.",
            },
          },
          {
            prompt: "Cached address translations in the TLB",
            cells: {
              same: "No",
              other: "Yes",
              why: "In case A they stay valid. In case B the old translations are useless to the new process: they are flushed, or ignored where the CPU tags them by address space, and the new process starts cold.",
            },
          },
        ],
      },
    },
    {
      id: "send-a-list",
      type: "predict",
      title: "Handing a list to a thread and to a process",
      subskills: ["costs", "isolation"],
      prompt: [
        "Trace this program.",
        '```python\nimport threading\nimport multiprocessing\n\ndef tag(rows):\n    rows.append("tagged")\n\nif __name__ == "__main__":\n    rows = ["r1", "r2"]\n    t = threading.Thread(target=tag, args=(rows,))\n    t.start()\n    t.join()\n    print(len(rows))\n    p = multiprocessing.Process(target=tag, args=(rows,))\n    p.start()\n    p.join()\n    print(len(rows))\n```',
        "Answer each question.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "What does the first `print` show?",
            cells: {
              answer: "3",
              why: "The thread received a reference to the same list and appended to it.",
            },
            calc: { answer: "2 + 1" },
          },
          {
            prompt: "What does the second `print` show?",
            cells: {
              answer: "3",
              why: "The process received a copy of the list. It appended to the copy, which disappeared when it ended.",
            },
            calc: { answer: "2 + 1" },
          },
          {
            prompt: "How many items did the list inside `p` hold after its append?",
            cells: {
              answer: "4",
              why: "Its copy was made from the parent's list of 3, after the thread had appended.",
            },
            calc: { answer: "3 + 1" },
          },
          {
            prompt:
              "The parent needs the child's list. Give `p` a target of its own that also takes a `multiprocessing.Queue` called `q`: it appends to `rows` as `tag` does, then runs `q.put(rows)`. The parent runs `got = q.get()` before `p.join()`. What is `len(got)`?",
            cells: {
              answer: "4",
              why: "The queue carries a copy of the child's list back through the operating system, which is a cost a thread never pays. A global or a return value would have stayed inside the child.",
            },
            calc: { answer: "3 + 1" },
          },
        ],
      },
    },
    {
      id: "shared-or-own",
      type: "predict",
      title: "Which names two threads share",
      subskills: ["shared-variables"],
      prompt: [
        "Read this program. `threading.local()` makes an object whose attributes have a separate value in each thread.",
        '```python\nimport threading\n\nPAGE_SIZE = 20\nseen = {}\nmine = threading.local()\n\nclass Tally:\n    runs = 0\n\n    def __init__(self):\n        self.count = 0\n\ndef work(name, tally, batch):\n    done = len(batch)\n    mine.name = name\n    batch.append(name)\n    tally.count += 1\n    Tally.runs += 1\n    seen[name] = done\n\nt = Tally()\nshared_batch = []\nx = threading.Thread(target=work, args=("x", t, shared_batch))\ny = threading.Thread(target=work, args=("y", t, []))\nx.start()\nx.join()\ny.start()\ny.join()\nprint(seen, t.count, Tally.runs, shared_batch)\n```',
        "For each value, say whether threads `x` and `y` share it, and why. The last row asks for the printed line.",
      ],
      table: {
        promptLabel: "Value",
        columns: [
          {
            id: "shared",
            label: "Shared by x and y",
            marking: "choice",
            options: ["Yes", "No", "Not a question of sharing"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`PAGE_SIZE`",
            cells: {
              shared: "Yes",
              why: "A module global. Nothing writes it, so sharing it is harmless.",
            },
          },
          {
            prompt: "The dict `seen`",
            cells: { shared: "Yes", why: "A module global that both threads write to." },
          },
          {
            prompt: "`done`",
            cells: {
              shared: "No",
              why: "A local variable: each call has its own on its own stack.",
            },
          },
          {
            prompt: "`mine.name`",
            cells: {
              shared: "No",
              why: "`mine` is shared, but each thread sees its own `name` attribute on it.",
            },
          },
          {
            prompt: "`tally.count`",
            cells: {
              shared: "Yes",
              why: "Both threads were passed the same `Tally` object, so the names differ but the object is one.",
            },
          },
          {
            prompt: "`Tally.runs`",
            cells: { shared: "Yes", why: "A class attribute, stored once on the class." },
          },
          {
            prompt: "The list `batch` refers to",
            cells: {
              shared: "No",
              why: "`x` gets `shared_batch` and `y` gets a new empty list. `x`'s list is shared with the main thread, but not with `y`.",
            },
          },
          {
            prompt: "The printed line",
            cells: {
              shared: "Not a question of sharing",
              why: "`{'x': 0, 'y': 0} 2 2 ['x']`. Each thread's `batch` was empty when it read its length.",
            },
            calc: { why: ["0", "1 + 1"] },
          },
        ],
      },
    },
    {
      id: "threads-or-processes",
      type: "implement",
      title: "Threads or processes for four designs",
      subskills: ["isolation", "costs"],
      prompt: [
        "For each design, choose threads or processes for the units of work, and give the reason that decides it.",
      ],
      answer: {
        promptLabel: "Design",
        columns: [
          {
            id: "choice",
            label: "Choice",
            marking: "choice",
            options: ["Threads", "Processes"],
          },
          { id: "reason", label: "Reason", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A web server whose requests mostly wait on the database, and which keeps an in-memory cache of rendered pages that every request reads.",
            cells: {
              choice: "Threads",
              reason:
                "Cheap to create and switch, and every request can read the one cache without a copy. The requests are our own code.",
            },
          },
          {
            prompt:
              "A service that runs scripts uploaded by customers, any of which may crash, loop or read memory it should not.",
            cells: {
              choice: "Processes",
              reason:
                "Each script must be isolated from the service and from the other customers, and a crash must take only its own script down.",
            },
          },
          {
            prompt:
              "A desktop drawing app that saves a large drawing in the background while the user keeps drawing.",
            cells: {
              choice: "Threads",
              reason:
                "The saver needs the drawing that is already in memory. A process would have to be sent a copy of it first.",
            },
          },
          {
            prompt:
              "A nightly batch that runs 40 third-party report generators, some of which leak memory.",
            cells: {
              choice: "Processes",
              reason:
                "When a process ends, the operating system takes back all its memory, so a leak dies with it. A bad generator cannot corrupt the others.",
            },
          },
        ],
      },
      markingNotes: [
        "The reason must name the deciding property: sharing a large in-memory object, or isolation from crashes, untrusted code or leaks.",
        "For the web server, a pool of threads is a better answer than a new thread per request; give full credit to either with the right reason.",
        'An answer of "threads, because they are cheaper" for the customer scripts fails the row: cheaper is not safer.',
      ],
    },
    {
      id: "isolated-or-shared",
      type: "trigger",
      title: "Seven unlabelled requirements",
      subskills: ["isolation", "costs"],
      prompt: [
        "Each requirement or symptom is shown without a label.",
        "Name what it calls for and the words that decided it.",
      ],
      statements: [
        {
          text: "Each school on the platform runs its own grading rules, written by its own staff, and the schools must be isolated from each other: one school's rule must never see another school's marks.",
          answer: "Separate processes",
          subconcept: "system-design.processes-and-threads.processes-versus-threads",
          why: '"Isolated from each other" asks for separate address spaces, which only processes give.',
        },
        {
          text: "The route planner loads a 6 GB road map at start-up, and every request reads it. Each worker shares memory with the others because the machine has room for one copy of the map, not one per worker.",
          answer: "Threads in one process",
          subconcept: "system-design.processes-and-threads.processes-versus-threads",
          why: '"Shares memory" with one large read-mostly object points to threads, which see it without a copy.',
        },
        {
          text: "Last night a single malformed invoice crashed the billing server, and one crash takes everything down: every other customer's invoice run stopped with it.",
          answer: "Separate processes",
          subconcept: "system-design.processes-and-threads.processes-versus-threads",
          why: '"One crash takes everything down" is the symptom of work that shares one process. In separate ones, a crash stays in one unit.',
        },
        {
          text: "A profile of the ticket server shows it running 3,000 threads, and the CPU spends a large share of its time on each context switch between them instead of on messages.",
          answer: "Too many threads: switching cost",
          subconcept: "system-design.processes-and-threads.processes-versus-threads",
          why: '"Context switch" overhead is the cost of switching that this subconcept compares. How many threads to run is taken further in SD-P1.1.',
        },
        {
          text: "When a seller uploads a catalogue, spawn a worker to resize the photos so that the upload page can answer at once.",
          answer: "A worker thread or process, chosen by what it must share and what may crash",
          subconcept: "system-design.processes-and-threads.processes-versus-threads",
          why: '"Spawn a worker" asks for a second unit of execution. The photos are files on disk, so a process costs little extra here and keeps a crashing image library away from the web server.',
        },
        {
          text: "Two requests at the same time each added one to the page's like count, and the count went up by one.",
          answer: "A race condition on a shared counter",
          subconcept: "system-design.processes-and-threads.race-conditions-and-mutual-exclusion",
          why: '"Two requests at the same time" losing a write is a race, SD-G3.2.',
        },
        {
          text: "The nightly risk model is CPU-heavy, and it should use all the cores of the machine.",
          answer: "Parallelism across cores",
          subconcept: "system-design.concurrency.concurrency-versus-parallelism",
          why: '"CPU-heavy" and "use all the cores" are SD-P1.1 triggers.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "memory", type: "frames" },
      { id: "threads", type: "lanes" },
    ],
    presets: [
      {
        id: "A",
        label: "Two threads and a second process write to hits and cache",
        steps: [
          {
            caption:
              "Two processes run the same server program. P1 has a main thread and threads T1 and T2; P2 has one thread.",
            views: [aMemory(aStart), aLanes(aStart, [])],
          },
          {
            caption: "T1 adds one to `hits`.",
            ask: {
              kind: "choice",
              prompt: "Which threads will now see `hits` as 1?",
              options: ["T1 only", "T1, T2 and P1's main thread", "Every thread in both processes"],
              answer: "T1, T2 and P1's main thread",
            },
            views: [aMemory(aT1Hit), aLanes(aT1Hit, aTimeline.slice(0, 1))],
          },
          {
            caption: "T1 stores the rendered home page in `cache`.",
            views: [aMemory(aT1Cache, ["o1"]), aLanes(aT1Cache, aTimeline.slice(0, 2))],
          },
          {
            caption: "T2 adds one to `hits`, building on T1's write.",
            views: [aMemory(aT2Hit), aLanes(aT2Hit, aTimeline.slice(0, 3))],
          },
          {
            caption: "T2 reads the cached page into its local `page`, on its own stack.",
            ask: {
              kind: "value",
              prompt: "Can T1 see T2's `page`?",
              answer:
                "No. It is a local on T2's stack. Only the page object in the cache is shared.",
            },
            views: [aMemory(aT2Page), aLanes(aT2Page, aTimeline.slice(0, 4))],
          },
          {
            caption: "P2 adds one to its own `hits`.",
            ask: {
              kind: "value",
              prompt: "What does P1's main thread see for `hits` now?",
              answer: "2. P2 changed its own copy, in its own address space.",
            },
            views: [aMemory(aP2Hit), aLanes(aP2Hit, aTimeline.slice(0, 5))],
          },
          {
            caption: "P2 stores a different home page in its own `cache`.",
            ask: {
              kind: "value",
              prompt: 'What would T2 get if it read `cache["/home"]` again?',
              answer: "page v1. P1's cache never changed.",
            },
            views: [aMemory(aP2Cache, ["o2"]), aLanes(aP2Cache, aTimeline.slice(0, 6))],
          },
          {
            caption: "P1's main thread resets `hits` to 0. Every thread of P1 sees it; P2 keeps 1.",
            views: [aMemory(aReset), aLanes(aReset, aTimeline)],
          },
        ],
        switches: [
          {
            id: "third-thread",
            label: "Run P2's work as a third thread of P1",
            steps: [
              {
                caption: "One process, P1, with a main thread and threads T1, T2 and T3.",
                views: [aMemory(t3Start), aLanes(t3Start, [])],
              },
              {
                caption: "T1 adds one to `hits`.",
                views: [aMemory(t3T1Hit), aLanes(t3T1Hit, t3Timeline.slice(0, 1))],
              },
              {
                caption: "T1 stores the rendered home page in `cache`.",
                views: [aMemory(t3T1Cache, ["o1"]), aLanes(t3T1Cache, t3Timeline.slice(0, 2))],
              },
              {
                caption: "T2 adds one to `hits`.",
                views: [aMemory(t3T2Hit), aLanes(t3T2Hit, t3Timeline.slice(0, 3))],
              },
              {
                caption: "T2 reads the cached page into its local `page`.",
                views: [aMemory(t3T2Page), aLanes(t3T2Page, t3Timeline.slice(0, 4))],
              },
              {
                caption: "T3 adds one to `hits`, and this time every thread sees it.",
                ask: {
                  kind: "value",
                  prompt: "What does T1 see for `hits` now?",
                  answer: "3. T3 wrote to the same global.",
                },
                views: [aMemory(t3Hit), aLanes(t3Hit, t3Timeline.slice(0, 5))],
              },
              {
                caption: "T3 overwrites the cached home page for every thread.",
                ask: {
                  kind: "value",
                  prompt: "What does T2's local `page` hold now?",
                  answer: "Still page v1. The cache entry changed, but `page` was read before.",
                },
                views: [aMemory(t3Cache, ["o1"]), aLanes(t3Cache, t3Timeline.slice(0, 6))],
              },
              {
                caption: "The main thread resets `hits` to 0 for all four threads.",
                views: [aMemory(t3Reset), aLanes(t3Reset, t3Timeline)],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "A thread raises, then a process is killed",
        steps: [
          {
            caption:
              "P1 has a main thread and threads T1 and T2, which add rows to the shared list `rows`. P2 is a separate process with its own `rows`.",
            views: [bMemory(bStart), bLanes(bStart, [])],
          },
          {
            caption: "T1 appends a row it has only half built.",
            views: [bMemory(bHalf, ["o1"]), bLanes(bHalf, bTimeline.slice(0, 1))],
          },
          {
            caption: "T1 raises an exception that nothing catches, and T1 ends.",
            ask: {
              kind: "choice",
              prompt: "What happens to T2 and P1's main thread?",
              options: [
                "They keep running",
                "They end with T1",
                "They pause until someone restarts T1",
              ],
              answer: "They keep running",
            },
            views: [bMemory(bRaised), bLanes(bRaised, bTimeline.slice(0, 2))],
          },
          {
            caption: "P1's main thread counts the rows in the shared list.",
            ask: {
              kind: "value",
              prompt: "What is `count`?",
              answer: "1. T1's half-built row is still in the list.",
            },
            views: [bMemory(bCounted), bLanes(bCounted, bTimeline.slice(0, 3))],
          },
          {
            caption: "P1's main thread kills P2. Its stack, globals and list all go with it.",
            views: [bMemory(bKilled), bLanes(bKilled, bTimeline.slice(0, 4))],
          },
          {
            caption: "T2 carries on and appends the next row. Nothing in P1 noticed P2 go.",
            views: [bMemory(bT2, ["o1"]), bLanes(bT2, bTimeline)],
          },
        ],
        switches: [
          {
            id: "native-crash",
            label: "T1 crashes in native code instead of raising",
            steps: [
              {
                caption:
                  "P1 has a main thread and threads T1 and T2, which add rows to the shared list `rows`. P2 is a separate process with its own `rows`.",
                views: [bMemory(bStart), bLanes(bStart, [])],
              },
              {
                caption: "T1 appends a row it has only half built.",
                views: [bMemory(segvHalf, ["o1"]), bLanes(segvHalf, segvTimeline.slice(0, 1))],
              },
              {
                caption: "T1 hits a segmentation fault inside a C extension.",
                ask: {
                  kind: "choice",
                  prompt: "What is left running?",
                  options: ["Everything but T1", "P2 only", "Nothing"],
                  answer: "P2 only",
                },
                views: [bMemory(segvGone), bLanes(segvGone, segvTimeline.slice(0, 2))],
              },
              {
                caption: "P2 appends a row to its own list. The crash in P1 did not reach it.",
                views: [bMemory(segvP2, ["o2"]), bLanes(segvP2, segvTimeline)],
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
        id: "process-owns",
        subskill: "process",
        question: "What does a running process have that the program file on disk does not?",
        options: [
          { correct: true, text: "Its own address space, holding its globals, heap and stacks" },
          {
            correct: false,
            text: "Nothing of its own: every process of one program uses the same variables",
            wrongIdea: "Two processes share variables by default.",
          },
          {
            correct: false,
            text: "Its own heap for each of its threads",
            wrongIdea: "Each thread has its own heap.",
          },
          {
            correct: false,
            text: "Only a name in the task manager",
            wrongIdea: "A process is just the program under another name.",
          },
        ],
      },
      {
        id: "second-copy",
        subskill: "process",
        question:
          "A shell starts one script twice, as two processes. One of them sets its global `level` to 11. What does the other see?",
        options: [
          {
            correct: false,
            text: "11, because both run the same script",
            wrongIdea: "Two processes share variables by default.",
          },
          {
            correct: false,
            text: "11, once the operating system copies the change across",
            wrongIdea: "Two processes share variables by default.",
          },
          { correct: true, text: "Its own `level`, unchanged" },
          {
            correct: false,
            text: "An error, because two processes cannot run one script",
            wrongIdea: "One program can run as only one process.",
          },
        ],
      },
      {
        id: "thread-owns",
        subskill: "thread",
        question: "What does each thread in a process have of its own?",
        options: [
          {
            correct: false,
            text: "Its own heap",
            wrongIdea: "Each thread has its own heap.",
          },
          { correct: true, text: "Its own stack, registers and program counter" },
          {
            correct: false,
            text: "Its own copy of the module's globals",
            wrongIdea: "Each thread has its own heap.",
          },
          {
            correct: false,
            text: "Its own address space",
            wrongIdea: "A thread is a small process.",
          },
        ],
      },
      {
        id: "object-handoff",
        subskill: "thread",
        question:
          "Thread M builds a dict of 5,000 prices and stores it in a global. Thread N, in the same process, then reads the global. What does N get?",
        options: [
          { correct: true, text: "The same dict object that M built" },
          {
            correct: false,
            text: "A copy of the dict, made for N's heap",
            wrongIdea: "Each thread has its own heap.",
          },
          {
            correct: false,
            text: "Nothing, because objects stay on the heap of the thread that made them",
            wrongIdea: "Each thread has its own heap.",
          },
          {
            correct: false,
            text: "Nothing until M ends",
            wrongIdea: "A thread's writes appear only when it finishes.",
          },
        ],
      },
      {
        id: "send-to-child",
        subskill: "costs",
        question:
          "A parent process puts a 250 MB list on a `multiprocessing.Queue` for a worker process that is already running. What does that cost?",
        options: [
          {
            correct: false,
            text: "Nothing: the worker reads the parent's list in place",
            wrongIdea: "Two processes share variables by default.",
          },
          {
            correct: true,
            text: "The list is serialised and copied across to the worker, which takes time and a second 250 MB",
          },
          {
            correct: false,
            text: "Nothing, as long as the worker only reads the list",
            wrongIdea: "Two processes share variables by default.",
          },
          {
            correct: false,
            text: "The same as handing it to a thread",
            wrongIdea: "Processes communicate as cheaply as threads.",
          },
        ],
      },
      {
        id: "switch-extra",
        subskill: "costs",
        question:
          "What does a switch between two processes cost that a switch between two threads of one process does not?",
        options: [
          {
            correct: false,
            text: "Saving the program counter",
            wrongIdea: "A thread switch saves nothing.",
          },
          {
            correct: true,
            text: "Changing the memory map, which leaves the new process with cold caches and TLB",
          },
          {
            correct: false,
            text: "Copying the old process's heap to disk",
            wrongIdea: "A switch copies memory.",
          },
          {
            correct: false,
            text: "Nothing: the two cost exactly the same",
            wrongIdea: "Threads and processes cost the same to switch.",
          },
        ],
      },
      {
        id: "untrusted-decoders",
        subskill: "isolation",
        question:
          "A photo site decodes uploaded files with an image library that sometimes crashes on corrupt files. How should the decoders run?",
        options: [
          {
            correct: false,
            text: "As threads, because they are cheaper and therefore safer",
            wrongIdea: "Threads are the safer choice because they are cheaper.",
          },
          {
            correct: true,
            text: "As separate processes, so a crash takes down one decoder and not the site",
          },
          {
            correct: false,
            text: "As threads, because each thread has its own heap and cannot damage the others",
            wrongIdea: "Each thread has its own heap.",
          },
          {
            correct: false,
            text: "As threads, because a crash in one thread never affects another",
            wrongIdea: "A thread is isolated like a process.",
          },
        ],
      },
      {
        id: "move-to-threads",
        subskill: "isolation",
        question:
          "A team moves its job runner from one process per job to one thread per job, to save memory. What do they give up?",
        options: [
          {
            correct: false,
            text: "Nothing: threads are cheaper, so they are also the safer choice",
            wrongIdea: "Threads are the safer choice because they are cheaper.",
          },
          {
            correct: false,
            text: "Nothing, because the job processes already shared their variables",
            wrongIdea: "Two processes share variables by default.",
          },
          {
            correct: true,
            text: "Isolation: one job's crash or stray write can now reach every other job",
          },
          {
            correct: false,
            text: "The ability to share data between jobs",
            wrongIdea: "Threads share less than processes.",
          },
        ],
      },
      {
        id: "plugin-host",
        subskill: "isolation",
        question:
          "An editor runs every extension as a thread inside the editor. Which problem follows from that choice?",
        options: [
          {
            correct: false,
            text: "None, because threads are the safer choice when they are cheaper",
            wrongIdea: "Threads are the safer choice because they are cheaper.",
          },
          {
            correct: true,
            text: "An extension can read or overwrite any of the editor's memory",
          },
          {
            correct: false,
            text: "Each extension needs its own copy of the open file",
            wrongIdea: "Each thread has its own heap.",
          },
          {
            correct: false,
            text: "Extensions cannot see the open file at all",
            wrongIdea: "Each thread has its own heap.",
          },
        ],
      },
      {
        id: "which-is-shared",
        subskill: "shared-variables",
        question:
          "Two threads run `def scan(lines): found = []` and then each appends to a module-level list `MATCHES`. Which do they share?",
        options: [
          { correct: true, text: "`MATCHES`" },
          {
            correct: false,
            text: "`found`, because it is created by the same function",
            wrongIdea: "A function's local variables are shared by every thread that runs it.",
          },
          {
            correct: false,
            text: "Nothing, because each thread has its own heap",
            wrongIdea: "Each thread has its own heap.",
          },
          {
            correct: false,
            text: "Both `found` and `MATCHES`",
            wrongIdea: "A function's local variables are shared by every thread that runs it.",
          },
        ],
      },
      {
        id: "local-escapes",
        subskill: "shared-variables",
        question:
          "Each of two threads makes `buf = []` inside its function and then appends `buf` to a global list `ALL`. Which statement is true?",
        options: [
          {
            correct: false,
            text: "Neither list can be reached by the other thread, because each thread has its own heap",
            wrongIdea: "Each thread has its own heap.",
          },
          {
            correct: true,
            text: "The name `buf` is private to each thread, but both lists can now be reached by either thread through `ALL`",
          },
          {
            correct: false,
            text: "Both threads share one `buf`, because they run the same line",
            wrongIdea: "A function's local variables are shared by every thread that runs it.",
          },
          {
            correct: false,
            text: "`ALL` holds copies of the lists, so changing a `buf` later changes nothing in `ALL`",
            wrongIdea: "Storing an object in a shared list copies it.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "explain-choice",
        fields: [
          {
            id: "first",
            label: "First choice",
            asks: "Why the first system uses the unit it uses, and what that unit protects or saves.",
            subskills: ["isolation", "process"],
          },
          {
            id: "second",
            label: "Second choice",
            asks: "Why the second system uses the unit it uses, and what that unit protects or saves.",
            subskills: ["isolation", "thread"],
          },
          {
            id: "costs",
            label: "What each pays",
            asks: "The cost of each choice in creation, switching and communication.",
            subskills: ["costs"],
          },
        ],
      },
      {
        id: "shared-marking",
        fields: [
          {
            id: "shared",
            label: "Shared",
            asks: "Every name or object that more than one thread can reach.",
            subskills: ["shared-variables", "thread"],
          },
          {
            id: "own",
            label: "Per thread",
            asks: "Every name that belongs to one thread alone.",
            subskills: ["shared-variables", "thread"],
          },
          {
            id: "risk",
            label: "Writes to watch",
            asks: "Which shared values are written by more than one thread.",
            subskills: ["shared-variables"],
          },
        ],
      },
      {
        id: "context-switch",
        fields: [
          {
            id: "saved",
            label: "Saved and restored",
            asks: "What the kernel saves for the old thread and loads for the new one.",
            subskills: ["costs", "thread"],
          },
          {
            id: "process-extra",
            label: "Extra for a process",
            asks: "What changes only when the new thread is in another process.",
            subskills: ["costs", "process"],
          },
          {
            id: "why-it-costs",
            label: "Why it costs time",
            asks: "Where the time goes, during the switch and after it.",
            subskills: ["costs"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "tabs-and-requests",
        form: "explain-choice",
        prompt:
          "A browser runs each tab as a process and a web server runs each request on a thread. Explain both choices.",
        judgeLooksFor: [
          "Tabs load code from untrusted sites, so a tab must not read another tab's memory.",
          "A crashed tab takes down only its own process.",
          "Requests on one server are the server's own code and share its caches and connection pool.",
          "Threads are cheap to create and switch, which matters at many requests a second.",
          "The browser pays for isolation with memory and with copying messages between processes.",
        ],
      },
      {
        id: "mark-shared",
        form: "shared-marking",
        prompt:
          'Mark the shared variables in this 15-line threaded program.\n\n```python\nimport threading\n\nRATE = 1.25\norders = []\n\ndef price(item, qty):\n    subtotal = item["cost"] * qty\n    orders.append(subtotal * RATE)\n    item["sold"] = item.get("sold", 0) + qty\n\nstock = {"cost": 8}\na = threading.Thread(target=price, args=(stock, 2))\nb = threading.Thread(target=price, args=({"cost": 4}, 3))\na.start(); a.join(); b.start(); b.join()\nprint(orders, stock)\n```',
        judgeLooksFor: [
          "`RATE` and `orders` are globals, shared by every thread.",
          "`item`, `qty` and `subtotal` are locals, one set per call.",
          "`stock` is shared between the main thread and `a`, which writes `sold` into it.",
          "The dict passed to `b` is reachable only from `b`.",
          "`orders` is the value written by both threads.",
        ],
      },
      {
        id: "context-switch-cost",
        form: "context-switch",
        prompt: "Explain what a context switch saves and restores, and why it costs time.",
        judgeLooksFor: [
          "The program counter, the registers and the stack pointer are saved and loaded.",
          "Between processes, the memory map changes as well.",
          "No useful work runs during the switch itself.",
          "After a process switch the caches and the TLB are cold, so the new process runs slowly for a while.",
          "A switch between threads of one process is cheaper because the address space stays.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Which of your units can crash without taking the others down?"',
    '"What data has to cross from one unit to another, and what does each crossing cost?"',
    '"Name a value that two of your threads both write."',
    '"What would change if you swapped threads for processes, or the other way round?"',
  ],
} satisfies SubconceptInput;
