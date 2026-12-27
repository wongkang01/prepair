// SD-G3.2 Race Conditions and Mutual Exclusion, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Entry = { kind: "action"; lane: string; text: string };
type Var = { name: string; value: string | number | null };

const act = (lane: string, text: string): Entry => ({ kind: "action", lane, text });

/** Two thread lanes beside the shared values, which sit in the lanes view's `shared` strip. */
function threads(t1: Var[], t2: Var[], shared: Var[], timeline: Entry[]) {
  return {
    type: "lanes" as const,
    lanes: [
      { id: "t1", label: "Thread T1", vars: t1 },
      { id: "t2", label: "Thread T2", vars: t2 },
    ],
    timeline,
    shared,
  };
}

// Preset A: `views = 7`, and T1 and T2 each run `views += 1`, split into its three steps.

const reg = (r: number | null): Var[] => [{ name: "r", value: r }];
const views = (n: number): Var[] => [{ name: "views", value: n }];

const lostTimeline: Entry[] = [
  act("t1", "read views into r"),
  act("t2", "read views into r"),
  act("t1", "r = r + 1"),
  act("t2", "r = r + 1"),
  act("t1", "write r to views"),
  act("t2", "write r to views"),
];

const serialTimeline: Entry[] = [
  act("t1", "read views into r"),
  act("t1", "r = r + 1"),
  act("t1", "write r to views"),
  act("t2", "read views into r"),
  act("t2", "r = r + 1"),
  act("t2", "write r to views"),
];

const lockVars = (r: number | null, holds: boolean): Var[] => [
  { name: "r", value: r },
  { name: "holds lock", value: holds ? "yes" : "no" },
];
const lockShared = (n: number, holder: string): Var[] => [
  { name: "views", value: n },
  { name: "lock", value: holder },
];

const lockTimeline: Entry[] = [
  act("t1", "acquire lock"),
  act("t1", "read views into r"),
  act("t2", "acquire lock: waits, T1 holds it"),
  act("t1", "r = r + 1"),
  act("t1", "write r to views"),
  act("t1", "release lock"),
  act("t2", "acquire lock: gets it"),
  act("t2", "read views into r"),
  act("t2", "r = r + 1"),
  act("t2", "write r to views"),
  act("t2", "release lock"),
];

// Preset B: one seat left. Each thread runs
//   if seats_left > 0:
//       seats_left -= 1
//       sold += 1

const seat = (check: string | null, r: number | null): Var[] => [
  { name: "saw", value: check },
  { name: "r", value: r },
];
const seatShared = (left: number, sold: number): Var[] => [
  { name: "seats_left", value: left },
  { name: "sold", value: sold },
];

const seatTimeline: Entry[] = [
  act("t1", "check seats_left > 0"),
  act("t2", "check seats_left > 0"),
  act("t1", "read seats_left into r"),
  act("t1", "r = r - 1"),
  act("t1", "write r to seats_left"),
  act("t1", "sold += 1"),
  act("t2", "read seats_left into r"),
  act("t2", "r = r - 1"),
  act("t2", "write r to seats_left"),
  act("t2", "sold += 1"),
];

const seatLockTimeline: Entry[] = [
  act("t1", "acquire lock"),
  act("t1", "check seats_left > 0"),
  act("t2", "acquire lock: waits, T1 holds it"),
  act("t1", "seats_left -= 1"),
  act("t1", "sold += 1"),
  act("t1", "release lock"),
  act("t2", "acquire lock: gets it"),
  act("t2", "check seats_left > 0"),
  act("t2", "release lock"),
];

const seatLock = (check: string | null, holds: boolean): Var[] => [
  { name: "saw", value: check },
  { name: "holds lock", value: holds ? "yes" : "no" },
];
const seatLockShared = (left: number, sold: number, holder: string): Var[] => [
  { name: "seats_left", value: left },
  { name: "sold", value: sold },
  { name: "lock", value: holder },
];

export default {
  id: "system-design.processes-and-threads.race-conditions-and-mutual-exclusion",
  code: "SD-G3.2",
  track: "system-design",
  tier: "gold",
  subtier: 3,
  pattern: "Processes and Threads",
  name: "Race Conditions and Mutual Exclusion",
  summary:
    "Find the shared data that threads read and write, show the interleaving that breaks it, and protect the smallest section that needs it with a lock.",
  buildsOn: ["system-design.processes-and-threads.processes-versus-threads"],
  followedBy: [
    "system-design.relational-data.transactions-and-acid",
    "system-design.concurrency.synchronisation-primitives",
    "system-design.correctness-patterns.dealing-with-contention",
  ],

  triggers: [
    "two requests at the same time",
    "lost update",
    "wrong only under load",
    "shared counter",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A race condition is a bug where the result depends on the order in which threads happen to be scheduled. It needs data that two threads share and at least one of them writes.",
      },
      {
        kind: "text",
        text: "Most races hide in a line that looks like one step. `queue_len -= 1` reads `queue_len`, subtracts one, and writes the result back, and the scheduler may switch to another thread between any two of those steps. Which orders lose a write is yours to work out.",
      },
      {
        kind: "text",
        text: "A critical section is the stretch of code that reads and writes shared data and must not interleave with the same stretch in another thread. To find it, list the lines that touch shared data, then join those whose answer depends on another's.",
      },
      {
        kind: "text",
        text: "A lock lets one thread at a time into a critical section. `with lock:` waits until no other thread holds the lock, takes it, and releases it when the block ends. What else a lock does and does not promise is for the drills.",
      },
      {
        kind: "code",
        language: "python",
        code: "import threading\n\nlock = threading.Lock()\nqueue_len = 0\n\ndef leave():\n    global queue_len\n    with lock:\n        queue_len -= 1\n",
      },
      {
        kind: "text",
        text: "Why a race can pass every test and still fail in production is yours to work out.",
      },
    ],
    links: [
      {
        title:
          "Operating Systems: Three Easy Pieces, chapter 26, Concurrency: An Introduction (PDF)",
        url: "https://pages.cs.wisc.edu/~remzi/OSTEP/threads-intro.pdf",
      },
      {
        title: "Operating Systems: Three Easy Pieces, chapter 28, Locks (PDF)",
        url: "https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf",
      },
      {
        title: "Python library: threading",
        url: "https://docs.python.org/3/library/threading.html",
        note: "the section on Lock objects",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "race",
        title: "A race condition",
        statement:
          "Define a race condition as a result that depends on the order in which threads are scheduled.",
        opening:
          '"A ticket counter shows 19 left. Two staff sell one ticket each at the same moment, and it now shows 18. Is that a race condition, and what makes it one?"',
        level4:
          '"Yes. Both sales read 19, both computed 18 and both wrote 18, so one sale vanished. The result depends on how the two sales were scheduled: one after the other gives 17, overlapped gives 18. That is the definition, a result that depends on the order the scheduler happens to pick. It needs shared data that at least one side writes; two threads that only read the count, or that each keep their own count, cannot race. It is not about threads alone either: two servers doing the same read, compute and write on one database row race in exactly the same way. The fix is to make the read and the write one indivisible step, with a lock here or a conditional update in the database."',
        belowLevel4:
          "The player calls any multithreaded bug a race, or misses that the result must depend on scheduling order.",
      },
      {
        id: "read-add-write",
        title: "Read, add, write",
        statement:
          "Break `x += 1` into read, add and write, and show an interleaving that loses an update.",
        opening:
          '"A shared `score` is 14. Two threads each run `score += 19`. Show me how it can end at 33."',
        level4:
          "\"`score += 19` is three steps: read `score` into a local value, add 19 to that local value, write it back. Thread one reads 14. Before it writes, thread two reads 14 as well. Thread one adds and writes 33; thread two adds 19 to its own 14 and also writes 33. One update is lost, and the answer should have been 52. Any order where both reads come before either write loses one update; any order where one thread's three steps finish before the other's read gives 52. The same holds for `score = score + 19` and for `+=` on an attribute or a dict entry, because each is still read, compute, write.\"",
        belowLevel4:
          'The player treats `+=` as one step, or can only say "they ran at the same time" without the read and write order.',
        followUps: [
          {
            when: "The player says the two threads cannot both read 14.",
            ask: "\"What stops thread two from running its read after thread one's read but before thread one's write?\"",
          },
        ],
      },
      {
        id: "critical-section",
        title: "Critical section",
        statement: "Mark the critical section of a function.",
        opening:
          '"Here is `def enrol(course, student): if len(course.students) < course.cap: course.students.append(student)`. Mark the critical section."',
        level4:
          '"The check and the append, together. The check reads shared state and the append writes it, and the append is only correct if the check is still true, so a thread must not be able to slip in between them. If I protect only the append, two threads can both see 29 of 30 places, both pass the check and both append, and the course has 31. Anything that touches only the arguments or local values, such as formatting a confirmation email, stays outside, because a longer critical section makes every other enrolment wait. The rule I use: list the lines that read or write shared data, then join every pair where one line\'s correctness depends on what another saw."',
        belowLevel4:
          "The player marks only the line that writes, or wraps the whole function including slow work that touches nothing shared.",
      },
      {
        id: "lock",
        title: "Locks",
        statement: "Protect it with a lock and state what the lock guarantees.",
        opening:
          '"Protect `enrol` with a lock. What exactly does the lock guarantee, and what does it not?"',
        level4:
          '"I create one `threading.Lock` per course, or one for all courses if contention is low, and put the check and the append inside `with course.lock:`. It guarantees that while one thread is inside a block holding that lock, no other thread gets into any block that asks for the same lock, so the check and the append happen together. It guarantees nothing about code that does not take the lock: a second function that appends to `course.students` without it can still race. It does not promise which waiting thread goes next, and a plain `Lock` cannot be taken twice by the same thread. The cost is waiting: every enrolment on that course now queues on the lock, which is why the block holds only the check and the append."',
        belowLevel4:
          "The player says a lock makes the data safe everywhere, or wraps different code paths in different lock objects.",
      },
      {
        id: "rare",
        title: "Why it hides",
        statement: "Explain why the bug appears rarely and why testing may not find it.",
        opening:
          '"Your lost-update bug showed up twice in six months of tests and 37 times on launch day. Explain."',
        level4:
          '"A lost update needs a second thread to read during the tiny window between one thread\'s read and its write. In tests, requests mostly arrive one at a time, so the chance of a second read landing in that window is tiny; on launch day hundreds arrive at once and the chance grows with the square of the rate. Timing also changes with the machine, the load, the Python build and even an added print, so the bug comes and goes. A faster machine shrinks the window but cannot close it. So I would not trust a passing test: I would find the shared write by reading the code, protect it, and then stress it with many threads hitting one value and a check of the total, knowing that even that test proves nothing when it passes."',
        belowLevel4:
          'The player says "it passed the tests, so it is fine", or expects a faster machine to make the race go away.',
      },
    ],
  },

  drills: [
    {
      id: "lost-deposit",
      type: "trace",
      title: "A deposit and a withdrawal interleave",
      subskills: ["read-add-write", "race"],
      prompt: [
        "An account's `balance` is 500. Thread A deposits 40 and thread B withdraws 70. Each thread reads `balance` into its own local value, changes the local value, and writes it back.",
        "The scheduler runs the steps in the order of the rows. Give `balance` and each thread's local value after each step.",
      ],
      table: {
        promptLabel: "Step",
        columns: [
          { id: "balance", label: "balance", marking: "exact" },
          { id: "a", label: "A's local value", marking: "exact" },
          { id: "b", label: "B's local value", marking: "exact" },
        ],
        rows: [
          {
            prompt: "A reads `balance`.",
            cells: { balance: "500", a: "500", b: "none yet" },
            calc: { balance: "500", a: "500" },
          },
          {
            prompt: "B reads `balance`.",
            cells: { balance: "500", a: "500", b: "500" },
            calc: { balance: "500", a: "500", b: "500" },
          },
          {
            prompt: "A adds 40 to its local value.",
            cells: { balance: "500", a: "540", b: "500" },
            calc: { balance: "500", a: "500 + 40", b: "500" },
          },
          {
            prompt: "A writes its local value to `balance`.",
            cells: { balance: "540", a: "540", b: "500" },
            calc: { balance: "500 + 40", a: "500 + 40", b: "500" },
          },
          {
            prompt: "B subtracts 70 from its local value.",
            cells: { balance: "540", a: "540", b: "430" },
            calc: { balance: "500 + 40", a: "500 + 40", b: "500 - 70" },
          },
          {
            prompt: "B writes its local value to `balance`.",
            cells: { balance: "430", a: "540", b: "430" },
            calc: { balance: "500 - 70", a: "500 + 40", b: "500 - 70" },
          },
          {
            prompt:
              "What `balance` should be after both, in any order that does not overlap. Write `none` for both local values.",
            cells: { balance: "470", a: "not used", b: "not used" },
            calc: { balance: "500 + 40 - 70" },
          },
          {
            prompt: "Swap the last two writes: A writes after B. What is `balance` at the end?",
            cells: { balance: "540", a: "540", b: "430" },
            calc: { balance: "500 + 40", a: "500 + 40", b: "500 - 70" },
          },
        ],
      },
    },
    {
      id: "hundred-each",
      type: "predict",
      title: "Two threads each add 1, 100 times",
      subskills: ["read-add-write", "race"],
      prompt: [
        "A shared counter starts at 0. Two threads each run `counter += 1` 100 times, with no lock. Each `+=` is a read, an add and a write, and the scheduler may switch threads between any two steps.",
        "Answer each question, and give a schedule or a reason.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "exact" },
          { id: "why", label: "Schedule or reason", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The largest possible final value",
            cells: {
              answer: "200",
              why: "Every read comes after the other thread's last write, so no update is lost.",
            },
            calc: { answer: "100 + 100" },
          },
          {
            prompt: "The smallest possible final value",
            cells: {
              answer: "2",
              why: "A reads 0. B runs 99 whole increments, reaching 99. A writes 1. B reads 1. A runs its other 99 increments. B writes 2.",
            },
            calc: { answer: "1 + 1", why: ["99", "1", "99", "2"] },
          },
          {
            prompt: "Can the final value be 150?",
            cells: {
              answer: "Yes",
              why: "Any value from 2 to 200 can happen. Here 50 updates are lost.",
            },
            calc: { why: ["2", "200", "200 - 150"] },
          },
          {
            prompt: "Can the final value be 1?",
            cells: {
              answer: "No",
              why: "Every write stores at least 1, so only a read made before any write can see 0. The last write comes from its thread's last read, which follows that thread's 99 earlier writes, so it read at least 1 and writes at least 2.",
            },
            calc: { why: ["100 - 1", "1 + 1"] },
          },
          {
            prompt: "Can the final value be 201?",
            cells: {
              answer: "No",
              why: "There are only 200 additions, and a lost update can only lose them.",
            },
            calc: { why: "100 + 100" },
          },
          {
            prompt:
              "With `with lock:` around `counter += 1` in both threads, which final values are possible?",
            cells: {
              answer: "200",
              why: "Each read, add and write now finishes before the other thread can read.",
            },
            calc: { answer: "100 + 100" },
          },
        ],
      },
    },
    {
      id: "barrier-proof",
      type: "predict",
      title: "A lost update you can run",
      subskills: ["read-add-write", "lock"],
      prompt: [
        "`threading.Barrier(2)` makes each thread that calls `wait()` stop until two threads have called it; then both go on. Here it forces both reads to happen before either write.",
        "```python\nimport threading\n\nbalance = 100\ngate = threading.Barrier(2)\n\ndef deposit(amount):\n    global balance\n    seen = balance\n    gate.wait()\n    balance = seen + amount\n\na = threading.Thread(target=deposit, args=(30,))\nb = threading.Thread(target=deposit, args=(30,))\na.start()\nb.start()\na.join()\nb.join()\nprint(balance)\n```",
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
            prompt: "What does the program print?",
            cells: {
              answer: "130",
              why: "Both threads read 100 before either writes, so both write 130 and one deposit is lost.",
            },
            calc: { answer: "100 + 30", why: ["100", "100 + 30"] },
          },
          {
            prompt: "Does it print the same on every run?",
            cells: {
              answer: "Yes",
              why: "The barrier makes the losing order certain, and both threads write the same value, so the order of the writes does not matter.",
            },
          },
          {
            prompt: "Change line 13 to pass 50 instead of 30. Which values can it print?",
            cells: {
              answer: "130 or 150",
              why: "Both still read 100. Whichever thread writes last wins, and that order is up to the scheduler. It never prints 180.",
            },
            accept: {
              answer: ["150 or 130", "130, 150", "150, 130", "either 130 or 150", "130/150"],
            },
            calc: { answer: ["100 + 30", "100 + 50"], why: "100 + 30 + 50" },
          },
          {
            prompt:
              "Back to 30 and 30. Remove `gate.wait()`, and put the read and the write inside one `with lock:` block, with `lock = threading.Lock()` made once at the top. What does it print?",
            cells: {
              answer: "160",
              why: "The second thread cannot read until the first has written, so both deposits count.",
            },
            calc: { answer: "100 + 30 + 30" },
          },
          {
            prompt:
              "Put the lock only around `balance = seen + amount`, and keep `gate.wait()` before it. What does it print?",
            cells: {
              answer: "130",
              why: "The lock now covers the write but not the read, so both threads still read 100. A lock protects only what is inside it.",
            },
            calc: { answer: "100 + 30", why: "100" },
          },
        ],
      },
    },
    {
      id: "race-or-not",
      type: "predict",
      title: "Race or not",
      subskills: ["race"],
      prompt: ["For each situation, say whether it is a race condition, and why."],
      table: {
        promptLabel: "Situation",
        columns: [
          { id: "race", label: "Race", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Two threads each build a list in a local variable and return it.",
            cells: { race: "No", why: "Nothing is shared, so the order cannot change the result." },
          },
          {
            prompt:
              "Before starting eight threads, the main thread fills a settings dict. The threads only read it, and nothing writes it again.",
            cells: {
              race: "No",
              why: "The data is shared but never written while the threads run.",
            },
          },
          {
            prompt: "Two threads each run `stock -= 1` on a shared global.",
            cells: { race: "Yes", why: "Both read and write shared data, so a write can be lost." },
          },
          {
            prompt:
              "Two threads each write their own name to a shared variable `winner`, and the name left there differs from run to run.",
            cells: {
              race: "Yes",
              why: "Both write the same shared variable, so the result depends on which one is scheduled last.",
            },
          },
          {
            prompt: "Two processes each add one to their own copy of a global counter.",
            cells: {
              race: "No",
              why: "Each process has its own address space, so there is no shared data.",
            },
          },
          {
            prompt:
              "Two web servers each read a product's stock from the database, subtract one, and write the new number back.",
            cells: {
              race: "Yes",
              why: "Shared data written by both, with a read, compute and write that can interleave. No threads in one process are needed.",
            },
          },
        ],
      },
    },
    {
      id: "mark-the-sections",
      type: "predict",
      title: "Mark the critical section",
      subskills: ["critical-section"],
      prompt: [
        "Each function runs in many threads at once. `last`, `tags`, and the two accounts are shared by every thread.",
        "Give the lines that form the critical section, and say why the boundary sits where it does.",
      ],
      table: {
        promptLabel: "Function",
        columns: [
          { id: "section", label: "Critical section", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "```python\ndef next_id():\n    global last\n    last += 1\n    return last\n```",
            cells: {
              section: "`last += 1` and `return last`, together.",
              why: "The return reads `last` again. Another thread can add one in between, so two callers can both get the same ID. Copy `last` into a local inside the lock and return the local.",
            },
          },
          {
            prompt:
              "```python\ndef add_tag(tags, t):\n    if t not in tags:\n        tags.append(t)\n```",
            cells: {
              section: "The check and the append, together.",
              why: "The append is only right if the check is still true. Two threads can both find `t` missing and both append it.",
            },
          },
          {
            prompt:
              "```python\ndef move(src, dst, amount):\n    src.balance -= amount\n    dst.balance += amount\n```",
            cells: {
              section: "Both lines, as one section.",
              why: "Each line is a read, compute and write. Holding them together also stops another thread from seeing money that has left `src` but not reached `dst`.",
            },
          },
          {
            prompt:
              '```python\ndef label(order):\n    text = f"Order {order.id}"\n    return text.upper()\n```',
            cells: {
              section: "None.",
              why: "It reads only its argument and writes only a local, so there is nothing shared to protect, as long as no other thread changes `order.id`.",
            },
          },
        ],
      },
    },
    {
      id: "smallest-lock",
      type: "implement",
      title: "The smallest correct locked block",
      subskills: ["critical-section", "lock"],
      prompt: [
        "`record_sale` runs in many threads at once, one per sale. `shop` is shared by all of them, and `shop.lock` is a `threading.Lock`. The invariant is that `shop.total` is always the sum of the prices in `shop.sales`.",
        '```python\ndef record_sale(shop, item, price):\n    receipt = render_receipt(item, price)\n    email(shop.owner, receipt)\n    shop.total += price\n    shop.sales.append((item, price))\n    if shop.total >= shop.target:\n        shop.target_hit = True\n    write_log(f"sold {item}")\n```',
        "`render_receipt` takes 30 ms and touches only its arguments. `email` takes 200 ms over the network. `write_log` appends a line to a file that handles its own locking.",
        "For each line, say whether it goes inside `with shop.lock:`, and why.",
      ],
      answer: {
        promptLabel: "Line",
        columns: [
          { id: "inside", label: "Inside the lock", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "2: `receipt = render_receipt(item, price)`",
            cells: {
              inside: "No",
              why: "It touches only its arguments. Inside the lock it would make every other sale wait 30 ms.",
            },
          },
          {
            prompt: "3: `email(shop.owner, receipt)`",
            cells: {
              inside: "No",
              why: "Slow network work. Holding the lock for it would let only about 5 sales a second through the whole shop.",
            },
            calc: { why: "1000 / 200" },
          },
          {
            prompt: "4: `shop.total += price`",
            cells: { inside: "Yes", why: "A read, add and write on shared data." },
          },
          {
            prompt: "5: `shop.sales.append((item, price))`",
            cells: {
              inside: "Yes",
              why: "In the same block as line 4, so no thread can see a total that does not match the sales.",
            },
          },
          {
            prompt: "6 and 7: the target check and `shop.target_hit = True`",
            cells: {
              inside: "Yes",
              why: "The check reads the total that line 4 just wrote. Outside the lock it could read a total another sale has changed since.",
            },
          },
          {
            prompt: '8: `write_log(f"sold {item}")`',
            cells: { inside: "No", why: "It touches no shared state of the shop's." },
          },
        ],
      },
      markingNotes: [
        "The answer is one `with shop.lock:` block around lines 4 to 7. Two separate blocks, one for line 4 and one for line 5, fail the invariant row: a reader can run between them.",
        "Wrapping the whole function is correct but fails the brief, which asks for the smallest correct section; the player should name the cost, about 230 ms of waiting per sale.",
        "The app marks lines 6 and 7 outside the lock wrong. Their reason earns half if the player argues that a late `target_hit` is harmless here, and names the race that remains.",
      ],
    },
    {
      id: "what-lock-guarantees",
      type: "predict",
      title: "What a lock does and does not promise",
      subskills: ["lock"],
      prompt: [
        "`lock = threading.Lock()`, and every function that changes the shared `stock` does so inside `with lock:`, apart from one function `restock`, which changes `stock` without it.",
        "Say whether each statement is true, and why.",
      ],
      table: {
        promptLabel: "Statement",
        columns: [
          { id: "true", label: "True", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "While one thread is inside a `with lock:` block, no other thread enters a block that uses `lock`.",
            cells: { true: "Yes", why: "That is the whole promise: mutual exclusion." },
          },
          {
            prompt: "`restock` is stopped while another thread holds the lock.",
            cells: {
              true: "No",
              why: "A lock constrains only code that asks for it. `restock` can still race with every other writer.",
            },
          },
          {
            prompt: "Threads waiting for the lock get it in the order they asked.",
            cells: {
              true: "No",
              why: "Python does not define which waiting thread goes next.",
            },
          },
          {
            prompt: "While a thread holds the lock, no other thread runs at all.",
            cells: {
              true: "No",
              why: "Other threads run other code freely. They wait only if they ask for the same lock.",
            },
          },
          {
            prompt: "If code inside `with lock:` raises an exception, the lock is released.",
            cells: { true: "Yes", why: "`with` releases it however the block ends." },
          },
          {
            prompt:
              "A thread that holds `lock` can enter another `with lock:` block before leaving the first.",
            cells: {
              true: "No",
              why: "A plain `Lock` is not re-entrant, so the thread waits forever for itself. `threading.RLock` allows it.",
            },
          },
          {
            prompt: "Giving `restock` its own `threading.Lock()` makes it safe.",
            cells: {
              true: "No",
              why: "Two different locks do not exclude each other. Every writer of `stock` must use the same lock.",
            },
          },
        ],
      },
    },
    {
      id: "why-rare",
      type: "predict",
      title: "Why the race hides in tests",
      subskills: ["rare"],
      prompt: [
        "A request handler reads a shared counter and writes it back 0.1 ms later. Use this rough model: at `r` requests a second, the chance that another request reads during one request's 0.1 ms window is `r × 0.0001`, so lost updates per second are about `r × r × 0.0001`.",
        "Work out each value, and say what it means.",
      ],
      table: {
        promptLabel: "Setting",
        columns: [
          { id: "value", label: "Value", marking: "exact" },
          { id: "meaning", label: "What it means", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Lost updates per second in a unit test that sends one request at a time",
            cells: {
              value: "0",
              meaning: "With no overlap there is no race to see, however long the test runs.",
            },
            accept: { value: ["None"] },
            calc: { value: "0" },
          },
          {
            prompt: "Lost updates per second on a staging server at 2 requests a second",
            cells: {
              value: "0.0004",
              meaning: "About one every 2,500 seconds, roughly 42 minutes of steady traffic.",
            },
            calc: {
              value: "2 * 2 * 0.0001",
              meaning: ["1 / (2 * 2 * 0.0001)", "round(1 / (2 * 2 * 0.0001) / 60)"],
            },
          },
          {
            prompt: "Lost updates per second in production at 1,000 requests a second",
            cells: {
              value: "100",
              meaning: "The counter is wrong all day.",
            },
            calc: { value: "1000 * 1000 * 0.0001" },
          },
          {
            prompt: "How many times more often it happens in production than on staging",
            cells: {
              value: "250,000",
              meaning:
                "The rate grows with the square of the traffic, so 500 times the traffic gives 250,000 times the losses.",
            },
            calc: {
              value: "(1000 * 1000 * 0.0001) / (2 * 2 * 0.0001)",
              meaning: ["1000 / 2", "(1000 * 1000) / (2 * 2)"],
            },
          },
          {
            prompt:
              "Lost updates per second in production after a faster machine halves the window",
            cells: {
              value: "50",
              meaning:
                "Fewer, but not zero. A faster machine shrinks the window; it cannot close it.",
            },
            calc: { value: "1000 * 1000 * 0.0001 / 2" },
          },
        ],
      },
    },
    {
      id: "three-builds",
      type: "predict",
      title: "One program on three Python builds",
      subskills: ["rare", "read-add-write"],
      prompt: [
        "Two threads each run `x += 1` one million times on a shared global `x`, with no lock. A team ran the program five times on each of three Python builds and recorded what it printed. The correct answer is 2,000,000.",
        "CPython 3.9: 1,552,137, 1,000,000, 1,218,862, 1,315,694, 1,233,873.",
        "CPython 3.14: 2,000,000 on all five runs.",
        "CPython 3.14 free-threaded, which has no global interpreter lock: 2,000,000, 991,333, 911,045, 1,002,448, 1,076,697.",
        "Answer each question.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Is the program correct on CPython 3.14?",
            cells: {
              answer: "No",
              why: "It has the same unprotected read, add and write. That build only lets another thread in at certain points, and in this loop none falls between the read and the write. A small change to the loop, or another build, can lose updates again.",
            },
          },
          {
            prompt: "Do five correct runs show that the code has no race?",
            cells: {
              answer: "No",
              why: "A test can show that a race exists, never that it does not. The free-threaded build even printed the right answer once.",
            },
          },
          {
            prompt: "Is every result on the free-threaded build a lost-update result?",
            cells: {
              answer: "No",
              why: "The first run happened to schedule no harmful overlap. The same code gave four different wrong answers on the other runs.",
            },
          },
          {
            prompt:
              "Would adding `with lock:` around `x += 1` make all three builds print 2,000,000 every time?",
            cells: {
              answer: "Yes",
              why: "The lock makes the read, add and write one step for every thread, on any build.",
            },
          },
        ],
      },
    },
    {
      id: "find-the-shared-state",
      type: "trigger",
      title: "Seven unlabelled reports",
      subskills: ["race", "rare"],
      prompt: [
        "Each report or requirement is shown without a label.",
        "Say what it points to, and name the shared state if there is one.",
      ],
      statements: [
        {
          text: "Two requests at the same time each edited the same album, one changing its title and one its cover photo, and only the cover change survived.",
          answer: "Race condition on the shared album record",
          subconcept: "system-design.processes-and-threads.race-conditions-and-mutual-exclusion",
          why: '"Two requests at the same time" mixing their writes means shared state with no section that keeps each update whole.',
        },
        {
          text: "A user changed their phone number and their email in two tabs. Both saves returned success, but the profile shows the new email and the old phone number: a lost update.",
          answer: "Race condition on the shared profile row",
          subconcept: "system-design.processes-and-threads.race-conditions-and-mutual-exclusion",
          why: '"Lost update": each save read the whole profile and wrote it back over the other.',
        },
        {
          text: "Totals in the sales report are right in every test, but wrong only under load, and never by the same amount twice.",
          answer: "Race condition on the shared running totals",
          subconcept: "system-design.processes-and-threads.race-conditions-and-mutual-exclusion",
          why: '"Wrong only under load" and never the same twice is how a race looks from outside.',
        },
        {
          text: "The download page has a shared counter that every worker thread adds to, and on busy days it reads lower than the web server's access log.",
          answer: "Race condition on the shared download counter",
          subconcept: "system-design.processes-and-threads.race-conditions-and-mutual-exclusion",
          why: '"Shared counter" that falls short of the true count is the textbook lost update.',
        },
        {
          text: "Each hospital's records must stay isolated from each other: a bug in one hospital's import job must never touch another hospital's data.",
          answer: "Separate processes",
          subconcept: "system-design.processes-and-threads.processes-versus-threads",
          why: '"Isolated from each other" asks for isolation, SD-G3.1, not for protecting shared data.',
        },
        {
          text: "Moving stock between two warehouses must be all or nothing: if the second update fails, the first must not stay.",
          answer: "A transaction",
          subconcept: "system-design.relational-data.transactions-and-acid",
          why: '"All or nothing" across two updates is atomicity, SD-G4.2.',
        },
        {
          text: "The crawler may run at most 6 downloads at once, however many threads want one.",
          answer: "A counting semaphore",
          subconcept: "system-design.concurrency.synchronisation-primitives",
          why: '"At most 6 downloads at once" limits how many may enter, SD-P1.2, rather than letting one in at a time.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "threads", type: "lanes" }],
    presets: [
      {
        id: "A",
        label: "Two threads run views += 1 on views = 7",
        steps: [
          {
            caption: "`views` is 7. T1 and T2 are each about to run `views += 1`.",
            views: [threads(reg(null), reg(null), views(7), [])],
          },
          {
            caption: "T1 reads `views` into its own `r`.",
            views: [threads(reg(7), reg(null), views(7), lostTimeline.slice(0, 1))],
          },
          {
            caption: "The scheduler switches. T2 reads `views` into its own `r`.",
            ask: {
              kind: "value",
              prompt: "What value does T2 read?",
              answer: "7. T1 has not written yet.",
            },
            views: [threads(reg(7), reg(7), views(7), lostTimeline.slice(0, 2))],
          },
          {
            caption: "T1 adds one to its `r`.",
            views: [threads(reg(8), reg(7), views(7), lostTimeline.slice(0, 3))],
          },
          {
            caption: "T2 adds one to its `r`.",
            views: [threads(reg(8), reg(8), views(7), lostTimeline.slice(0, 4))],
          },
          {
            caption: "T1 writes 8 to `views`.",
            views: [threads(reg(8), reg(8), views(8), lostTimeline.slice(0, 5))],
          },
          {
            caption: "T2 writes 8 to `views` too, over T1's write.",
            ask: {
              kind: "value",
              prompt: "What should `views` be, and what is it?",
              answer: "It should be 9. It is 8: one update was lost.",
            },
            views: [threads(reg(8), reg(8), views(8), lostTimeline)],
          },
        ],
        switches: [
          {
            id: "one-after-the-other",
            label: "Let T1 finish all three steps first",
            steps: [
              {
                caption: "`views` is 7. T1 and T2 are each about to run `views += 1`.",
                views: [threads(reg(null), reg(null), views(7), [])],
              },
              {
                caption: "T1 reads `views` into its `r`.",
                views: [threads(reg(7), reg(null), views(7), serialTimeline.slice(0, 1))],
              },
              {
                caption: "T1 adds one to its `r`.",
                views: [threads(reg(8), reg(null), views(7), serialTimeline.slice(0, 2))],
              },
              {
                caption: "T1 writes 8 to `views`.",
                views: [threads(reg(8), reg(null), views(8), serialTimeline.slice(0, 3))],
              },
              {
                caption: "T2 reads `views` into its `r`, after T1's write.",
                ask: {
                  kind: "value",
                  prompt: "What value does T2 read this time?",
                  answer: "8",
                },
                views: [threads(reg(8), reg(8), views(8), serialTimeline.slice(0, 4))],
              },
              {
                caption: "T2 adds one to its `r`.",
                views: [threads(reg(8), reg(9), views(8), serialTimeline.slice(0, 5))],
              },
              {
                caption: "T2 writes 9. This order lost nothing, which is why the bug can hide.",
                views: [threads(reg(8), reg(9), views(9), serialTimeline)],
              },
            ],
          },
          {
            id: "with-a-lock",
            label: "Each thread takes a lock around views += 1",
            steps: [
              {
                caption: "`views` is 7, and the lock is free.",
                views: [
                  threads(lockVars(null, false), lockVars(null, false), lockShared(7, "free"), []),
                ],
              },
              {
                caption: "T1 acquires the lock.",
                views: [
                  threads(
                    lockVars(null, true),
                    lockVars(null, false),
                    lockShared(7, "held by T1"),
                    lockTimeline.slice(0, 1),
                  ),
                ],
              },
              {
                caption: "T1 reads `views` into its `r`.",
                views: [
                  threads(
                    lockVars(7, true),
                    lockVars(null, false),
                    lockShared(7, "held by T1"),
                    lockTimeline.slice(0, 2),
                  ),
                ],
              },
              {
                caption: "The scheduler switches to T2, which asks for the lock and has to wait.",
                ask: {
                  kind: "choice",
                  prompt: "What does T2 do now?",
                  options: ["Reads views", "Waits for the lock", "Takes the lock from T1"],
                  answer: "Waits for the lock",
                },
                views: [
                  threads(
                    lockVars(7, true),
                    lockVars(null, false),
                    lockShared(7, "held by T1"),
                    lockTimeline.slice(0, 3),
                  ),
                ],
              },
              {
                caption: "T1 adds one to its `r`.",
                views: [
                  threads(
                    lockVars(8, true),
                    lockVars(null, false),
                    lockShared(7, "held by T1"),
                    lockTimeline.slice(0, 4),
                  ),
                ],
              },
              {
                caption: "T1 writes 8 to `views`.",
                views: [
                  threads(
                    lockVars(8, true),
                    lockVars(null, false),
                    lockShared(8, "held by T1"),
                    lockTimeline.slice(0, 5),
                  ),
                ],
              },
              {
                caption: "T1 releases the lock.",
                views: [
                  threads(
                    lockVars(8, false),
                    lockVars(null, false),
                    lockShared(8, "free"),
                    lockTimeline.slice(0, 6),
                  ),
                ],
              },
              {
                caption: "T2 gets the lock.",
                views: [
                  threads(
                    lockVars(8, false),
                    lockVars(null, true),
                    lockShared(8, "held by T2"),
                    lockTimeline.slice(0, 7),
                  ),
                ],
              },
              {
                caption: "T2 reads `views` into its `r`.",
                views: [
                  threads(
                    lockVars(8, false),
                    lockVars(8, true),
                    lockShared(8, "held by T2"),
                    lockTimeline.slice(0, 8),
                  ),
                ],
              },
              {
                caption: "T2 adds one to its `r`.",
                views: [
                  threads(
                    lockVars(8, false),
                    lockVars(9, true),
                    lockShared(8, "held by T2"),
                    lockTimeline.slice(0, 9),
                  ),
                ],
              },
              {
                caption: "T2 writes 9 to `views`.",
                views: [
                  threads(
                    lockVars(8, false),
                    lockVars(9, true),
                    lockShared(9, "held by T2"),
                    lockTimeline.slice(0, 10),
                  ),
                ],
              },
              {
                caption: "T2 releases the lock. Both updates count.",
                views: [
                  threads(
                    lockVars(8, false),
                    lockVars(9, false),
                    lockShared(9, "free"),
                    lockTimeline,
                  ),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Two threads sell the last seat",
        steps: [
          {
            caption:
              "One seat is left. Each thread runs `if seats_left > 0:` then `seats_left -= 1` and `sold += 1`.",
            views: [threads(seat(null, null), seat(null, null), seatShared(1, 0), [])],
          },
          {
            caption: "T1 checks `seats_left > 0` and sees 1.",
            views: [
              threads(
                seat("1", null),
                seat(null, null),
                seatShared(1, 0),
                seatTimeline.slice(0, 1),
              ),
            ],
          },
          {
            caption: "The scheduler switches. T2 checks `seats_left > 0` and also sees 1.",
            ask: {
              kind: "choice",
              prompt: "Will T2 go on to sell the seat?",
              options: ["Yes", "No"],
              answer: "Yes",
            },
            views: [
              threads(seat("1", null), seat("1", null), seatShared(1, 0), seatTimeline.slice(0, 2)),
            ],
          },
          {
            caption: "T1 reads `seats_left` into its `r`.",
            views: [
              threads(seat("1", 1), seat("1", null), seatShared(1, 0), seatTimeline.slice(0, 3)),
            ],
          },
          {
            caption: "T1 subtracts one from its `r`.",
            views: [
              threads(seat("1", 0), seat("1", null), seatShared(1, 0), seatTimeline.slice(0, 4)),
            ],
          },
          {
            caption: "T1 writes 0 to `seats_left`.",
            views: [
              threads(seat("1", 0), seat("1", null), seatShared(0, 0), seatTimeline.slice(0, 5)),
            ],
          },
          {
            caption: "T1 counts its sale.",
            views: [
              threads(seat("1", 0), seat("1", null), seatShared(0, 1), seatTimeline.slice(0, 6)),
            ],
          },
          {
            caption: "T2, already past its check, reads `seats_left` into its `r`.",
            views: [
              threads(seat("1", 0), seat("1", 0), seatShared(0, 1), seatTimeline.slice(0, 7)),
            ],
          },
          {
            caption: "T2 subtracts one from its `r`.",
            views: [
              threads(seat("1", 0), seat("1", -1), seatShared(0, 1), seatTimeline.slice(0, 8)),
            ],
          },
          {
            caption: "T2 writes -1 to `seats_left`.",
            views: [
              threads(seat("1", 0), seat("1", -1), seatShared(-1, 1), seatTimeline.slice(0, 9)),
            ],
          },
          {
            caption: "T2 counts its sale. Two seats are sold and one existed.",
            ask: {
              kind: "value",
              prompt: "Which lines should have been one critical section?",
              answer: "The check and the subtraction, together.",
            },
            views: [threads(seat("1", 0), seat("1", -1), seatShared(-1, 2), seatTimeline)],
          },
        ],
        switches: [
          {
            id: "lock-check-and-sell",
            label: "Put the check and the sale inside one lock",
            steps: [
              {
                caption: "One seat is left, and the lock is free.",
                views: [
                  threads(
                    seatLock(null, false),
                    seatLock(null, false),
                    seatLockShared(1, 0, "free"),
                    [],
                  ),
                ],
              },
              {
                caption: "T1 acquires the lock.",
                views: [
                  threads(
                    seatLock(null, true),
                    seatLock(null, false),
                    seatLockShared(1, 0, "held by T1"),
                    seatLockTimeline.slice(0, 1),
                  ),
                ],
              },
              {
                caption: "T1 checks `seats_left > 0` and sees 1.",
                views: [
                  threads(
                    seatLock("1", true),
                    seatLock(null, false),
                    seatLockShared(1, 0, "held by T1"),
                    seatLockTimeline.slice(0, 2),
                  ),
                ],
              },
              {
                caption: "T2 asks for the lock and waits.",
                views: [
                  threads(
                    seatLock("1", true),
                    seatLock(null, false),
                    seatLockShared(1, 0, "held by T1"),
                    seatLockTimeline.slice(0, 3),
                  ),
                ],
              },
              {
                caption: "T1 takes the seat.",
                views: [
                  threads(
                    seatLock("1", true),
                    seatLock(null, false),
                    seatLockShared(0, 0, "held by T1"),
                    seatLockTimeline.slice(0, 4),
                  ),
                ],
              },
              {
                caption: "T1 counts its sale.",
                views: [
                  threads(
                    seatLock("1", true),
                    seatLock(null, false),
                    seatLockShared(0, 1, "held by T1"),
                    seatLockTimeline.slice(0, 5),
                  ),
                ],
              },
              {
                caption: "T1 releases the lock.",
                views: [
                  threads(
                    seatLock("1", false),
                    seatLock(null, false),
                    seatLockShared(0, 1, "free"),
                    seatLockTimeline.slice(0, 6),
                  ),
                ],
              },
              {
                caption: "T2 gets the lock.",
                views: [
                  threads(
                    seatLock("1", false),
                    seatLock(null, true),
                    seatLockShared(0, 1, "held by T2"),
                    seatLockTimeline.slice(0, 7),
                  ),
                ],
              },
              {
                caption: "T2 checks `seats_left > 0`, sees 0, and sells nothing.",
                ask: {
                  kind: "value",
                  prompt: "What does T2 see?",
                  answer: "0, because T1's whole sale finished before T2 could check.",
                },
                views: [
                  threads(
                    seatLock("1", false),
                    seatLock("0", true),
                    seatLockShared(0, 1, "held by T2"),
                    seatLockTimeline.slice(0, 8),
                  ),
                ],
              },
              {
                caption: "T2 releases the lock. One seat, one sale.",
                views: [
                  threads(
                    seatLock("1", false),
                    seatLock("0", false),
                    seatLockShared(0, 1, "free"),
                    seatLockTimeline,
                  ),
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
        id: "which-is-a-race",
        subskill: "race",
        question: "Which of these is a race condition?",
        options: [
          {
            correct: true,
            text: "Two threads update a shared total, and the total depends on which thread the scheduler runs first",
          },
          {
            correct: false,
            text: "A bug that breaks every run as soon as two threads start",
            wrongIdea: "A race shows up on every run.",
          },
          {
            correct: false,
            text: "Any program that starts more than one thread",
            wrongIdea: "Running threads is itself the race.",
          },
          {
            correct: false,
            text: "A slow function that a faster machine would fix",
            wrongIdea: "A faster machine removes a race.",
          },
        ],
      },
      {
        id: "one-in-a-thousand",
        subskill: "race",
        question:
          "A test passes 999 times in 1,000 and fails once with a wrong total. Two threads update that total. What is the most likely cause?",
        options: [
          {
            correct: false,
            text: "Not a race: a race would fail on every run",
            wrongIdea: "A race shows up on every run.",
          },
          {
            correct: true,
            text: "A race: the total depends on how the two threads happened to interleave",
          },
          {
            correct: false,
            text: "A slow test machine; on a faster one it will always pass",
            wrongIdea: "A faster machine removes a race.",
          },
          {
            correct: false,
            text: "Not a race, because `total += amount` is a single step",
            wrongIdea: "`x += 1` is a single step.",
          },
        ],
      },
      {
        id: "two-increments",
        subskill: "read-add-write",
        question:
          "`hits` is 56. Two threads each run `hits += 1` once, with no lock. Which final values are possible?",
        options: [
          {
            correct: false,
            text: "Only 58",
            wrongIdea: "`x += 1` is a single step.",
          },
          { correct: true, text: "57 or 58" },
          {
            correct: false,
            text: "56, 57 or 58",
            wrongIdea: "A lost update can undo a write that has already happened.",
          },
          {
            correct: false,
            text: "Only 57",
            wrongIdea: "A race shows up on every run.",
          },
        ],
      },
      {
        id: "breakdown",
        subskill: "read-add-write",
        question: "How does `total += cost` run, as far as another thread can tell?",
        options: [
          {
            correct: false,
            text: "As one indivisible step",
            wrongIdea: "`x += 1` is a single step.",
          },
          { correct: true, text: "Read `total`, add `cost` to that value, write the sum back" },
          {
            correct: false,
            text: "As one step on a fast machine and three on a slow one",
            wrongIdea: "A faster machine removes a race.",
          },
          {
            correct: false,
            text: "Add `cost` directly in memory, then read `total` to check it",
            wrongIdea: "`x += 1` is a single step.",
          },
        ],
      },
      {
        id: "forty-five-each",
        subskill: "read-add-write",
        question:
          "Two threads each run `n += 1` 45 times on a shared `n` that starts at 0, with no lock. Which final value can never happen?",
        options: [
          {
            correct: false,
            text: "2",
            wrongIdea: "A lost update can lose at most one increment per thread.",
          },
          {
            correct: false,
            text: "46",
            wrongIdea: "`x += 1` is a single step.",
          },
          {
            correct: false,
            text: "90",
            wrongIdea: "A race shows up on every run.",
          },
          { correct: true, text: "91" },
        ],
      },
      {
        id: "reserve-section",
        subskill: "critical-section",
        question:
          "`def reserve(room): if room.free: room.free = False; room.guest = me`. Which lines form the critical section?",
        options: [
          {
            correct: false,
            text: "Only `room.free = False`, the line that writes the flag",
            wrongIdea: "Only the line that writes needs protecting.",
          },
          { correct: true, text: "The check of `room.free` and both writes, together" },
          {
            correct: false,
            text: "None, because each line is a single step",
            wrongIdea: "`x += 1` is a single step.",
          },
          {
            correct: false,
            text: "The check alone, since that is where the threads collide",
            wrongIdea: "Only the line that reads needs protecting.",
          },
        ],
      },
      {
        id: "slow-call-outside",
        subskill: "critical-section",
        question:
          "A function updates a shared total and then sends a confirmation message that takes 150 ms. Why should the message stay outside the critical section?",
        options: [
          {
            correct: true,
            text: "It touches nothing shared, and inside the lock it would make every other update wait 150 ms",
          },
          {
            correct: false,
            text: "It should go inside: the bigger the locked block, the safer the code",
            wrongIdea: "A larger locked region is always safer.",
          },
          {
            correct: false,
            text: "It does not matter, because a fast machine makes the wait vanish",
            wrongIdea: "A faster machine removes a race.",
          },
          {
            correct: false,
            text: "Because sending a message is a single step",
            wrongIdea: "`x += 1` is a single step.",
          },
        ],
      },
      {
        id: "lock-promise",
        subskill: "lock",
        question: "What does `with lock:` around `balance += amount` guarantee?",
        options: [
          {
            correct: true,
            text: "Only one thread at a time runs that block, so no update made through it is lost",
          },
          {
            correct: false,
            text: "Nothing that a faster processor would not also give",
            wrongIdea: "A faster machine removes a race.",
          },
          {
            correct: false,
            text: "That threads run the block in the order they reached it",
            wrongIdea: "A lock hands out turns first come, first served.",
          },
          {
            correct: false,
            text: "That any other code which writes `balance` without the lock is blocked too",
            wrongIdea: "A lock protects data rather than code that asks for it.",
          },
        ],
      },
      {
        id: "remove-the-lock",
        subskill: "lock",
        question:
          'A developer removes a lock because "the new servers are twice as fast, so the window is gone". What happens?',
        options: [
          {
            correct: false,
            text: "Nothing: a faster machine removes the race",
            wrongIdea: "A faster machine removes a race.",
          },
          {
            correct: true,
            text: "The race comes back: a shorter window still lets two threads interleave inside it",
          },
          {
            correct: false,
            text: "The bug will show on every run from now on",
            wrongIdea: "A race shows up on every run.",
          },
          {
            correct: false,
            text: "Nothing, because the update is a single step",
            wrongIdea: "`x += 1` is a single step.",
          },
        ],
      },
      {
        id: "passed-ci",
        subskill: "rare",
        question:
          "A lost update never failed in continuous integration, which sends one request at a time. Why not?",
        options: [
          {
            correct: false,
            text: "It cannot be a race, since races fail on every run",
            wrongIdea: "A race shows up on every run.",
          },
          {
            correct: true,
            text: "With one request at a time, no second thread was ever between the read and the write",
          },
          {
            correct: false,
            text: "The CI machines are fast, and speed removes races",
            wrongIdea: "A faster machine removes a race.",
          },
          {
            correct: false,
            text: "`+=` is a single step inside tests",
            wrongIdea: "`x += 1` is a single step.",
          },
        ],
      },
      {
        id: "best-test",
        subskill: "rare",
        question: "Which test is most likely to expose a lost update on a shared counter?",
        options: [
          {
            correct: false,
            text: "Run the request once: a race shows on every run",
            wrongIdea: "A race shows up on every run.",
          },
          {
            correct: false,
            text: "Run it once on the fastest machine available",
            wrongIdea: "A faster machine removes a race.",
          },
          {
            correct: true,
            text: "Many threads hammer the one counter many times, and the test checks the total",
          },
          {
            correct: false,
            text: "Add print statements around the update and read the log",
            wrongIdea: "Watching a race does not change its timing.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "interleaving",
        fields: [
          {
            id: "steps",
            label: "Steps",
            asks: "Each operation as read, compute or write, one line per step, with the thread that runs it.",
            subskills: ["read-add-write"],
          },
          {
            id: "values",
            label: "Values",
            asks: "The shared value and each thread's local value after every step.",
            subskills: ["read-add-write", "race"],
          },
          {
            id: "lost",
            label: "What is lost",
            asks: "Which update is lost, and the value there should have been.",
            subskills: ["race"],
          },
          {
            id: "fix",
            label: "Fix",
            asks: "The critical section, and how you protect it.",
            subskills: ["critical-section", "lock"],
          },
        ],
      },
      {
        id: "add-a-lock",
        fields: [
          {
            id: "code",
            label: "Code with the lock",
            asks: "The function with the lock added.",
            subskills: ["critical-section", "lock"],
          },
          {
            id: "guarantee",
            label: "What the lock guarantees",
            asks: "What the lock now promises, and what it does not.",
            subskills: ["lock"],
          },
          {
            id: "larger",
            label: "Why not larger",
            asks: "What a larger locked region would cost.",
            subskills: ["critical-section"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "two-deposits",
        form: "interleaving",
        prompt: "Show the interleaving of two deposits that loses one of them.",
        judgeLooksFor: [
          "Each deposit split into a read, an add and a write.",
          "Both reads before either write.",
          "The final balance and the balance there should have been, with numbers.",
          "The read, add and write of each deposit as the critical section, under one lock.",
        ],
      },
      {
        id: "lock-a-function",
        form: "add-a-lock",
        prompt:
          'Add a lock to this function and explain why a larger locked region would be worse.\n\n```python\ndef add_points(board, player, points):\n    message = f"{player} scored {points}"\n    board.scores[player] = board.scores.get(player, 0) + points\n    board.updated += 1\n    notify_followers(player, message)\n```\n\n`board` is shared by every thread, `board.lock` is a `threading.Lock`, and `notify_followers` sends messages over the network.',
        judgeLooksFor: [
          "One `with board.lock:` block around the two lines that change `board`.",
          "Building `message` and calling `notify_followers` stay outside.",
          "The lock excludes only code that takes the same lock.",
          "A larger region makes every scorer wait for the network call, which cuts throughput.",
        ],
      },
      {
        id: "two-web-requests",
        form: "interleaving",
        prompt:
          "Show how two concurrent web requests updating the same database row can lose one of the updates.",
        judgeLooksFor: [
          "Two requests each read the row, compute in application code, and write the row back.",
          "Both reads come before either write, so one write is lost.",
          "A fix inside the database, such as one update statement that computes the new value, or a transaction that locks the row.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Which data in your design is written by more than one thread or request?"',
    '"Show me the schedule that breaks it."',
    '"Why is your locked section no bigger than it is?"',
    '"How would you convince yourself the race is gone, given that tests can pass with it?"',
  ],
} satisfies SubconceptInput;
