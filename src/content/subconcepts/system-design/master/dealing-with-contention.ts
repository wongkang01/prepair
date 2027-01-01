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
        text: "When the resource spans systems with no shared database, a lock in a shared store such as Redis serialises access. It needs an expiry, or a crashed holder blocks everyone; with one, a paused holder can wake after someone else took over. A fencing token, a number that grows with each grant, stops that write once a newer token is recorded.",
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
          '"There is no one database to put a condition in, so both sides take a lock named for the boat and the day in a shared store before they book, set only if absent and with an expiry, and the lock value is a unique token so that only the holder can release it. The expiry is what makes a crashed holder harmless, but it creates the main risk: a holder that pauses, for a garbage collection or a slow network, can wake after its lock expired and someone else took it, and both then write. So each grant also carries a fencing token, a number that only grows. The new holder records its token in both databases before it checks the boat, and from then on they refuse a write with a lower one. Other risks: a single lock server failing over to a replica that never saw the lock, and a lock taken where one database\'s conditional write would do. If the marketplace offers a hold on its side, I would rather use that with a saga and avoid the lock altogether."',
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
        "Seat 14C on a ferry is one row with a `holder` and a `version`, and Ana and Ben both want it. The database is PostgreSQL at read committed, its default. A statement outside a transaction commits at once, and an app that reads the seat as taken does not try to buy it.",
        "Each scheme starts again from a free seat at version 7, and the rows of a scheme happen in order.",
        "For each event, give the holder in the row afterwards, and say what the app that acted does next and why.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          {
            id: "holder",
            label: "Holder afterwards",
            marking: "choice",
            options: ["Nobody", "Ana", "Ben"],
          },
          { id: "app", label: "What that app does next, and why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "No protection. Both apps have read the seat as free. Ana's app runs `UPDATE seats SET holder = 'Ana' WHERE id = '14C'`.",
            cells: { holder: "Ana", app: "Tells Ana the seat is hers, because one row changed." },
          },
          {
            prompt: "No protection, next. Ben's app runs the same update with his name.",
            cells: {
              holder: "Ben",
              app: "Tells Ben the seat is his, because one row changed for him too. Ana has been told the same.",
            },
          },
          {
            prompt:
              "Version check. Both apps have read the seat as free at version 7. Ana's app runs `UPDATE seats SET holder = 'Ana', version = version + 1 WHERE id = '14C' AND version = 7`.",
            cells: { holder: "Ana", app: "Tells Ana the seat is hers, because one row changed." },
          },
          {
            prompt: "Version check, next. Ben's app runs the same update with his name.",
            cells: {
              holder: "Ana",
              app: "Tells Ben the seat has gone. No row changed, because the version is now 8.",
            },
            calc: { app: "7 + 1" },
          },
          {
            prompt:
              "Row lock. Ana's app runs `BEGIN`, then `SELECT * FROM seats WHERE id = '14C' FOR UPDATE`.",
            cells: {
              holder: "Nobody",
              app: "Goes on to buy: it has read a free seat and holds the lock on its row.",
            },
          },
          {
            prompt: "Row lock, next. Ben's app runs the same two statements.",
            cells: {
              holder: "Nobody",
              app: "Waits. Its `SELECT` returns nothing until Ana's transaction ends.",
            },
          },
          {
            prompt:
              "Row lock, next. Ana's app runs the plain update with her name, and then `COMMIT`.",
            cells: {
              holder: "Ana",
              app: "Tells Ana the seat is hers, because one row changed and the change is committed.",
            },
          },
          {
            prompt: "Row lock, next. Ben's `SELECT` returns.",
            cells: {
              holder: "Ana",
              app: "Tells Ben the seat has gone and ends the transaction without an update, because the committed row it has read is Ana's.",
            },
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
        "A ferry app locks a seat's row while the buyer pays. Ana's transaction runs `SELECT ... FOR UPDATE` on seat 14C at 0 ms, then calls the card provider inside the transaction, which answers at 2,400 ms; then it marks the seat sold and commits at once.",
        "Ben runs the same `SELECT ... FOR UPDATE` at 300 ms and Cara at 1,000 ms. A session gives up on a lock after waiting 2,000 ms. The database uses read committed, PostgreSQL's default, and every open transaction holds one connection from a small pool.",
        "Each row asks for a number of milliseconds, with times counted from 0 ms, and then for a short explanation.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "when", label: "Answer (ms)", marking: "exact" },
          { id: "what", label: "Explanation", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "At what time does Ben's statement give up? Explain what his app knows about the seat then.",
            cells: {
              when: "2,300",
              what: "Nothing. It waited for the lock and got an error, so it never read the row.",
            },
            calc: { when: "300 + 2_000" },
          },
          {
            prompt: "At what time does Ana commit? Explain what kept the row locked until then.",
            cells: {
              when: "2,400",
              what: "The card provider's answer. The call sits inside the transaction, and a row lock lasts until the transaction ends.",
            },
            calc: { when: "0 + 2_400" },
          },
          {
            prompt: "At what time does Cara's statement return? Explain what it returns.",
            cells: {
              when: "2,400",
              what: "The committed row, sold to Ana. Cara had waited 1,400 ms, which is inside the limit.",
            },
            calc: { when: "0 + 2_400", what: "2_400 - 1_000" },
          },
          {
            prompt:
              "Suppose the card provider hangs for 30 s. How long does a buyer who asks for 14C's lock at 5,000 ms wait before an error? Explain how a run of such buyers can stop people buying other seats.",
            cells: {
              when: "2,000",
              what: "Each of them holds a connection while waiting. Once the pool is empty, a buyer of any other seat cannot get one.",
            },
            calc: { when: "2_000" },
          },
          {
            prompt:
              "The team moves the payment out: Ana's transaction now locks the row, marks it held for her, and commits, 5 ms in all. At what time does a statement that Ben starts at 3 ms return? Explain what it returns.",
            cells: {
              when: "5",
              what: "The row as Ana left it, held for her, so his app says it is not free. He waited 2 ms.",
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
        "Kofi and Lena both want pitch 9 at a campsite for a festival weekend. The database is PostgreSQL at read committed, its default. Where a setup reads the pitch first, the app writes only if the pitch it read is free.",
        "For each setup, say who gets the pitch and what happens to the other one's request. Where both are told yes, say whose name the row ends with instead.",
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
          { id: "other", label: "The other one's request", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "`UPDATE pitches SET guest = :me WHERE id = 9 AND guest IS NULL`, and Lena's update reaches the database first.",
            cells: {
              winner: "Lena",
              other: "Kofi's update changes no rows, because the guest is no longer empty.",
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
              other: "Lena's update is undone, and Kofi's then finds the guest still empty.",
            },
          },
          {
            prompt:
              "A version check. Both have read the pitch as free at version 3, and Kofi's update runs first.",
            cells: {
              winner: "Kofi",
              other: "Lena's update looks for version 3, finds 4, and changes no rows.",
            },
            calc: { other: "3 + 1" },
          },
          {
            prompt: "A version check, but Lena reads only after Kofi has committed.",
            cells: {
              winner: "Kofi",
              other: "Lena's app reads the pitch as taken, so it never tries to write.",
            },
          },
          {
            prompt:
              "`SELECT ... FOR UPDATE` in a transaction. Kofi holds the lock and Lena is waiting for it when his app server crashes, before he commits.",
            cells: {
              winner: "Lena",
              other:
                "The database rolls back Kofi's transaction when his connection drops, which releases the lock.",
            },
          },
          {
            prompt:
              "No protection: each reads the pitch, then runs `UPDATE pitches SET guest = :me WHERE id = 9`. Both read before either writes, and Lena writes last.",
            cells: {
              winner: "Both are told yes",
              other: "The row ends with Lena's name, and Kofi's write is lost.",
            },
          },
          {
            prompt:
              "A booking table with a unique constraint on pitch and weekend. Both insert a booking at the same moment, and Kofi's insert commits first.",
            cells: {
              winner: "Kofi",
              other:
                "Lena's insert waits for Kofi's transaction, then fails with a unique violation.",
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
        "Under a conditional decrement, each buyer sends `UPDATE stock SET remaining = remaining - 1 WHERE id = 1 AND remaining > 0` once.",
        "For each case, count the updates sent and show how you counted them.",
      ],
      table: {
        promptLabel: "Case",
        columns: [
          { id: "updates", label: "Updates sent", marking: "exact" },
          { id: "why", label: "How you counted", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Version check, 300 buyers",
            cells: {
              updates: "45,150",
              why: "300 in the first round, 299 in the second, down to 1: the sum from 1 to 300.",
            },
            calc: { updates: "sum(range(1, 301))", why: ["300 - 1", "1"] },
          },
          {
            prompt: "Conditional decrement, 300 buyers",
            cells: { updates: "300", why: "One each, and every one of them succeeds." },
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
              why: "One each: 300 change a row and 700 change none.",
            },
            calc: { updates: "1_000 * 1", why: ["300", "1_000 - 300"] },
          },
        ],
      },
    },
    {
      id: "conditional-updates",
      type: "implement",
      title: "Write the statement that keeps the rule",
      subskills: ["one-database"],
      prompt: [
        "For each rule, write one SQL statement that cannot break it however many requests run at once, and say how the app learns that it lost. If the statement relies on a constraint, name it.",
      ],
      answer: {
        promptLabel: "Rule",
        columns: [
          { id: "sql", label: "Statement, and any constraint", marking: "judged" },
          { id: "lost", label: "How the app knows it lost", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The first courier to accept delivery job 5531 gets it.",
            cells: {
              sql: "`UPDATE jobs SET courier = :me WHERE id = 5531 AND courier IS NULL`",
              lost: "No row changed.",
            },
          },
          {
            prompt:
              "A gig sells standing tickets one at a time, and the count left never goes below zero.",
            cells: {
              sql: "`UPDATE gigs SET remaining = remaining - 1 WHERE id = :gig AND remaining > 0`",
              lost: "No row changed.",
            },
          },
          {
            prompt: "A voucher may be used 100 times in all.",
            cells: {
              sql: "`UPDATE vouchers SET used = used + 1 WHERE code = :code AND used < 100`",
              lost: "No row changed.",
            },
          },
          {
            prompt:
              "A help article is saved only if nobody has saved it since the editor opened it.",
            cells: {
              sql: "`UPDATE articles SET body = :body, version = version + 1 WHERE id = :id AND version = :seen`",
              lost: "No row changed.",
            },
          },
          {
            prompt: "One person per desk per day in an office booking app.",
            cells: {
              sql: "`INSERT INTO desk_bookings (desk, day, person) VALUES (...)`, with a unique constraint on desk and day",
              lost: "The insert fails with a unique violation.",
            },
          },
        ],
      },
      markingNotes: [
        "Any statement whose `WHERE` clause or constraint carries the rule is right.",
        "Reading the value first and writing back a result worked out in the app is not: two requests can read the same value.",
        "The app has to look at the number of rows changed, or a loser is told yes.",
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
        "Rows 1 to 5 are one story. Rows 6 and 7 change the design, after a hold that Mia took at minute 1 and left unpaid.",
        "For each event, give the name in `held_by` afterwards and the minute in `held_until`, and say why the event did or did not change the row.",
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
          { id: "until", label: "Held until (minute)", marking: "exact", format: "a minute" },
          { id: "sees", label: "Why the row did or did not change", marking: "judged" },
        ],
        rows: [
          {
            prompt: "1. Minute 1: Mia takes the hold.",
            cells: {
              holder: "Mia",
              until: "9",
              sees: "It changed: the place was unsold and nobody held it.",
            },
            calc: { until: "1 + 8" },
          },
          {
            prompt: "2. Minute 4: Raj tries to take a hold.",
            cells: {
              holder: "Mia",
              until: "9",
              sees: "No change: Mia's hold is still live, so his condition matches no row.",
            },
            calc: { until: "1 + 8" },
          },
          {
            prompt: "3. Minute 6: Mia closes the tab without paying.",
            cells: {
              holder: "Mia",
              until: "9",
              sees: "No change: closing a tab runs no statement.",
            },
            calc: { until: "1 + 8" },
          },
          {
            prompt: "4. Minute 9.5: Raj tries again.",
            cells: {
              holder: "Raj",
              until: "17.5",
              sees: "It changed: Mia's hold ended at minute 9, and the condition takes an expired hold as free.",
            },
            calc: { until: "9.5 + 8", sees: "1 + 8" },
          },
          {
            prompt: "5. Minute 10: a payment Mia began at minute 8 in another tab completes.",
            cells: {
              holder: "Raj",
              until: "17.5",
              sees: "No change: the hold is Raj's now, so her confirm matches no row.",
            },
            calc: { until: "9.5 + 8" },
          },
          {
            prompt:
              "6. Another design: taking a hold checks only `held_by IS NULL`, and a job clears expired holds at minutes 0, 5, 10 and 15. Raj tries at minute 9.5.",
            cells: {
              holder: "Mia",
              until: "9",
              sees: "No change: her hold has ended, but nothing clears `held_by` until minute 10.",
            },
            calc: { until: "1 + 8", sees: "10" },
          },
          {
            prompt:
              "7. Another design: taking a hold checks only `held_by IS NULL`, and holds have no end time. Raj tries at minute 30. Write `never` under Held until.",
            cells: {
              holder: "Mia",
              until: "never",
              sees: "No change: `held_by` still says Mia, and nothing will ever clear it.",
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
        "A grocer's delivery slots each take 20 orders. A customer picks a slot first and then fills the basket, which usually takes under 15 minutes, and pays at the end. Slots and orders are tables in one database.",
        "Design the holds: answer each question, and give one reason for your answer.",
      ],
      answer: {
        promptLabel: "Question",
        columns: [
          { id: "choice", label: "Your answer", marking: "judged" },
          { id: "why", label: "One reason", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Where is a hold stored, and what does it record?",
            cells: {
              choice:
                "In a holds table, one row per hold: the slot, the customer and the end time.",
              why: "A slot can have many holds at once, so one column on the slot is not enough.",
            },
          },
          {
            prompt: "How is a hold taken, so that a slot never goes over 20?",
            cells: {
              choice:
                "In one transaction: lock the slot's row, count its orders and live holds, and insert the hold only if the total is under 20.",
              why: "Two customers could otherwise both count 19 and both insert.",
            },
            calc: { why: "20 - 1" },
          },
          {
            prompt: "How long does a hold last?",
            cells: {
              choice: "About 25 minutes.",
              why: "Most customers finish in 15, and an abandoned place still comes back soon.",
            },
            calc: { choice: "25" },
          },
          {
            prompt: "How does the site work out how many places a slot has left?",
            cells: {
              choice: "20, less its orders, less the holds whose end time is still ahead.",
              why: "A hold then stops counting the moment it ends.",
            },
          },
          {
            prompt: "What gives the place back when a customer leaves without paying?",
            cells: {
              choice: "The hold's end time. Nothing has to run.",
              why: "A customer who leaves cannot be relied on to tell the site.",
            },
          },
          {
            prompt: "What happens at checkout if the hold has already ended?",
            cells: {
              choice:
                "The site tries to take a new hold before payment, and if the slot is full it asks for another slot.",
              why: "Nobody is charged for a slot they cannot have.",
            },
          },
          {
            prompt: "What stops one customer holding a whole evening's slots?",
            cells: {
              choice: "A limit of one live hold per customer: a new one replaces the old.",
              why: "A customer needs one slot, and the others stay free for everyone else.",
            },
          },
        ],
      },
      markingNotes: [
        "Any true reason that supports your answer is right; the ones shown are examples.",
        "Any hold from about 15 to 45 minutes is right.",
        "A conditional update on a counter of free places also keeps a slot under its limit, as long as an ended hold is given back to the counter.",
        "A cancel button or a clean-up job alone is not enough to give the place back: until one of them runs, an ended hold still blocks it.",
        "A database lock held while the customer shops is not a hold: it ties up a connection for as long as they take.",
      ],
    },
    {
      id: "fenced-lock",
      type: "trace",
      title: "A paused lock holder and a fencing token",
      subskills: ["distributed-lock"],
      prompt: [
        "Car 73 of a car club can be booked through the club's app and through a partner's app. A booking must be written to the car's keybox controller, which both sides write to, and there is no shared database. So each side takes a lock named `car:73` in a shared Redis before writing, with an expiry of 15 s. Each grant also returns a fencing token from a counter that goes up by one, and the keybox refuses a write whose token is lower than the highest it has accepted.",
        "At 0 s the club's worker A takes the lock with token 41. At 3 s A stalls in a garbage-collection pause that lasts 20 s. At 16 s the partner's worker B asks for the lock.",
        "For each event, give when it happens and who holds the lock afterwards, and answer the row's question.",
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
          { id: "outcome", label: "Answer to the question", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A's lock expires. Does A find out?",
            cells: {
              when: "15",
              holder: "Nobody",
              outcome: "No: A is still paused, and nothing tells it.",
            },
            calc: { when: "0 + 15" },
          },
          {
            prompt: "B takes the lock. Which token does it get, and until when does its lock last?",
            cells: {
              when: "16",
              holder: "B",
              outcome: "Token 42, and until 31 s.",
            },
            calc: { when: "16", outcome: ["41 + 1", "16 + 15"] },
          },
          {
            prompt:
              "B writes its booking to the keybox, 1 s after taking the lock. What does the keybox do?",
            cells: {
              when: "17",
              holder: "B",
              outcome: "It accepts the write and remembers 42 as the highest token.",
            },
            calc: { when: "16 + 1", outcome: "41 + 1" },
          },
          {
            prompt:
              "A wakes and writes its booking with token 41. What does the keybox do, and why?",
            cells: {
              when: "23",
              holder: "B",
              outcome: "It refuses the write, because 41 is lower than 42.",
            },
            calc: { when: "3 + 20", outcome: "41 + 1" },
          },
          {
            prompt: "A then releases `car:73` with a plain delete of the key. What goes wrong?",
            cells: {
              when: "23",
              holder: "Nobody",
              outcome:
                "It deletes B's lock, so a third client can take the lock while B is still working.",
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
              why: "Each database knows only its own sales, so both conditions pass and the seat is sold twice.",
            },
          },
          {
            prompt:
              "Both sides take a lock per seat in a shared Redis, with an expiry longer than a sale normally takes. While holding it, the seller checks that the seat is free in both databases, then marks it sold in both.",
            cells: {
              works: "No",
              why: "A seller can check the seat and then pause past the expiry. The other side sells it meanwhile, and the first wakes and sells it again.",
            },
          },
          {
            prompt:
              "As above, and each grant of the lock carries a number higher than the last. A seller first records its number for the seat in both databases, then checks the seat, then marks it sold. Each database refuses anything that comes with a lower number than the one it has recorded. A repair job, which takes the lock in the same way, undoes a sale that is in only one of them.",
            cells: {
              works: "Yes",
              why: "Once the next seller has recorded its number, anything a paused seller still sends is refused in both databases, and whatever it wrote earlier is seen by the next seller's check.",
            },
          },
          {
            prompt: "The shared lock has no expiry, and a seller crashes while holding one.",
            cells: {
              works: "No",
              why: "Nothing is sold twice, but nobody can take that seat's lock again, so the seat is never sold at all.",
            },
          },
          {
            prompt:
              "The partner's database becomes the only record of the seats, and it offers an API that holds a seat for 5 minutes and then confirms it. The reseller tells its buyer yes only after the partner has confirmed.",
            cells: {
              works: "Yes",
              why: "One database now decides every sale, and a hold that a crashed or paused seller leaves behind ends by itself.",
            },
          },
          {
            prompt:
              "Both sides' seats move into one shared database, where each sale is one conditional write, and the Redis lock with its expiry is kept. Say in Why whether the lock is still needed.",
            cells: {
              works: "Yes",
              why: "The conditional write keeps the rule on its own, so the lock is no longer needed.",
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
        "With the queue, every request joins a queue, and one consumer applies purchases in arrival order at 200 a second. Each purchase is one transaction: a conditional decrement, and an order row whose request ID must be unique. The consumer starts with the queue already full, and the queue delivers again any message the consumer had not acknowledged when it stopped.",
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
              why: "Every buyer has read the same version and tries once.",
            },
            calc: { answer: "60_000" },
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
              why: "The consumer works through everyone ahead of them first, at 200 a second.",
            },
            calc: { answer: "30_000 / 200" },
          },
          {
            prompt:
              "With a cut-off: the API admits only the first 500 requests to the queue and answers the rest at once. How many are told sold out at once?",
            cells: { answer: "59,500", why: "Everyone after the 500th." },
            calc: { answer: "60_000 - 500" },
          },
          {
            prompt:
              "The consumer crashes after 300 sales and is back 20 s later. How many seconds after it first started is the last console sold?",
            cells: {
              answer: "22.5",
              why: "1.5 s for the first 300, 20 s down, then 1 s for the last 200.",
            },
            calc: {
              answer: "300 / 200 + 20 + 200 / 200",
              why: ["300 / 200", "200 / 200", "500 - 300"],
            },
          },
          {
            prompt:
              "The crash came after a purchase was committed and before its message was acknowledged. How many orders does that buyer end up with?",
            cells: {
              answer: "1",
              why: "The message is delivered again, but the second order row has the same request ID, so that transaction fails as a whole.",
            },
            calc: { answer: "1" },
          },
        ],
      },
    },
    {
      id: "name-the-resource",
      type: "implement",
      title: "The resource and the rule",
      subskills: ["resource-and-rule"],
      prompt: [
        "For each product, name the resource that requests compete for, and the rule that must never break.",
      ],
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
            prompt: "An online chess site that pairs up players who are waiting for a game",
            cells: {
              resource: "Each waiting player",
              rule: "A player is put into at most one game at a time.",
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
            prompt:
              "A ride-hailing app matching riders to drivers. Two things are contended here: name both, with a rule for each.",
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
        'The resource is a piece of data. A code path such as "the booking endpoint" is not one: two requests may run the same code without competing for anything.',
      ],
    },
    {
      id: "choose-the-protection",
      type: "implement",
      title: "Choose the protection",
      subskills: ["one-database", "reservations", "distributed-lock", "queue-in-front"],
      prompt: ["For each situation, choose the main protection and say why it fits."],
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
              why: "Conflicts are rare, and nobody should be locked out while someone types.",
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
              why: "There are several reads and checks before the writes, and nothing may change in between.",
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
              why: "No single database sees both copies, so no condition or row lock can guard them together.",
            },
          },
          {
            prompt:
              "Two hundred thousand people try to buy a thousand pairs of trainers the moment a drop opens.",
            cells: {
              pick: "Queue in front",
              why: "The size of the crowd is the problem: even attempts that fail would overload the store.",
            },
          },
        ],
      },
      markingNotes: [
        "A row lock would keep the gift card's rule too, but it takes a read and a write where one statement does both.",
        "Behind the queue for the trainers, each purchase is still a conditional write. On its own that write never oversells, but the store takes every attempt.",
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
        id: "meeting-rooms",
        subskill: "resource-and-rule",
        question:
          "A meeting-room app lets staff choose any start time and any length. Two teams keep arriving for the same room. Which resource and rule should the app protect?",
        options: [
          {
            correct: false,
            text: "The room: it may have one open booking at a time.",
            wrongIdea: "A room that is booked for one hour is taken for every other hour too.",
          },
          {
            correct: false,
            text: "The room and the start time: no two bookings may share both.",
            wrongIdea: "Two bookings clash only when they start together.",
          },
          {
            correct: true,
            text: "The room over a span of time: no two bookings may overlap.",
          },
          {
            correct: false,
            text: "The organiser over a span of time: one person may not hold two rooms.",
            wrongIdea: "The person who books is what the teams compete for.",
          },
        ],
      },
      {
        id: "read-then-write",
        subskill: "one-database",
        question:
          "A restaurant site runs on several servers. To book a table it reads the table's status and, if it is free, writes the diner's name. Now and then two diners are given one table. The database is PostgreSQL at its default level, read committed. Which change stops it?",
        options: [
          {
            correct: false,
            text: "Put the read and the write in one transaction, so that they happen as a unit.",
            wrongIdea: "A transaction stops other requests from reading the same row.",
          },
          {
            correct: false,
            text: "Read the status a second time just before the write, and stop if it has changed.",
            wrongIdea: "A short enough gap between a read and a write is no gap.",
          },
          {
            correct: false,
            text: "Take a mutex in the booking code, so that one request at a time runs those lines.",
            wrongIdea: "A lock inside one process also covers the other servers.",
          },
          {
            correct: true,
            text: "Make the write itself match only a free table, and look at how many rows changed.",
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
            text: "A version check: write only if the version is still the one you read, or else start again",
            wrongIdea: "A version check suits a resource everyone wants at once.",
          },
          {
            correct: true,
            text: "A conditional update: take one only where the stock is above 0, and see if a row changed",
          },
          {
            correct: false,
            text: "A transaction: read the stock, take one away in the code, and write the result back",
            wrongIdea: "Reading a value and then writing it back is safe under load.",
          },
          {
            correct: false,
            text: "A row lock: take it when a shopper opens the page, and let go once they have paid",
            wrongIdea: "A row lock can be held while a person makes up their mind.",
          },
        ],
      },
      {
        id: "when-version-check",
        subskill: "one-database",
        question:
          "A wiki saves each page with a version check, and writers are rarely turned away. Which change would make the version check a poor fit?",
        options: [
          {
            correct: false,
            text: "The wiki moves from one app server to several behind a load balancer.",
            wrongIdea: "A version check works only inside one app server.",
          },
          {
            correct: true,
            text: "Each team's separate pages are merged into one page for the whole company.",
          },
          {
            correct: false,
            text: "Every page is read a hundred times as often as it is today.",
            wrongIdea: "Readers clash with a writer's version check.",
          },
          {
            correct: false,
            text: "The number of pages grows from a few thousand to a few million.",
            wrongIdea: "More rows in a table mean more clashes on each row.",
          },
        ],
      },
      {
        id: "closed-app-hold",
        subskill: "reservations",
        question:
          "A hotel app holds a room while the customer checks out. The customer's phone dies halfway through. Which design makes the room bookable at the moment the hold is due to end?",
        options: [
          {
            correct: false,
            text: "The app sends a release request as it closes, and the server frees the room.",
            wrongIdea: "An app can always tell the server that it is going away.",
          },
          {
            correct: true,
            text: "The query for free rooms compares each hold's end time with the clock.",
          },
          {
            correct: false,
            text: "A job runs every hour and deletes each hold that is past its end time.",
            wrongIdea: "A hold ends when something deletes it.",
          },
          {
            correct: false,
            text: "The checkout keeps a transaction open, which the database ends when the phone goes.",
            wrongIdea: "The database notices when a user's phone goes away.",
          },
        ],
      },
      {
        id: "holder-crashes",
        subskill: "distributed-lock",
        question:
          "Workers take a lock with an expiry before they change a record that lives in two systems, and release it when they finish. After some late writes, the team raises the expiry from a few seconds to most of an hour. What does that cost?",
        options: [
          {
            correct: false,
            text: "When a holder finishes early, the others still wait for the expiry.",
            wrongIdea: "A lock with an expiry cannot be released before it.",
          },
          {
            correct: false,
            text: "When a holder pauses, its lock is now more likely to pass to another worker.",
            wrongIdea: "A longer expiry makes it easier to lose the lock.",
          },
          {
            correct: true,
            text: "When a holder crashes, nobody can change the record until the expiry passes.",
          },
          {
            correct: false,
            text: "When a holder is slow, the locks on other records are held up as well.",
            wrongIdea: "A lock store gives out one lock at a time.",
          },
        ],
      },
      {
        id: "paused-holder",
        subskill: "distributed-lock",
        question:
          "A worker holds a lock with a 12-second expiry, and a thread in the worker keeps renewing it. Other workers want the same lock. The whole process freezes for 35 seconds, then wakes and carries on with its write. What is true of the lock?",
        options: [
          {
            correct: false,
            text: "The worker still holds it, because the renewing thread ran through the freeze.",
            wrongIdea: "A thread keeps running while its process is frozen.",
          },
          {
            correct: false,
            text: "The worker gets it back on waking, because the missed renewals then run first.",
            wrongIdea: "A late renewal wins back a lock that has expired.",
          },
          {
            correct: true,
            text: "Another worker may have it by now, and this one will go on to write all the same.",
          },
          {
            correct: false,
            text: "It has expired, and the lock store has already told the worker to stop writing.",
            wrongIdea: "A lock store stops a holder whose lock has expired.",
          },
        ],
      },
      {
        id: "big-sale",
        subskill: "queue-in-front",
        question:
          "Fifty thousand people press Buy for eight hundred tickets as a sale opens. Each purchase changes the stock row safely, so nothing is oversold, but the database runs out of connections and every page slows down. What should change?",
        options: [
          {
            correct: false,
            text: "Add read replicas, so that the buyers are spread over several databases.",
            wrongIdea: "Copies of a database can share the writes to one row.",
          },
          {
            correct: false,
            text: "Give each buyer a timed hold, so that they do not all have to pay at once.",
            wrongIdea: "Taking a hold costs the database nothing.",
          },
          {
            correct: false,
            text: "Raise the connection limit, so that every buyer can reach the stock row at once.",
            wrongIdea: "More connections let more writes to one row run side by side.",
          },
          {
            correct: true,
            text: "Keep the buyers in a line outside, and let a small group in at a time.",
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
            asks: "The statements of each user, in the order that breaks the rule.",
            subskills: ["one-database"],
          },
          {
            id: "protections",
            label: "Protections",
            asks: "The ways to prevent it, with what each costs and when you would choose it.",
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
            asks: "How the hold ends when the user pays, cancels or leaves, and what has to run for it to end.",
            subskills: ["reservations"],
          },
          {
            id: "payment",
            label: "Payment",
            asks: "How payment confirms the hold, what is locked in the database while the user pays, and what happens if the payment lands late.",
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
            asks: "The main request as numbered steps, from the client to the stored result, including any call to an outside service.",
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
          "Three sound protections, such as a conditional write checked by row count, a row lock with select for update, a version check, or a unique constraint on bookings.",
          "What each one costs and when it fits, such as a row lock that makes others wait and so must be short, or a version check that suits rare conflicts because every loser has to try again.",
          "How the losing request learns that it lost, such as from a count of no rows changed, and a user who is told that the seat has gone.",
        ],
      },
      {
        id: "ten-minute-hold",
        form: "hold",
        prompt: "Hold a seat for ten minutes while the user pays, and release it if they leave.",
        judgeLooksFor: [
          "A held-by and held-until on the seat, set by a conditional update.",
          "A hold that ends by its own end time, because every check treats an expired hold as free, so nothing has to run.",
          "Payment that confirms only a live hold the user still owns.",
          "A late payment dealt with, such as by a refund when someone else now has the seat.",
          "No database lock held while the user pays.",
        ],
      },
      {
        id: "auction-bidding",
        form: "design",
        prompt:
          "Design bidding for an online auction, where the highest bid must always win. Say what the bidders compete for, how a bid is accepted and recorded, what happens when bids pour in just before the close, how ties and the closing time are decided, and how bidders learn whether they lead.",
        judgeLooksFor: [
          "The current highest bid per lot as the contended resource.",
          "A bid accepted by a conditional write that requires it to beat the stored highest bid, with every bid also recorded.",
          "A plan for the burst just before the close, such as a queue per lot that applies bids in order.",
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
          "Design a site that sells tickets to concerts and sports events, with seat maps and very popular on-sales. Say how a seat is kept for a buyer who is paying, what happens when news of a payment arrives late or twice, how the seat map still loads when a crowd opens it, and how the booking path gets through a popular on-sale.",
        judgeLooksFor: [
          "Requirements: users can view an event with its seat map and book seats, with numbers such as the size of a popular on-sale, and no seat ever sold twice.",
          "Entities and API: events, seats or tickets with a status, and bookings, with endpoints to view the seat map, reserve seats and confirm the purchase, and what each returns.",
          "A hold that takes the seat for a few minutes in one atomic step, such as a conditional update, a row lock or a lock with an expiry, and that frees the seat if the user does not pay.",
          "The booking as numbered steps from choosing a seat to a stored sale, including where the payment falls.",
          "Payment news that arrives late or twice handled, so the buyer neither pays for a lost seat nor pays twice.",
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
