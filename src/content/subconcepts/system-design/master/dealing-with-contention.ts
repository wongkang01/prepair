// SD-M3.1 Dealing with Contention, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Entry = { kind: "action"; lane: string; text: string; time?: number };
type Var = { name: string; value: string | number };

const act = (lane: string, text: string): Entry => ({ kind: "action", lane, text });

/** The same entry, at a time on the lanes' time axis. */
const at = (time: number, entry: Entry): Entry => ({ ...entry, time });

// Preset A: Tom and Priya both want seat G12 at a theatre. The row starts free at version 3.
// Each statement runs on its own unless a step says BEGIN.

const saw = (value: string): Var[] => [{ name: "saw", value }];

function buyers(timeline: Entry[], n: number, tom: Var[] = [], priya: Var[] = []) {
  return {
    type: "lanes" as const,
    lanes: [
      { id: "tom", label: "Tom", vars: tom },
      { id: "priya", label: "Priya", vars: priya },
    ],
    timeline: timeline.slice(0, n),
  };
}

type Seat = { status: string; holder: string; version: number };

function seatRow(seat: Seat, touched: boolean, lockedBy?: string) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "table" as const,
        name: "seats",
        columns: ["seat", "status", "holder", "version"],
        rows: [["G12", seat.status, seat.holder, seat.version]],
        highlight: touched ? [0] : [],
      },
      ...(lockedBy === undefined
        ? []
        : [
            {
              kind: "dict" as const,
              name: "row locks",
              entries: lockedBy === "" ? [] : ([["G12", lockedBy]] as [string, string][]),
            },
          ]),
    ],
  };
}

const freeSeat: Seat = { status: "free", holder: "none", version: 3 };

const noProtection: Entry[] = [
  act("tom", "SELECT the seat: free, version 3"),
  act("priya", "SELECT the seat: free, version 3"),
  act("tom", "UPDATE seat SET sold to Tom: 1 row changed"),
  act("tom", "App tells Tom he has the seat"),
  act("priya", "UPDATE seat SET sold to Priya: 1 row changed"),
  act("priya", "App tells Priya she has the seat"),
];

const versionCheck: Entry[] = [
  act("tom", "SELECT the seat: free, version 3"),
  act("priya", "SELECT the seat: free, version 3"),
  act("tom", "UPDATE ... WHERE version = 3, version + 1: 1 row changed"),
  act("tom", "App tells Tom he has the seat"),
  act("priya", "UPDATE ... WHERE version = 3, version + 1: 0 rows changed"),
  act("priya", "App tells Priya the seat was just taken"),
  act("priya", "SELECT the seat again: sold to Tom, version 4"),
];

const rowLock: Entry[] = [
  act("tom", "BEGIN; SELECT ... FOR UPDATE: free, and Tom holds the row lock"),
  act("priya", "BEGIN; SELECT ... FOR UPDATE: waits for Tom's lock"),
  act("tom", "UPDATE seat SET sold to Tom"),
  act("tom", "COMMIT: the lock is released"),
  act("priya", "Her SELECT returns the committed row: sold to Tom"),
  act("priya", "App tells Priya the seat was just taken, and ends her transaction"),
];

// Preset B: Priya holds G12 for 7 minutes while she pays, leaves, and Tom takes it after expiry.

type Hold = { heldBy: string; until: string; soldTo: string };

function holdRow(h: Hold, touched: boolean) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "table" as const,
        name: "seats",
        columns: ["seat", "held_by", "held_until", "sold_to"],
        rows: [["G12", h.heldBy, h.until, h.soldTo]],
        highlight: touched ? [0] : [],
      },
    ],
  };
}

const holdTimeline: Entry[] = [
  at(0, act("priya", "Takes a hold: 1 row changed, held until minute 7")),
  at(3, act("tom", "Tries to take a hold: 0 rows changed, Priya's hold is live")),
  at(4, act("priya", "Closes the app without paying")),
  at(8, act("tom", "Tries again: the hold has expired, so 1 row changed, held until minute 15")),
  at(9, act("priya", "A late payment confirms: 0 rows changed, her hold is gone")),
  at(9, act("priya", "Her payment is refunded")),
  at(11, act("tom", "Pays and confirms: 1 row changed, sold to Tom")),
];

function holdLanes(n: number) {
  return {
    type: "lanes" as const,
    lanes: [
      { id: "tom", label: "Tom", vars: [] },
      { id: "priya", label: "Priya", vars: [] },
    ],
    timeUnit: "min" as const,
    timeline: holdTimeline.slice(0, n),
  };
}

export default {
  id: "system-design.correctness-patterns.dealing-with-contention",
  code: "SD-M3.1",
  track: "system-design",
  tier: "master",
  subtier: 2,
  pattern: "Correctness Patterns",
  name: "Dealing with Contention",
  summary:
    "When many requests want something only some can have, name the resource and the rule that must hold, protect it inside one database with a conditional write, a row lock or a version check, hold it for a limited time while a user decides, use a fenced distributed lock across systems, and put a queue in front when the crowd is huge.",
  buildsOn: [
    "system-design.processes-and-threads.race-conditions-and-mutual-exclusion",
    "system-design.relational-data.transactions-and-acid",
    "system-design.building-blocks.queues-and-streams",
  ],
  followedBy: ["system-design.infrastructure-components.rate-limiter-and-distributed-cache"],

  triggers: [
    "only one person can book it",
    "the last item",
    "double booking",
    "highest bid",
    "at the same moment",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Contention is many requests wanting something only some can have. First name the resource and the rule that must never break, such as one guest per hotel room per night.",
      },
      {
        kind: "text",
        text: "Inside one database there are three tools. A conditional write puts the rule in the `WHERE` clause, and the app checks how many rows changed. A row lock, `SELECT ... FOR UPDATE`, makes a second transaction wait until the first ends. A version check writes only if the row's version is still the one read, so a loser fails at once and must try again. Which suits a resource everyone wants at once is yours to work out.",
      },
      {
        kind: "code",
        language: "sql",
        code: "UPDATE rooms SET guest = 'Lee'\nWHERE room = 31 AND night = '2026-03-02' AND guest IS NULL;\n",
      },
      {
        kind: "text",
        text: "When a person needs minutes to decide, hold the item instead of locking it: store who holds it and until when, and treat an expired hold as free.",
      },
      {
        kind: "text",
        text: "When the resource spans systems with no shared database, a lock in a shared store such as Redis serialises access. It needs an expiry, or a crashed holder blocks everyone; with one, a paused holder can wake after someone else took over. A fencing token, a number that grows with each grant and that the resource checks, stops that late write.",
      },
      {
        kind: "text",
        text: "When thousands arrive at once, put a queue in front and apply requests in order, so users wait in line instead of retrying.",
      },
    ],
    links: [],
    references: [
      {
        title: "Common Patterns",
        url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/patterns",
      },
      {
        title: "PostgreSQL documentation: Explicit Locking",
        url: "https://www.postgresql.org/docs/current/explicit-locking.html",
      },
      {
        title: "PostgreSQL documentation: Transaction Isolation",
        url: "https://www.postgresql.org/docs/current/transaction-iso.html",
      },
      {
        title: "CAP Theorem for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/cap-theorem",
      },
    ],
  },

  rubric: {
    subskills: [
      {
        id: "resource-and-rule",
        title: "Resource and rule",
        statement: "Name the contended resource and the rule that must never be broken.",
        opening:
          '"A community garden lets members claim one of its allotment plots each spring, and claiming opens at nine on a Saturday. Name the contended resource and the rule."',
        level4:
          '"The resource is each plot for the season, and the rule is one member per plot. There is a second rule hiding in it, one plot per member, which is contention on the member rather than the plot, and I would ask whether it matters. I write the rules first because they decide where the protection goes: a unique constraint on plot and season stops a plot being claimed twice, and a second unique constraint on member and season stops a member taking two. Opening at nine means everyone arrives at once, so the plots that everyone wants, near the tap, will see the worst of it. The alternative of protecting the code path, such as a check in the app before the insert, fails because two requests can both pass the check; the rule has to live where the data is."',
        belowLevel4:
          "The player jumps to a lock or a queue without saying what is contended or what must never happen.",
      },
      {
        id: "one-database",
        title: "Protect it in one database",
        statement:
          "Protect it within one database using a conditional write, a row lock, or a version check.",
        opening:
          '"Two drivers tap Reserve on the last space in a car park at the same moment, and the space is a row in PostgreSQL. Show me three ways to protect it, and when you would pick each."',
        level4:
          '"The broken version reads the space, sees it free, and writes the driver\'s name: both read free, both write, and the second write wins while both drivers are told yes. The simplest fix is a conditional write: update the space set driver to me where it is the space and driver is null, and check the row count, so one update changes a row and the other changes none and is told it is gone. A row lock, select for update in a transaction, makes the second driver wait until the first commits and then read the new state; it suits work that must read and check several things before writing, but the lock must be short, never held across a payment call. A version check reads a version number and updates only where it is unchanged; it never blocks, so it suits rare conflicts, such as editing a profile. For this one space it also works, because a loser re-reads, sees the space taken and stops. It turns bad when the car park is sold as a count of free spaces: every loser of a round still wants a space, so it re-reads and retries, and only one wins per round, while a conditional decrement serves that crowd with one statement each. The edge case I check is the row count of zero, which is how every loser learns it lost."',
        belowLevel4:
          "The player reads and then writes back with no condition, or offers a version check for a row that many want at once.",
        followUps: [
          {
            when: "The player says a version check suits any crowd.",
            ask: '"The car park is now one row holding a count of 260 free spaces, and ninety drivers read version 5 at the same moment. How many of their updates fail in the first round, and what does each loser do next?"',
          },
        ],
      },
      {
        id: "reservations",
        title: "Holds that expire",
        statement: "Hold a reservation for a limited time and release it automatically.",
        opening:
          '"A cinema app lets a customer pick seats and then gives them time to pay. How long is the hold, and how is it released if they walk away?"',
        level4:
          '"I store the hold on the seat row as who holds it and until when, set with a conditional update that succeeds only if the seat is unsold and has no live hold. The length comes from how long a normal checkout takes, say five minutes, shown to the customer as a countdown. Nothing has to run for the hold to end: every query that asks whether a seat is free treats a hold whose time has passed as free, and a sweeper that clears old holds is only tidying. Confirming the sale is another conditional update, which succeeds only if the hold is still mine and still live; if the payment lands after the hold lapsed and someone else has the seat, I refund. A database lock held while the customer pays is the alternative I reject: it ties a connection to a person who may have gone to make tea. And a hold with no time limit lets anyone who closes the app block a seat for good."',
        belowLevel4:
          "The player holds a lock across the payment, or releases holds only when the user presses cancel.",
      },
      {
        id: "distributed-lock",
        title: "Distributed locks",
        statement: "Use a distributed lock when the resource spans systems, and state its risks.",
        opening:
          '"A boat-hire firm\'s boats can be booked on its own site and on a marketplace, and each keeps its own database. How do you stop a boat being double-booked, and what can go wrong with your answer?"',
        level4:
          '"There is no one database to put a condition in, so both sides take a lock named for the boat and the day in a shared store before they book, set only if absent and with an expiry, and the lock value is a unique token so that only the holder can release it. The expiry is what makes a crashed holder harmless, but it creates the main risk: a holder that pauses, for a garbage collection or a slow network, can wake after its lock expired and someone else took it, and both then write. So each grant also carries a fencing token, a number that only grows, and the booking store refuses a write with a token lower than one it has seen. Other risks: a single lock server failing over to a replica that never saw the lock, and a lock taken where one database\'s conditional write would do. If the marketplace offers a hold on its side, I would rather use that with a saga and avoid the lock altogether."',
        belowLevel4:
          "The player uses a lock with no expiry, or treats an expiring lock as safe on its own.",
        followUps: [
          {
            when: "The player says the expiry makes the lock safe.",
            ask: '"The holder stops for longer than the expiry and then writes. What stops that write?"',
          },
        ],
      },
      {
        id: "queue-in-front",
        title: "A queue in front",
        statement: "Put a queue in front when contention is extreme.",
        opening:
          '"A festival puts 12,000 camping passes on sale and expects 400,000 people in the first minute. What do you put in front of the database, and what does a fan see?"',
        level4:
          '"400,000 people retrying against 12,000 rows would spend the database on failed attempts, so fans join a waiting room first: a queue that gives each a position, and lets them through at a rate the checkout can take. Only a few thousand are inside at once, each gets a timed hold on a pass, and the purchase itself is a conditional write. Once the passes held and sold reach 12,000, everyone still waiting is told it is sold out instead of being let in to fail, and the queue keeps going only to offer passes from holds that expire. The fan sees a position and an estimate, which is honest and stops the refreshing that would make the load worse. The cost is the queue itself, which must be fair, survive a restart without losing places, and make every admission idempotent. For a sale of fifty tickets to five hundred people I would not build any of this; the conditional write alone is enough."',
        belowLevel4:
          "The player scales the database up for the spike, or lets every buyer hit the stock row and retry.",
      },
    ],
  },

  drills: [
    {
      id: "ferry-seat",
      type: "trace",
      title: "One ferry seat under three schemes",
      subskills: ["one-database", "resource-and-rule"],
      prompt: [
        "Seat 14C on a ferry is a row with `status`, `holder` and `version`. It starts free, held by nobody, at version 7. In rows 1 to 8 each statement runs on its own and commits at once. The database is PostgreSQL at read committed, its default.",
        "Rows 1 to 4 use no protection: the app reads the seat, and if it is free it runs `UPDATE seats SET status = 'sold', holder = :me WHERE id = '14C'`.",
        "Rows 5 to 8 start again from a free seat at version 7 and use a version check: `UPDATE seats SET status = 'sold', holder = :me, version = version + 1 WHERE id = '14C' AND version = :seen`.",
        "Rows 9 to 13 start again from a free seat at version 7 and lock the row: each buyer runs `BEGIN`, then `SELECT * FROM seats WHERE id = '14C' FOR UPDATE`, then the plain update above if the seat is free, then `COMMIT`.",
        "For each statement, give the holder and the version afterwards, and what the app does.",
      ],
      table: {
        promptLabel: "Statement",
        columns: [
          {
            id: "holder",
            label: "Holder afterwards",
            marking: "choice",
            options: ["Nobody", "Ana", "Ben"],
          },
          { id: "version", label: "Version afterwards", marking: "exact" },
          { id: "app", label: "The app", marking: "judged" },
        ],
        rows: [
          {
            prompt: "1. Ana reads the seat.",
            cells: { holder: "Nobody", version: "7", app: "Sees it free and goes on to buy." },
            calc: { version: "7" },
          },
          {
            prompt: "2. Ben reads the seat.",
            cells: {
              holder: "Nobody",
              version: "7",
              app: "Sees it free too: Ana has not written yet.",
            },
            calc: { version: "7" },
          },
          {
            prompt: "3. Ana's update.",
            cells: {
              holder: "Ana",
              version: "7",
              app: "One row changed, so Ana is told the seat is hers. Nothing touches the version.",
            },
            calc: { version: "7" },
          },
          {
            prompt: "4. Ben's update.",
            cells: {
              holder: "Ben",
              version: "7",
              app: "One row changed, so Ben is told the seat is his too. Ana holds a confirmation for a seat the row says is Ben's: a double booking, from a decision made on a stale read.",
            },
            calc: { version: "7" },
          },
          {
            prompt: "5. Ana reads the seat.",
            cells: { holder: "Nobody", version: "7", app: "Free at version 7." },
            calc: { version: "7" },
          },
          {
            prompt: "6. Ben reads the seat.",
            cells: { holder: "Nobody", version: "7", app: "Free at version 7." },
            calc: { version: "7" },
          },
          {
            prompt: "7. Ana's version-checked update, with `:seen` = 7.",
            cells: {
              holder: "Ana",
              version: "8",
              app: "One row changed, so Ana has the seat.",
            },
            calc: { version: "7 + 1" },
          },
          {
            prompt: "8. Ben's version-checked update, with `:seen` = 7.",
            cells: {
              holder: "Ana",
              version: "8",
              app: "No row changed, because the version is no longer 7. Ben is told the seat was just taken, and his app reads again and offers another seat.",
            },
            calc: { version: "7 + 1" },
          },
          {
            prompt: "9. Ana's `SELECT ... FOR UPDATE`.",
            cells: {
              holder: "Nobody",
              version: "7",
              app: "Sees the seat free, and her transaction now holds the row lock.",
            },
            calc: { version: "7" },
          },
          {
            prompt: "10. Ben's `SELECT ... FOR UPDATE`.",
            cells: {
              holder: "Nobody",
              version: "7",
              app: "Returns nothing yet: Ben's statement waits for Ana's lock, so he has not read the seat at all.",
            },
            calc: { version: "7" },
          },
          {
            prompt:
              "11. Ana's update, not yet committed. Give the row as her own transaction sees it.",
            cells: {
              holder: "Ana",
              version: "7",
              app: "One row changed, not yet committed. Ben is still waiting, and nothing touches the version.",
            },
            calc: { version: "7" },
          },
          {
            prompt: "12. Ana's `COMMIT`.",
            cells: {
              holder: "Ana",
              version: "7",
              app: "Ana is told the seat is hers. The lock is released, and Ben's waiting statement returns the committed row: sold to Ana.",
            },
            calc: { version: "7" },
          },
          {
            prompt: "13. Ben's app looks at what it read.",
            cells: {
              holder: "Ana",
              version: "7",
              app: "The seat is sold, so it skips the update, ends the transaction and tells Ben the seat was just taken. Only one buyer was ever told yes.",
            },
            calc: { version: "7" },
          },
        ],
      },
    },
    {
      id: "row-lock-wait",
      type: "trace",
      title: "A row lock held across a payment",
      subskills: ["one-database", "reservations"],
      prompt: [
        "The ferry app now locks the row. Ana's transaction runs `SELECT ... FOR UPDATE` on seat 14C at 0 ms, then calls the card provider inside the transaction, which answers at 2,400 ms; then it marks the seat sold and commits at once.",
        "Ben runs the same `SELECT ... FOR UPDATE` at 300 ms and Cara at 1,000 ms. Their sessions give up on a lock after waiting 2,000 ms. The database uses read committed, PostgreSQL's default.",
        "Answer each question in milliseconds, with times counted from 0 ms, and say what follows.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "when", label: "Answer (ms)", marking: "exact" },
          { id: "what", label: "What follows", marking: "judged" },
        ],
        rows: [
          {
            prompt: "At what time does Ben's statement give up?",
            cells: {
              when: "2,300",
              what: "A lock timeout error after 2,000 ms of waiting. Ben's app shows an error and has learnt nothing about the seat.",
            },
            calc: { when: "300 + 2_000" },
          },
          {
            prompt: "At what time does Ana commit?",
            cells: {
              when: "2,400",
              what: "The seat is sold to Ana and the lock is released. The row was locked the whole time the card provider took.",
            },
            calc: { when: "0 + 2_400" },
          },
          {
            prompt: "At what time does Cara's statement return?",
            cells: {
              when: "2,400",
              what: "She waited 1,400 ms, inside her 2,000 ms limit, and reads the committed row: sold to Ana. Her app offers another seat.",
            },
            calc: { when: "0 + 2_400", what: "2_400 - 1_000" },
          },
          {
            prompt:
              "Suppose the card provider hangs for 30 s. How long does a buyer who asks for 14C's lock at 5,000 ms wait before an error?",
            cells: {
              when: "2,000",
              what: "Every buyer waits the full limit and fails, and each waiting session holds a database connection, so a slow provider can drain the pool.",
            },
            calc: { when: "2_000" },
          },
          {
            prompt:
              "The fix moves the payment out: Ana's transaction now locks the row, marks it held for her, and commits, 5 ms in all. At what time does a statement that Ben starts at 3 ms return?",
            cells: {
              when: "5",
              what: "After 2 ms. He sees the seat held, not free, and the payment happens outside any lock, protected by the hold.",
            },
            calc: { when: "0 + 5", what: "5 - 3" },
          },
        ],
      },
    },
    {
      id: "who-wins",
      type: "predict",
      title: "Who gets the last pitch",
      subskills: ["one-database"],
      prompt: [
        "Kofi and Lena both want pitch 9 at a campsite for a festival weekend. The database is PostgreSQL at read committed, its default.",
        "For each setup, say who gets the pitch and what the other one sees.",
      ],
      table: {
        promptLabel: "Setup",
        columns: [
          {
            id: "winner",
            label: "Gets the pitch",
            marking: "choice",
            options: ["Kofi", "Lena", "Both are told yes"],
          },
          { id: "other", label: "What the other sees", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "`UPDATE pitches SET guest = :me WHERE id = 9 AND guest IS NULL`, and Lena's update reaches the database first.",
            cells: {
              winner: "Lena",
              other: "Kofi's update changes no rows, so his app tells him the pitch has gone.",
            },
          },
          {
            prompt:
              "The same update, but Kofi's arrives while Lena's transaction is still open, and she commits 40 ms later.",
            cells: {
              winner: "Lena",
              other:
                "Kofi's update waits on her row lock, then checks its condition against her committed row and changes nothing.",
            },
          },
          {
            prompt: "As above, but Lena's transaction rolls back instead of committing.",
            cells: {
              winner: "Kofi",
              other:
                "Once the rollback releases the row, Kofi's update finds the guest still empty and changes one row. Lena is told her booking failed.",
            },
          },
          {
            prompt: "A version check. Both read version 3, and Kofi's update runs first.",
            cells: {
              winner: "Kofi",
              other: "Lena's update looks for version 3, finds 4, and changes no rows.",
            },
          },
          {
            prompt: "A version check, but Lena reads only after Kofi has committed.",
            cells: {
              winner: "Kofi",
              other: "Lena reads the pitch as taken and never tries to write.",
            },
          },
          {
            prompt:
              "`SELECT ... FOR UPDATE` in a transaction. Kofi holds the lock, and his app server crashes before he commits.",
            cells: {
              winner: "Lena",
              other:
                "The database rolls back Kofi's transaction when his connection drops, which releases the lock. Kofi never got a confirmation.",
            },
          },
          {
            prompt:
              "No protection: each reads the pitch, then runs `UPDATE pitches SET guest = :me WHERE id = 9`. Both read before either writes, and Lena writes last.",
            cells: {
              winner: "Both are told yes",
              other:
                "The row ends with Lena, and Kofi holds a confirmation for a pitch that is not his.",
            },
          },
          {
            prompt:
              "A booking table with a unique constraint on pitch and weekend. Both insert a booking at the same moment, and Kofi's insert commits first.",
            cells: {
              winner: "Kofi",
              other:
                "Lena's insert waits for Kofi's transaction, then fails with a unique violation, which the app turns into \"already booked\".",
            },
          },
        ],
      },
    },
    {
      id: "crowd-on-one-row",
      type: "predict",
      title: "A crowd on one stock row",
      subskills: ["one-database", "queue-in-front"],
      prompt: [
        "A roaster sells 300 bags of a rare coffee, one bag per buyer, and the stock is one row.",
        "Under a version check, every buyer still trying sends one update against the version it last read. Exactly one update succeeds in each round, and every loser reads again and tries in the next round. A buyer who reads a stock of 0 stops.",
        "Under a conditional decrement, each buyer sends `UPDATE stock SET left = left - 1 WHERE id = 1 AND left > 0` once.",
        "For each case, count the updates sent.",
      ],
      table: {
        promptLabel: "Case",
        columns: [
          { id: "updates", label: "Updates sent", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Version check, 300 buyers",
            cells: {
              updates: "45,150",
              why: "300 in the first round, 299 in the second, down to 1: the sum from 1 to 300. Work grows with the square of the crowd.",
            },
            calc: { updates: "sum(range(1, 301))", why: ["300 - 1", "1"] },
          },
          {
            prompt: "Conditional decrement, 300 buyers",
            cells: {
              updates: "300",
              why: "One each. They queue briefly on the row lock, and every one succeeds.",
            },
            calc: { updates: "300 * 1" },
          },
          {
            prompt: "Version check, 1,000 buyers",
            cells: {
              updates: "255,150",
              why: "1,000 in round one, then one fewer each round for 300 rounds. After that the 700 left read 0 and stop.",
            },
            calc: { updates: "sum(1_000 - k for k in range(300))", why: "1_000 - 300" },
          },
          {
            prompt: "Conditional decrement, 1,000 buyers",
            cells: {
              updates: "1,000",
              why: "One each: 300 change a row, and 700 change none and are told it is sold out.",
            },
            calc: { updates: "1_000 * 1", why: ["300", "1_000 - 300"] },
          },
        ],
      },
    },
    {
      id: "conditional-updates",
      type: "implement",
      title: "Write the conditional update",
      subskills: ["one-database"],
      prompt: [
        "For each rule, write one SQL statement that cannot break it however many requests run at once, and say how the app learns that it lost.",
      ],
      answer: {
        promptLabel: "Rule",
        columns: [
          { id: "sql", label: "Statement", marking: "judged" },
          { id: "lost", label: "How the app knows it lost", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The first courier to accept delivery job 5531 gets it.",
            cells: {
              sql: "`UPDATE jobs SET courier = :me WHERE id = 5531 AND courier IS NULL`",
              lost: "No row changed: another courier has it.",
            },
          },
          {
            prompt:
              "A gig sells standing tickets one at a time, and the count left never goes below zero.",
            cells: {
              sql: "`UPDATE gigs SET left = left - 1 WHERE id = :gig AND left > 0`",
              lost: "No row changed: sold out.",
            },
          },
          {
            prompt: "A voucher may be used 100 times in all.",
            cells: {
              sql: "`UPDATE vouchers SET used = used + 1 WHERE code = :code AND used < 100`",
              lost: "No row changed: the voucher is used up.",
            },
          },
          {
            prompt:
              "A help article is saved only if nobody has saved it since the editor opened it.",
            cells: {
              sql: "`UPDATE articles SET body = :body, version = version + 1 WHERE id = :id AND version = :seen`",
              lost: "No row changed: show the newer text and let the editor merge.",
            },
          },
          {
            prompt: "One person per desk per day in an office booking app.",
            cells: {
              sql: "`INSERT INTO desk_bookings (desk, day, person) VALUES (...)`, with a unique constraint on desk and day",
              lost: "The insert fails with a unique violation: the desk is taken that day.",
            },
          },
        ],
      },
      markingNotes: [
        "Any statement whose `WHERE` clause or constraint carries the rule is accepted.",
        "Reading the value first and writing it back computed in the app fails the row: that is the broken pattern.",
        "Ignoring the row count fails the row: the app must check it to know it lost.",
      ],
    },
    {
      id: "pottery-hold",
      type: "predict",
      title: "A hold on the last pottery place",
      subskills: ["reservations"],
      prompt: [
        "One place is left on a Saturday pottery class. Times are minutes after booking opens.",
        "Taking a hold runs `UPDATE places SET held_by = :me, held_until = now + 8 WHERE id = 5 AND sold_to IS NULL AND (held_until IS NULL OR held_until < now)`. Paying confirms with `UPDATE places SET sold_to = :me WHERE id = 5 AND held_by = :me AND held_until > now`.",
        "Rows 1 to 5 are one story. Rows 6 and 7 change the design.",
        "For each event, give the name in `held_by` afterwards, the minute in `held_until`, and what the person sees.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          {
            id: "holder",
            label: "Name in held_by afterwards",
            marking: "choice",
            options: ["Nobody", "Mia", "Raj"],
          },
          { id: "until", label: "Held until (minute)", marking: "exact" },
          { id: "sees", label: "What they see", marking: "judged" },
        ],
        rows: [
          {
            prompt: "1. Minute 1: Mia takes the hold.",
            cells: {
              holder: "Mia",
              until: "9",
              sees: "The payment page, with an 8-minute countdown.",
            },
            calc: { until: "1 + 8" },
          },
          {
            prompt: "2. Minute 4: Raj tries to take a hold.",
            cells: {
              holder: "Mia",
              until: "9",
              sees: "Raj's update changes no rows. He is told someone is paying and the place may free up in 5 minutes.",
            },
            calc: { until: "1 + 8", sees: "9 - 4" },
          },
          {
            prompt: "3. Minute 6: Mia closes the tab without paying.",
            cells: {
              holder: "Mia",
              until: "9",
              sees: "Nothing runs. The hold simply runs out at minute 9.",
            },
            calc: { until: "1 + 8", sees: "1 + 8" },
          },
          {
            prompt: "4. Minute 9.5: Raj tries again.",
            cells: {
              holder: "Raj",
              until: "17.5",
              sees: "The expired hold counts as free in the condition, so his update changes a row. No sweeper had to run.",
            },
            calc: { until: "9.5 + 8" },
          },
          {
            prompt: "5. Minute 10: a payment Mia began at minute 8 in another tab completes.",
            cells: {
              holder: "Raj",
              until: "17.5",
              sees: "Mia's confirm changes no rows, because her hold has lapsed and is no longer hers. She is refunded and told the place was released.",
            },
            calc: { until: "9.5 + 8" },
          },
          {
            prompt:
              "6. Another design: taking a hold checks only `held_by IS NULL`, and a sweeper clears expired holds at minutes 0, 5, 10 and 15. Raj tries at minute 9.5.",
            cells: {
              holder: "Mia",
              until: "9",
              sees: "Refused, though Mia's hold expired 0.5 minutes earlier. The place looks taken until the next sweep; in general up to 5 minutes are lost after each expiry.",
            },
            calc: { until: "1 + 8", sees: ["10 - 9.5", "5 - 0"] },
          },
          {
            prompt:
              "7. Another design: holds have no expiry. Raj tries at minute 30. For a hold with no expiry, write `Never` under Held until.",
            cells: {
              holder: "Mia",
              until: "Never",
              sees: "Refused, and every later buyer too. One closed tab has taken the place off sale for good.",
            },
          },
        ],
      },
    },
    {
      id: "delivery-slot-holds",
      type: "implement",
      title: "Holds on grocery delivery slots",
      subskills: ["reservations"],
      prompt: [
        "A grocer's delivery slots each take 20 orders. A customer picks a slot first and then fills the basket, which usually takes under 15 minutes.",
        "Write the hold design, one decision per row, with a reason.",
      ],
      answer: {
        promptLabel: "Decision",
        columns: [
          { id: "choice", label: "Choice", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Where a hold lives",
            cells: {
              choice: "A holds table: slot, customer, expiry time, one row per hold.",
              why: "A slot takes 20 orders, so holds are counted, not a single column on the slot.",
            },
          },
          {
            prompt: "Taking a hold",
            cells: {
              choice:
                "In one transaction, lock the slot row, count orders plus live holds, and insert a hold only if the total is under 20.",
              why: "The count and the insert must not interleave with another customer's, so the slot row is the lock.",
            },
          },
          {
            prompt: "Hold length",
            cells: {
              choice:
                "About 20 minutes, shown as a countdown, and extended once if the customer is still active.",
              why: "Longer than the usual 15 minutes, so most customers never see it lapse, but short enough that abandoned holds return.",
            },
            calc: { choice: "20" },
          },
          {
            prompt: "Showing availability",
            cells: {
              choice: "Orders plus holds whose expiry is still in the future.",
              why: "An expired hold counts as free the moment it lapses, with nothing needing to run.",
            },
          },
          {
            prompt: "The customer leaves",
            cells: {
              choice: "Nothing: the hold expires. A sweeper deletes old hold rows later.",
              why: "Release must not depend on the customer doing anything.",
            },
          },
          {
            prompt: "Checkout after the hold lapsed",
            cells: {
              choice:
                "Try to take a fresh hold; if the slot is full, ask the customer to pick another before payment.",
              why: "Payment comes after the slot is confirmed, so no refund is needed.",
            },
          },
          {
            prompt: "One customer holding many slots",
            cells: {
              choice: "One live hold per customer: taking a new one replaces the old.",
              why: "Otherwise a single account can block a whole evening.",
            },
          },
        ],
      },
      markingNotes: [
        "Any hold length from about 15 to 45 minutes is accepted with a reason tied to the 15-minute shop.",
        "A conditional update on a counter of free places is also accepted for taking a hold, if the player says how expired holds are given back.",
        "A hold released only by a sweeper or by the customer pressing cancel is marked down for subskill 3.",
        "A database lock held while the customer shops fails subskill 3.",
      ],
    },
    {
      id: "fenced-lock",
      type: "trace",
      title: "A paused lock holder and a fencing token",
      subskills: ["distributed-lock"],
      prompt: [
        "Car 73 of a car club can be booked through the club's app and through a partner's app. A booking must be written to the car's keybox controller, which both sides write to, and there is no shared database. So each side takes a lock named `car:73` in a shared Redis before writing, with an expiry of 15 s. Each grant also returns a fencing token from a counter that only grows, and the keybox refuses a write whose token is lower than the highest it has accepted.",
        "At 0 s the club's worker A takes the lock with token 41. At 3 s A stalls in a garbage-collection pause that lasts 20 s. At 16 s the partner's worker B asks for the lock.",
        "For each event, give when it happens, who holds the lock afterwards, and the outcome.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "when", label: "When (s)", marking: "exact" },
          {
            id: "holder",
            label: "Lock holder afterwards",
            marking: "choice",
            options: ["A", "B", "Nobody"],
          },
          { id: "outcome", label: "Outcome", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A's lock expires.",
            cells: {
              when: "15",
              holder: "Nobody",
              outcome: "A is still paused and does not know.",
            },
            calc: { when: "0 + 15" },
          },
          {
            prompt: "B takes the lock.",
            cells: {
              when: "16",
              holder: "B",
              outcome: "B gets token 42, and its lock lasts until 31 s.",
            },
            calc: { when: "16", outcome: ["41 + 1", "16 + 15"] },
          },
          {
            prompt: "B writes its booking to the keybox, 1 s after taking the lock.",
            cells: {
              when: "17",
              holder: "B",
              outcome: "Accepted. The keybox now remembers 42 as the highest token.",
            },
            calc: { when: "16 + 1", outcome: "41 + 1" },
          },
          {
            prompt: "A wakes and writes its booking with token 41.",
            cells: {
              when: "23",
              holder: "B",
              outcome:
                "Refused, because 41 is lower than 42. Without fencing it would be accepted and the car would be booked twice.",
            },
            calc: { when: "3 + 20", outcome: "41 + 1" },
          },
          {
            prompt: "A then releases `car:73` with a plain delete of the key.",
            cells: {
              when: "23",
              holder: "Nobody",
              outcome:
                "A deletes B's lock, and a third client could now take it while B is working. Release must delete the key only if it still holds A's own value.",
            },
            calc: { when: "3 + 20" },
          },
        ],
      },
    },
    {
      id: "lock-risks",
      type: "predict",
      title: "One seat sold by two systems",
      subskills: ["distributed-lock"],
      prompt: [
        "A ticket reseller keeps each event's seats in its own database, and a partner box office sells the same seats from another. A seat must never be sold twice, and must never be left unsellable.",
        "For each proposal, say whether it always works, meaning both of those hold even if a seller pauses or crashes partway through a sale, and why.",
      ],
      table: {
        promptLabel: "Proposal",
        columns: [
          { id: "works", label: "Always works", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Each side sells with a conditional write on the seat in its own database, and nothing else.",
            cells: {
              works: "No",
              why: "Each database knows only its own sales, so both conditions pass and the seat is sold twice. The rule spans two systems, so no one `WHERE` clause can hold it.",
            },
          },
          {
            prompt:
              "Both sides take a lock per seat in a shared Redis, with an expiry longer than a sale normally takes. While holding it, the seller checks that the seat is free in both databases, then marks it sold in both.",
            cells: {
              works: "No",
              why: "A seller that checks the seat and then pauses past the expiry wakes after the other side has sold it, and sells it again. The expiry keeps a crashed seller from blocking the seat, but it is also the gap.",
            },
          },
          {
            prompt:
              "As above, and each lock grant carries a fencing token. Both databases refuse a write with a lower token than one they have seen for that seat, and a repair job undoes a sale that a crash left in only one of them.",
            cells: {
              works: "Yes",
              why: "The other side wrote its higher token to both databases, so a late sale from a paused holder is refused in both. The cost is a lock store to run, and a change to both databases, which a partner may refuse to make.",
            },
          },
          {
            prompt: "The shared lock has no expiry, and a seller crashes while holding one.",
            cells: {
              works: "No",
              why: "Nothing is sold twice, but that seat stays locked until someone deletes the key by hand, so it is never sold at all.",
            },
          },
          {
            prompt:
              "The partner offers an API to hold a seat for 5 minutes, then confirm or release it. The reseller holds the seat there before selling, and releases it if the buyer does not pay.",
            cells: {
              works: "Yes",
              why: "The partner's own database enforces the rule, and the hold expires by itself. The reseller runs a small saga instead of sharing a lock.",
            },
          },
          {
            prompt:
              "Both sides' seats move into one shared database, where each sale is one conditional write, and the Redis lock with its expiry is kept.",
            cells: {
              works: "Yes",
              why: "The conditional write keeps the rule on its own. The lock is now an extra system that can fail and adds a round trip, so drop it.",
            },
          },
        ],
      },
    },
    {
      id: "flash-sale-queue",
      type: "predict",
      title: "A flash sale behind a queue",
      subskills: ["queue-in-front"],
      prompt: [
        "A shop sells 500 consoles at noon, and 60,000 people press Buy in the first few seconds.",
        "With the queue, every request joins a queue, and one consumer applies purchases in arrival order at 200 a second, each as a conditional decrement and an order insert in one transaction. The consumer starts with the queue already full, and the queue delivers again any message the consumer had not acknowledged when it stopped.",
        "Answer each row and say why.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "No queue: every buyer runs a version check against the one stock row. How many updates does the first round send?",
            cells: {
              answer: "60,000",
              why: "Every buyer sends one, and one succeeds. The other 59,999 read again and retry, all against one row.",
            },
            calc: { answer: "60_000", why: "60_000 - 1" },
          },
          {
            prompt:
              "With the queue: how many seconds after the consumer starts is the last console sold?",
            cells: { answer: "2.5", why: "500 sales at 200 a second." },
            calc: { answer: "500 / 200" },
          },
          {
            prompt:
              "Without any cut-off: how many seconds does the 30,000th person wait to be told it is sold out?",
            cells: {
              answer: "150",
              why: "The consumer reaches them only after 29,999 others, at 200 a second.",
            },
            calc: { answer: "30_000 / 200", why: "30_000 - 1" },
          },
          {
            prompt:
              "With a cut-off: the API admits only the first 500 requests to the queue and answers the rest at once. How many are told sold out at once?",
            cells: {
              answer: "59,500",
              why: "Everyone after the 500th, with no wait and no load on the stock row.",
            },
            calc: { answer: "60_000 - 500" },
          },
          {
            prompt:
              "The consumer crashes after 300 sales and is back 20 s later. How many seconds after it first started is the last console sold?",
            cells: {
              answer: "22.5",
              why: "1.5 s for the first 300, 20 s down, then 1 s for the last 200. If the crash fell between a sale's commit and its acknowledgement, that purchase is delivered again, so the order insert must be keyed on the request ID to avoid a second order.",
            },
            calc: {
              answer: "300 / 200 + 20 + 200 / 200",
              why: ["300 / 200", "200 / 200", "500 - 300"],
            },
          },
        ],
      },
    },
    {
      id: "name-the-resource",
      type: "implement",
      title: "The resource and the rule",
      subskills: ["resource-and-rule"],
      prompt: ["For each product, name the contended resource and the rule that must never break."],
      answer: {
        promptLabel: "Product",
        columns: [
          { id: "resource", label: "Contended resource", marking: "judged" },
          { id: "rule", label: "Rule", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A dentist's online diary",
            cells: {
              resource: "A dentist's time slot",
              rule: "At most one appointment per dentist per slot.",
            },
          },
          {
            prompt: "A car club whose members book cars by the hour",
            cells: {
              resource: "A car over a span of time",
              rule: "No two bookings of one car overlap. Harder than a slot, because two different time ranges can clash.",
            },
          },
          {
            prompt: "A print run of 400 signed posters",
            cells: {
              resource: "The count of posters left",
              rule: "Never sell more than 400: the count never goes below zero.",
            },
          },
          {
            prompt: "Sign-up with a chosen username",
            cells: { resource: "The username", rule: "One account per username." },
          },
          {
            prompt: "A ride-hailing app matching riders to drivers",
            cells: {
              resource: "Each driver, and each ride request",
              rule: "A driver takes one ride at a time, and a request gets one driver.",
            },
          },
          {
            prompt: "A prepaid travel card",
            cells: { resource: "The card's balance", rule: "The balance never goes below zero." },
          },
        ],
      },
      markingNotes: [
        'An answer that names the code path, such as "the booking endpoint", instead of the data fails the row.',
        "The ride-hailing row needs both sides; one side alone is half credit.",
      ],
    },
    {
      id: "choose-the-protection",
      type: "implement",
      title: "Choose the protection",
      subskills: ["one-database", "reservations", "distributed-lock", "queue-in-front"],
      prompt: [
        "For each situation, choose the main protection and say why it fits better than the others.",
      ],
      answer: {
        promptLabel: "Situation",
        columns: [
          {
            id: "pick",
            label: "Protection",
            marking: "choice",
            options: [
              "Conditional write",
              "Row lock",
              "Version check",
              "Hold with expiry",
              "Distributed lock",
              "Queue in front",
            ],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Two editors rarely change the same help-desk macro, and an edit takes minutes.",
            cells: {
              pick: "Version check",
              why: "Conflicts are rare and nobody should be locked out while someone types; the rare loser merges.",
            },
          },
          {
            prompt: "Many tills spend small amounts from one gift card's balance.",
            cells: {
              pick: "Conditional write",
              why: "One statement, `WHERE balance >= :amount`, keeps the rule and never needs a retry loop.",
            },
          },
          {
            prompt:
              "A transfer reads two balances in one database, checks a daily limit, and writes both.",
            cells: {
              pick: "Row lock",
              why: "Several reads and checks before the writes; lock both rows in a fixed order to avoid deadlock.",
            },
          },
          {
            prompt: "A shopper picks a seat and then takes a few minutes to pay.",
            cells: {
              pick: "Hold with expiry",
              why: "A person's minutes cannot sit inside a lock, and the hold ends by itself if they leave.",
            },
          },
          {
            prompt:
              "A nightly job and a partner's system both rewrite one customer's record, which lives in two separate systems.",
            cells: {
              pick: "Distributed lock",
              why: "No one database can hold the condition. Use an expiry and a fencing token.",
            },
          },
          {
            prompt:
              "Two hundred thousand people try to buy a thousand pairs of trainers the moment a drop opens.",
            cells: {
              pick: "Queue in front",
              why: "The crowd, not the rule, is the problem: admit buyers in order at a rate the store can take.",
            },
          },
        ],
      },
      markingNotes: [
        "For the gift card, a row lock is accepted with half credit: it works, but holds a lock for what one statement can do.",
        "For the trainers, a conditional write behind the queue is expected; a conditional write alone is marked down because the store still takes every attempt.",
      ],
    },
    {
      id: "find-the-resource",
      type: "trigger",
      title: "Nine unlabelled product descriptions",
      subskills: ["resource-and-rule"],
      prompt: [
        "Each description is shown without a label.",
        "Say whether it is a contention problem, and if so name the resource; if not, name what it needs instead. Give the words that decided it.",
      ],
      statements: [
        {
          text: "A climbing wall rents out its one private training room by the hour, and only one person can book it for any hour.",
          answer: "Contention: the room for each hour",
          subconcept: "system-design.correctness-patterns.dealing-with-contention",
          why: '"Only one person can book it": one holder per room per hour.',
        },
        {
          text: "A bakery sells the last item of the day online, and two phones can tap Buy within the same second.",
          answer: "Contention: the stock of that item",
          subconcept: "system-design.correctness-patterns.dealing-with-contention",
          why: '"The last item", wanted by two at once, must not be sold twice.',
        },
        {
          text: "Patients keep complaining of double booking: two of them turn up for the same physiotherapy appointment.",
          answer: "Contention: the therapist's time slot",
          subconcept: "system-design.correctness-patterns.dealing-with-contention",
          why: '"Double booking" is the symptom of an unprotected slot.',
        },
        {
          text: "In the last seconds of a charity auction, the highest bid must be the one that wins, however many arrive together.",
          answer: "Contention: the lot's current highest bid",
          subconcept: "system-design.correctness-patterns.dealing-with-contention",
          why: '"Highest bid": every new bid must be compared with the latest one, not a stale copy.',
        },
        {
          text: "Two warehouse scanners claim the same parcel at the same moment, and it ends up on two vans' lists.",
          answer: "Contention: the parcel's assignment",
          subconcept: "system-design.correctness-patterns.dealing-with-contention",
          why: '"At the same moment" on one parcel: one van per parcel is the rule that broke.',
        },
        {
          text: "One web server keeps a shared counter of requests in memory, used by all its threads, and the total comes out low under load.",
          answer: "Not this: a race inside one process, fixed with a lock (SD-G3.2)",
          subconcept: "system-design.processes-and-threads.race-conditions-and-mutual-exclusion",
          why: '"Shared counter" in one process\'s memory is a thread race, not contention in a database.',
        },
        {
          text: "During a cup final a post's like counter rises tens of thousands of times a second, and nobody needs the exact figure straight away.",
          answer: "Not this: a write-scaling problem, such as a split counter (SD-M1.1)",
          subconcept: "system-design.scaling-patterns.scaling-reads",
          why: '"Counter" with no scarce resource and no rule that a winner must hold: spread the writes instead.',
        },
        {
          text: "The product page is read-heavy: millions of views a day and a few edits a week.",
          answer: "Not this: a cache (SD-D2.1)",
          subconcept: "system-design.core-concepts.caching",
          why: '"Read-heavy" with rare writes: nothing is fought over.',
        },
        {
          text: "Each customer may call the search API at most 100 times a minute: a limit per user.",
          answer: "Not this: a rate limiter (SD-M6.1)",
          subconcept: "system-design.infrastructure-components.rate-limiter-and-distributed-cache",
          why: '"Limit per user" caps how often one caller acts, which SD-M6.1 covers.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "buyers", type: "lanes" },
      { id: "row", type: "mapping" },
    ],
    presets: [
      {
        id: "A",
        label: "Two buyers and seat G12 with no protection",
        steps: [
          {
            caption: "Seat G12 is free at version 3. Each statement runs on its own.",
            views: [buyers(noProtection, 0), seatRow(freeSeat, false)],
          },
          {
            caption: "Tom reads the seat.",
            views: [buyers(noProtection, 1, saw("free, v3")), seatRow(freeSeat, true)],
          },
          {
            caption: "Priya reads the seat.",
            ask: {
              kind: "value",
              prompt: "What does Priya see?",
              answer: "Free, at version 3. Tom has not written anything yet.",
            },
            views: [
              buyers(noProtection, 2, saw("free, v3"), saw("free, v3")),
              seatRow(freeSeat, true),
            ],
          },
          {
            caption: "Tom's update marks the seat sold to him.",
            views: [
              buyers(noProtection, 3, saw("free, v3"), saw("free, v3")),
              seatRow({ status: "sold", holder: "Tom", version: 3 }, true),
            ],
          },
          {
            caption: "Tom's app tells him the seat is his.",
            views: [
              buyers(noProtection, 4, saw("free, v3"), saw("free, v3")),
              seatRow({ status: "sold", holder: "Tom", version: 3 }, false),
            ],
          },
          {
            caption: "Priya's update has no condition, so it overwrites Tom.",
            ask: {
              kind: "choice",
              prompt: "How many rows does Priya's update change?",
              options: ["0", "1"],
              answer: "1",
            },
            views: [
              buyers(noProtection, 5, saw("free, v3"), saw("free, v3")),
              seatRow({ status: "sold", holder: "Priya", version: 3 }, true),
            ],
          },
          {
            caption: "Priya's app tells her the seat is hers: both have been told yes.",
            views: [
              buyers(noProtection, 6, saw("free, v3"), saw("free, v3")),
              seatRow({ status: "sold", holder: "Priya", version: 3 }, false),
            ],
          },
        ],
        switches: [
          {
            id: "version-check",
            label: "Write only if the version is unchanged",
            steps: [
              {
                caption:
                  "Seat G12 is free at version 3. Each update now checks the version it read.",
                views: [buyers(versionCheck, 0), seatRow(freeSeat, false)],
              },
              {
                caption: "Tom reads the seat.",
                views: [buyers(versionCheck, 1, saw("free, v3")), seatRow(freeSeat, true)],
              },
              {
                caption: "Priya reads the seat.",
                views: [
                  buyers(versionCheck, 2, saw("free, v3"), saw("free, v3")),
                  seatRow(freeSeat, true),
                ],
              },
              {
                caption: "Tom's update finds version 3 and moves it to 4.",
                views: [
                  buyers(versionCheck, 3, saw("free, v3"), saw("free, v3")),
                  seatRow({ status: "sold", holder: "Tom", version: 4 }, true),
                ],
              },
              {
                caption: "Tom's app tells him the seat is his.",
                views: [
                  buyers(versionCheck, 4, saw("free, v3"), saw("free, v3")),
                  seatRow({ status: "sold", holder: "Tom", version: 4 }, false),
                ],
              },
              {
                caption: "Priya's update looks for version 3 and finds none.",
                ask: {
                  kind: "choice",
                  prompt: "How many rows does Priya's update change?",
                  options: ["0", "1"],
                  answer: "0",
                },
                views: [
                  buyers(versionCheck, 5, saw("free, v3"), saw("free, v3")),
                  seatRow({ status: "sold", holder: "Tom", version: 4 }, true),
                ],
              },
              {
                caption: "Priya's app sees no row changed and tells her the seat has gone.",
                views: [
                  buyers(versionCheck, 6, saw("free, v3"), saw("free, v3")),
                  seatRow({ status: "sold", holder: "Tom", version: 4 }, false),
                ],
              },
              {
                caption: "Priya's app reads the seat again to offer her another.",
                views: [
                  buyers(versionCheck, 7, saw("free, v3"), saw("sold to Tom, v4")),
                  seatRow({ status: "sold", holder: "Tom", version: 4 }, true),
                ],
              },
            ],
          },
          {
            id: "row-lock",
            label: "Lock the row with SELECT ... FOR UPDATE",
            steps: [
              {
                caption: "Seat G12 is free. Each buyer now locks the row before reading it.",
                views: [buyers(rowLock, 0), seatRow(freeSeat, false, "")],
              },
              {
                caption: "Tom locks and reads the row.",
                views: [buyers(rowLock, 1, saw("free")), seatRow(freeSeat, true, "Tom")],
              },
              {
                caption: "Priya asks for the same lock and waits.",
                ask: {
                  kind: "value",
                  prompt: "What has Priya read so far?",
                  answer: "Nothing. Her statement is blocked until Tom's transaction ends.",
                },
                views: [
                  buyers(rowLock, 2, saw("free"), saw("waiting")),
                  seatRow(freeSeat, false, "Tom"),
                ],
              },
              {
                caption: "Tom marks the seat sold to him.",
                views: [
                  buyers(rowLock, 3, saw("free"), saw("waiting")),
                  seatRow({ status: "sold", holder: "Tom", version: 3 }, true, "Tom"),
                ],
              },
              {
                caption: "Tom commits, and the lock is released.",
                views: [
                  buyers(rowLock, 4, saw("free"), saw("waiting")),
                  seatRow({ status: "sold", holder: "Tom", version: 3 }, false, ""),
                ],
              },
              {
                caption: "Priya's statement returns the committed row and takes the lock.",
                views: [
                  buyers(rowLock, 5, saw("free"), saw("sold to Tom")),
                  seatRow({ status: "sold", holder: "Tom", version: 3 }, true, "Priya"),
                ],
              },
              {
                caption: "Priya's app tells her the seat has gone and ends her transaction.",
                views: [
                  buyers(rowLock, 6, saw("free"), saw("sold to Tom")),
                  seatRow({ status: "sold", holder: "Tom", version: 3 }, false, ""),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "A 7-minute hold that lapses",
        steps: [
          {
            caption:
              "Seat G12 is free. A hold lasts 7 minutes, and an expired hold counts as free.",
            views: [
              holdLanes(0),
              holdRow({ heldBy: "none", until: "none", soldTo: "none" }, false),
            ],
          },
          {
            caption: "At minute 0 Priya takes a hold.",
            views: [holdLanes(1), holdRow({ heldBy: "Priya", until: "7", soldTo: "none" }, true)],
          },
          {
            caption: "At minute 3 Tom tries, and the live hold stops him.",
            views: [holdLanes(2), holdRow({ heldBy: "Priya", until: "7", soldTo: "none" }, true)],
          },
          {
            caption: "At minute 4 Priya closes the app.",
            ask: {
              kind: "value",
              prompt: "What has to run to free the seat?",
              answer: "Nothing. The hold stops counting at minute 7 on its own.",
            },
            views: [holdLanes(3), holdRow({ heldBy: "Priya", until: "7", soldTo: "none" }, false)],
          },
          {
            caption: "At minute 8 Tom tries again and gets the seat, because the hold has expired.",
            views: [holdLanes(4), holdRow({ heldBy: "Tom", until: "15", soldTo: "none" }, true)],
          },
          {
            caption:
              "At minute 9 a late payment from Priya tries to confirm, and finds the hold is not hers.",
            ask: {
              kind: "choice",
              prompt: "Who should end up with the seat?",
              options: ["Priya", "Tom"],
              answer: "Tom",
            },
            views: [holdLanes(5), holdRow({ heldBy: "Tom", until: "15", soldTo: "none" }, true)],
          },
          {
            caption: "Priya's payment is refunded.",
            views: [holdLanes(6), holdRow({ heldBy: "Tom", until: "15", soldTo: "none" }, false)],
          },
          {
            caption: "At minute 11 Tom pays inside his hold, and the seat is sold.",
            views: [holdLanes(7), holdRow({ heldBy: "Tom", until: "15", soldTo: "Tom" }, true)],
          },
        ],
      },
    ],
  },

  questions: {
    multipleChoice: [
      {
        id: "ski-trip-rule",
        subskill: "resource-and-rule",
        question:
          "A school sells places on a ski trip that has 48 places. Which rule must never break?",
        options: [
          {
            correct: false,
            text: "Requests are handled in the order they arrive.",
            wrongIdea: "Fairness of order is the rule, instead of the limit.",
          },
          { correct: true, text: "No more than 48 places are sold." },
          {
            correct: false,
            text: "Each request reads the places left and writes back one fewer.",
            wrongIdea: "Reading a value and then writing it back is safe under load.",
          },
          {
            correct: false,
            text: "The page always shows the exact number left.",
            wrongIdea: "A display detail is the rule.",
          },
        ],
      },
      {
        id: "meeting-rooms",
        subskill: "resource-and-rule",
        question: "A meeting-room app keeps double-booking rooms. What is the contended resource?",
        options: [
          {
            correct: false,
            text: "The booking endpoint",
            wrongIdea: "The code path is the resource, instead of the data.",
          },
          { correct: true, text: "Each room over a span of time" },
          {
            correct: false,
            text: "The organiser's calendar",
            wrongIdea: "Names a side the rule does not limit.",
          },
          {
            correct: false,
            text: "The database connection pool",
            wrongIdea: "The infrastructure is the resource, instead of the data.",
          },
        ],
      },
      {
        id: "read-then-write",
        subskill: "one-database",
        question:
          "Under load, a booking service reads a table's status and, if it is free, writes the diner's name. What goes wrong?",
        options: [
          {
            correct: true,
            text: "Two diners can both read free and both write; the last write wins, and both are told yes.",
          },
          {
            correct: false,
            text: "Nothing: the read and the write are only milliseconds apart.",
            wrongIdea: "Reading a value and then writing it back is safe under load.",
          },
          {
            correct: false,
            text: "The database refuses the second write on its own.",
            wrongIdea: "Reading a value and then writing it back is safe under load.",
          },
          {
            correct: false,
            text: "The two requests deadlock.",
            wrongIdea: "Any clash between two requests is a deadlock.",
          },
        ],
      },
      {
        id: "hot-stock-row",
        subskill: "one-database",
        question:
          "Thousands of shoppers want the same stock row within one second. Which protection fits best inside the database?",
        options: [
          {
            correct: false,
            text: "A version check, because it never blocks anyone",
            wrongIdea: "A version check suits a resource everyone wants at once.",
          },
          {
            correct: true,
            text: "A conditional decrement, `WHERE stock > 0`, checked by row count",
          },
          {
            correct: false,
            text: "Read the stock and write it back minus one",
            wrongIdea: "Reading a value and then writing it back is safe under load.",
          },
          {
            correct: false,
            text: "A version check with immediate retries until each shopper wins",
            wrongIdea: "A version check suits a resource everyone wants at once.",
          },
        ],
      },
      {
        id: "when-version-check",
        subskill: "one-database",
        question: "When does a version check fit best?",
        options: [
          {
            correct: false,
            text: "When everyone wants the same row at the same moment",
            wrongIdea: "A version check suits a resource everyone wants at once.",
          },
          {
            correct: true,
            text: "When conflicts are rare, such as two people editing one profile",
          },
          {
            correct: false,
            text: "For a counter that thousands of requests change each second",
            wrongIdea: "A version check suits a resource everyone wants at once.",
          },
          {
            correct: false,
            text: "Never: reading and writing back is enough if the code is fast",
            wrongIdea: "Reading a value and then writing it back is safe under load.",
          },
        ],
      },
      {
        id: "closed-app-hold",
        subskill: "reservations",
        question:
          "A customer holds a hotel room for checkout and closes the app. What releases the hold?",
        options: [
          {
            correct: true,
            text: "Its expiry time: every availability check treats an expired hold as free.",
          },
          {
            correct: false,
            text: "Nothing: the hold is kept until the customer comes back.",
            wrongIdea: "A reservation needs no time limit.",
          },
          {
            correct: false,
            text: "The customer pressing cancel the next time they log in.",
            wrongIdea: "A reservation needs no time limit.",
          },
          {
            correct: false,
            text: "The database lock opened at checkout, which is safe to leave open.",
            wrongIdea: "A lock with no expiry is safe.",
          },
        ],
      },
      {
        id: "hold-length",
        subskill: "reservations",
        question: "How should a hold on concert seats during checkout be set?",
        options: [
          {
            correct: false,
            text: "With no limit, so no customer is rushed",
            wrongIdea: "A reservation needs no time limit.",
          },
          {
            correct: true,
            text: "A few minutes, from how long a normal checkout takes, shown as a countdown",
          },
          {
            correct: false,
            text: "As a row lock in a transaction that stays open until payment",
            wrongIdea: "A lock with no expiry is safe.",
          },
          {
            correct: false,
            text: "Until the end of the on-sale, then released in one batch",
            wrongIdea: "A reservation needs no time limit.",
          },
        ],
      },
      {
        id: "holder-crashes",
        subskill: "distributed-lock",
        question:
          "A lock in a shared store guards a resource that lives in two systems. The holder crashes. What should happen?",
        options: [
          {
            correct: false,
            text: "Nothing: only the holder may release it, which keeps it safe.",
            wrongIdea: "A lock with no expiry is safe.",
          },
          {
            correct: true,
            text: "The lock expires after its time to live, and another client can take it.",
          },
          {
            correct: false,
            text: "It stays until an operator deletes it, which is the safest choice.",
            wrongIdea: "A lock with no expiry is safe.",
          },
          {
            correct: false,
            text: "Each system reads the resource and writes back its change; the lock was never needed.",
            wrongIdea: "Reading a value and then writing it back is safe under load.",
          },
        ],
      },
      {
        id: "paused-holder",
        subskill: "distributed-lock",
        question:
          "A lock with a 12-second expiry protects a write. The holder pauses for 25 seconds and then writes. What stops a bad write?",
        options: [
          {
            correct: false,
            text: "Nothing is needed: the expiry already makes the lock safe.",
            wrongIdea: "A lock with an expiry is always safe.",
          },
          {
            correct: false,
            text: "Removing the expiry, so the lock can never be lost.",
            wrongIdea: "A lock with no expiry is safe.",
          },
          {
            correct: true,
            text: "A fencing token that the resource checks, refusing any token lower than one it has seen.",
          },
          {
            correct: false,
            text: "A version check on the lock key, retried at once.",
            wrongIdea: "A version check suits a resource everyone wants at once.",
          },
        ],
      },
      {
        id: "big-sale",
        subskill: "queue-in-front",
        question:
          "Fifty thousand people try to buy eight hundred tickets the moment a sale opens. Which approach keeps the database healthy?",
        options: [
          {
            correct: false,
            text: "Version checks with immediate retries for every buyer",
            wrongIdea: "A version check suits a resource everyone wants at once.",
          },
          {
            correct: false,
            text: "Read the count and write it back; the database is fast enough",
            wrongIdea: "Reading a value and then writing it back is safe under load.",
          },
          {
            correct: true,
            text: "A queue in front that admits buyers in order at a rate the database can take",
          },
          {
            correct: false,
            text: "Give everyone who arrives a hold with no time limit",
            wrongIdea: "A reservation needs no time limit.",
          },
        ],
      },
      {
        id: "in-line",
        subskill: "queue-in-front",
        question: "With a queue in front of a flash sale, what does a buyer see?",
        options: [
          {
            correct: true,
            text: "A place in line, and a clear answer when their turn comes, sold out included",
          },
          {
            correct: false,
            text: "Repeated conflict errors until one of their retries wins",
            wrongIdea: "A version check suits a resource everyone wants at once.",
          },
          {
            correct: false,
            text: "An item held for them with no expiry from the moment they join",
            wrongIdea: "A reservation needs no time limit.",
          },
          {
            correct: false,
            text: "A spinner while their request waits on a database lock that never times out",
            wrongIdea: "A lock with no expiry is safe.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "contention",
        fields: [
          {
            id: "resource",
            label: "Resource and rule",
            asks: "What is contended, and the rule that must never break.",
            subskills: ["resource-and-rule"],
          },
          {
            id: "schedule",
            label: "The bad schedule",
            asks: "The order of statements from each user that breaks the rule.",
            subskills: ["one-database"],
          },
          {
            id: "protections",
            label: "Protections",
            asks: "The ways to prevent it, with the cost of each.",
            subskills: ["one-database", "reservations", "distributed-lock"],
          },
          {
            id: "loser",
            label: "What the loser sees",
            asks: "How the losing request learns it lost, and what the user is told.",
            subskills: ["one-database"],
          },
        ],
      },
      {
        id: "hold",
        fields: [
          {
            id: "record",
            label: "Hold record",
            asks: "Where the hold is stored and what it holds.",
            subskills: ["reservations"],
          },
          {
            id: "taking",
            label: "Taking a hold",
            asks: "The statement that takes a hold, and why two users cannot both succeed.",
            subskills: ["reservations", "one-database"],
          },
          {
            id: "release",
            label: "Release",
            asks: "How the hold ends when the user pays, cancels or leaves.",
            subskills: ["reservations"],
          },
          {
            id: "payment",
            label: "Payment",
            asks: "How payment confirms the hold, and what happens if it lands late.",
            subskills: ["reservations"],
          },
        ],
      },
      {
        id: "design",
        fields: [
          {
            id: "requirements",
            label: "Requirements",
            asks: 'Functional requirements as "users can" statements, and non-functional ones with numbers.',
            subskills: ["resource-and-rule"],
          },
          {
            id: "entities",
            label: "Core entities",
            asks: "The things the system stores.",
            subskills: ["resource-and-rule"],
          },
          {
            id: "api",
            label: "API",
            asks: "The endpoints, with what each returns.",
            subskills: ["reservations"],
          },
          {
            id: "components",
            label: "Components",
            asks: "The components and the calls between them.",
            subskills: ["queue-in-front", "distributed-lock"],
          },
          {
            id: "data-flow",
            label: "Data flow",
            asks: "The main request as numbered steps, from the client to the stored result.",
            subskills: ["one-database", "reservations"],
          },
          {
            id: "deep-dives",
            label: "Deep dives",
            asks: "Two or three hard parts and how the design handles them.",
            subskills: ["one-database", "reservations", "queue-in-front"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "last-seat",
        form: "contention",
        prompt:
          "Two users buy the last seat within five milliseconds. Show the schedule that double-books and three ways to prevent it.",
        judgeLooksFor: [
          "The seat as the resource, and one buyer per seat as the rule.",
          "Both reads before either write, then two writes that both succeed.",
          "A conditional write checked by row count, a row lock with select for update, and a version check, or a unique constraint on bookings.",
          "When each fits: a row lock kept short and never held across a payment, and a version check for rare conflicts, which turns into a retry storm when many buyers update one count.",
          "The loser told the seat has gone, not shown an error.",
        ],
      },
      {
        id: "ten-minute-hold",
        form: "hold",
        prompt: "Hold a seat for ten minutes while the user pays, and release it if they leave.",
        judgeLooksFor: [
          "A held-by and held-until on the seat, set by a conditional update.",
          "An expired hold treated as free by every check, so release needs nothing to run.",
          "Payment that confirms only a live hold the user still owns.",
          "A refund or a clear message when payment lands after the hold lapsed.",
          "No database lock held while the user pays.",
        ],
      },
      {
        id: "auction-bidding",
        form: "design",
        prompt: "Design bidding for an online auction, where the highest bid must always win.",
        judgeLooksFor: [
          "The current highest bid per lot as the contended resource.",
          "A bid accepted by a conditional write that requires it to beat the stored highest bid, with every bid also recorded.",
          "A plan for the burst at the close, such as a queue per lot that applies bids in order.",
          "A clear rule for the close time and for ties, applied on the server's clock.",
          "Bidders told at once whether they lead, and pushed updates when they are outbid.",
        ],
      },
    ],
    design: [
      {
        id: "ticket-site",
        form: "design",
        prompt:
          "Design a site that sells tickets to concerts and sports events, with seat maps and very popular on-sales.",
        judgeLooksFor: [
          "Requirements: users can view an event with its seat map and book seats, with numbers such as the size of a popular on-sale, and no seat ever sold twice.",
          "Entities and API: events, seats or tickets with a status, and bookings, with endpoints to view the seat map, reserve seats and confirm the purchase, and what each returns.",
          "A hold that takes the seat for a few minutes in one atomic step, such as a conditional update, a row lock or a lock with an expiry, and that frees the seat if the user does not pay.",
          "The booking as numbered steps from choosing a seat to a stored sale, with payment outside any database transaction.",
          "Payment that succeeds late or is reported twice handled, so the user is neither charged for a lost seat nor charged twice.",
          "A plan for very popular on-sales, such as a waiting room that admits users at a rate the booking path can take.",
          "Seat-map and event reads kept from overloading the booking database, such as with a cache or replicas, with the final check made at the reservation.",
        ],
        link: {
          title: "Design a Ticket Booking Site Like Ticketmaster",
          url: "https://www.hellointerview.com/learn/system-design/problem-breakdowns/ticketmaster",
        },
      },
    ],
  },

  defence: [
    '"What exactly is contended in your design, and what rule must never break?"',
    '"Two requests arrive a millisecond apart for the last one. Walk me through what each sees."',
    '"Your user walks away mid-checkout. What frees the item, and when?"',
    '"Ten times the expected crowd arrives at once. Which part of your design gives way first?"',
  ],
} satisfies SubconceptInput;
