// SD-G4.1 Relational Modelling and SQL, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Cell = string | number | null;
type Table = {
  kind: "table";
  name: string;
  columns: string[];
  rows: Cell[][];
  highlight: number[];
};

function table(name: string, columns: string[], rows: Cell[][], highlight: number[] = []): Table {
  return { kind: "table", name, columns, rows, highlight };
}

const mapping = (...tables: Table[]) => ({ type: "mapping" as const, tables });

// Preset A: shops joined to their orders.

const shopRows: Cell[][] = [
  [1, "North"],
  [2, "Quay"],
  [3, "Mill"],
];
const orderRows: Cell[][] = [
  [101, 1, 25],
  [102, 2, 40],
  [103, 1, 15],
  [104, 2, 30],
];
const resultColumns = ["s.name", "o.id", "o.total"];

/** One step of the shop join: the shop and order rows being paired, and the result so far. */
function shopJoin(shop: number[], order: number[], result: Cell[][], added = true) {
  return mapping(
    table("shops", ["id", "name"], shopRows, shop),
    table("orders", ["id", "shop_id", "total"], orderRows, order),
    table("result", resultColumns, result, added && result.length > 0 ? [result.length - 1] : []),
  );
}

const joined: Cell[][] = [
  ["North", 101, 25],
  ["North", 103, 15],
  ["Quay", 102, 40],
  ["Quay", 104, 30],
];

// Preset B: playlist entries joined to songs, then grouped by song.

const songRows: Cell[][] = [
  ["T07", "Undertow"],
  ["T12", "Low Tide"],
  ["T30", "Kites"],
];
const entryRows: Cell[][] = [
  [61, "T07"],
  [61, "T12"],
  [62, "T07"],
  [63, "T07"],
  [63, "T30"],
];

function songJoin(entry: number[], song: number[], result: Cell[][], columns: string[]) {
  return mapping(
    table("playlist_songs", ["playlist_id", "song_code"], entryRows, entry),
    table("songs", ["code", "title"], songRows, song),
    table("result", columns, result, []),
  );
}

const pairs: Cell[][] = [
  [61, "Undertow"],
  [61, "Low Tide"],
  [62, "Undertow"],
  [63, "Undertow"],
  [63, "Kites"],
];

export default {
  id: "system-design.relational-data.relational-modelling-and-sql",
  code: "SD-G4.1",
  track: "system-design",
  tier: "gold",
  subtier: 3,
  pattern: "Relational Data",
  name: "Relational Modelling and SQL",
  summary:
    "Turn the entities of a system into tables with keys, link them with foreign keys and join tables, query them with SQL, and let the schema refuse data that should never exist.",
  buildsOn: ["system-design.api-design.rest-resource-design"],
  followedBy: [
    "system-design.relational-data.transactions-and-acid",
    "system-design.storage-fundamentals.database-indexing",
    "system-design.storage-fundamentals.data-model-options",
  ],

  triggers: [
    "entities and relationships",
    "one-to-many",
    "many-to-many",
    "must be unique",
    "report across tables",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Each entity becomes a table, each row one thing, and each table gets a primary key: a column, or a set of columns, that is never empty and never repeats. A number the database assigns is the usual choice; when a real-world value can serve instead is for the drills.",
      },
      {
        kind: "text",
        text: "A relationship becomes a foreign key: a column holding the primary key of a row in another table. A passport row can carry `person_id` because each passport has one holder. When both sides can have many, the link needs a table of its own, with one row per pair.",
      },
      {
        kind: "text",
        text: "`WHERE` keeps the rows that match a condition, `JOIN ... ON` pairs rows from two tables, and `GROUP BY` folds rows that share a value into one row, which functions such as `COUNT` and `SUM` summarise. `HAVING` filters those folded rows.",
      },
      {
        kind: "code",
        language: "sql",
        code: "SELECT d.name, COUNT(*) AS staff\nFROM departments d\nJOIN employees e ON e.department_id = d.id\nWHERE e.active\nGROUP BY d.name;\n",
      },
      {
        kind: "text",
        text: "Normalisation means storing each fact once. A fact stored in two places can be changed in one and not the other, and the two copies then disagree. Which anomalies that causes is yours to name from the drills.",
      },
      {
        kind: "text",
        text: "Constraints let the database refuse bad data: `NOT NULL`, `UNIQUE`, `CHECK`, `PRIMARY KEY` and `REFERENCES`. A rule the schema enforces holds for every program that writes to it.",
      },
    ],
    links: [
      {
        title: "Data Modeling for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/data-modeling",
      },
      {
        title: "PostgreSQL documentation: The SQL Language",
        url: "https://www.postgresql.org/docs/current/tutorial-sql.html",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "tables-and-keys",
        title: "Tables and keys",
        statement: "Turn entities into tables with primary keys.",
        opening:
          '"A cinema has films, screens and showings. Give me the tables and the primary key of each."',
        level4:
          '"Three tables. `films` with an `id` the database assigns, because titles repeat across remakes. `screens` with an `id`, or the screen number if the cinema will never renumber them. `showings` with its own `id`, plus `film_id` and `screen_id` as foreign keys and a start time. A showing is an entity, not a bare link, because tickets will point at it. I would also make `(screen_id, starts_at)` unique, so two showings cannot claim one screen at one time, though overlapping times need more than a unique key. I prefer surrogate keys because a natural key that changes has to be changed in every table that points at it; where a natural key really is stable, like a country code, I use it."',
        belowLevel4:
          "The player gives a table with no primary key, or uses a changeable value such as a name or an email as the key without saying what happens when it changes.",
      },
      {
        id: "relationships",
        title: "Foreign keys, join tables",
        statement: "Model one-to-many with a foreign key and many-to-many with a join table.",
        opening:
          '"Musicians play in bands, and a musician can be in several bands at once. How do you store that?"',
        level4:
          '"It is many-to-many: a band has many musicians and a musician has many bands. So a join table, `memberships`, with `musician_id` and `band_id`, both foreign keys, and the pair as the primary key, so a musician cannot join one band twice. The join table is also where facts about the pair go, such as the instrument and the year they joined. A comma-separated list of band IDs in the musicians table is the alternative I reject: the database cannot check those IDs, index them or join on them. If each musician could only be in one band, it would be one-to-many, and a `band_id` column on musicians would do. Listing a band\'s members is then a join through `memberships`, which costs one index lookup per side."',
        belowLevel4:
          "The player stores a list of IDs in one column, or adds `band1_id`, `band2_id` columns.",
      },
      {
        id: "queries",
        title: "SQL queries",
        statement: "Write a query with `WHERE`, `JOIN` and `GROUP BY`.",
        opening:
          '"Warehouses hold stock of products. Give me the SQL for every warehouse in Scotland that holds more than 500 units in total, with that total."',
        level4:
          "\"`SELECT w.name, SUM(s.units) AS total FROM warehouses w JOIN stock s ON s.warehouse_id = w.id WHERE w.country = 'Scotland' GROUP BY w.id, w.name HAVING SUM(s.units) > 500;`. The `WHERE` drops other countries before grouping, the join brings in the stock rows, `GROUP BY` folds them into one row per warehouse, and `HAVING` filters on the total, which does not exist until the rows are grouped. I group by the ID as well as the name in case two warehouses share a name. A warehouse with no stock rows disappears from an inner join, which is right here; if I wanted it with a total of zero I would use a `LEFT JOIN` and `COALESCE`.\"",
        belowLevel4:
          "The player puts the aggregate condition in `WHERE`, or selects a column that is neither grouped nor aggregated.",
      },
      {
        id: "normalisation",
        title: "Normalisation",
        statement:
          "Explain normalisation as storing each fact once, and name the anomaly it prevents.",
        opening:
          '"An order-lines table copies the customer\'s delivery address onto every line. What goes wrong, and how do you fix it?"',
        level4:
          '"The address is a fact about the customer, stored once per line. When the customer moves, every line has to change; miss one and the database holds two addresses for one person, which is an update anomaly. A customer with no orders has nowhere to keep an address, which is an insertion anomaly, and deleting their last order deletes the address, which is a deletion anomaly. The fix is to store it once, in `customers`, and point at it with `customer_id`. The edge case is history: the address an order was actually sent to is a fact about the order, so I would copy it onto the order on purpose and never update it. Denormalising for read speed is a later choice, made knowingly, with a plan for keeping the copies in step."',
        belowLevel4: "The player says duplication only wastes space, or cannot name an anomaly.",
      },
      {
        id: "constraints",
        title: "Constraints",
        statement: "Use constraints to make an invalid state impossible to store.",
        opening:
          '"A car-hire firm must never store a rental whose return mileage is below its pick-up mileage, or a rental of a car that is not in its fleet. How do you make both impossible?"',
        level4:
          '"`CHECK (return_miles >= pickup_miles)` on the rentals table, `pickup_miles NOT NULL`, and `car_id NOT NULL REFERENCES cars(id)`, so the database refuses a bad row from any program, including a script someone runs by hand next year. Checking in the application as well gives a friendly error, but only the schema makes the rule hold for every writer. The edge case is a car that is still out: its return mileage is NULL, and a `CHECK` that comes out NULL passes, which is right here, so any column that must have a value needs its own `NOT NULL`. A `CHECK` sees one row, so it cannot stop one car being hired twice for overlapping days; for that PostgreSQL has an exclusion constraint, or the hire code has to check inside a transaction."',
        belowLevel4:
          "The player checks only in application code, or expects `CHECK` to compare two rows.",
      },
    ],
  },

  drills: [
    {
      id: "join-rows",
      type: "trace",
      title: "The rows a join produces",
      subskills: ["queries", "relationships"],
      prompt: [
        "Two tables. `players.team_id` is a foreign key to `teams.id`, and Di has no team yet.",
        "```sql\nteams                players\nid | name            id | name | team_id\n 1 | Kestrels        10 | Ada  | 1\n 2 | Otters          11 | Bo   | 1\n 3 | Herons          12 | Cy   | 2\n                     13 | Di   | NULL\n```",
        "For each query, give the number of rows it returns, and list them.",
      ],
      table: {
        promptLabel: "Query",
        columns: [
          { id: "count", label: "Rows", marking: "exact" },
          { id: "rows", label: "The rows", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`SELECT t.name, p.name FROM teams t JOIN players p ON p.team_id = t.id;`",
            cells: {
              count: "3",
              rows: "Kestrels and Ada, Kestrels and Bo, Otters and Cy. Herons has no partner and Di's NULL matches nothing, so both are left out.",
            },
            calc: { count: "2 + 1" },
          },
          {
            prompt: "`SELECT t.name, p.name FROM teams t LEFT JOIN players p ON p.team_id = t.id;`",
            cells: {
              count: "4",
              rows: "The three pairs, plus Herons with NULL for the player.",
            },
            calc: { count: "3 + 1" },
          },
          {
            prompt: "`SELECT p.name, t.name FROM players p LEFT JOIN teams t ON t.id = p.team_id;`",
            cells: {
              count: "4",
              rows: "The three pairs, plus Di with NULL for the team. The left side decides who is kept.",
            },
            calc: { count: "3 + 1" },
          },
          {
            prompt:
              "`SELECT t.name, p.name FROM teams t, players p;`, where the join condition was forgotten",
            cells: {
              count: "12",
              rows: "Every team with every player, including Herons with Ada and Otters with Di.",
            },
            calc: { count: "3 * 4" },
          },
          {
            prompt:
              "`SELECT t.name, COUNT(p.id) FROM teams t LEFT JOIN players p ON p.team_id = t.id GROUP BY t.name;`",
            cells: {
              count: "3",
              rows: "Herons 0, Kestrels 2, Otters 1. `COUNT(p.id)` skips the NULL in Herons' row.",
            },
            calc: { count: "3", rows: ["0", "1 + 1", "1"] },
          },
          {
            prompt: "The same query with `COUNT(*)` in place of `COUNT(p.id)`",
            cells: {
              count: "3",
              rows: "Herons 1, Kestrels 2, Otters 1. `COUNT(*)` counts Herons' NULL-filled row, which is wrong for a player count.",
            },
            calc: { count: "3", rows: ["1", "1 + 1"] },
          },
          {
            prompt: "`SELECT name FROM players WHERE team_id <> 1;`",
            cells: {
              count: "1",
              rows: "Only Cy. Di's `team_id` is NULL, and a comparison with NULL is never true, so Di is left out too.",
            },
            calc: { count: "1" },
          },
        ],
      },
    },
    {
      id: "group-having",
      type: "predict",
      title: "GROUP BY with HAVING",
      subskills: ["queries"],
      prompt: [
        "The `orders` table:",
        "```sql\nid | customer | amount | status\n 1 | kim      |     30 | paid\n 2 | kim      |     45 | paid\n 3 | lee      |     20 | paid\n 4 | lee      |     15 | refunded\n 5 | max      |     60 | paid\n 6 | kim      |     10 | refunded\n 7 | lee      |     25 | paid\n```",
        "For each query, give how many rows it returns and what they are.",
      ],
      table: {
        promptLabel: "Query",
        columns: [
          { id: "count", label: "Rows", marking: "exact" },
          { id: "result", label: "Result", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "`SELECT customer, COUNT(*) AS n, SUM(amount) AS total FROM orders WHERE status = 'paid' GROUP BY customer HAVING COUNT(*) >= 2 ORDER BY total DESC;`",
            cells: {
              count: "2",
              result: "kim, 2, 75, then lee, 2, 45. max has only one paid order.",
            },
            calc: { count: "1 + 1", result: ["30 + 45", "20 + 25", "1 + 1"] },
          },
          {
            prompt: "The same query without the `WHERE` line",
            cells: {
              count: "2",
              result:
                "kim, 3, 85, then lee, 3, 60. Refunds now count towards both the number and the total.",
            },
            calc: { count: "1 + 1", result: ["30 + 45 + 10", "20 + 15 + 25", "2 + 1"] },
          },
          {
            prompt:
              "`SELECT customer, SUM(amount) AS total FROM orders WHERE status = 'paid' GROUP BY customer HAVING SUM(amount) > 50 ORDER BY total DESC;`",
            cells: {
              count: "2",
              result: "kim 75 and max 60. lee's paid total is 45.",
            },
            calc: { count: "1 + 1", result: ["30 + 45", "60", "20 + 25"] },
          },
          {
            prompt:
              "`SELECT customer, COUNT(*) FROM orders WHERE amount > 20 GROUP BY customer ORDER BY customer;`",
            cells: {
              count: "3",
              result: "kim 2, lee 1, max 1. `WHERE` removes rows before they are grouped.",
            },
            calc: { count: "1 + 1 + 1", result: ["1 + 1", "1"] },
          },
          {
            prompt:
              "`SELECT customer, COUNT(*) FROM orders GROUP BY customer HAVING MIN(amount) > 15 ORDER BY customer;`",
            cells: {
              count: "1",
              result: "max 1. kim has a 10 and lee has a 15, and `HAVING` tests each whole group.",
            },
            calc: { count: "1", result: ["1", "10", "15"] },
          },
          {
            prompt: "`SELECT COUNT(*) FROM orders HAVING COUNT(*) > 100;`",
            cells: {
              count: "0",
              result:
                "No rows at all: the whole table is one group of 7, and it fails the condition.",
            },
            accept: { count: ["None"] },
            calc: { count: "0", result: "7" },
          },
        ],
      },
    },
    {
      id: "grouping-errors",
      type: "predict",
      title: "Queries PostgreSQL refuses, and NULL in aggregates",
      subskills: ["queries"],
      prompt: [
        "The `orders` table, run in PostgreSQL:",
        "```sql\nid | customer | amount | status\n 1 | kim      |     30 | paid\n 2 | kim      |     45 | paid\n 3 | lee      |     20 | paid\n 4 | lee      |     15 | refunded\n 5 | max      |     60 | paid\n 6 | kim      |     10 | refunded\n 7 | lee      |     25 | paid\n 8 | max      |   NULL | paid\n```",
        "Say whether each query runs. If it does, give its result; if not, say why and fix it.",
      ],
      table: {
        promptLabel: "Query",
        columns: [
          { id: "runs", label: "Runs", marking: "choice", options: ["Yes", "No"] },
          { id: "result", label: "Result or fix", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`SELECT customer FROM orders WHERE COUNT(*) > 1 GROUP BY customer;`",
            cells: {
              runs: "No",
              result:
                "`WHERE` runs on single rows before grouping, so it cannot use an aggregate. Move the condition to `HAVING COUNT(*) > 1`.",
            },
          },
          {
            prompt: "`SELECT customer, amount FROM orders GROUP BY customer;`",
            cells: {
              runs: "No",
              result:
                "Each customer has several amounts, so the group has no single `amount` to show. Aggregate it, as `SUM(amount)`, or group by it too. SQLite accepts this query and picks an amount from the group, which hides the mistake.",
            },
          },
          {
            prompt:
              "`SELECT COUNT(*), COUNT(amount), SUM(amount) FROM orders WHERE customer = 'max';`",
            cells: {
              runs: "Yes",
              result:
                "2, 1, 60. `COUNT(*)` counts rows, while `COUNT(amount)` and `SUM` skip the NULL.",
            },
            calc: { result: ["1 + 1", "1", "60"] },
          },
          {
            prompt: "`SELECT customer FROM orders WHERE amount = NULL;`",
            cells: {
              runs: "Yes",
              result:
                "No rows. `= NULL` is never true; write `WHERE amount IS NULL`, which finds order 8.",
            },
            calc: { result: "8" },
          },
          {
            prompt: "`SELECT status, COUNT(*) FROM orders GROUP BY status ORDER BY status;`",
            cells: {
              runs: "Yes",
              result: "paid 6, refunded 2.",
            },
            calc: { result: ["5 + 1", "2"] },
          },
        ],
      },
    },
    {
      id: "choose-the-key",
      type: "predict",
      title: "Choose each table's primary key",
      subskills: ["tables-and-keys"],
      prompt: [
        "For each table, choose the kind of primary key, name it, and say why.",
        "Choose an assigned number only where nothing already in the row identifies it for good.",
      ],
      table: {
        promptLabel: "Table",
        columns: [
          {
            id: "kind",
            label: "Kind",
            marking: "choice",
            options: ["Assigned number", "Natural value", "Two columns together"],
          },
          { id: "key", label: "Key and reason", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`users`, where people sign in with an email address they can change",
            cells: {
              kind: "Assigned number",
              key: "`id`. The email changes, and every table that points at a user would have to change with it. Keep the email `UNIQUE` instead.",
            },
          },
          {
            prompt: "`currencies`, one row per ISO currency, such as `GBP` and `JPY`",
            cells: {
              kind: "Natural value",
              key: "The three-letter code. It is short, never repeats and is not expected to change.",
            },
          },
          {
            prompt: "`memberships`, linking users to the groups they belong to",
            cells: {
              kind: "Two columns together",
              key: "`(user_id, group_id)`. The pair is the identity, and the key also stops a user joining one group twice.",
            },
          },
          {
            prompt: "`page_views`, one row each time someone opens a page",
            cells: {
              kind: "Assigned number",
              key: "`id`. Two views by one person of one page in the same second are still two rows, so no natural value is unique.",
            },
          },
          {
            prompt: "`invoice_lines`, the numbered lines of each invoice",
            cells: {
              kind: "Two columns together",
              key: "`(invoice_id, line_no)`. A line number repeats across invoices but not within one.",
            },
          },
        ],
      },
    },
    {
      id: "cycling-club",
      type: "implement",
      title: "A schema for three related entities",
      subskills: ["tables-and-keys", "relationships", "constraints"],
      prompt: [
        "A cycling club has riders and rides. Each ride is led by one rider. Riders sign up for rides, and a ride has a limit of riders. A rider cannot sign up for the same ride twice.",
        "Write the tables: columns, primary keys, foreign keys and any other constraints.",
      ],
      answer: {
        promptLabel: "Table",
        columns: [
          { id: "columns", label: "Columns and keys", marking: "judged" },
          { id: "constraints", label: "Other constraints", marking: "judged" },
        ],
        rows: [
          {
            prompt: "riders",
            cells: {
              columns: "`id` primary key, `name`, `email`.",
              constraints: "`name NOT NULL`, `email UNIQUE`.",
            },
          },
          {
            prompt: "rides",
            cells: {
              columns:
                "`id` primary key, `starts_at`, `route`, `max_riders`, `leader_id REFERENCES riders(id)`.",
              constraints:
                "`leader_id NOT NULL`, because every ride has a leader; `CHECK (max_riders > 0)`.",
            },
          },
          {
            prompt: "signups",
            cells: {
              columns:
                "`rider_id REFERENCES riders(id)`, `ride_id REFERENCES rides(id)`, primary key `(rider_id, ride_id)`, `signed_up_at`.",
              constraints:
                "The composite key stops a second sign-up. The limit of riders spans many rows, so no `CHECK` can enforce it: the sign-up code must count inside a transaction.",
            },
          },
        ],
      },
      markingNotes: [
        "The leader is one-to-many, a foreign key on `rides`; sign-ups are many-to-many, a join table. Swapping these fails subskill 2.",
        "A surrogate `id` on `signups` is accepted only with `UNIQUE (rider_id, ride_id)` beside it.",
        "Storing sign-ups as a list of rider IDs in `rides` fails the row.",
        "Full credit on the limit of riders needs the player to say why a constraint cannot hold it, not only where the check goes.",
      ],
    },
    {
      id: "constraints-refuse",
      type: "predict",
      title: "Which statements the schema refuses",
      subskills: ["constraints", "tables-and-keys"],
      prompt: [
        "In PostgreSQL:",
        "```sql\nCREATE TABLE guests (id INT PRIMARY KEY, email TEXT UNIQUE, name TEXT NOT NULL);\nCREATE TABLE rooms (number INT PRIMARY KEY, beds INT NOT NULL CHECK (beds BETWEEN 1 AND 4));\nCREATE TABLE stays (\n  id INT PRIMARY KEY,\n  guest_id INT NOT NULL REFERENCES guests(id),\n  room INT NOT NULL REFERENCES rooms(number),\n  arrive DATE NOT NULL,\n  depart DATE NOT NULL,\n  CHECK (depart > arrive)\n);\n```",
        "The statements run in order, each on its own, and the ones that succeed stay. Say whether each succeeds and, if not, which constraint refuses it.",
      ],
      table: {
        promptLabel: "Statement",
        columns: [
          { id: "ok", label: "Succeeds", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`INSERT INTO guests VALUES (1, 'ana@example.com', 'Ana');`",
            cells: { ok: "Yes", why: "Every constraint holds." },
          },
          {
            prompt: "`INSERT INTO guests VALUES (2, 'bo@example.com', NULL);`",
            cells: { ok: "No", why: "`name` is `NOT NULL`." },
          },
          {
            prompt: "`INSERT INTO guests VALUES (3, 'ana@example.com', 'Ana Lee');`",
            cells: { ok: "No", why: "`email` is `UNIQUE`, and Ana already has it." },
          },
          {
            prompt:
              "`INSERT INTO guests VALUES (4, NULL, 'Cal');` and then `INSERT INTO guests VALUES (5, NULL, 'Dee');`",
            cells: {
              ok: "Yes",
              why: "Both succeed. `UNIQUE` treats NULLs as different from each other, so many rows may have no email.",
            },
          },
          {
            prompt: "`INSERT INTO guests VALUES (6, 'ANA@example.com', 'Ana Two');`",
            cells: {
              ok: "Yes",
              why: "Text comparison is case-sensitive, so this is a different value. Store a lower-cased email if case should not count.",
            },
          },
          {
            prompt: "`INSERT INTO rooms VALUES (12, 5);`",
            cells: { ok: "No", why: "The `CHECK` allows 1 to 4 beds." },
          },
          {
            prompt: "`INSERT INTO rooms VALUES (12, 2);`",
            cells: { ok: "Yes", why: "Room 12 is new, and 2 beds passes the `CHECK`." },
          },
          {
            prompt: "`INSERT INTO rooms VALUES (12, 3);`",
            cells: { ok: "No", why: "Room 12 already exists, and a primary key may never repeat." },
          },
          {
            prompt: "`INSERT INTO stays VALUES (1, 1, 14, '2027-03-02', '2027-03-04');`",
            cells: { ok: "No", why: "There is no room 14, so the foreign key refuses it." },
          },
          {
            prompt: "`INSERT INTO stays VALUES (2, 1, 12, '2027-03-05', '2027-03-03');`",
            cells: {
              ok: "No",
              why: "The departure is before the arrival, which the `CHECK` refuses.",
            },
          },
          {
            prompt:
              "`INSERT INTO stays VALUES (3, 1, 12, '2027-03-02', '2027-03-04');` and then `INSERT INTO stays VALUES (4, 5, 12, '2027-03-03', '2027-03-05');`",
            cells: {
              ok: "Yes",
              why: "Both succeed, although the two stays overlap in one room. A `CHECK` sees one row at a time and cannot compare two.",
            },
          },
          {
            prompt: "`DELETE FROM rooms WHERE number = 12;`",
            cells: {
              ok: "No",
              why: "Stays still refer to room 12, and by default the foreign key refuses to leave them pointing at nothing.",
            },
          },
        ],
      },
    },
    {
      id: "find-the-anomaly",
      type: "predict",
      title: "Anomalies in a table that repeats facts",
      subskills: ["normalisation"],
      prompt: [
        "A street-food app keeps one table of stalls, with the primary key `stall_id`. Each stall trades at one market, and each market has one town and one trading day:",
        "```sql\nstall_id | owner | market_code | market_town | market_day\n      51 | Ravi  | HAX         | Halifax     | Friday\n      52 | Mei   | LDS         | Leeds       | Saturday\n      53 | Tom   | LDS         | Leeds       | Saturday\n      54 | Ines  | BRD         | Bradfrod    | Sunday\n      55 | Joy   | BRD         | Bradfrod    | Sunday\n```",
        "For each task, say what goes wrong, and name the anomaly.",
      ],
      table: {
        promptLabel: "Task",
        columns: [
          { id: "problem", label: "What goes wrong", marking: "judged" },
          {
            id: "anomaly",
            label: "Anomaly",
            marking: "choice",
            options: ["Update", "Insertion", "Deletion", "None"],
          },
        ],
        rows: [
          {
            prompt: "The Leeds market moves from Saturday to Sunday.",
            cells: {
              problem:
                "Every LDS row must change. An update that misses one leaves two trading days for one market.",
              anomaly: "Update",
            },
          },
          {
            prompt: "A new market, YRK in York, opens before any stall has signed up.",
            cells: {
              problem:
                "There is no row to put it in: every row is a stall, and `stall_id` cannot be NULL.",
              anomaly: "Insertion",
            },
          },
          {
            prompt: "Ravi closes stall 51, the only stall at HAX.",
            cells: {
              problem:
                "Deleting the row deletes the only record that HAX trades in Halifax on Fridays.",
              anomaly: "Deletion",
            },
          },
          {
            prompt: "Someone fixes the misspelt town `Bradfrod`.",
            cells: {
              problem: "Both BRD rows must change, or BRD is in two towns.",
              anomaly: "Update",
            },
          },
          {
            prompt: "List the stalls at LDS.",
            cells: {
              problem:
                "Nothing. Reading repeated facts is fine; the trouble comes when they change.",
              anomaly: "None",
            },
          },
        ],
      },
    },
    {
      id: "normalise-it",
      type: "implement",
      title: "Store each fact once",
      subskills: ["normalisation", "relationships"],
      prompt: [
        "Split the stalls table from the drill before so that each fact is stored once.",
        "Give each new table, its columns and keys, and the fact it holds.",
      ],
      answer: {
        promptLabel: "Table",
        columns: [
          { id: "columns", label: "Columns and keys", marking: "judged" },
          { id: "fact", label: "The fact it holds once", marking: "judged" },
        ],
        rows: [
          {
            prompt: "markets",
            cells: {
              columns: "`code` primary key, `town NOT NULL`, `day NOT NULL`.",
              fact: "Where and when a market trades.",
            },
          },
          {
            prompt: "stalls",
            cells: {
              columns:
                "`id` primary key, `owner NOT NULL`, `market_code NOT NULL REFERENCES markets(code)`.",
              fact: "Who runs a stall, and which market it trades at.",
            },
          },
        ],
      },
      markingNotes: [
        "Markets to stalls is one-to-many, so the foreign key sits on `stalls`. A join table here fails the relationships part.",
        "Keeping `market_town` or `market_day` on `stalls` as well fails the row: it is the copy that caused the anomalies.",
        "The answer must show that each anomaly in the drill before is gone: one row per market to update, a market can exist with no stalls, and closing a stall leaves its market's town and day in place.",
      ],
    },
    {
      id: "name-the-relationship",
      type: "trigger",
      title: "Eight unlabelled requirements",
      subskills: ["relationships", "constraints", "queries"],
      prompt: [
        "Each requirement is shown without a label.",
        "Name what it calls for and the words that decided it.",
      ],
      statements: [
        {
          text: "Before we write any code, list the entities and relationships of a dog-walking service: owners, dogs, walkers and walks.",
          answer: "A relational model: tables, keys and foreign keys",
          subconcept: "system-design.relational-data.relational-modelling-and-sql",
          why: '"Entities and relationships" asks for tables and the keys that link them.',
        },
        {
          text: "Each invoice has many lines, and every line belongs to exactly one invoice: a one-to-many link.",
          answer: "One-to-many: a foreign key on the lines",
          subconcept: "system-design.relational-data.relational-modelling-and-sql",
          why: '"One-to-many" puts the foreign key on the "many" side.',
        },
        {
          text: "Pupils join many clubs and every club has many pupils, so this is many-to-many; the club also needs to know when each pupil joined.",
          answer: "Many-to-many: a join table, which also holds the joining date",
          subconcept: "system-design.relational-data.relational-modelling-and-sql",
          why: '"Many-to-many" needs a table of pairs, and facts about the pair live there.',
        },
        {
          text: "No two shops on the marketplace may use the same web address: it must be unique, even when two sign-ups arrive at once.",
          answer: "A `UNIQUE` constraint",
          subconcept: "system-design.relational-data.relational-modelling-and-sql",
          why: '"Must be unique" is a rule for the schema, which holds even when two requests race.',
        },
        {
          text: "Finance wants a monthly report across tables: revenue per product category, from orders, order lines and products.",
          answer: "`JOIN` and `GROUP BY`",
          subconcept: "system-design.relational-data.relational-modelling-and-sql",
          why: '"Report across tables" means joining them and folding the rows into groups.',
        },
        {
          text: "The order history page takes four seconds, and the query is slow even for a customer with two orders.",
          answer: "An index",
          subconcept: "system-design.storage-fundamentals.database-indexing",
          why: '"The query is slow" when the answer is tiny points at how rows are found, which SD-P4.1 covers, not at the model.',
        },
        {
          text: "Moving loyalty points from one member to another must be all or nothing.",
          answer: "A transaction",
          subconcept: "system-design.relational-data.transactions-and-acid",
          why: '"All or nothing" across two updates is SD-G4.2.',
        },
        {
          text: "Each product type has its own attributes, the set changes every week, and the team asks for a flexible schema.",
          answer: "A choice of data model",
          subconcept: "system-design.storage-fundamentals.data-model-options",
          why: '"Flexible schema" weighs relational against document storage, SD-P4.2.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "tables", type: "mapping" }],
    presets: [
      {
        id: "A",
        label: "shops JOIN orders ON orders.shop_id = shops.id",
        steps: [
          {
            caption: "Three shops and four orders. Each order's `shop_id` names its shop.",
            views: [shopJoin([], [], [])],
          },
          {
            caption: "North pairs with order 101, whose `shop_id` is 1.",
            views: [shopJoin([0], [0], joined.slice(0, 1))],
          },
          {
            caption: "North pairs with order 103.",
            ask: {
              kind: "value",
              prompt: "How many result rows will North have in the end?",
              answer: "2: orders 101 and 103.",
            },
            views: [shopJoin([0], [2], joined.slice(0, 2))],
          },
          {
            caption: "Quay pairs with order 102.",
            views: [shopJoin([1], [1], joined.slice(0, 3))],
          },
          {
            caption: "Quay pairs with order 104.",
            views: [shopJoin([1], [3], joined.slice(0, 4))],
          },
          {
            caption: "Mill finds no order with `shop_id` 3, so the inner join adds nothing for it.",
            ask: {
              kind: "choice",
              prompt: "Does Mill appear in the result?",
              options: ["Yes, with NULLs", "No"],
              answer: "No",
            },
            views: [shopJoin([2], [], joined, false)],
          },
        ],
        switches: [
          {
            id: "left-join",
            label: "Make it shops LEFT JOIN orders",
            steps: [
              {
                caption: "Three shops and four orders. Each order's `shop_id` names its shop.",
                views: [shopJoin([], [], [])],
              },
              {
                caption: "North pairs with order 101.",
                views: [shopJoin([0], [0], joined.slice(0, 1))],
              },
              {
                caption: "North pairs with order 103.",
                views: [shopJoin([0], [2], joined.slice(0, 2))],
              },
              {
                caption: "Quay pairs with order 102.",
                views: [shopJoin([1], [1], joined.slice(0, 3))],
              },
              {
                caption: "Quay pairs with order 104.",
                views: [shopJoin([1], [3], joined.slice(0, 4))],
              },
              {
                caption:
                  "Mill finds no order, and the left join keeps it, with NULL for every order column.",
                ask: {
                  kind: "value",
                  prompt: "What would `COUNT(o.id)` give for Mill?",
                  answer: "0, because `COUNT` of a column skips NULL.",
                },
                views: [shopJoin([2], [], [...joined, ["Mill", null, null]])],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "playlist_songs JOIN songs: a many-to-many through a join table",
        steps: [
          {
            caption:
              "`playlist_songs` holds one row per playlist and song. Each row pairs with the song its `song_code` names.",
            views: [songJoin([], [], [], ["playlist_id", "title"])],
          },
          {
            caption: "Playlist 61's T07 row pairs with Undertow.",
            views: [songJoin([0], [0], pairs.slice(0, 1), ["playlist_id", "title"])],
          },
          {
            caption: "Playlist 61's T12 row pairs with Low Tide.",
            views: [songJoin([1], [1], pairs.slice(0, 2), ["playlist_id", "title"])],
          },
          {
            caption: "Playlist 62's T07 row pairs with Undertow again.",
            ask: {
              kind: "value",
              prompt: "How many times will Undertow appear in the result?",
              answer: "3: once for each playlist it is on.",
            },
            views: [songJoin([2], [0], pairs.slice(0, 3), ["playlist_id", "title"])],
          },
          {
            caption: "Playlist 63's T07 row pairs with Undertow.",
            views: [songJoin([3], [0], pairs.slice(0, 4), ["playlist_id", "title"])],
          },
          {
            caption: "Playlist 63's T30 row pairs with Kites.",
            views: [songJoin([4], [2], pairs, ["playlist_id", "title"])],
          },
        ],
        switches: [
          {
            id: "group-by-song",
            label: "Add GROUP BY title with COUNT(*)",
            steps: [
              {
                caption: "The same join, now folded into one row per song title.",
                views: [songJoin([], [], [], ["title", "count"])],
              },
              {
                caption: "Playlist 61's T07 row starts the Undertow group at 1.",
                views: [songJoin([0], [0], [["Undertow", 1]], ["title", "count"])],
              },
              {
                caption: "Playlist 61's T12 row starts the Low Tide group.",
                views: [
                  songJoin(
                    [1],
                    [1],
                    [
                      ["Undertow", 1],
                      ["Low Tide", 1],
                    ],
                    ["title", "count"],
                  ),
                ],
              },
              {
                caption: "Playlist 62's T07 row adds one to Undertow.",
                views: [
                  songJoin(
                    [2],
                    [0],
                    [
                      ["Undertow", 2],
                      ["Low Tide", 1],
                    ],
                    ["title", "count"],
                  ),
                ],
              },
              {
                caption: "Playlist 63's T07 row adds one to Undertow.",
                views: [
                  songJoin(
                    [3],
                    [0],
                    [
                      ["Undertow", 3],
                      ["Low Tide", 1],
                    ],
                    ["title", "count"],
                  ),
                ],
              },
              {
                caption: "Playlist 63's T30 row starts the Kites group.",
                ask: {
                  kind: "value",
                  prompt: "Which groups would `HAVING COUNT(*) > 1` keep?",
                  answer: "Only Undertow.",
                },
                views: [
                  songJoin(
                    [4],
                    [2],
                    [
                      ["Undertow", 3],
                      ["Low Tide", 1],
                      ["Kites", 1],
                    ],
                    ["title", "count"],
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
        id: "key-for-books",
        subskill: "tables-and-keys",
        question:
          "Which column makes the best primary key for a `books` table in a shop's database?",
        options: [
          { correct: true, text: "An `id` the database assigns, with the ISBN kept as `UNIQUE`" },
          {
            correct: false,
            text: "`title`, since a duplicate title can simply be stored twice",
            wrongIdea: "A primary key may repeat.",
          },
          {
            correct: false,
            text: "`author`, because most authors write one book",
            wrongIdea: "A primary key may repeat.",
          },
          {
            correct: false,
            text: "No key: rows are told apart by their position in the table",
            wrongIdea: "A table needs no primary key.",
          },
        ],
      },
      {
        id: "repeat-key",
        subskill: "tables-and-keys",
        question:
          "A developer inserts a second row into `vehicles` with the same `id` as an existing one. What should happen?",
        options: [
          {
            correct: false,
            text: "The database stores both, since a primary key may repeat",
            wrongIdea: "A primary key may repeat.",
          },
          { correct: true, text: "The database refuses the insert" },
          {
            correct: false,
            text: "The database stores both and keeps the newer one for reads",
            wrongIdea: "A primary key may repeat.",
          },
          {
            correct: false,
            text: "The new row silently replaces the old one",
            wrongIdea: "An insert with an existing key updates the row.",
          },
        ],
      },
      {
        id: "authors-and-books",
        subskill: "relationships",
        question:
          "A book can have several authors and an author can write several books. How should the link be stored?",
        options: [
          {
            correct: false,
            text: "An `author_id` column on `books`",
            wrongIdea: "A many-to-many relationship fits in one foreign key column.",
          },
          {
            correct: false,
            text: "An `author_ids` column on `books` holding a comma-separated list",
            wrongIdea: "A many-to-many relationship fits in one foreign key column.",
          },
          {
            correct: true,
            text: "A `book_authors` table with `book_id` and `author_id`, the pair as its key",
          },
          {
            correct: false,
            text: "Copy the book row once per author, with each author's name on its copy",
            wrongIdea: "Storing a fact twice is harmless.",
          },
        ],
      },
      {
        id: "orders-and-customers",
        subskill: "relationships",
        question:
          "Each order belongs to one customer, and a customer has many orders. Where does the link go?",
        options: [
          { correct: true, text: "A `customer_id` foreign key on `orders`" },
          {
            correct: false,
            text: "An `order_ids` column on `customers`",
            wrongIdea: "A many-to-many relationship fits in one foreign key column.",
          },
          {
            correct: false,
            text: "The customer's name and address copied onto each order",
            wrongIdea: "Storing a fact twice is harmless.",
          },
          {
            correct: false,
            text: "A join table, because every relationship needs one",
            wrongIdea: "Every relationship needs a join table.",
          },
        ],
      },
      {
        id: "where-or-having",
        subskill: "queries",
        question: "You want every author with more than three books. Which query is right?",
        options: [
          {
            correct: false,
            text: "`SELECT author_id FROM books WHERE COUNT(*) > 3 GROUP BY author_id;`",
            wrongIdea: "`WHERE` can filter on an aggregate.",
          },
          {
            correct: true,
            text: "`SELECT author_id FROM books GROUP BY author_id HAVING COUNT(*) > 3;`",
          },
          {
            correct: false,
            text: "`SELECT author_id, title FROM books GROUP BY author_id HAVING COUNT(*) > 3;`",
            wrongIdea: "Any column can be selected next to a `GROUP BY`.",
          },
          {
            correct: false,
            text: "`SELECT DISTINCT author_id FROM books WHERE author_id > 3;`",
            wrongIdea: "Filtering on the ID counts the rows.",
          },
        ],
      },
      {
        id: "join-row-count",
        subskill: "queries",
        question:
          "`depots` has 29 rows and `vans` has 16 rows, each van with a valid `depot_id`, and 19 depots have no vans. How many rows does `depots LEFT JOIN vans ON vans.depot_id = depots.id` return?",
        options: [
          {
            correct: false,
            text: "16",
            wrongIdea: "A left join returns only the rows that match.",
          },
          { correct: true, text: "35" },
          {
            correct: false,
            text: "464",
            wrongIdea: "A join pairs every row with every row.",
          },
          {
            correct: false,
            text: "29",
            wrongIdea: "A left join returns one row per row of the left table.",
          },
        ],
      },
      {
        id: "copied-price",
        subskill: "normalisation",
        question:
          "A product's price is copied onto every row of `cart_items`. The price changes. What is the risk?",
        options: [
          {
            correct: false,
            text: "None: storing a fact twice is harmless, it only takes space",
            wrongIdea: "Storing a fact twice is harmless.",
          },
          {
            correct: true,
            text: "Some rows keep the old price, so the database disagrees with itself",
          },
          {
            correct: false,
            text: "None, because the copies update together automatically",
            wrongIdea: "Storing a fact twice is harmless.",
          },
          {
            correct: false,
            text: "The primary key of `cart_items` now repeats",
            wrongIdea: "A primary key may repeat.",
          },
        ],
      },
      {
        id: "last-row-lost",
        subskill: "normalisation",
        question:
          "A `bookings` table stores each guest's phone number on every booking. A guest cancels their only booking. Which anomaly follows?",
        options: [
          { correct: true, text: "A deletion anomaly: the phone number is lost with the booking" },
          {
            correct: false,
            text: "No anomaly: the number was stored twice, which is harmless",
            wrongIdea: "Storing a fact twice is harmless.",
          },
          {
            correct: false,
            text: "An insertion anomaly",
            wrongIdea: "Any lost data is an insertion anomaly.",
          },
          {
            correct: false,
            text: "No anomaly, because the booking's key can repeat for the next booking",
            wrongIdea: "A primary key may repeat.",
          },
        ],
      },
      {
        id: "email-twice",
        subskill: "constraints",
        question:
          "Two sign-up requests for the same email arrive in the same millisecond. What stops two accounts being created?",
        options: [
          {
            correct: false,
            text: "A check in the application that the email is not already taken",
            wrongIdea: "An application check is enough to keep data valid.",
          },
          { correct: true, text: "A `UNIQUE` constraint on the email column" },
          {
            correct: false,
            text: "Nothing is needed: the email is the primary key, and a primary key may repeat",
            wrongIdea: "A primary key may repeat.",
          },
          {
            correct: false,
            text: "Nothing is needed: two copies of one account are harmless",
            wrongIdea: "Storing a fact twice is harmless.",
          },
        ],
      },
      {
        id: "orphan-row",
        subskill: "constraints",
        question:
          "A script deletes a team while players still have that team's ID in `team_id`. Which constraint stops it?",
        options: [
          { correct: true, text: "`team_id REFERENCES teams(id)` on `players`" },
          {
            correct: false,
            text: "`CHECK (team_id > 0)` on `players`",
            wrongIdea: "A `CHECK` can look at other tables.",
          },
          {
            correct: false,
            text: "`UNIQUE (team_id)` on `players`",
            wrongIdea: "`UNIQUE` checks that a value exists in another table.",
          },
          {
            correct: false,
            text: "None: the players' copies of the team ID are harmless",
            wrongIdea: "Storing a fact twice is harmless.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "schema",
        fields: [
          {
            id: "tables",
            label: "Tables",
            asks: "Each table with its columns and primary key.",
            subskills: ["tables-and-keys"],
          },
          {
            id: "links",
            label: "Relationships",
            asks: "Each relationship, its type, and the foreign key or join table that holds it.",
            subskills: ["relationships"],
          },
          {
            id: "constraints",
            label: "Constraints",
            asks: "The constraints that make invalid data impossible to store.",
            subskills: ["constraints"],
          },
        ],
      },
      {
        id: "query",
        fields: [
          {
            id: "sql",
            label: "SQL",
            asks: "The query.",
            subskills: ["queries"],
          },
          {
            id: "explain",
            label: "How it works",
            asks: "What each clause does, in the order the database applies them.",
            subskills: ["queries"],
          },
          {
            id: "edge",
            label: "Edge case",
            asks: "One input that changes the result in a way a reader might not expect.",
            subskills: ["queries"],
          },
        ],
      },
      {
        id: "normalise",
        fields: [
          {
            id: "anomaly",
            label: "Anomaly",
            asks: "The anomaly the table allows, with an example.",
            subskills: ["normalisation"],
          },
          {
            id: "schema",
            label: "New schema",
            asks: "The tables that store each fact once, with their keys.",
            subskills: ["normalisation", "tables-and-keys", "relationships"],
          },
          {
            id: "check",
            label: "Why it is fixed",
            asks: "Why the anomaly can no longer happen.",
            subskills: ["normalisation"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "students-courses",
        form: "schema",
        prompt: "Model students, courses and enrolments, with keys.",
        judgeLooksFor: [
          "Students and courses each with a primary key.",
          "Enrolments as a join table with two foreign keys.",
          "The pair as the key of enrolments, or a unique constraint on it.",
        ],
      },
      {
        id: "big-courses",
        form: "query",
        prompt:
          "Write the query for courses with more than 30 students. Use `courses(id, title)` and `enrolments(student_id, course_id)`, and return each course's title.",
        judgeLooksFor: [
          "A join from courses to enrolments.",
          "`GROUP BY` the course.",
          "`HAVING COUNT(*) > 30`, not a condition in `WHERE`.",
          "Grouping by the course's key, not only its title.",
        ],
      },
      {
        id: "update-anomaly",
        form: "normalise",
        prompt:
          "Find the update anomaly in this table and fix the schema.\n\n```sql\nloans(loan_id, member_id, member_name, member_phone, book_id, book_title, due_date)\n```\n\nThe primary key is `loan_id`.",
        judgeLooksFor: [
          "A member's name and phone, and a book's title, are repeated on every loan.",
          "Changing a phone number must touch every loan of that member, and a missed row leaves two numbers.",
          "Separate members and books tables, with loans keeping two foreign keys and the due date.",
        ],
      },
      {
        id: "follows",
        form: "schema",
        prompt: 'Model a "follows" relationship between users.',
        judgeLooksFor: [
          "A follows table with a follower ID and a followed ID, both foreign keys to users.",
          "The pair as the primary key, or a unique constraint on it, so a user cannot follow someone twice.",
          "A check that a user cannot follow themselves.",
          "The relationship is directed: A following B does not mean B follows A.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Which column of each table is its key, and what happens when that value changes in the real world?"',
    '"Which of your relationships is many-to-many, and where does it live?"',
    '"Name one fact you store twice, and why that is safe or not."',
    '"Which rule in your design does the schema enforce, and which only your code?"',
  ],
} satisfies SubconceptInput;
