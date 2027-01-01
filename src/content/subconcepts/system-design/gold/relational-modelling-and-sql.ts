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
          '"You have `warehouses(id, name, country)` and `stock(warehouse_id, product_id, units)`. Give me the SQL for every warehouse in Scotland that holds more than 500 units in total, with that total."',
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
            prompt: "`SELECT t.name, p.name FROM teams t, players p;`",
            cells: {
              count: "12",
              rows: "Every team with every player, including Herons with Ada and Otters with Di, because nothing says which rows belong together.",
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
      title: "Five queries on one orders table",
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
        "Each row is a table with the columns it has so far. This team adds an `id` number of its own only to a table whose columns give no sound primary key.",
        "For each table, choose the kind of primary key, name the key, and say why.",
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
            prompt: "`users(email, name, date_of_birth)`, which each user edits on a profile page",
            cells: {
              kind: "Assigned number",
              key: "`id`. The email changes, and every table that points at a user would have to change with it. Keep the email `UNIQUE` instead.",
            },
          },
          {
            prompt: "`currencies(code, name, decimal_places)`, such as `JPY`, Japanese yen, 0",
            cells: {
              kind: "Natural value",
              key: "The three-letter code. It is short, never repeats and is not expected to change.",
            },
          },
          {
            prompt:
              "`memberships(user_id, group_id, joined_on)`, with the row deleted when the user leaves",
            cells: {
              kind: "Two columns together",
              key: "`(user_id, group_id)`. The pair is the identity, and the key also stops a user joining one group twice.",
            },
          },
          {
            prompt:
              "`page_views(user_id, page_id, viewed_at)`, added each time a page opens, with the time in whole seconds",
            cells: {
              kind: "Assigned number",
              key: "`id`. Two views by one person of one page in the same second are still two rows, so no natural value is unique.",
            },
          },
          {
            prompt:
              "`invoice_lines(invoice_id, line_no, product_id, quantity)`, numbered from 1 on each invoice",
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
      title: "A schema for a cycling club",
      subskills: ["tables-and-keys", "relationships", "constraints"],
      prompt: [
        "A cycling club has riders and rides. Every rider has a name and an email address, and no two riders share an email. A ride has a start time and a limit on riders, and is always led by one rider. Riders sign up for rides, and nobody can sign up for the same ride twice.",
        "Write the tables: columns, primary keys, foreign keys and the constraints that keep these rules. Say how you would hold a ride to its limit, and why that way.",
      ],
      answer: {
        promptLabel: "Table",
        columns: [
          { id: "columns", label: "Columns and keys", marking: "judged" },
          { id: "constraints", label: "How its rules are kept", marking: "judged" },
        ],
        rows: [
          {
            prompt: "For riders",
            cells: {
              columns: "`riders`: `id` primary key, `name`, `email`.",
              constraints: "`name NOT NULL`, `email NOT NULL UNIQUE`.",
            },
          },
          {
            prompt: "For rides",
            cells: {
              columns:
                "`rides`: `id` primary key, `starts_at`, `max_riders`, `leader_id REFERENCES riders(id)`.",
              constraints:
                "`starts_at`, `max_riders` and `leader_id` are `NOT NULL`, because every ride has all three.",
            },
          },
          {
            prompt: "Anything else you need, and the limit on riders",
            cells: {
              columns:
                "`signups`: `rider_id REFERENCES riders(id)`, `ride_id REFERENCES rides(id)`, primary key `(rider_id, ride_id)`.",
              constraints:
                "The two-column key stops a second sign-up. The limit depends on how many rows a ride has, and a `CHECK` sees one row, so the sign-up code counts them and inserts inside one transaction, with the ride's row locked.",
            },
          },
        ],
      },
      markingNotes: [
        "A ride has one leader, so that link is a foreign key on `rides`. Sign-ups go both ways, many riders to many rides, so they need a table of their own.",
        "An `id` on the sign-ups table is fine too, as long as `UNIQUE (rider_id, ride_id)` sits beside it.",
        "A list of rider IDs in a column of `rides` does not work: the database cannot check the IDs in it or join on them.",
        "A trigger that counts the sign-ups is a sound answer for the limit as well. A lock on the ride, or a retry, is a good detail but is not asked for.",
      ],
    },
    {
      id: "constraints-refuse",
      type: "predict",
      title: "Which statements the schema refuses",
      subskills: ["constraints", "tables-and-keys"],
      prompt: [
        "In PostgreSQL:",
        "```sql\nCREATE TABLE guests (\n  id INT PRIMARY KEY,\n  email TEXT UNIQUE,\n  name TEXT NOT NULL\n);\nCREATE TABLE rooms (\n  number INT PRIMARY KEY,\n  beds INT NOT NULL CHECK (beds BETWEEN 1 AND 4)\n);\nCREATE TABLE stays (\n  id INT PRIMARY KEY,\n  guest_id INT NOT NULL REFERENCES guests(id),\n  room INT NOT NULL REFERENCES rooms(number),\n  arrive DATE NOT NULL,\n  depart DATE NOT NULL,\n  CHECK (depart > arrive)\n);\n```",
        "The statements run in order, each on its own, and the ones that succeed stay. Say whether each succeeds, and give the reason either way: the constraint that refuses it, or why none does. Where a row has two statements, Yes means that both succeed.",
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
      markingNotes: [
        "For a statement that succeeds, it is enough to say that it breaks no constraint.",
      ],
    },
    {
      id: "find-the-anomaly",
      type: "predict",
      title: "Five tasks on a table of market stalls",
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
            prompt: "Ravi closes stall 51, and its row is deleted.",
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
      title: "Split a timetable table",
      subskills: ["normalisation", "relationships"],
      prompt: [
        "A climbing gym keeps its whole timetable in one table. Each class has one instructor and one room:",
        "```sql\nclass_id | starts_at | instructor | instructor_phone | room  | room_capacity\n     801 | Mon 17:15 | Petra      | 07700 900311     | Slab  |            24\n     802 | Mon 20:45 | Petra      | 07700 900311     | Tower |            36\n     803 | Tue 17:15 | Olu        | 07700 900874     | Slab  |            24\n```",
        "Split it so that each fact is stored once. For each fact below, name the table that holds it after the split, with that table's primary key and any foreign key the fact needs, and say why it belongs there.",
      ],
      answer: {
        promptLabel: "Fact",
        columns: [
          { id: "table", label: "Table and keys", marking: "judged" },
          { id: "why", label: "Why there", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Petra's phone number",
            cells: {
              table: "`instructors`, primary key `id`.",
              why: "It is a fact about the instructor, so one row holds it however many classes Petra teaches.",
            },
          },
          {
            prompt: "How many people the Slab room holds",
            cells: {
              table: "`rooms`, primary key `name`.",
              why: "It is a fact about the room, and it stays true when the room has no classes.",
            },
          },
          {
            prompt: "When class 803 starts",
            cells: {
              table: "`classes`, primary key `id`.",
              why: "It is a fact about that one class and nothing else.",
            },
          },
          {
            prompt: "Which room class 803 is in",
            cells: {
              table: "`classes`, primary key `id`, with `room REFERENCES rooms(name)`.",
              why: "A class has one room and a room has many classes, so the foreign key goes on the class.",
            },
          },
        ],
      },
      markingNotes: [
        "An assigned `id` or the name is a fair key for instructors and for rooms, and the foreign key then points at whichever you chose.",
        "A table that links classes to rooms is more than one room per class needs.",
        "A phone number or a capacity left on `classes` as well is the copy that the split is meant to remove.",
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
          "A second-hand bookshop has one row per copy on its shelves, with the ISBN, the condition, the price, the shelf and the position on it. What makes the best primary key?",
        options: [
          {
            correct: false,
            text: "The ISBN, since publishers give every edition its own number",
            wrongIdea: "A value that identifies an edition also identifies each copy of it.",
          },
          {
            correct: false,
            text: "The ISBN and the condition, since together they describe the copy",
            wrongIdea: "Two copies of one book always differ in some other column.",
          },
          {
            correct: true,
            text: "An assigned `copy_id`, since nothing else here is both fixed and unique",
          },
          {
            correct: false,
            text: "The shelf and the position on it, since two copies cannot share a place",
            wrongIdea: "A key may change whenever the thing it names is moved.",
          },
        ],
      },
      {
        id: "repeat-key",
        subskill: "tables-and-keys",
        question:
          "An import script adds 500 rows to `vehicles` with one plain `INSERT`. The `id` of the 200th row, the primary key, is already in the table. What does the table hold afterwards?",
        options: [
          {
            correct: false,
            text: "All 500, with the 200th in place of the row that had its `id`.",
            wrongIdea: "An insert with a key that exists updates the row.",
          },
          {
            correct: false,
            text: "The other 499 as well as the old rows: only the 200th is left out.",
            wrongIdea: "A repeated key is skipped, and the rest of the rows go in.",
          },
          {
            correct: false,
            text: "The first 199 as well as the old rows: they went in before the error.",
            wrongIdea: "A statement that fails keeps the rows it had written before the error.",
          },
          {
            correct: true,
            text: "Only the old rows: the whole statement fails, and none of the 500 go in.",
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
          "`cart_items` holds a `product_id` and a copy of the product's price, and the checkout adds up those copies. A script raises the price of a lamp in `products`. What follows?",
        options: [
          {
            correct: false,
            text: "Carts with the lamp show the new price, since `product_id` links them.",
            wrongIdea: "A foreign key keeps copied columns in step.",
          },
          {
            correct: false,
            text: "The script is refused, since rows in `cart_items` point at the lamp.",
            wrongIdea: "A row that others refer to cannot be changed at all.",
          },
          {
            correct: true,
            text: "Carts filled before the change check out with the lamp at the old price.",
          },
          {
            correct: false,
            text: "Carts with the lamp are refused at checkout until the prices match.",
            wrongIdea: "The database notices when two copies of a fact disagree.",
          },
        ],
      },
      {
        id: "last-row-lost",
        subskill: "normalisation",
        question:
          "A music school records each tutor's hourly rate only on the rows of `lessons`. When a tutor's last lesson is deleted, the school no longer knows the rate. Which change prevents that?",
        options: [
          {
            correct: false,
            text: "Make the rate `NOT NULL` in `lessons`, so that no row can be without it",
            wrongIdea: "`NOT NULL` stops a value from being deleted with its row.",
          },
          {
            correct: true,
            text: "Move the rate to a `tutors` table, and keep a `tutor_id` in `lessons`",
          },
          {
            correct: false,
            text: "Add a foreign key from `lessons` to `tutors`, so that the delete is refused",
            wrongIdea:
              "A foreign key protects the row that holds it, and not the row it points at.",
          },
          {
            correct: false,
            text: "Make the rate part of the primary key of `lessons`, so that it is kept",
            wrongIdea: "A value in a primary key outlives its row.",
          },
        ],
      },
      {
        id: "email-twice",
        subskill: "constraints",
        question:
          "Two sign-up requests for the same new email arrive in the same millisecond, at two copies of an app on one PostgreSQL database. What makes sure that only one account is created?",
        options: [
          {
            correct: false,
            text: "A `SELECT` for the email first, and an insert only if it finds no row",
            wrongIdea: "An application check is enough to keep data valid.",
          },
          {
            correct: false,
            text: "A `SELECT` and an insert inside one transaction, at the default level",
            wrongIdea:
              "A transaction stops another one from making the same check at the same time.",
          },
          {
            correct: true,
            text: "A `UNIQUE` constraint on the email, with the app handling the error",
          },
          {
            correct: false,
            text: "A plain index on the email, so that a check finds a copy at once",
            wrongIdea: "A fast check leaves no time for a second request.",
          },
        ],
      },
      {
        id: "orphan-row",
        subskill: "constraints",
        question:
          "A script deletes a team while players still have that team's ID in `team_id`. Which of these in the schema stops it?",
        options: [
          { correct: true, text: "`team_id INT REFERENCES teams(id)` on `players`" },
          {
            correct: false,
            text: "`team_id INT NOT NULL CHECK (team_id > 0)` on `players`",
            wrongIdea: "A check on the value also checks that the team exists.",
          },
          {
            correct: false,
            text: "`id INT PRIMARY KEY` on `teams`",
            wrongIdea: "A primary key protects its row from being deleted.",
          },
          {
            correct: false,
            text: "`UNIQUE (id, team_id)` on `players`",
            wrongIdea: "`UNIQUE` checks that a value exists in another table.",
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
        prompt:
          "Model students, courses and enrolments, with keys. A student enrols on a course for a term, may take the same course again in a later term, and gets one grade for each time. Nobody can enrol on a course twice in one term.",
        judgeLooksFor: [
          "Students and courses each with a primary key.",
          "Enrolments as a join table with two foreign keys, and with the term and the grade on it.",
          "Student, course and term together as the key of enrolments, or a unique constraint on the three. The pair alone would refuse a second attempt.",
        ],
      },
      {
        id: "big-courses",
        form: "query",
        prompt:
          "Write the query for courses with more than 30 students. Use `courses(id, title)` and `enrolments(student_id, course_id)`, and return each course's title. Two courses can have the same title.",
        judgeLooksFor: [
          "A join from courses to enrolments.",
          "`GROUP BY` the course.",
          "`HAVING COUNT(*) > 30`, not a condition in `WHERE`.",
          "Grouping by the course's key, and not by its title alone, which would merge two courses.",
          "An edge case that changes the result, such as a course with exactly 30 students.",
        ],
      },
      {
        id: "update-anomaly",
        form: "normalise",
        prompt:
          "Find the update anomaly in this table and fix the schema.\n\n```sql\nloans(loan_id, member_id, member_name, member_phone,\n      book_id, book_title, daily_fine, due_date)\n```\n\nThe primary key is `loan_id`. The library raises its daily fine from time to time, and a loan keeps the fine it was made with. Say where `daily_fine` belongs in your schema, and why.",
        judgeLooksFor: [
          "A member's name and phone, and a book's title, are repeated on every loan.",
          "Changing a phone number must touch every loan of that member, and a missed row leaves two numbers.",
          "Separate members and books tables, with loans keeping two foreign keys and the due date.",
          "The daily fine stays on the loan: it is a fact about that loan, and must not follow later changes.",
        ],
      },
      {
        id: "follows",
        form: "schema",
        prompt:
          'Model a "follows" relationship between users. Nobody can follow themselves, or follow the same person twice. Say how your tables store two users who follow each other.',
        judgeLooksFor: [
          "A follows table with a follower ID and a followed ID, both foreign keys to users.",
          "The pair as the primary key, or a unique constraint on it, so a user cannot follow someone twice.",
          "A check that a user cannot follow themselves.",
          "Two users who follow each other are two rows, one for each direction.",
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
