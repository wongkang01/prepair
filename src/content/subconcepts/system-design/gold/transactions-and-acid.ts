// SD-G4.2 Transactions and ACID, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Entry = { kind: "action"; lane: string; text: string };
type Var = { name: string; value: string | number | null };
type Cell = string | number | null;

const act = (lane: string, text: string): Entry => ({ kind: "action", lane, text });

function sessions(t1: Var[], t2: Var[], timeline: Entry[], labels = ["T1", "T2"]) {
  return {
    type: "lanes" as const,
    lanes: [
      { id: "t1", label: labels[0] ?? "T1", vars: t1 },
      { id: "t2", label: labels[1] ?? "T2", vars: t2 },
    ],
    timeline,
  };
}

/**
 * The table beside the lanes. `committed` is what every other session reads; `pending` is a
 * change a transaction has made but not committed, shown with the transaction that made it.
 */
function accounts(rows: Cell[][], highlight: number[] = []) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "table" as const,
        name: "accounts",
        columns: ["name", "committed", "pending"],
        rows,
        highlight,
      },
    ],
  };
}

const state = (s: string, read: Cell = null): Var[] => [
  { name: "state", value: s },
  { name: "last read", value: read },
];

// Preset A: T1 moves 25 from ivy to jon while T2 reads the table.

const aTimeline: Entry[] = [
  act("t1", "BEGIN"),
  act("t1", "UPDATE accounts SET balance = balance - 25 WHERE name = 'ivy'"),
  act("t2", "SELECT SUM(balance) FROM accounts"),
  act("t1", "UPDATE accounts SET balance = balance + 25 WHERE name = 'jon'"),
  act("t2", "SELECT name, balance FROM accounts"),
  act("t1", "COMMIT"),
  act("t2", "SELECT name, balance FROM accounts"),
];

const rollbackTimeline: Entry[] = [
  ...aTimeline.slice(0, 5),
  act("t1", "ROLLBACK"),
  act("t2", "SELECT name, balance FROM accounts"),
];

const labelsA = ["T1: transfer", "T2: report"];

// Preset B: two sales of 4 tickets for a gig with 5 left. Each checks the count, then runs
// UPDATE events SET tickets_left = tickets_left - 4.

function gig(committed: number, pending: string | null, highlight = false) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "table" as const,
        name: "events",
        columns: ["name", "committed", "pending"],
        rows: [["harbour gig", committed, pending]],
        highlight: highlight ? [0] : [],
      },
    ],
  };
}

const bTimeline: Entry[] = [
  act("t1", "BEGIN"),
  act("t2", "BEGIN"),
  act("t1", "SELECT tickets_left: 5 is enough for 4"),
  act("t2", "SELECT tickets_left: 5 is enough for 4"),
  act("t1", "UPDATE events SET tickets_left = tickets_left - 4"),
  act("t2", "UPDATE events SET tickets_left = tickets_left - 4: waits for T1's row lock"),
  act("t1", "COMMIT"),
  act("t2", "its UPDATE goes ahead on the committed 1"),
  act("t2", "COMMIT"),
];

const guardTimeline: Entry[] = [
  ...bTimeline.slice(0, 4),
  act("t1", "UPDATE events SET tickets_left = tickets_left - 4 WHERE tickets_left >= 4"),
  act(
    "t2",
    "UPDATE events SET tickets_left = tickets_left - 4 WHERE tickets_left >= 4: waits for T1's row lock",
  ),
  act("t1", "COMMIT"),
  act("t2", "its UPDATE rechecks 1 >= 4 and changes 0 rows"),
  act("t2", "ROLLBACK, and tells the buyer the gig is sold out"),
];

const labelsB = ["T1: sell 4", "T2: sell 4"];

export default {
  id: "system-design.relational-data.transactions-and-acid",
  code: "SD-G4.2",
  track: "system-design",
  tier: "gold",
  subtier: 3,
  pattern: "Relational Data",
  name: "Transactions and ACID",
  summary:
    "Group the writes that belong together into a transaction, know what each ACID property promises and what happens in a crash, and see where a transaction alone still lets two writers lose an update.",
  buildsOn: [
    "system-design.relational-data.relational-modelling-and-sql",
    "system-design.processes-and-threads.race-conditions-and-mutual-exclusion",
  ],
  followedBy: [
    "system-design.correctness-patterns.dealing-with-contention",
    "system-design.core-concepts.replication-and-cap",
    "system-design.realtime-and-asynchronous-patterns.managing-long-running-tasks",
    "system-design.storage-fundamentals.data-model-options",
  ],

  triggers: [
    "all or nothing",
    "transfer",
    "must not be lost once confirmed",
    "both steps or neither",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A transaction groups statements into one unit. `BEGIN` starts it, `COMMIT` makes all of its changes permanent and visible to others, and `ROLLBACK` throws all of them away.",
      },
      {
        kind: "code",
        language: "sql",
        code: "BEGIN;\nUPDATE seats SET holder = 'ola' WHERE seat = '14C';\nINSERT INTO tickets (seat, holder) VALUES ('14C', 'ola');\nCOMMIT;\n",
      },
      {
        kind: "text",
        text: "ACID names four promises. Atomicity: all of a transaction's changes happen, or none do. Consistency: a transaction that starts from valid data ends with valid data, as far as the constraints and the application's own rules say. Isolation: transactions running at once do not see each other's unfinished changes. Durability: once `COMMIT` has returned, the change survives a crash.",
      },
      {
        kind: "text",
        text: "The database keeps atomicity and durability with a log that every change reaches before the tables do. What that lets it rebuild after a crash, with and without a transaction, is yours to work out.",
      },
      {
        kind: "text",
        text: "Isolation comes in levels. PostgreSQL's default, read committed, shows each statement only committed data. What that does and does not stop when two transactions read and write the same row, and when a transaction is not needed at all, are yours to find in the drills.",
      },
    ],
    links: [
      {
        title: "PostgreSQL documentation: Transactions",
        url: "https://www.postgresql.org/docs/current/tutorial-transactions.html",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "commit-rollback",
        title: "Commit and rollback",
        statement: "Group statements into a transaction and explain commit and rollback.",
        opening:
          '"In a game, one trade gives a player 35 gems and takes a sword from their inventory. Write the statements, and tell me what COMMIT and ROLLBACK each do."',
        level4:
          "\"`BEGIN`, then `UPDATE players SET gems = gems + 35 WHERE id = $1`, then `DELETE FROM inventory WHERE player_id = $1 AND item = 'sword'`, and I check that the delete removed exactly one row; if not, `ROLLBACK`, because the player never had the sword. Otherwise `COMMIT`. Until the commit, other sessions still see the old gems and the sword, and the changes are only this session's. `COMMIT` makes both permanent and visible at once; `ROLLBACK` throws both away, as if the trade never started. In PostgreSQL, if any statement fails, the transaction is aborted: later statements are refused, and even a `COMMIT` is turned into a rollback, so I cannot half-commit by accident. Keeping the transaction short matters, because its row locks block other trades until it ends.\"",
        belowLevel4:
          "The player runs the two statements separately, or thinks `ROLLBACK` undoes only the last statement.",
      },
      {
        id: "acid",
        title: "The ACID properties",
        statement: "State each of the four ACID properties in one sentence.",
        opening:
          '"Give me each ACID property in one sentence, using a flight booking that takes a seat and charges a fare."',
        level4:
          '"Atomicity: the seat is taken and the fare recorded, or neither, so I never hold a seat I did not pay for. Consistency: the booking moves the database from one valid state to another, so constraints such as one passenger per seat still hold at the end. Isolation: another booking running at the same moment does not see my half-finished one, and at the strictest level the result is as if the two ran one after the other, though the database still runs them at once. Durability: once the commit returns, a power cut cannot undo the booking, because the change is already in the log on disk."',
        belowLevel4:
          "The player says atomic means fast, or says isolation means transactions run one at a time.",
      },
      {
        id: "crash",
        title: "Crash between updates",
        statement:
          "Describe the database after a crash between two updates, with and without a transaction.",
        opening:
          '"A gift-card top-up adds credit to the card and writes a ledger row. The server dies between the two. What is in the database afterwards, with and without a transaction?"',
        level4:
          '"Without a transaction each statement commits on its own, so the credit is there and the ledger row is not: the card has money that the books cannot explain. With a transaction, neither is there after restart: the database replays its log, finds that this transaction never committed, and discards its changes, and the customer can try again. If the crash comes after `COMMIT` has returned, both are there, because commit waits until the log is on disk. The hard case is a crash after the client sent `COMMIT` but before the answer arrived: the database holds both or neither, and the client cannot tell which, so I give the top-up an ID and check for it before retrying."',
        belowLevel4:
          "The player expects the database to finish half-done work after a restart, or forgets that the client may not know whether a commit happened.",
      },
      {
        id: "lost-update",
        title: "Lost update",
        statement: "Show two concurrent transactions that lose an update.",
        opening:
          '"A café has 47 cartons of oat milk. Two orders, one for 12 cartons and one for 16, run at once in transactions that read the count and then write the count they computed. Show me the schedule that loses one."',
        level4:
          "\"Both transactions read 47. The first writes 35 and commits. The second wanted to write 47 minus 16, so it writes 31 and commits, and the first sale is gone: the count says 31 when it should be 19. At PostgreSQL's default level, read committed, the transactions do not stop this, because each read saw committed data and each write was a plain value. I fix it by letting the database do the arithmetic, `SET cartons = cartons - 16 WHERE cartons >= 16`, which waits for the first transaction's row lock and then rechecks the condition, or by reading with `SELECT ... FOR UPDATE`, or by running at repeatable read and retrying when the database refuses the second write. A transaction gives all or nothing; it does not by itself make read, compute and write one step.\"",
        belowLevel4:
          "The player thinks wrapping both in a transaction is enough, or cannot give the schedule.",
        followUps: [
          {
            when: "The player says the transaction makes the two orders run one after the other.",
            ask: '"Both transactions read 47 before either wrote. Which part of read committed stops the second from writing 31?"',
          },
        ],
      },
      {
        id: "when-needed",
        title: "When to use one",
        statement: "Say when a transaction is needed and when it is not.",
        opening:
          '"Which of these need a transaction: logging a page view, posting a comment with two tags, and renaming a user?"',
        level4:
          '"Posting the comment does: the comment row and its two tag rows must exist together or not at all, so they go in one transaction. Logging a page view is one insert, and renaming a user is one update, and a single statement is already atomic, so wrapping either adds nothing. A transaction is needed when two or more writes must all happen, or when a write depends on something I read and that read must still hold, and then I also need the right lock or isolation level. It cannot cover things outside the database, such as an email or a payment provider, and a long transaction holds locks and slows everyone else, so I keep slow calls out of it."',
        belowLevel4:
          "The player wraps every statement in a transaction, or expects a transaction to undo an email or a call to another service.",
      },
    ],
  },

  drills: [
    {
      id: "rollback-trace",
      type: "trace",
      title: "A transaction that rolls back, and one that aborts",
      subskills: ["commit-rollback"],
      prompt: [
        "In PostgreSQL, `accounts` has a row for oak with balance 200 and a row for elm with balance 60, and `CHECK (balance >= 0)`. Sessions A and B are two connections at the default isolation level. B sends no statements of its own; it only reads.",
        "A runs the statements in the order of the rows. After each, give the balances B would read, and what A sees or is told.",
      ],
      table: {
        promptLabel: "A runs",
        columns: [
          { id: "oak", label: "oak, as B reads it", marking: "exact" },
          { id: "elm", label: "elm, as B reads it", marking: "exact" },
          { id: "a", label: "What A sees or is told", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`BEGIN;`",
            cells: { oak: "200", elm: "60", a: "200 and 60." },
            calc: { oak: "200", elm: "60", a: ["200", "60"] },
          },
          {
            prompt: "`UPDATE accounts SET balance = balance - 50 WHERE name = 'oak';`",
            cells: {
              oak: "200",
              elm: "60",
              a: "oak is 150 for A only. The change is not committed.",
            },
            calc: { oak: "200", elm: "60", a: "200 - 50" },
          },
          {
            prompt: "`UPDATE accounts SET balance = balance + 50 WHERE name = 'elm';`",
            cells: { oak: "200", elm: "60", a: "150 and 110." },
            calc: { oak: "200", elm: "60", a: ["200 - 50", "60 + 50"] },
          },
          {
            prompt: "`ROLLBACK;`",
            cells: { oak: "200", elm: "60", a: "200 and 60. Both changes are gone." },
            calc: { oak: "200", elm: "60", a: ["200", "60"] },
          },
          {
            prompt:
              "`BEGIN;` then `UPDATE accounts SET balance = balance + 30 WHERE name = 'elm';`",
            cells: { oak: "200", elm: "60", a: "elm is 90 for A only." },
            calc: { oak: "200", elm: "60", a: "60 + 30" },
          },
          {
            prompt: "`UPDATE accounts SET balance = balance - 300 WHERE name = 'oak';`",
            cells: {
              oak: "200",
              elm: "60",
              a: "An error: oak would go below 0, which the `CHECK` refuses. The whole transaction is now aborted.",
            },
            calc: { oak: "200", elm: "60", a: "0" },
          },
          {
            prompt: "`UPDATE accounts SET balance = balance - 30 WHERE name = 'oak';`",
            cells: {
              oak: "200",
              elm: "60",
              a: "An error: the transaction is aborted, and every statement is ignored until it ends.",
            },
            calc: { oak: "200", elm: "60" },
          },
          {
            prompt: "`COMMIT;`",
            cells: {
              oak: "200",
              elm: "60",
              a: "The server answers `ROLLBACK`. elm's +30 is undone, because an aborted transaction cannot commit.",
            },
            calc: { oak: "200", elm: "60", a: "30" },
          },
          {
            prompt: "`BEGIN;`, both 50 updates from the first rows again, then `COMMIT;`",
            cells: { oak: "150", elm: "110", a: "150 and 110, the same as B." },
            calc: { oak: "200 - 50", elm: "60 + 50", a: ["200 - 50", "60 + 50"] },
          },
        ],
      },
    },
    {
      id: "interleaved-transfers",
      type: "predict",
      title: "Two transfers from one account at once",
      subskills: ["lost-update"],
      prompt: [
        "Amir has 300, Bea 100 and Cato 50, in PostgreSQL. Transfer X moves 80 from Amir to Bea. Transfer Y moves 120 from Amir to Cato.",
        "Unless a row says otherwise, each transfer reads both balances with `SELECT`, computes the new values in application code, and writes them with `UPDATE accounts SET balance = <value>`. The schedule is: X reads Amir, Y reads Amir, X writes Amir, Y writes Amir, X writes Bea, Y writes Cato. In the rows with transactions, each transfer commits straight after its last write. Where a step has to wait for a lock, it waits, and the other transfer carries on.",
        "Give the value asked for, and why.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "value", label: "Value", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "No transactions: each statement commits on its own. Amir's final balance?",
            cells: {
              value: "180",
              why: "Both read 300. X writes 220, then Y writes 180 over it, and X's debit is lost.",
            },
            calc: { value: "300 - 120", why: ["300", "300 - 80", "300 - 120"] },
          },
          {
            prompt: "The same run. The total of all three balances at the end?",
            cells: {
              value: "530",
              why: "Bea got 80 and Cato got 120, but Amir paid only 120, so 80 was created from nothing. It should be 450.",
            },
            calc: {
              value: "(300 - 120) + (100 + 80) + (50 + 120)",
              why: ["80", "120", "300 + 100 + 50"],
            },
          },
          {
            prompt: "What Amir's balance should be after both transfers",
            cells: { value: "100", why: "300 less both transfers." },
            calc: { value: "300 - 80 - 120", why: "300" },
          },
          {
            prompt:
              "Each transfer runs inside `BEGIN` and `COMMIT` at read committed, the default, and still writes computed values. Amir's final balance?",
            cells: {
              value: "180",
              why: "Y's write waits for X's row lock, then writes its computed 180 anyway. Both reads saw committed data, so read committed has nothing to stop.",
            },
            calc: { value: "300 - 120", why: "300 - 120" },
          },
          {
            prompt:
              "Each transfer runs in a transaction at read committed and writes `SET balance = balance - <amount>` instead. Amir's final balance?",
            cells: {
              value: "100",
              why: "Y waits for X's row lock, then applies its subtraction to the committed 220.",
            },
            calc: { value: "300 - 80 - 120", why: "300 - 80" },
          },
          {
            prompt:
              "Back to computed values at read committed, but each transfer reads Amir with `SELECT ... FOR UPDATE`. What does Y read for Amir?",
            cells: {
              value: "220",
              why: "X locked the row first, so Y's read waits until X commits, then sees X's write. Y then writes 100.",
            },
            calc: { value: "300 - 80", why: "300 - 80 - 120" },
          },
          {
            prompt:
              "Computed values again, with both transactions at `REPEATABLE READ`. Amir's balance once X commits and Y's write is refused?",
            cells: {
              value: "220",
              why: "Y's update finds the row changed since its snapshot, and PostgreSQL refuses it with a serialisation failure. Y rolls back, and the application must retry it.",
            },
            calc: { value: "300 - 80" },
          },
        ],
      },
    },
    {
      id: "crash-points",
      type: "predict",
      title: "A crash at four points of a checkout",
      subskills: ["crash", "acid"],
      prompt: [
        "A checkout inserts an order row and then lowers the stock count of the item ordered. The database is PostgreSQL with its default settings, and the server loses power at the moment given, then restarts.",
        "Say what the database holds afterwards, and whether the orders and the stock count still agree.",
      ],
      table: {
        promptLabel: "Crash",
        columns: [
          { id: "after", label: "After restart", marking: "judged" },
          {
            id: "agree",
            label: "Orders and stock agree",
            marking: "choice",
            options: ["Yes", "No"],
          },
        ],
        rows: [
          {
            prompt:
              "No transaction. After the order insert returns, before the stock update is sent.",
            cells: {
              after:
                "The order is there and the stock was never lowered. The insert committed on its own.",
              agree: "No",
            },
          },
          {
            prompt: "In a transaction. After the order insert, before `COMMIT` is sent.",
            cells: {
              after:
                "Neither. Recovery finds that the transaction never committed and discards the order.",
              agree: "Yes",
            },
          },
          {
            prompt: "In a transaction. After `COMMIT` has returned to the application.",
            cells: {
              after:
                "Both. Commit returned only once its log record was on disk, and recovery replays it.",
              agree: "Yes",
            },
          },
          {
            prompt:
              "In a transaction. After the application sent `COMMIT`, before the reply reached it.",
            cells: {
              after:
                "Both or neither, depending on whether the commit reached the disk. The application cannot tell which, and must look before it retries.",
              agree: "Yes",
            },
          },
        ],
      },
    },
    {
      id: "acid-match",
      type: "predict",
      title: "Which promise is at work",
      subskills: ["acid"],
      prompt: [
        "For each event, name the ACID property that explains it, and say what in the event shows that property at work.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          {
            id: "property",
            label: "Property",
            marking: "choice",
            options: ["Atomicity", "Consistency", "Isolation", "Durability"],
          },
          { id: "sentence", label: "What shows it", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A shop confirms an order, and a power cut one second later does not lose it.",
            cells: {
              property: "Durability",
              sentence:
                "The order was committed before the confirmation, so the crash after it cannot undo it.",
            },
          },
          {
            prompt: "The credit step of a refund fails, and the debit step is undone too.",
            cells: {
              property: "Atomicity",
              sentence:
                "The debit and the credit were one unit, so the failure of one took the other with it.",
            },
          },
          {
            prompt:
              "A report that runs during a transfer never sees the money missing from both accounts.",
            cells: {
              property: "Isolation",
              sentence:
                "Between the debit and the credit the transfer is unfinished, and the report reads only finished work.",
            },
          },
          {
            prompt:
              "A transaction that would leave a negative stock count is refused by a `CHECK`.",
            cells: {
              property: "Consistency",
              sentence:
                "The rule that stock is never negative held, because the transaction that would break it did not happen.",
            },
          },
          {
            prompt:
              "At the strictest isolation level, two bookings that run at once end as if one had run after the other.",
            cells: {
              property: "Isolation",
              sentence:
                "The two really ran at once, yet the result is one that running them one at a time could give.",
            },
          },
          {
            prompt:
              "After a crash, the database replays its log of committed changes before it accepts queries.",
            cells: {
              property: "Durability",
              sentence:
                "Committed changes are rebuilt from the log even if they never reached the tables. Discarding the uncommitted part is atomicity's half of the same job.",
            },
          },
        ],
      },
    },
    {
      id: "wrap-the-redemption",
      type: "implement",
      title: "A voucher redemption as one transaction",
      subskills: ["commit-rollback", "lost-update"],
      prompt: [
        "Voucher `GIFT-K4` is worth 15 in store credit and may be used once. In PostgreSQL, `vouchers` has `code`, `value` and `used_by`, which is NULL until someone uses the voucher, and `customers` has `name` and `credit`.",
        "Write the statements, in order, that let customer `sam` redeem it. The redemption must fail cleanly if the voucher is already used or sam does not exist, must not let two redemptions of one voucher both succeed when they run at once, and must leave a record in a `redemptions` table.",
        "Give each statement and why it is there.",
      ],
      answer: {
        promptLabel: "Step",
        columns: [
          { id: "statement", label: "Statement", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Start",
            cells: {
              statement: "`BEGIN;`",
              why: "Everything up to `COMMIT` happens together or not at all.",
            },
          },
          {
            prompt: "Claim the voucher",
            cells: {
              statement:
                "`UPDATE vouchers SET used_by = 'sam' WHERE code = 'GIFT-K4' AND used_by IS NULL;`",
              why: "The database checks and claims the voucher in one step on the locked row, so a second redemption running at once finds it taken.",
            },
          },
          {
            prompt: "If the voucher cannot be claimed",
            cells: {
              statement:
                "If the claim changed 0 rows: `ROLLBACK;` and report that the voucher cannot be used.",
              why: "No row means the voucher is used already, or does not exist.",
            },
          },
          {
            prompt: "Add the credit",
            cells: {
              statement: "`UPDATE customers SET credit = credit + 15 WHERE name = 'sam';`",
              why: "The credit, in the same transaction as the claim.",
            },
          },
          {
            prompt: "If there is no such customer",
            cells: {
              statement: "If the credit changed 0 rows: `ROLLBACK;` and report no such customer.",
              why: "Rolling back frees the voucher again.",
            },
          },
          {
            prompt: "Record the redemption",
            cells: {
              statement:
                "`INSERT INTO redemptions (code, customer, amount) VALUES ('GIFT-K4', 'sam', 15);`",
              why: "The record commits with the credit, or not at all.",
            },
          },
          {
            prompt: "Finish",
            cells: {
              statement: "`COMMIT;`",
              why: "Makes all three changes permanent and visible at once.",
            },
          },
        ],
      },
      markingNotes: [
        "The credit and the record may come in either order.",
        "A `SELECT ... FOR UPDATE` of the voucher row, then a check in code and a plain update, is accepted in place of the conditional update.",
        "Reading `used_by` with a plain `SELECT` and then claiming the voucher fails the lost-update row, even inside the transaction: two redemptions can both read NULL, and both add the credit.",
        "Claiming the voucher and adding the credit in two separate transactions fails subskill 1.",
        "A `UNIQUE` constraint on `redemptions.code` is a good extra: the schema then refuses a second redemption as well.",
      ],
    },
    {
      id: "needed-or-not",
      type: "predict",
      title: "Does this need a transaction",
      subskills: ["when-needed"],
      prompt: [
        "For each task in a web app on PostgreSQL, say whether it needs a transaction, and why.",
      ],
      table: {
        promptLabel: "Task",
        columns: [
          {
            id: "needed",
            label: "Transaction",
            marking: "choice",
            options: ["Needed", "Not needed", "Needed, but not enough"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`UPDATE articles SET views = views + 1 WHERE id = 9;`",
            cells: {
              needed: "Not needed",
              why: "One statement is already atomic, and the database does the addition on the locked row.",
            },
          },
          {
            prompt: "Read one user's profile to show it.",
            cells: { needed: "Not needed", why: "A single read changes nothing." },
          },
          {
            prompt: "Create an order and its three order lines.",
            cells: {
              needed: "Needed",
              why: "An order without its lines, or lines without their order, must never be stored.",
            },
          },
          {
            prompt: "Move a guest from one room booking to another: two updates.",
            cells: {
              needed: "Needed",
              why: "Both steps or neither, or the guest holds two rooms or none.",
            },
          },
          {
            prompt:
              "Read the stock, check in code that it is above 0, then write the stock minus one.",
            cells: {
              needed: "Needed, but not enough",
              why: "At read committed two buyers can both read 1. Add `FOR UPDATE`, or a conditional update, or a stricter level with retries.",
            },
          },
          {
            prompt: "Charge a card through a payment provider and insert the payment row.",
            cells: {
              needed: "Needed, but not enough",
              why: "A rollback cannot undo the charge, because the provider is outside the database. Record the attempt first and reconcile, which later subconcepts cover.",
            },
          },
        ],
      },
    },
    {
      id: "commit-cost",
      type: "predict",
      title: "What durability costs per commit",
      subskills: ["when-needed", "acid"],
      prompt: [
        "A nightly job inserts 1,000,000 rows over one connection, one transaction at a time. Each `COMMIT` waits for the log to reach disk, which takes 2 ms on this server. Ignore every other cost.",
        "Work out each value, and say what it shows.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "value", label: "Value", marking: "exact" },
          { id: "meaning", label: "What it shows", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The most commits a second this connection can make",
            cells: {
              value: "500",
              meaning: "Each commit waits for the disk, so the disk sets the pace.",
            },
            calc: { value: "1000 / 2" },
          },
          {
            prompt: "Seconds spent waiting on commits if every row is its own transaction",
            cells: {
              value: "2,000",
              meaning: "About 33 minutes, nearly all of it waiting for the disk.",
            },
            calc: { value: "1_000_000 * 2 / 1000", meaning: "round(1_000_000 * 2 / 1000 / 60)" },
          },
          {
            prompt: "Seconds spent waiting on commits with 1,000 rows per transaction",
            cells: {
              value: "2",
              meaning:
                "1,000 commits instead of a million. Batching rows into one transaction pays the durability cost once per batch.",
            },
            calc: { value: "1_000_000 / 1000 * 2 / 1000", meaning: "1_000_000 / 1000" },
          },
          {
            prompt:
              "Rows the job must insert again if the server crashes during batch 400, with 1,000 rows per transaction",
            cells: {
              value: "1,000",
              meaning:
                "Only the batch that had not committed: whatever part of it was inserted is discarded. The 399 before it are durable, and the job restarts from batch 400.",
            },
            calc: { value: "1000", meaning: "400 - 1" },
          },
        ],
      },
    },
    {
      id: "hear-all-or-nothing",
      type: "trigger",
      title: "Seven unlabelled requirements",
      subskills: ["when-needed", "crash"],
      prompt: [
        "Each requirement is shown without a label.",
        "Name what it calls for and the words that decided it.",
      ],
      statements: [
        {
          text: "Publishing a lesson creates the lesson, its five quiz questions and a notice to the class, and it must be all or nothing.",
          answer: "One transaction",
          subconcept: "system-design.relational-data.transactions-and-acid",
          why: '"All or nothing" across several writes is atomicity.',
        },
        {
          text: "Members can transfer store credit to a friend.",
          answer: "One transaction",
          subconcept: "system-design.relational-data.transactions-and-acid",
          why: '"Transfer" is two updates that must both happen, with a conditional debit so the balance cannot go below zero.',
        },
        {
          text: "Once the app says a payment went through, the record must not be lost once confirmed, even if the server dies a second later.",
          answer: "Commit before confirming: durability",
          subconcept: "system-design.relational-data.transactions-and-acid",
          why: '"Must not be lost once confirmed" asks for the reply to wait until the commit is durable.',
        },
        {
          text: "Returning a hire bike closes the hire and frees the dock: both steps or neither.",
          answer: "One transaction",
          subconcept: "system-design.relational-data.transactions-and-acid",
          why: '"Both steps or neither" is atomicity in plain words.',
        },
        {
          text: "Two requests at the same time each added a song to a playlist held in the app server's memory, and only one of the songs is there.",
          answer: "A race condition on shared state",
          subconcept: "system-design.processes-and-threads.race-conditions-and-mutual-exclusion",
          why: '"Two requests at the same time" losing one write is SD-G3.2; inside a database it needs a lock or a conditional update, not only a transaction.',
        },
        {
          text: "Every student's ID card number must be unique.",
          answer: "A `UNIQUE` constraint",
          subconcept: "system-design.relational-data.relational-modelling-and-sql",
          why: '"Must be unique" is a constraint, SD-G4.1.',
        },
        {
          text: "Only one person can book it: the last table at 8 pm must not go to two diners who press the button together.",
          answer: "Contention on one resource",
          subconcept: "system-design.correctness-patterns.dealing-with-contention",
          why: '"Only one person can book it" is SD-M3.1, which builds on transactions with locks, version checks and holds.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "sessions", type: "lanes" },
      { id: "table", type: "mapping" },
    ],
    presets: [
      {
        id: "A",
        label: "A transfer of 25 from ivy to jon while a report reads",
        steps: [
          {
            caption: "ivy has 90 and jon has 40. T1 will move 25; T2 runs a report.",
            views: [
              sessions(state("idle"), state("idle"), [], labelsA),
              accounts([
                ["ivy", 90, null],
                ["jon", 40, null],
              ]),
            ],
          },
          {
            caption: "T1 begins a transaction.",
            views: [
              sessions(state("in transaction"), state("idle"), aTimeline.slice(0, 1), labelsA),
              accounts([
                ["ivy", 90, null],
                ["jon", 40, null],
              ]),
            ],
          },
          {
            caption: "T1 takes 25 from ivy. Only T1 sees the new value.",
            views: [
              sessions(state("in transaction"), state("idle"), aTimeline.slice(0, 2), labelsA),
              accounts(
                [
                  ["ivy", 90, "65 (T1)"],
                  ["jon", 40, null],
                ],
                [0],
              ),
            ],
          },
          {
            caption: "T2 adds up every balance.",
            ask: {
              kind: "value",
              prompt: "What total does T2 read?",
              answer: "130. T2 sees only committed values, so the 25 is not missing.",
            },
            views: [
              sessions(state("in transaction"), state("idle", 130), aTimeline.slice(0, 3), labelsA),
              accounts([
                ["ivy", 90, "65 (T1)"],
                ["jon", 40, null],
              ]),
            ],
          },
          {
            caption: "T1 adds 25 to jon, still uncommitted.",
            views: [
              sessions(state("in transaction"), state("idle", 130), aTimeline.slice(0, 4), labelsA),
              accounts(
                [
                  ["ivy", 90, "65 (T1)"],
                  ["jon", 40, "65 (T1)"],
                ],
                [1],
              ),
            ],
          },
          {
            caption: "T2 reads both rows and still sees 90 and 40.",
            views: [
              sessions(
                state("in transaction"),
                state("idle", "ivy 90, jon 40"),
                aTimeline.slice(0, 5),
                labelsA,
              ),
              accounts([
                ["ivy", 90, "65 (T1)"],
                ["jon", 40, "65 (T1)"],
              ]),
            ],
          },
          {
            caption: "T1 commits, and both changes become visible at once.",
            views: [
              sessions(
                state("committed"),
                state("idle", "ivy 90, jon 40"),
                aTimeline.slice(0, 6),
                labelsA,
              ),
              accounts(
                [
                  ["ivy", 65, null],
                  ["jon", 65, null],
                ],
                [0, 1],
              ),
            ],
          },
          {
            caption: "T2 reads again and sees the finished transfer.",
            ask: {
              kind: "value",
              prompt: "What does T2 read now?",
              answer: "ivy 65 and jon 65.",
            },
            views: [
              sessions(state("committed"), state("idle", "ivy 65, jon 65"), aTimeline, labelsA),
              accounts([
                ["ivy", 65, null],
                ["jon", 65, null],
              ]),
            ],
          },
        ],
        switches: [
          {
            id: "rollback",
            label: "T1 rolls back instead of committing",
            steps: [
              {
                caption: "ivy has 90 and jon has 40. T1 will move 25; T2 runs a report.",
                views: [
                  sessions(state("idle"), state("idle"), [], labelsA),
                  accounts([
                    ["ivy", 90, null],
                    ["jon", 40, null],
                  ]),
                ],
              },
              {
                caption: "T1 begins a transaction.",
                views: [
                  sessions(
                    state("in transaction"),
                    state("idle"),
                    rollbackTimeline.slice(0, 1),
                    labelsA,
                  ),
                  accounts([
                    ["ivy", 90, null],
                    ["jon", 40, null],
                  ]),
                ],
              },
              {
                caption: "T1 takes 25 from ivy. Only T1 sees the new value.",
                views: [
                  sessions(
                    state("in transaction"),
                    state("idle"),
                    rollbackTimeline.slice(0, 2),
                    labelsA,
                  ),
                  accounts(
                    [
                      ["ivy", 90, "65 (T1)"],
                      ["jon", 40, null],
                    ],
                    [0],
                  ),
                ],
              },
              {
                caption: "T2 adds up every balance and reads 130.",
                views: [
                  sessions(
                    state("in transaction"),
                    state("idle", 130),
                    rollbackTimeline.slice(0, 3),
                    labelsA,
                  ),
                  accounts([
                    ["ivy", 90, "65 (T1)"],
                    ["jon", 40, null],
                  ]),
                ],
              },
              {
                caption: "T1 adds 25 to jon, still uncommitted.",
                views: [
                  sessions(
                    state("in transaction"),
                    state("idle", 130),
                    rollbackTimeline.slice(0, 4),
                    labelsA,
                  ),
                  accounts(
                    [
                      ["ivy", 90, "65 (T1)"],
                      ["jon", 40, "65 (T1)"],
                    ],
                    [1],
                  ),
                ],
              },
              {
                caption: "T2 reads both rows and sees 90 and 40.",
                views: [
                  sessions(
                    state("in transaction"),
                    state("idle", "ivy 90, jon 40"),
                    rollbackTimeline.slice(0, 5),
                    labelsA,
                  ),
                  accounts([
                    ["ivy", 90, "65 (T1)"],
                    ["jon", 40, "65 (T1)"],
                  ]),
                ],
              },
              {
                caption: "T1 rolls back, and both pending changes disappear.",
                ask: {
                  kind: "value",
                  prompt: "Did any other session ever see ivy at 65?",
                  answer: "No. Only T1 did, and now nobody will.",
                },
                views: [
                  sessions(
                    state("rolled back"),
                    state("idle", "ivy 90, jon 40"),
                    rollbackTimeline.slice(0, 6),
                    labelsA,
                  ),
                  accounts(
                    [
                      ["ivy", 90, null],
                      ["jon", 40, null],
                    ],
                    [0, 1],
                  ),
                ],
              },
              {
                caption: "T2 reads again and sees the balances as they always were.",
                views: [
                  sessions(
                    state("rolled back"),
                    state("idle", "ivy 90, jon 40"),
                    rollbackTimeline,
                    labelsA,
                  ),
                  accounts([
                    ["ivy", 90, null],
                    ["jon", 40, null],
                  ]),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Two sales of 4 tickets when 5 are left",
        steps: [
          {
            caption:
              "The harbour gig has 5 tickets left. T1 and T2 each check the count, then take 4.",
            views: [sessions(state("idle"), state("idle"), [], labelsB), gig(5, null)],
          },
          {
            caption: "T1 begins.",
            views: [
              sessions(state("in transaction"), state("idle"), bTimeline.slice(0, 1), labelsB),
              gig(5, null),
            ],
          },
          {
            caption: "T2 begins.",
            views: [
              sessions(
                state("in transaction"),
                state("in transaction"),
                bTimeline.slice(0, 2),
                labelsB,
              ),
              gig(5, null),
            ],
          },
          {
            caption: "T1 reads 5, enough for 4.",
            views: [
              sessions(
                state("in transaction", 5),
                state("in transaction"),
                bTimeline.slice(0, 3),
                labelsB,
              ),
              gig(5, null),
            ],
          },
          {
            caption: "T2 reads 5 too, so its check also passes.",
            views: [
              sessions(
                state("in transaction", 5),
                state("in transaction", 5),
                bTimeline.slice(0, 4),
                labelsB,
              ),
              gig(5, null),
            ],
          },
          {
            caption: "T1 takes 4 and holds the row lock until it ends.",
            views: [
              sessions(
                state("in transaction", 5),
                state("in transaction", 5),
                bTimeline.slice(0, 5),
                labelsB,
              ),
              gig(5, "1 (T1)", true),
            ],
          },
          {
            caption: "T2 tries to take 4 and has to wait for T1's lock.",
            views: [
              sessions(
                state("in transaction", 5),
                state("waiting", 5),
                bTimeline.slice(0, 6),
                labelsB,
              ),
              gig(5, "1 (T1)"),
            ],
          },
          {
            caption: "T1 commits. 1 ticket is left.",
            ask: {
              kind: "value",
              prompt: "What will T2's waiting update do now?",
              answer: "Take 4 from the committed 1. Its check ran long ago, on 5.",
            },
            views: [
              sessions(state("committed", 5), state("waiting", 5), bTimeline.slice(0, 7), labelsB),
              gig(1, null, true),
            ],
          },
          {
            caption: "T2's update goes ahead on the committed 1.",
            views: [
              sessions(
                state("committed", 5),
                state("in transaction", 5),
                bTimeline.slice(0, 8),
                labelsB,
              ),
              gig(1, "-3 (T2)", true),
            ],
          },
          {
            caption: "T2 commits. 8 tickets were sold when 5 existed.",
            views: [
              sessions(state("committed", 5), state("committed", 5), bTimeline, labelsB),
              gig(-3, null, true),
            ],
          },
        ],
        switches: [
          {
            id: "conditional-update",
            label: "Put the check inside the UPDATE: WHERE tickets_left >= 4",
            steps: [
              {
                caption:
                  "The harbour gig has 5 tickets left. T1 and T2 each check the count, then take 4 only where at least 4 are still left.",
                views: [sessions(state("idle"), state("idle"), [], labelsB), gig(5, null)],
              },
              {
                caption: "T1 begins.",
                views: [
                  sessions(
                    state("in transaction"),
                    state("idle"),
                    guardTimeline.slice(0, 1),
                    labelsB,
                  ),
                  gig(5, null),
                ],
              },
              {
                caption: "T2 begins.",
                views: [
                  sessions(
                    state("in transaction"),
                    state("in transaction"),
                    guardTimeline.slice(0, 2),
                    labelsB,
                  ),
                  gig(5, null),
                ],
              },
              {
                caption: "T1 reads 5.",
                views: [
                  sessions(
                    state("in transaction", 5),
                    state("in transaction"),
                    guardTimeline.slice(0, 3),
                    labelsB,
                  ),
                  gig(5, null),
                ],
              },
              {
                caption: "T2 reads 5.",
                views: [
                  sessions(
                    state("in transaction", 5),
                    state("in transaction", 5),
                    guardTimeline.slice(0, 4),
                    labelsB,
                  ),
                  gig(5, null),
                ],
              },
              {
                caption: "T1's conditional update finds 5, takes 4 and locks the row.",
                views: [
                  sessions(
                    state("in transaction", 5),
                    state("in transaction", 5),
                    guardTimeline.slice(0, 5),
                    labelsB,
                  ),
                  gig(5, "1 (T1)", true),
                ],
              },
              {
                caption: "T2's conditional update waits for T1's lock.",
                views: [
                  sessions(
                    state("in transaction", 5),
                    state("waiting", 5),
                    guardTimeline.slice(0, 6),
                    labelsB,
                  ),
                  gig(5, "1 (T1)"),
                ],
              },
              {
                caption: "T1 commits. 1 ticket is left.",
                views: [
                  sessions(
                    state("committed", 5),
                    state("waiting", 5),
                    guardTimeline.slice(0, 7),
                    labelsB,
                  ),
                  gig(1, null, true),
                ],
              },
              {
                caption:
                  "T2's update rechecks its condition on the committed row and changes nothing.",
                ask: {
                  kind: "value",
                  prompt: "How many rows did T2's update change?",
                  answer: "0. The row now holds 1, which fails `tickets_left >= 4`.",
                },
                views: [
                  sessions(
                    state("committed", 5),
                    state("in transaction", 5),
                    guardTimeline.slice(0, 8),
                    labelsB,
                  ),
                  gig(1, null),
                ],
              },
              {
                caption: "T2 rolls back and refuses the sale. 1 ticket is still left.",
                views: [
                  sessions(state("committed", 5), state("rolled back", 5), guardTimeline, labelsB),
                  gig(1, null),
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
        id: "what-rollback-does",
        subskill: "commit-rollback",
        question:
          "A transaction has run three updates, and the application sends `ROLLBACK`. What happens?",
        options: [
          { correct: true, text: "All three updates are undone, as if the transaction never ran" },
          {
            correct: false,
            text: "Only the last update is undone",
            wrongIdea: "ROLLBACK undoes one statement.",
          },
          {
            correct: false,
            text: "Nothing, if the updates have already been written to disk",
            wrongIdea: "A change on disk is already permanent.",
          },
          {
            correct: false,
            text: "The updates stay, because atomic means each update ran in one fast step",
            wrongIdea: "Atomic means fast.",
          },
        ],
      },
      {
        id: "commit-after-error",
        subskill: "commit-rollback",
        question:
          "In PostgreSQL, the second of four statements in a transaction fails a `CHECK`. The application ignores the error and sends `COMMIT`. What is stored?",
        options: [
          {
            correct: false,
            text: "The first statement only, since it ran before the error",
            wrongIdea: "A transaction can commit the part before an error.",
          },
          {
            correct: true,
            text: "Nothing: the transaction was aborted, and the commit becomes a rollback",
          },
          {
            correct: false,
            text: "Statements one, three and four",
            wrongIdea: "A failed statement is skipped and the rest go on.",
          },
          {
            correct: false,
            text: "Everything, because the database runs the statements one after another",
            wrongIdea: "Isolation means transactions run one after another.",
          },
        ],
      },
      {
        id: "define-atomicity",
        subskill: "acid",
        question: "Which sentence states atomicity?",
        options: [
          {
            correct: false,
            text: "A transaction runs quickly, as one fast step",
            wrongIdea: "Atomic means fast.",
          },
          { correct: true, text: "All of a transaction's changes happen, or none of them do" },
          {
            correct: false,
            text: "Transactions run one after another, never at the same time",
            wrongIdea: "Isolation means transactions run one after another.",
          },
          {
            correct: false,
            text: "A change survives a crash once it has committed",
            wrongIdea: "Durability is part of atomicity.",
          },
        ],
      },
      {
        id: "define-isolation",
        subskill: "acid",
        question: "Which sentence states isolation?",
        options: [
          {
            correct: false,
            text: "The database runs one transaction at a time",
            wrongIdea: "Isolation means transactions run one after another.",
          },
          {
            correct: true,
            text: "Transactions that run at once do not see each other's unfinished changes",
          },
          {
            correct: false,
            text: "Each transaction finishes faster than any other could interrupt it",
            wrongIdea: "Atomic means fast.",
          },
          {
            correct: false,
            text: "A committed change might still be lost in a crash, so others must not read it",
            wrongIdea: "A committed change can be lost in a crash.",
          },
        ],
      },
      {
        id: "after-commit-returned",
        subskill: "crash",
        question:
          "A booking's `COMMIT` returned success, and one second later the database server lost power. After the restart, where is the booking?",
        options: [
          { correct: true, text: "In the database: commit returned only once the log was on disk" },
          {
            correct: false,
            text: "Lost, because it was probably still in memory",
            wrongIdea: "A committed change can be lost in a crash.",
          },
          {
            correct: false,
            text: "Lost unless the server had shut down cleanly",
            wrongIdea: "A committed change can be lost in a crash.",
          },
          {
            correct: false,
            text: "Half there, because the crash interrupted the write to the table",
            wrongIdea: "Atomic means fast, so a crash can catch it half done.",
          },
        ],
      },
      {
        id: "no-transaction-crash",
        subskill: "crash",
        question:
          "Without a transaction, a points transfer runs a debit and then a credit as two statements. The server crashes between them. After the restart?",
        options: [
          { correct: true, text: "The debit is there and the credit is not" },
          {
            correct: false,
            text: "Neither, because the debit had not been committed",
            wrongIdea: "A statement on its own does not commit.",
          },
          {
            correct: false,
            text: "Both, because the database finishes the work on restart",
            wrongIdea: "Recovery completes unfinished work.",
          },
          {
            correct: false,
            text: "Neither, because a committed change can be lost in a crash",
            wrongIdea: "A committed change can be lost in a crash.",
          },
        ],
      },
      {
        id: "stock-of-thirty-four",
        subskill: "lost-update",
        question:
          "Stock is 34. Two transactions at PostgreSQL's default level each read 34, then write the value they computed for selling 11. What is the stock after both commit?",
        options: [
          { correct: true, text: "23" },
          {
            correct: false,
            text: "12, because isolation makes the transactions run one after another",
            wrongIdea: "Isolation means transactions run one after another.",
          },
          {
            correct: false,
            text: "12, because both transactions are atomic and so each one counts",
            wrongIdea: "A transaction makes read, compute and write one step.",
          },
          {
            correct: false,
            text: "34, because neither can see the other's write",
            wrongIdea: "Uncommitted means never applied.",
          },
        ],
      },
      {
        id: "stop-the-loss",
        subskill: "lost-update",
        question:
          "Which change stops two concurrent sales from losing one, at PostgreSQL's default isolation level?",
        options: [
          {
            correct: true,
            text: "`UPDATE items SET stock = stock - 2 WHERE id = 5 AND stock >= 2`, in one statement",
          },
          {
            correct: false,
            text: "Nothing: isolation already makes them run one after another",
            wrongIdea: "Isolation means transactions run one after another.",
          },
          {
            correct: false,
            text: "Make each transaction faster, since atomic means fast and fast cannot overlap",
            wrongIdea: "Atomic means fast.",
          },
          {
            correct: false,
            text: "Wrap the plain read and the computed write in `BEGIN` and `COMMIT`",
            wrongIdea: "A transaction makes read, compute and write one step.",
          },
        ],
      },
      {
        id: "which-needs-one",
        subskill: "when-needed",
        question: "Which task needs a transaction?",
        options: [
          {
            correct: false,
            text: "Showing one product page",
            wrongIdea: "Every read needs a transaction.",
          },
          { correct: true, text: "Inserting an invoice and its four lines" },
          {
            correct: false,
            text: "`UPDATE likes SET n = n + 1 WHERE post = 3`, on its own",
            wrongIdea: "A single statement is not atomic on its own.",
          },
          {
            correct: false,
            text: "Sending a welcome email, so it can be rolled back",
            wrongIdea: "A transaction can undo work outside the database.",
          },
        ],
      },
      {
        id: "wrap-everything",
        subskill: "when-needed",
        question:
          "A developer wraps a slow call to a shipping provider inside the same transaction as the order insert. What is the problem?",
        options: [
          {
            correct: true,
            text: "The transaction holds its locks for the whole call, and a rollback cannot undo the shipment anyway",
          },
          {
            correct: false,
            text: "None: atomic means fast, so the transaction speeds the call up",
            wrongIdea: "Atomic means fast.",
          },
          {
            correct: false,
            text: "None: if anything fails, the rollback cancels the shipment too",
            wrongIdea: "A transaction can undo work outside the database.",
          },
          {
            correct: false,
            text: "Other orders must wait, because isolation runs transactions one after another",
            wrongIdea: "Isolation means transactions run one after another.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "transfer",
        fields: [
          {
            id: "statements",
            label: "Statements",
            asks: "The SQL, in order, from BEGIN to COMMIT, with what happens on failure.",
            subskills: ["commit-rollback", "lost-update"],
          },
          {
            id: "acid",
            label: "ACID",
            asks: "What each of the four properties guarantees for this transfer, one sentence each.",
            subskills: ["acid"],
          },
        ],
      },
      {
        id: "crash",
        fields: [
          {
            id: "without",
            label: "Without a transaction",
            asks: "What the database holds and what the customer sees after a crash between the two changes.",
            subskills: ["crash"],
          },
          {
            id: "with",
            label: "With a transaction",
            asks: "What the database holds after the restart, and what the customer can do next.",
            subskills: ["crash"],
          },
          {
            id: "after-commit",
            label: "After COMMIT",
            asks: "What a crash keeps once COMMIT has returned, and what the client does if the reply never arrived.",
            subskills: ["crash"],
          },
        ],
      },
      {
        id: "concurrency",
        fields: [
          {
            id: "schedule",
            label: "Schedule",
            asks: "The statements of both transactions in the order they run, with the balance after each.",
            subskills: ["lost-update"],
          },
          {
            id: "result",
            label: "Result",
            asks: "The final balance, and what it should have been.",
            subskills: ["lost-update"],
          },
          {
            id: "fix",
            label: "Fix",
            asks: "The change that prevents it, and why the transaction alone did not.",
            subskills: ["lost-update", "when-needed"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "transfer-acid",
        form: "transfer",
        prompt:
          "Write a money transfer as one transaction and say what each ACID property guarantees for it.",
        judgeLooksFor: [
          "BEGIN, a debit that cannot go below zero, a credit, COMMIT.",
          "ROLLBACK when the debit or the credit changes no row.",
          "Atomicity: both changes or neither.",
          "Consistency: constraints such as a non-negative balance hold at the end.",
          "Isolation: others never see the money in neither account.",
          "Durability: once COMMIT returns, a crash cannot undo the transfer.",
        ],
      },
      {
        id: "customer-after-crash",
        form: "crash",
        prompt:
          "A money transfer debits one account and credits another. Describe what a customer sees if the database server crashes between the two updates, with and without a transaction.",
        judgeLooksFor: [
          "Without: the money has left one account and not arrived in the other.",
          "With: after restart neither change is there, and the customer can try again.",
          "A crash after COMMIT returned keeps the whole transfer.",
          "A crash before the reply arrives leaves the client unsure, so it checks before retrying.",
        ],
      },
      {
        id: "overdraw",
        form: "concurrency",
        prompt: "Show two concurrent withdrawals that overdraw an account.",
        judgeLooksFor: [
          "Both transactions read the balance and pass the check before either writes.",
          "The second write waits for the first's row lock, then applies to the committed value.",
          "The balance ends below zero, with numbers.",
          "A fix: the check inside the update, `SELECT ... FOR UPDATE`, or a stricter isolation level with retries.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Which writes in your design must happen together, and where does each transaction begin and end?"',
    '"What does the user see if the server dies just before your commit, and just after?"',
    '"Show me the read and write that two of your transactions could interleave."',
    '"What did you leave out of a transaction on purpose, and why?"',
  ],
} satisfies SubconceptInput;
