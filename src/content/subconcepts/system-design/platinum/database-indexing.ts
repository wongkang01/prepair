// SD-P4.1 Database Indexing, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Mark = "active" | "done" | "found" | "dim";

// The visualisation's patients table: 18 rows stored in id order, three to a page, so a row's
// location "3.1" is page 3, slot 1. The index on surname is a three-level B-tree above it.
const patients: [string, number, string][] = [
  ["1.1", 1, "Price"],
  ["1.2", 2, "Chen"],
  ["1.3", 3, "Mensah"],
  ["2.1", 4, "Gray"],
  ["2.2", 5, "Walsh"],
  ["2.3", 6, "Evans"],
  ["3.1", 7, "Okafor"],
  ["3.2", 8, "Abbott"],
  ["3.3", 9, "Silva"],
  ["4.1", 10, "Hughes"],
  ["4.2", 11, "Lopez"],
  ["4.3", 12, "Diaz"],
  ["5.1", 13, "Tanaka"],
  ["5.2", 14, "Frost"],
  ["5.3", 15, "Novak"],
  ["6.1", 16, "Byrne"],
  ["6.2", 17, "Ito"],
  ["6.3", 18, "Kaur"],
];
const hart: [string, number, string] = ["7.1", 19, "Hart"];

const leafValues: Record<string, string> = {
  l1: "Abbott 3.2, Byrne 6.1, Chen 1.2",
  l2: "Diaz 4.3, Evans 2.3, Frost 5.2",
  l3: "Gray 2.1, Hughes 4.1, Ito 6.2",
  l4: "Kaur 6.3, Lopez 4.2, Mensah 1.3",
  l5: "Novak 5.3, Okafor 3.1, Price 1.1",
  l6: "Silva 3.3, Tanaka 5.1, Walsh 2.2",
};

/** The B-tree index on surname, with a mark on the nodes the search has reached. */
function surnameIndex(marks: Partial<Record<string, Mark>> = {}, withHart = false) {
  const node = (id: string, value: string, children: string[]) => {
    const mark = marks[id];
    return mark ? { id, value, children, mark } : { id, value, children };
  };
  const leaf = (id: string) =>
    node(
      id,
      id === "l3" && withHart ? "Gray 2.1, Hart 7.1, Hughes 4.1, Ito 6.2" : (leafValues[id] ?? ""),
      [],
    );
  return {
    type: "tree" as const,
    root: "r",
    nodes: [
      node("r", "Kaur", ["i1", "i2"]),
      node("i1", "Diaz | Gray", ["l1", "l2", "l3"]),
      node("i2", "Novak | Silva", ["l4", "l5", "l6"]),
      leaf("l1"),
      leaf("l2"),
      leaf("l3"),
      leaf("l4"),
      leaf("l5"),
      leaf("l6"),
    ],
  };
}

/** The switch of preset A: there is no index on surname. */
const noIndex = { type: "tree" as const, root: null, nodes: [] };

/** The patients table, with the rows read on this step highlighted. */
function table(highlight: number[] = [], withHart = false) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "table" as const,
        name: "patients, stored in id order",
        columns: ["location", "id", "surname"],
        rows: withHart ? [...patients, hart] : patients,
        highlight,
      },
    ],
  };
}

const page = (n: number) => [3 * n - 3, 3 * n - 2, 3 * n - 1];

export default {
  id: "system-design.storage-fundamentals.database-indexing",
  code: "SD-P4.1",
  track: "system-design",
  tier: "platinum",
  subtier: 3,
  pattern: "Storage Fundamentals",
  name: "Database Indexing",
  summary:
    "Make a slow lookup fast without changing the data: know what an index holds, how a B-tree answers equality and range queries, what every index costs, and which indexes the real queries call for.",
  buildsOn: ["system-design.relational-data.relational-modelling-and-sql"],
  followedBy: [
    "system-design.storage-fundamentals.data-model-options",
    "system-design.core-concepts.caching",
    "system-design.core-concepts.sharding",
    "system-design.data-shape-patterns.proximity-based-services",
  ],

  triggers: [
    "the query is slow",
    "full table scan",
    "look up by",
    "sorted by",
    "between two dates",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Without an index, a query that filters on a column reads every row: a full table scan, whose cost grows with the table. An index is a second structure beside the table. It holds the values of one or more columns in sorted order, each paired with the location of its row, like a book's index, which lists each term in order with its page.",
      },
      {
        kind: "text",
        text: "Most databases build indexes as B-trees. Each node holds many sorted keys with a pointer between each pair, so reading one node narrows the search to one slice. The leaves hold every key in order, each linked to the next. Why that makes an exact match and a range both cheap is for your notes.",
      },
      {
        kind: "text",
        text: "An index is not free. It must be kept in step with every write to the table, and it takes disk and memory of its own.",
      },
      {
        kind: "text",
        text: "A composite index sorts by its first column, then by the second within each value of the first, like a class register sorted by surname, then first name. Finding every Jones is quick; finding every Sam means reading the whole register.",
      },
      {
        kind: "text",
        text: "Choose indexes from the queries the application really runs, how often each runs, and what each filters and sorts on.",
      },
    ],
    links: [
      {
        title: "Use The Index, Luke: Anatomy of an SQL Index",
        url: "https://use-the-index-luke.com/sql/anatomy",
      },
      {
        title: "PostgreSQL documentation: Indexes",
        url: "https://www.postgresql.org/docs/current/indexes.html",
      },
      {
        title: "PostgreSQL documentation: Multicolumn Indexes",
        url: "https://www.postgresql.org/docs/current/indexes-multicolumn.html",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "what-an-index-is",
        title: "What an index is",
        statement:
          "Describe an index as a separate sorted structure that maps a key to the location of a row.",
        opening:
          '"A `books` table has 2.7 million rows and no index on `isbn`. What does the database do for `WHERE isbn = ?`, and what changes when you add an index on `isbn`?"',
        level4:
          '"With no index it reads every row and compares the ISBN, a full table scan, so the cost grows in step with the table. An index on isbn is a separate structure, kept sorted by ISBN, whose entries each hold an ISBN and the location of its row. The lookup searches that sorted structure, which takes O(log n) steps instead of n, finds the entry, and follows the location to read the one row. The index holds only the indexed column, so the other columns still come from the table. If ISBNs were not unique, the entry would lead to several locations and each row would be read. I would use a B-tree rather than a hash index, because the hash finds one ISBN just as well but cannot serve a range or a sort if the queries later need one."',
        belowLevel4:
          'The player says an index "makes the table sorted" or "caches the rows", or cannot say what an index entry holds.',
        followUps: [
          {
            when: "The player says the index stores the rows in order.",
            ask: '"The table already has an index on `id`. Can the rows be stored in ISBN order as well? Then what does the ISBN index hold?"',
          },
        ],
      },
      {
        id: "b-tree-lookups",
        title: "B-tree lookups",
        statement: "Explain why a B-tree serves both equality and range lookups in O(log n).",
        opening:
          '"The index on `body_temp` is a B-tree. Walk me through how it answers `body_temp = 36.6` and `body_temp BETWEEN 35.2 AND 37.9`, and tell me how the cost grows with the table."',
        level4:
          '"For the equality, the search starts at the root and in each node picks the one pointer whose range holds 36.6, so it reads one node per level until it reaches a leaf. Each node holds hundreds of keys, so the depth is log base a few hundred of n, which is O(log n) and only three or four levels even for very large tables. For the range it does the same descent for 35.2, then walks along the linked leaves, reading keys in order until it passes 37.9, so the cost is O(log n) plus the number of matching entries. A hash index answers the equality in about one step, but it scatters neighbouring values, so it cannot serve the range or an ORDER BY at all. The edge case is a wide range: if most rows match, following each entry to its row can cost more than scanning the table."',
        belowLevel4:
          "The player describes a binary search over the whole table, says a range needs one lookup per value, or cannot say why a hash index fails on a range.",
      },
      {
        id: "index-costs",
        title: "What indexes cost",
        statement: "State what each index costs on writes and in storage.",
        opening:
          '"Your team wants an index on every column of a 22-column `trips` table that takes 6,500 inserts a second. What does that cost?"',
        level4:
          '"Every insert writes the row and one entry into every index, so 22 indexes turn 6,500 row writes a second into 143,000 index entries a second, each landing in a different tree, mostly on a different page. Deletes pay the same, and an update pays at least in every index whose columns it changes. Each index also takes disk space roughly in proportion to the rows times the key size, and it competes with the table for memory, so more reads miss the cache. Edge case: a unique index also adds a check on every insert, which is a cost worth paying because it enforces a rule. I would index only the columns the frequent queries filter or sort on, and let a rare report scan."',
        belowLevel4:
          "The player says an index costs nothing once built, or names only disk space and forgets the write on every insert.",
      },
      {
        id: "composite-order",
        title: "Composite column order",
        statement: "Order the columns of a composite index and apply the leftmost-prefix rule.",
        opening:
          '"An index is on `(region, sku)`. Which of these can use it: `WHERE sku = ?`, `WHERE region = ?`, `WHERE region = ? AND sku = ?`? And when would you put `sku` first?"',
        level4:
          '"The index is sorted by region, and by sku only within each region. `WHERE region = ?` and the query on both can seek, because each uses a leading run of the columns. `WHERE sku = ?` cannot seek: one SKU\'s entries are spread across every region, so the database scans, unless it can skip-scan, one seek per region, which pays only when there are few regions. The order in the WHERE clause does not matter; the order in the index does. I would put sku first if most queries filter on sku alone, or if sku is the equality and region the range. Equality columns go before a range column, because after a range the later columns are no longer in one sorted run. The cost of getting it wrong is a second index, paid for on every write."',
        belowLevel4:
          "The player says the column order does not matter, or that the order of conditions in the WHERE clause must match the index.",
        followUps: [
          {
            when: "The player says `WHERE sku = ?` can use the index.",
            ask: '"Write out six entries of the index in its sorted order. Where do the entries for one SKU sit?"',
          },
        ],
      },
      {
        id: "choose-from-queries",
        title: "Indexes from queries",
        statement: "Choose indexes from the `WHERE` and `ORDER BY` of the real queries.",
        opening:
          '"Here are the two hottest queries on a `rides` table: `WHERE rider_id = ? ORDER BY requested_at DESC LIMIT 25`, and `WHERE driver_id = ? AND status = ?`. What indexes do you add?"',
        level4:
          '"I start from the queries and how often each runs, not from the columns. The first gets `(rider_id, requested_at)`: the equality column first, then the sort column, so one rider\'s rides come out newest first and the database reads 25 entries and stops, with no sort step. The second gets `(driver_id, status)`; both are equalities, so I put driver_id first because it is the more useful leading column if another query looks up by driver alone. That is two indexes, each paid on every insert, which this read-heavy table can afford. I would not index status alone, because a few statuses cover most rows and the index would barely narrow anything. The edge case is a function in the WHERE clause, such as `date(requested_at)`, which the index on the raw column cannot serve, so I would rewrite it as a range."',
        belowLevel4:
          "The player indexes every column a query mentions, ignores the `ORDER BY`, or never asks how often each query runs.",
      },
    ],
  },

  drills: [
    {
      id: "descend-the-tree",
      type: "trace",
      title: "Down a three-level B-tree",
      subskills: ["b-tree-lookups", "what-an-index-is"],
      prompt: [
        "A gym's `members` table has a B-tree index on `badge_no`. Its root holds the keys 40 and 80. The second level has three nodes: A holds 15 and 28, B holds 52 and 67, and C holds 91 and 105. The leaves, left to right, are L1: 3, 9, 12; L2: 15, 21, 26; L3: 28, 33, 37; L4: 40, 44, 49; L5: 52, 58, 63; L6: 67, 71, 76; L7: 80, 84, 88; L8: 91, 97, 102; L9: 105, 110, 118.",
        "Each node with two keys has three pointers: left for keys below the first key, middle for keys from the first key up to the second, right for keys from the second key up. A key equal to a separator goes right of it. Each leaf entry holds a badge number and the location of its row.",
        "For each step of the lookups below, choose the pointer the search follows and say why.",
      ],
      table: {
        promptLabel: "Step",
        columns: [
          {
            id: "pointer",
            label: "Pointer",
            marking: "choice",
            options: ["Left", "Middle", "Right"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`WHERE badge_no = 58`, at the root",
            cells: { pointer: "Middle", why: "58 is from 40 up to 80, so it goes to node B." },
          },
          {
            prompt: "`WHERE badge_no = 58`, at node B",
            cells: {
              pointer: "Middle",
              why: "58 is from 52 up to 67, so it goes to leaf L5, which holds 58 and the location of its row.",
            },
          },
          {
            prompt: "`WHERE badge_no = 30`, at the root",
            cells: { pointer: "Left", why: "30 is below 40, so it goes to node A." },
          },
          {
            prompt: "`WHERE badge_no = 30`, at node A",
            cells: {
              pointer: "Right",
              why: "30 is 28 or more, so it goes to L3. L3 holds 28, 33 and 37, so the search ends there without a match and never reads the table.",
            },
          },
          {
            prompt: "`WHERE badge_no = 80`, at the root",
            cells: {
              pointer: "Right",
              why: "80 equals the second key, and an equal key goes right.",
            },
          },
          {
            prompt: "`WHERE badge_no = 80`, at node C",
            cells: {
              pointer: "Left",
              why: "80 is below 91, so it goes to L7, whose first entry is 80.",
            },
          },
          {
            prompt: "`WHERE badge_no >= 100`, at node C, after the root sent it right",
            cells: {
              pointer: "Middle",
              why: "100 is from 91 up to 105, so the scan starts in L8, which holds 102, then follows the leaf links to the right.",
            },
          },
        ],
      },
    },
    {
      id: "count-the-reads",
      type: "trace",
      title: "Index nodes read and rows returned",
      subskills: ["b-tree-lookups"],
      prompt: [
        "A gym's `members` table has a B-tree index on `badge_no`, where each badge number appears once. Its root holds the keys 40 and 80. The second level has three nodes: A holds 15 and 28, B holds 52 and 67, and C holds 91 and 105. The leaves, left to right, are L1: 3, 9, 12; L2: 15, 21, 26; L3: 28, 33, 37; L4: 40, 44, 49; L5: 52, 58, 63; L6: 67, 71, 76; L7: 80, 84, 88; L8: 91, 97, 102; L9: 105, 110, 118.",
        "Each node with two keys has three pointers: left for keys below the first key, middle for keys from the first key up to the second, right for keys from the second key up. A key equal to a separator goes right of it.",
        "For each query, count the index nodes read, internal nodes and leaves together, and the rows returned. A range scan reads leaves left to right and stops at the first key past its end. Then say what the search did.",
      ],
      table: {
        promptLabel: "Query",
        columns: [
          { id: "nodes", label: "Index nodes read", marking: "exact" },
          { id: "rows", label: "Rows returned", marking: "exact" },
          { id: "path", label: "What the search did", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`WHERE badge_no = 58`",
            cells: {
              nodes: "3",
              rows: "1",
              path: "Root, B, L5, one node per level, then one read of the row.",
            },
            calc: { nodes: "1 + 1 + 1", rows: "len([58])" },
          },
          {
            prompt: "`WHERE badge_no = 30`",
            cells: {
              nodes: "3",
              rows: "0",
              path: "Root, A, L3. The leaf has no 30, so the table is never read.",
            },
            calc: { nodes: "1 + 1 + 1", rows: "len([])" },
          },
          {
            prompt: "`WHERE badge_no BETWEEN 44 AND 70`",
            cells: {
              nodes: "5",
              rows: "6",
              path: "Root and B down to L4, then along the leaf links through L5 to L6, stopping at 71.",
            },
            calc: { nodes: "2 + 3", rows: "len([44, 49, 52, 58, 63, 67])" },
          },
          {
            prompt: "`WHERE badge_no >= 100`",
            cells: {
              nodes: "4",
              rows: "4",
              path: "Root and C down to L8, then L9, the last leaf: 102, 105, 110 and 118.",
            },
            calc: { nodes: "2 + 2", rows: "len([102, 105, 110, 118])" },
          },
          {
            prompt: "`WHERE badge_no < 10`",
            cells: {
              nodes: "3",
              rows: "2",
              path: "The leftmost pointer at each level leads to L1. 3 and 9 match, and 12 stops the scan.",
            },
            calc: { nodes: "2 + 1", rows: "len([3, 9])" },
          },
          {
            prompt: "`ORDER BY badge_no LIMIT 5`",
            cells: {
              nodes: "4",
              rows: "5",
              path: "Down the leftmost pointers to L1, then L2, and stop after five entries. The leaves are already in order, so nothing is sorted.",
            },
            calc: { nodes: "2 + 2", rows: "len([3, 9, 12, 15, 21])" },
          },
        ],
      },
    },
    {
      id: "how-deep",
      type: "predict",
      title: "How deep the tree grows",
      subskills: ["b-tree-lookups"],
      prompt: [
        "Every node of an index holds up to 100 entries and is full: a leaf holds 100 keys, and an internal node holds 100 pointers. Each table page holds 100 rows.",
        "For each table size, give the number of index levels an equality lookup reads, and the number of pages a full table scan reads. Watch how each number grows as the table grows.",
      ],
      table: {
        promptLabel: "Rows in the table",
        columns: [
          { id: "levels", label: "Index levels", marking: "exact" },
          { id: "scan", label: "Pages in a full scan", marking: "exact" },
        ],
        rows: [
          {
            prompt: "5,000",
            cells: { levels: "2", scan: "50" },
            calc: {
              levels: "min(h for h in range(1, 10) if 100 ** h >= 5_000)",
              scan: "5_000 / 100",
            },
          },
          {
            prompt: "800,000",
            cells: { levels: "3", scan: "8,000" },
            calc: {
              levels: "min(h for h in range(1, 10) if 100 ** h >= 800_000)",
              scan: "800_000 / 100",
            },
          },
          {
            prompt: "80 million",
            cells: { levels: "4", scan: "800,000" },
            calc: {
              levels: "min(h for h in range(1, 10) if 100 ** h >= 80_000_000)",
              scan: "80_000_000 / 100",
            },
          },
          {
            prompt: "3 billion",
            cells: { levels: "5", scan: "30,000,000" },
            calc: {
              levels: "min(h for h in range(1, 10) if 100 ** h >= 3_000_000_000)",
              scan: "3_000_000_000 / 100",
            },
          },
        ],
      },
    },
    {
      id: "hash-or-btree",
      type: "predict",
      title: "A hash index or a B-tree",
      subskills: ["b-tree-lookups"],
      prompt: [
        "A weather station's `readings` table has two indexes on `taken_at`: a hash index and a B-tree.",
        "For each query, say whether each index can serve it, and why.",
      ],
      table: {
        promptLabel: "Query",
        columns: [
          { id: "hash", label: "Hash index", marking: "choice", options: ["Yes", "No"] },
          { id: "btree", label: "B-tree", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`WHERE taken_at = '2026-06-01 12:00'`",
            cells: {
              hash: "Yes",
              btree: "Yes",
              why: "An exact match: the hash finds its bucket, and the B-tree descends to its leaf.",
            },
          },
          {
            prompt: "`WHERE taken_at BETWEEN '2026-06-01' AND '2026-06-07'`",
            cells: {
              hash: "No",
              btree: "Yes",
              why: "A hash scatters neighbouring times across buckets. The B-tree finds the first time and reads along the leaves.",
            },
          },
          {
            prompt: "`ORDER BY taken_at DESC LIMIT 10`",
            cells: {
              hash: "No",
              btree: "Yes",
              why: "A hash keeps no order. The B-tree reads the last ten entries of its rightmost leaves.",
            },
          },
          {
            prompt: "`WHERE taken_at > '2026-11-30'`",
            cells: {
              hash: "No",
              btree: "Yes",
              why: "An open range is still a range: start at the first time past the bound and read to the end.",
            },
          },
          {
            prompt: "`SELECT min(taken_at) FROM readings`",
            cells: {
              hash: "No",
              btree: "Yes",
              why: "The smallest key is the first entry of the leftmost leaf. A hash would have to look at every bucket.",
            },
          },
        ],
      },
    },
    {
      id: "build-the-index",
      type: "predict",
      title: "Write out an index by hand",
      subskills: ["what-an-index-is", "index-costs"],
      prompt: [
        "A vet's `pets` table has six rows. Each row's location is its page and slot, so 2.3 is page 2, slot 3. The rows are (1.1, id 1, Rex), (1.2, id 2, Bella), (1.3, id 3, Max), (2.1, id 4, Coco), (2.2, id 5, Max), (2.3, id 6, Alfie).",
        "Someone runs `CREATE INDEX ON pets (name)`. Write the index's entries in order, then answer the last three rows.",
      ],
      table: {
        promptLabel: "Question",
        columns: [{ id: "answer", label: "Answer", marking: "judged" }],
        rows: [
          { prompt: "First entry", cells: { answer: "Alfie, 2.3" } },
          { prompt: "Second entry", cells: { answer: "Bella, 1.2" } },
          { prompt: "Third entry", cells: { answer: "Coco, 2.1" } },
          {
            prompt: "Fourth and fifth entries",
            cells: {
              answer:
                "Max, 1.3 and Max, 2.2. Both stay, side by side: the index keeps one entry per row, not one per name.",
            },
          },
          { prompt: "Sixth entry", cells: { answer: "Rex, 1.1" } },
          {
            prompt:
              "`SELECT * FROM pets WHERE name = 'Max'`: what does the index give, and what happens next?",
            cells: {
              answer:
                "Two locations, 1.3 and 2.2. The database then reads those two rows from the table to get the other columns.",
            },
          },
          {
            prompt: "A new row (3.1, id 7, Daisy) is inserted. What changes in the index?",
            cells: {
              answer:
                "A new entry, Daisy, 3.1, goes between Coco and the first Max. The table only gained a row at its end, but the index had to find the right place for it.",
            },
          },
          {
            prompt: "`UPDATE pets SET name = 'Zara' WHERE id = 1`. What changes in the index?",
            cells: {
              answer:
                "The entry for Rex goes, and an entry for Zara is added at the end. Changing an indexed column moves its entry.",
            },
          },
        ],
      },
    },
    {
      id: "leftmost-prefix",
      type: "predict",
      title: "Which queries a composite index serves",
      subskills: ["composite-order"],
      prompt: [
        "A help desk's `tickets` table has one composite B-tree index on `(team_id, status, opened_at)`, and no other index apart from the primary key.",
        "For each query, say whether the database can seek on this index, that is, jump to a narrow part of it instead of reading all of it, and which of its columns narrow the search.",
      ],
      table: {
        promptLabel: "Query",
        columns: [
          { id: "seek", label: "Can seek", marking: "choice", options: ["Yes", "No"] },
          { id: "columns", label: "Columns that narrow it", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`WHERE team_id = 7 AND status = 'open'`",
            cells: {
              seek: "Yes",
              columns: "`team_id` and `status`, a leading run of two columns.",
            },
          },
          {
            prompt: "`WHERE status = 'open' AND team_id = 7`",
            cells: {
              seek: "Yes",
              columns:
                "The same two. The order of conditions in the `WHERE` clause does not matter, only the order of columns in the index.",
            },
          },
          {
            prompt: "`WHERE team_id = 7 AND status = 'open' AND opened_at >= '2026-03-01'`",
            cells: {
              seek: "Yes",
              columns: "All three: two equalities, then a range on the last column.",
            },
          },
          {
            prompt: "`WHERE status = 'open'`",
            cells: {
              seek: "No",
              columns:
                "None. Open tickets are spread across every team, so there is no leading run to jump to. Some databases, SQLite among them, can skip-scan, one short seek per team, which pays only when there are few teams.",
            },
          },
          {
            prompt: "`WHERE team_id = 7 AND opened_at > '2026-03-01'`",
            cells: {
              seek: "Yes",
              columns:
                "Only `team_id`. `status` is skipped, so team 7's entries are sorted by status first and the dates are not in one run. The date is checked on each of team 7's entries.",
            },
          },
          {
            prompt: "`WHERE team_id = 7 AND status = 'open' ORDER BY opened_at DESC LIMIT 20`",
            cells: {
              seek: "Yes",
              columns:
                "All three. The equalities fix the first two columns, so the entries come out in `opened_at` order, and the database reads 20 from the end with no sort.",
            },
          },
          {
            prompt: "`WHERE team_id = 7 ORDER BY opened_at LIMIT 20`",
            cells: {
              seek: "Yes",
              columns:
                "Only `team_id`. With `status` free, team 7's entries are not in date order, so every one of them is read and sorted before 20 are returned.",
            },
          },
          {
            prompt: "`WHERE opened_at >= '2026-03-01'`",
            cells: {
              seek: "No",
              columns: "None. Dates are sorted only inside each team and status.",
            },
          },
        ],
      },
    },
    {
      id: "column-order",
      type: "implement",
      title: "Put the columns in order",
      subskills: ["composite-order"],
      prompt: [
        "A vet clinic's `appointments` table has the columns `id`, `clinic_id`, `vet_id`, `room_id`, `owner_id`, `species` and `starts_at`.",
        "For each query, or pair of queries, write the one composite index that serves it best, with its columns in order, and say why that order.",
      ],
      answer: {
        promptLabel: "Query",
        columns: [
          { id: "index", label: "Index", marking: "judged" },
          { id: "why", label: "Why this order", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`WHERE clinic_id = ? AND starts_at BETWEEN ? AND ?`",
            cells: {
              index: "`(clinic_id, starts_at)`",
              why: "Equality first. One clinic's entries then sit together in time order, so the range is one run. With `starts_at` first, the run for those dates holds every clinic's appointments.",
            },
          },
          {
            prompt: "`WHERE starts_at >= ? AND vet_id = ?`",
            cells: {
              index: "`(vet_id, starts_at)`",
              why: "The order of conditions in the `WHERE` clause does not matter. The equality column goes before the range column.",
            },
          },
          {
            prompt: "`WHERE room_id = ? ORDER BY starts_at DESC LIMIT 10`",
            cells: {
              index: "`(room_id, starts_at)`",
              why: "One room's entries come out already in time order, so the database reads ten from the end and stops, with no sort.",
            },
          },
          {
            prompt: "`WHERE owner_id = ?`, and also `WHERE owner_id = ? AND species = ?`",
            cells: {
              index: "`(owner_id, species)`",
              why: "One index serves both, because the first query uses its leading column alone. Two indexes would double the write cost for nothing.",
            },
          },
          {
            prompt: "`WHERE species = ? AND vet_id = ?`",
            cells: {
              index: "`(vet_id, species)`, though either order serves this query",
              why: "Both are equalities, so either order narrows to the same run. Lead with `vet_id` because a vet's own queries can then use it, and a species alone narrows little.",
            },
          },
        ],
      },
      markingNotes: [
        "A range column placed before an equality column fails the row, unless the player says why the range is the more common filter on its own.",
        "In the last row `(species, vet_id)` is accepted if the player says what other query it would serve.",
        "Two single-column indexes in place of one composite are marked down: each narrows only one column, so the database either uses one and filters the rows it finds, or scans both and intersects the results, while one composite index seeks straight to the matching rows.",
      ],
    },
    {
      id: "propose-indexes",
      type: "implement",
      title: "Indexes for a parcel tracker",
      subskills: ["choose-from-queries", "index-costs", "composite-order"],
      prompt: [
        "A courier's `parcels` table has 40 million rows and a primary key on `id`, and no other index. About 2 million parcels are inserted a day, and each changes status about four times.",
        "For each query, say which index you add, if any, and which queries it serves.",
      ],
      answer: {
        promptLabel: "Query and how often it runs",
        columns: [
          { id: "index", label: "Index to add", marking: "judged" },
          { id: "serves", label: "What it serves, or why none", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The tracking page, 3,000 times a minute: `WHERE tracking_code = ?`",
            cells: {
              index: "A unique index on `tracking_code`.",
              serves:
                "This query, with a seek to one entry. Unique also stops two parcels sharing a code.",
            },
          },
          {
            prompt:
              "The driver app, 500 times a minute: `WHERE depot_id = ? AND status = 'waiting' ORDER BY created_at LIMIT 100`",
            cells: {
              index: "`(depot_id, status, created_at)`",
              serves:
                "This query in full, with no sort step. Its `depot_id` prefix also narrows the daily report below.",
            },
          },
          {
            prompt: "A daily report, once a day: `WHERE depot_id = ? AND created_at >= ?`",
            cells: {
              index: "None.",
              serves:
                "The driver-app index narrows it to one depot, and a once-a-day report can check the dates on those entries. A new index would cost a write on 2 million inserts a day to speed up one query.",
            },
          },
          {
            prompt:
              "A status change, about 8 million times a day: `UPDATE parcels SET status = ? WHERE id = ?`",
            cells: {
              index: "None.",
              serves:
                "The primary key finds the row. Each change also moves the parcel's entry in the driver-app index, because `status` is one of its columns: a cost to state, not a reason to drop it.",
            },
          },
          {
            prompt: "A monthly audit: `WHERE weight_grams > 30000`",
            cells: {
              index: "None.",
              serves:
                "A once-a-month batch can scan the table. An index would be paid for on every insert all month for one query.",
            },
          },
          {
            prompt: "The support desk, about 50 times a day: `WHERE recipient_email = ?`",
            cells: {
              index: "An index on `recipient_email`.",
              serves:
                "Without it, each search scans 40 million rows while a customer waits on the phone. One more entry per insert is small next to that.",
            },
          },
        ],
      },
      markingNotes: [
        "An index on `status` alone fails its row: a few statuses cover most rows, so it barely narrows anything.",
        "For the daily report, `(depot_id, created_at)` is accepted if the player states the extra write per insert and says why the report needs it.",
        "For the support desk, None is accepted only if the player names how the search will be done instead, such as through a separate support tool.",
        "A player who indexes every column in the queries without weighing how often each runs is below level 4 on choosing indexes.",
      ],
    },
    {
      id: "cost-of-every-column",
      type: "predict",
      title: "The bill for indexing everything",
      subskills: ["index-costs"],
      prompt: [
        "A holiday-rental `listings` table has 12 columns, holds 50 million rows, and takes 3,000 inserts a second. Assume each index entry takes 40 bytes on disk.",
        "Give each number, then say what it means for the database.",
      ],
      table: {
        promptLabel: "Quantity",
        columns: [
          { id: "value", label: "Value", marking: "exact" },
          { id: "meaning", label: "What it means", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Index entries written per second, with only the primary key",
            cells: {
              value: "3,000",
              meaning: "One index entry per row written, in one tree.",
            },
            calc: { value: "3_000 * 1" },
          },
          {
            prompt: "Index entries written per second, with every column indexed",
            cells: {
              value: "36,000",
              meaning:
                "12 times the index writes, each into a different tree and mostly onto a different page, so inserts slow down and the disk does far more work.",
            },
            calc: { value: "3_000 * 12", meaning: "36_000 / 3_000" },
          },
          {
            prompt: "Disk taken by one single-column index, in GB",
            cells: {
              value: "2",
              meaning: "Small on its own, but it is read through memory like the table.",
            },
            calc: { value: "50_000_000 * 40 / 1e9" },
          },
          {
            prompt: "Disk taken by all twelve indexes, in GB",
            cells: {
              value: "24",
              meaning:
                "The indexes now compete with the table for memory, so more reads of both go to disk, and backups and replicas grow too.",
            },
            calc: { value: "50_000_000 * 40 * 12 / 1e9" },
          },
        ],
      },
    },
    {
      id: "does-it-help",
      type: "predict",
      title: "An index that is there but does not help",
      subskills: ["choose-from-queries", "what-an-index-is"],
      prompt: [
        "A `users` table has 4 million rows and B-tree indexes on `email`, `name`, `is_active` and `created_at`. 95 percent of users are active. Accounts have been created steadily over five years, and it is now mid-December 2026.",
        "For each query, say whether its index helps, and why.",
      ],
      table: {
        promptLabel: "Query",
        columns: [
          { id: "helps", label: "Index helps", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`WHERE email = 'kai@example.com'`",
            cells: { helps: "Yes", why: "An exact match on the indexed value: one seek." },
          },
          {
            prompt: "`WHERE lower(email) = 'kai@example.com'`",
            cells: {
              helps: "No",
              why: "The index is sorted by `email` as stored, not by `lower(email)`. Fix it with an index on `lower(email)`, or store emails in lower case.",
            },
          },
          {
            prompt: "`WHERE name LIKE '%son'`",
            cells: {
              helps: "No",
              why: "Names ending in son are spread through the whole sorted order, so there is no run to jump to.",
            },
          },
          {
            prompt: "`WHERE is_active = true`",
            cells: {
              helps: "No",
              why: "Almost every row matches. Following the index to 95 percent of the rows is no cheaper than reading the table straight through.",
            },
          },
          {
            prompt: "`WHERE created_at >= '2026-12-01'`",
            cells: {
              helps: "Yes",
              why: "A thin slice at the end of the sorted order: a seek, then a short walk along the leaves.",
            },
          },
          {
            prompt: "`ORDER BY created_at DESC LIMIT 20`",
            cells: {
              helps: "Yes",
              why: "The last 20 entries are the answer, already in order, so nothing is sorted.",
            },
          },
        ],
      },
    },
    {
      id: "is-it-an-index",
      type: "trigger",
      title: "Is a slow query an indexing problem?",
      subskills: ["choose-from-queries", "what-an-index-is"],
      prompt: [
        "Each statement is shown without a label.",
        "Say whether an index is the fix, and if not, what is. Name the words that decided it.",
      ],
      statements: [
        {
          text: "Opening a customer's profile page takes four seconds, and the page shows one row. Nothing else is running: the query is slow on its own.",
          answer: "An index on the column the page looks up by",
          subconcept: "system-design.storage-fundamentals.database-indexing",
          why: '"The query is slow" for one row out of many: the database is most likely reading the whole table to find it.',
        },
        {
          text: "The query plan for the login query shows a full table scan of the users table, which has 6 million rows.",
          answer: "An index on the login column",
          subconcept: "system-design.storage-fundamentals.database-indexing",
          why: '"Full table scan" to find one user: an index turns it into a seek.',
        },
        {
          text: "Support staff look up an order by the phone number on it, and each search takes several seconds.",
          answer: "An index on the phone number",
          subconcept: "system-design.storage-fundamentals.database-indexing",
          why: '"Look up an order by the phone number" filters on a column with no index behind it.',
        },
        {
          text: "The shop's cheapest-first page shows 50 products sorted by price, and it gets slower each month as the catalogue grows.",
          answer: "An index on price, so the first 50 are read off the start",
          subconcept: "system-design.storage-fundamentals.database-indexing",
          why: '"Sorted by" with a limit, and a cost that grows with the table: the database sorts every product each time.',
        },
        {
          text: "Accountants pull every invoice issued between two dates, and the report gets slower every month.",
          answer: "A B-tree index on the issue date",
          subconcept: "system-design.storage-fundamentals.database-indexing",
          why: '"Between two dates" is a range, which a B-tree serves with one seek and a walk along the leaves.',
        },
        {
          text: "The nightly export writes every row of the orders table to a file. The query is slow, and the export takes 20 minutes.",
          answer: "Not an indexing problem: the query needs every row",
          subconcept: "system-design.storage-fundamentals.database-indexing",
          why: "An index helps a query find a few rows. When the query wants all of them, reading the table straight through is already the cheapest way.",
        },
        {
          text: "Each query for the home page's featured products takes 2 ms, but the same data is requested again and again, 30,000 times a second, and the database is at full CPU.",
          answer: "Not an index: a cache",
          subconcept: "system-design.core-concepts.caching",
          why: '"The same data is requested again and again": each query is already fast, and the load comes from repeating it, which SD-D2.1 covers.',
        },
        {
          text: "Shoppers type a few words, such as blue linen shirt, and expect every product whose description holds them in any order. They need to search by text, and the `LIKE` query is slow.",
          answer: "Not a B-tree index: a search index",
          subconcept: "system-design.storage-fundamentals.data-model-options",
          why: '"Search by text": words in the middle of a description are scattered through any sorted order, which SD-P4.2 covers.',
        },
        {
          text: "Every lookup on the events table is already fast, but the table grows by 3 TB a month and will soon be too much data for one machine.",
          answer: "Not an index: sharding",
          subconcept: "system-design.core-concepts.sharding",
          why: '"Too much data for one machine": the problem is size, not finding rows, which SD-D2.3 covers.',
        },
        {
          text: "Exporting a club's attendance history to a spreadsheet spends 50 seconds formatting cells, though its queries take 30 ms in total. It takes too long to do in the request, and the request times out.",
          answer: "Not an index: a queue and a background worker",
          subconcept: "system-design.building-blocks.queues-and-streams",
          why: '"Takes too long to do in the request", and the time is in the formatting, not the queries, which SD-D3.2 covers.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "index", type: "tree" },
      { id: "table", type: "mapping" },
    ],
    presets: [
      {
        id: "A",
        label: "Look up Okafor through the index",
        steps: [
          {
            caption:
              "The index on surname sits above the patients table. The table is stored in id order, three rows to a page, and 3.1 means page 3, slot 1.",
            views: [surnameIndex(), table()],
          },
          {
            caption: "The search for Okafor starts at the root, which holds one key, Kaur.",
            views: [surnameIndex({ r: "active" }), table()],
          },
          {
            caption: "Okafor sorts after Kaur, so the search follows the right pointer.",
            ask: {
              kind: "choice",
              prompt: "Which pointer does the search follow from the root?",
              options: ["Left", "Right"],
              answer: "Right",
            },
            views: [surnameIndex({ r: "done", i2: "active" }), table()],
          },
          {
            caption: "Okafor sorts from Novak up to Silva, so the middle pointer leads to a leaf.",
            ask: {
              kind: "value",
              prompt: "Which leaf will the search reach?",
              answer: "The leaf that starts with Novak.",
            },
            views: [surnameIndex({ r: "done", i2: "done", l5: "found" }), table()],
          },
          {
            caption: "The leaf holds the entry Okafor 3.1, so one read of page 3 fetches the row.",
            ask: {
              kind: "value",
              prompt: "How many index nodes has the search read before it touches the table?",
              answer: "Three, one per level.",
            },
            views: [surnameIndex({ r: "done", i2: "done", l5: "found" }), table([6])],
          },
        ],
        switches: [
          {
            id: "no-index",
            label: "Drop the index on surname",
            steps: [
              {
                caption:
                  "With no index on surname, the only way to find Okafor is to read the table page by page.",
                views: [noIndex, table()],
              },
              {
                caption: "Page 1 holds Price, Chen and Mensah. No match.",
                views: [noIndex, table(page(1))],
              },
              {
                caption: "Page 2 holds Gray, Walsh and Evans. No match.",
                views: [noIndex, table(page(2))],
              },
              {
                caption: "Page 3 holds Okafor.",
                views: [noIndex, table(page(3))],
              },
              {
                caption: "Page 4 is read too.",
                ask: {
                  kind: "value",
                  prompt: "Okafor has been found. Why does the scan go on?",
                  answer:
                    "Nothing says surnames are unique, so another Okafor could sit on any later page.",
                },
                views: [noIndex, table(page(4))],
              },
              {
                caption: "Page 5 holds no Okafor.",
                views: [noIndex, table(page(5))],
              },
              {
                caption:
                  "Page 6 is the last. Six pages were read to return one row: a full table scan, which grows with the table.",
                views: [noIndex, table(page(6))],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Surnames from Evans to Hughes",
        steps: [
          {
            caption: "The query asks for every patient whose surname runs from Evans to Hughes.",
            views: [surnameIndex(), table()],
          },
          {
            caption: "The search starts at the root.",
            views: [surnameIndex({ r: "active" }), table()],
          },
          {
            caption: "Evans sorts before Kaur, so the search goes left.",
            views: [surnameIndex({ r: "done", i1: "active" }), table()],
          },
          {
            caption: "Evans sorts from Diaz up to Gray, so the middle pointer leads to a leaf.",
            ask: {
              kind: "value",
              prompt: "Which leaf holds the first surname in the range?",
              answer: "The leaf that starts with Diaz.",
            },
            views: [surnameIndex({ r: "done", i1: "done", l2: "active" }), table()],
          },
          {
            caption: "Diaz is before the range. Evans matches, and its row is fetched from 2.3.",
            views: [surnameIndex({ r: "done", i1: "done", l2: "active" }), table([5])],
          },
          {
            caption: "Frost matches, and its row is fetched from 5.2.",
            views: [surnameIndex({ r: "done", i1: "done", l2: "active" }), table([5, 13])],
          },
          {
            caption: "The leaf is finished, so the scan follows its link to the next leaf.",
            ask: {
              kind: "choice",
              prompt: "How does the scan reach Gray?",
              options: ["It climbs back up to the root", "It follows the leaf's link sideways"],
              answer: "It follows the leaf's link sideways",
            },
            views: [
              surnameIndex({ r: "done", i1: "done", l2: "done", l3: "active" }),
              table([5, 13]),
            ],
          },
          {
            caption: "Gray matches, and its row is fetched from 2.1.",
            views: [
              surnameIndex({ r: "done", i1: "done", l2: "done", l3: "active" }),
              table([5, 13, 3]),
            ],
          },
          {
            caption: "Hughes matches, and its row is fetched from 4.1.",
            views: [
              surnameIndex({ r: "done", i1: "done", l2: "done", l3: "active" }),
              table([5, 13, 3, 9]),
            ],
          },
          {
            caption: "Ito sorts after Hughes, so the scan stops with four rows.",
            ask: {
              kind: "value",
              prompt: "Were the four rows next to each other in the table?",
              answer:
                "No. They came from pages 2, 5, 2 and 4, because the table is in id order and only the index is in surname order.",
            },
            views: [
              surnameIndex({ r: "done", i1: "done", l2: "done", l3: "done" }),
              table([5, 13, 3, 9]),
            ],
          },
        ],
      },
      {
        id: "C",
        label: "Insert Hart: the index pays too",
        steps: [
          {
            caption: "A new patient, Hart, is registered. Each leaf has room for four entries.",
            views: [surnameIndex(), table()],
          },
          {
            caption: "The row goes at the end of the table, on page 7.",
            views: [surnameIndex(), table([18], true)],
          },
          {
            caption:
              "The index must hold Hart too, so the database searches for its place, starting at the root.",
            views: [surnameIndex({ r: "active" }), table([18], true)],
          },
          {
            caption: "Hart sorts before Kaur, so the search goes left.",
            views: [surnameIndex({ r: "done", i1: "active" }), table([18], true)],
          },
          {
            caption:
              "Hart sorts after Gray, so the right pointer leads to the leaf that starts with Gray.",
            views: [surnameIndex({ r: "done", i1: "done", l3: "active" }), table([18], true)],
          },
          {
            caption: "The entry Hart 7.1 goes in between Gray and Hughes.",
            ask: {
              kind: "value",
              prompt: "What would happen if this leaf already held four entries?",
              answer:
                "It would split into two leaves and pass a key up to its parent: more writes for the same insert.",
            },
            views: [surnameIndex({ r: "done", i1: "done", l3: "found" }, true), table([18], true)],
          },
        ],
      },
    ],
  },

  questions: {
    multipleChoice: [
      {
        id: "what-an-entry-holds",
        subskill: "what-an-index-is",
        question: "What does one entry of a B-tree index on `customers.surname` hold?",
        options: [
          { correct: true, text: "A surname and the location of its row." },
          {
            correct: false,
            text: "The whole customer row, so the table is no longer needed.",
            wrongIdea: "An index is a second copy of the table in another order.",
          },
          {
            correct: false,
            text: "A note telling the database to sort the table by surname before each query.",
            wrongIdea: "An index sorts the table at query time.",
          },
          {
            correct: false,
            text: "A list of every query that has used the surname column.",
            wrongIdea: "An index is a record of past queries, like a cache.",
          },
        ],
      },
      {
        id: "word-in-the-middle",
        subskill: "what-an-index-is",
        question:
          "A `tickets.notes` column has a B-tree index. A query asks `WHERE notes LIKE '%refund%'`. What happens?",
        options: [
          {
            correct: false,
            text: "The index finds the rows at once, because the query names the indexed column.",
            wrongIdea: "An index speeds up every query.",
          },
          {
            correct: true,
            text: "The index does not help: notes holding refund are spread through the whole sorted order, so the rows are read one by one.",
          },
          {
            correct: false,
            text: "The index helps a little on every query, so it is still worth keeping for this one.",
            wrongIdea: "An index speeds up every query.",
          },
          {
            correct: false,
            text: "The database refuses the query until the index is dropped.",
            wrongIdea: "An index limits which queries may run.",
          },
        ],
      },
      {
        id: "range-on-a-hash",
        subskill: "b-tree-lookups",
        question:
          "Why can a B-tree on `price` answer `WHERE price BETWEEN 120 AND 180`, while a hash index on `price` cannot?",
        options: [
          {
            correct: true,
            text: "The B-tree keeps prices in order with linked leaves, so it finds 120 and reads along until it passes 180. A hash scatters neighbouring prices.",
          },
          {
            correct: false,
            text: "The hash index can, only more slowly, because any index speeds up a query on its column.",
            wrongIdea: "An index speeds up every query.",
          },
          {
            correct: false,
            text: "Neither can: a range always reads the whole table.",
            wrongIdea: "Indexes serve only exact matches.",
          },
          {
            correct: false,
            text: "The B-tree looks up each price from 120 to 180 one at a time.",
            wrongIdea: "A range is answered as many separate lookups.",
          },
        ],
      },
      {
        id: "levels-for-a-big-table",
        subskill: "b-tree-lookups",
        question:
          "Each node of a B-tree index holds up to 250 entries and is full. The table has 400 million rows. About how many index levels does one equality lookup read?",
        options: [
          { correct: true, text: "4" },
          {
            correct: false,
            text: "About 1.6 million, one per page of entries",
            wrongIdea: "A lookup reads the index from end to end, like a scan.",
          },
          {
            correct: false,
            text: "About 29, as in a binary search over the rows",
            wrongIdea: "A B-tree node holds one key, like a binary search tree.",
          },
          {
            correct: false,
            text: "1, because the index is in memory",
            wrongIdea: "An index lookup costs nothing.",
          },
        ],
      },
      {
        id: "what-an-insert-writes",
        subskill: "index-costs",
        question: "A table has five indexes, counting the primary key. What does one insert write?",
        options: [
          { correct: true, text: "The row, and one entry in each of the five indexes." },
          {
            correct: false,
            text: "Only the row; the indexes are rebuilt overnight.",
            wrongIdea: "An index costs nothing on writes.",
          },
          {
            correct: false,
            text: "The row and the primary key entry; other indexes are touched only when read.",
            wrongIdea: "An index costs nothing on writes.",
          },
          {
            correct: false,
            text: "One entry in the most selective index, which stands for the rest.",
            wrongIdea: "Indexes share one structure.",
          },
        ],
      },
      {
        id: "why-not-every-column",
        subskill: "index-costs",
        question: "Which is a real reason not to index every column of a table?",
        options: [
          {
            correct: false,
            text: "There is none: more indexes make every query faster.",
            wrongIdea: "An index speeds up every query.",
          },
          {
            correct: true,
            text: "Each index adds a write to every insert and takes disk space and memory.",
          },
          {
            correct: false,
            text: "Indexes cost something only while they are being built.",
            wrongIdea: "An index costs nothing on writes.",
          },
          {
            correct: false,
            text: "A table may have only one index.",
            wrongIdea: "Confuses an index with the one physical order of the table.",
          },
        ],
      },
      {
        id: "sensor-table",
        subskill: "index-costs",
        question:
          "A sensor table takes 40,000 inserts a second and is read once a day by a batch job that sums yesterday's readings. Which plan fits best?",
        options: [
          {
            correct: false,
            text: "Index every column, since the reads should be as fast as possible and an index costs nothing on writes.",
            wrongIdea: "An index costs nothing on writes.",
          },
          {
            correct: true,
            text: "The primary key and at most one index on the time column, so each insert pays for little and the batch reads one day's range.",
          },
          {
            correct: false,
            text: "Index every column the batch job names, because an index speeds up every query.",
            wrongIdea: "An index speeds up every query.",
          },
          {
            correct: false,
            text: "No primary key and no index, since any index slows inserts.",
            wrongIdea: "Drops the key that keeps rows unique to save a write.",
          },
        ],
      },
      {
        id: "cannot-seek",
        subskill: "composite-order",
        question: "There is an index on `(city, street)`. Which query cannot seek on it?",
        options: [
          {
            correct: false,
            text: "`WHERE city = ?`",
            wrongIdea: "An index serves only queries that name all its columns.",
          },
          { correct: true, text: "`WHERE street = ?`" },
          {
            correct: false,
            text: "`WHERE street = ? AND city = ?`",
            wrongIdea: "The conditions in the WHERE clause must be in index order.",
          },
          {
            correct: false,
            text: "`WHERE city = ? ORDER BY street`",
            wrongIdea: "An index cannot also give the sort order.",
          },
        ],
      },
      {
        id: "warehouse-range",
        subskill: "composite-order",
        question:
          "A frequent query is `WHERE warehouse = ? AND shipped_on BETWEEN ? AND ?`. Which index fits it best?",
        options: [
          { correct: true, text: "`(warehouse, shipped_on)`" },
          {
            correct: false,
            text: "`(shipped_on, warehouse)`, because the column order of a composite index does not matter",
            wrongIdea: "The column order of a composite index does not matter.",
          },
          {
            correct: false,
            text: "Two indexes, one on `warehouse` and one on `shipped_on`, which together do the same job",
            wrongIdea: "Two single-column indexes equal one composite.",
          },
          {
            correct: false,
            text: "`(shipped_on)` alone, since a range needs an index of its own",
            wrongIdea: "Ignores the equality column that narrows the search most.",
          },
        ],
      },
      {
        id: "first-name-search",
        subskill: "composite-order",
        question:
          "A team has an index on `(last_name, first_name)` and now needs to search by `first_name` alone. What do you tell them?",
        options: [
          {
            correct: false,
            text: "It works already: the index contains `first_name`, and the column order does not matter.",
            wrongIdea: "The column order of a composite index does not matter.",
          },
          {
            correct: false,
            text: "Swap it to `(first_name, last_name)`; nothing else changes.",
            wrongIdea:
              "The column order of a composite index does not matter, so the swapped index still serves last-name lookups.",
          },
          {
            correct: true,
            text: "Add an index that leads with `first_name`, because the existing one spreads each first name across every last name.",
          },
          {
            correct: false,
            text: "Put `first_name` first in the WHERE clause.",
            wrongIdea: "The conditions in the WHERE clause must be in index order.",
          },
        ],
      },
      {
        id: "posts-index",
        subskill: "choose-from-queries",
        question:
          "A `posts` table serves the home page with `WHERE author_id = ? ORDER BY created_at DESC LIMIT 20` thousands of times a minute, and an admin page that filters on `word_count` once a week. Which index do you add?",
        options: [
          { correct: true, text: "`(author_id, created_at)`" },
          {
            correct: false,
            text: "One on `word_count` as well, because every filtered column should be indexed",
            wrongIdea: "An index speeds up every query, so every filtered column earns one.",
          },
          {
            correct: false,
            text: "One on every column, so whatever runs next is fast",
            wrongIdea: "An index speeds up every query.",
          },
          {
            correct: false,
            text: "`(created_at)` alone, because the sort is the slow part",
            wrongIdea: "Looks at the ORDER BY and ignores the WHERE.",
          },
        ],
      },
      {
        id: "date-function",
        subskill: "choose-from-queries",
        question:
          "`WHERE date(created_at) = '2026-04-03'` is slow, though `created_at` has a B-tree index. What is the best fix?",
        options: [
          {
            correct: true,
            text: "Rewrite it as `created_at >= '2026-04-03' AND created_at < '2026-04-04'`, which the index can seek on.",
          },
          {
            correct: false,
            text: "Nothing in the query: an index speeds up every query on its column, so the slowness is elsewhere.",
            wrongIdea: "An index speeds up every query.",
          },
          {
            correct: false,
            text: "Add a second, identical index on `created_at`.",
            wrongIdea: "More copies of an index make it faster.",
          },
          {
            correct: false,
            text: "Index every column, since an index costs nothing on writes.",
            wrongIdea: "An index costs nothing on writes.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "index-plan",
        fields: [
          {
            id: "indexes",
            label: "Indexes",
            asks: "Each index you add, with its columns in order.",
            subskills: ["choose-from-queries", "composite-order"],
          },
          {
            id: "serves",
            label: "What each serves",
            asks: "For each index, the queries it serves and whether it narrows the search, gives the sort order, or both.",
            subskills: ["composite-order", "b-tree-lookups"],
          },
          {
            id: "left-out",
            label: "Left out",
            asks: "Any query you chose not to index, and why.",
            subskills: ["choose-from-queries", "index-costs"],
          },
          {
            id: "cost",
            label: "Cost",
            asks: "What your indexes cost on writes and in storage.",
            subskills: ["index-costs"],
          },
        ],
      },
      {
        id: "explain",
        fields: [
          {
            id: "answer",
            label: "Answer",
            asks: "Your answer in one or two sentences.",
            subskills: ["what-an-index-is", "composite-order", "index-costs"],
          },
          {
            id: "mechanism",
            label: "Why",
            asks: "The reason, in terms of how the index is laid out or what a write must do.",
            subskills: ["b-tree-lookups", "composite-order", "index-costs"],
          },
          {
            id: "example",
            label: "Example",
            asks: "A small concrete case: a few index entries, or numbers.",
            subskills: ["what-an-index-is", "composite-order", "index-costs"],
          },
          {
            id: "instead",
            label: "What to do instead",
            asks: "The index or change you would make instead, and its cost.",
            subskills: ["choose-from-queries", "index-costs"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "orders-table",
        form: "index-plan",
        prompt:
          "Propose indexes for four queries on an orders table and say which queries each one serves. The queries are: a customer's orders, newest first, shown on every visit to the account page; one order by its order number; a warehouse's unshipped orders, oldest first, polled every few seconds by the packing screens; and the total value of orders placed between two dates, run once a night.",
        judgeLooksFor: [
          "`(customer_id, created_at)`, equality before the sort column, serving the account page with no sort step.",
          "A unique index on the order number, unless it is already the primary key.",
          "`(warehouse_id, status, created_at)` or an equivalent that fixes the warehouse and status before the date.",
          "The nightly report left unindexed, or served by a date index only if the player weighs its write cost.",
          "The write cost of each index stated, with the reason the table can afford it.",
        ],
      },
      {
        id: "country-then-city",
        form: "explain",
        prompt: "Explain why an index on country then city does not help a query on city alone.",
        judgeLooksFor: [
          "The index is sorted by country first, and by city only within each country.",
          "One city's entries are spread across every country, so there is no single run to seek to.",
          "A short example of entries in index order showing the city scattered.",
          "The fix: an index that leads with city, or a skip scan where the database has one and countries are few.",
          "The cost of a second index on every write.",
        ],
      },
      {
        id: "every-column",
        form: "explain",
        prompt: "Give two reasons not to index every column.",
        judgeLooksFor: [
          "Two correct reasons, such as slower writes, storage and memory, or indexes no query would use.",
          "Indexes chosen from the real queries instead.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Which of your indexes does the most frequent query use, and how many index levels does it read?"',
    '"Which query did you leave without an index, and what does it cost to run as it is?"',
    '"Swap the columns of your composite index. Which query breaks?"',
    '"Writes double next month. Which index do you drop first, and why that one?"',
  ],
} satisfies SubconceptInput;
