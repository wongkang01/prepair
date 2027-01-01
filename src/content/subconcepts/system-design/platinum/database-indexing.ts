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
            prompt: "The same search, at the node the root sent it to",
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
            prompt: "The same search, at the node the root sent it to",
            cells: {
              pointer: "Right",
              why: "30 is 28 or more, so it goes to leaf L3.",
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
            prompt: "The same search, at the node the root sent it to",
            cells: {
              pointer: "Left",
              why: "80 is below 91, so it goes to L7, whose first entry is 80.",
            },
          },
          {
            prompt: "`WHERE badge_no >= 100`, at the node the root sent it to",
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
        "For each query, count the index nodes read, internal nodes and leaves together, and the rows returned. Then name those nodes in the order they are read. A range scan reads leaves left to right and stops at the first key past its end.",
      ],
      table: {
        promptLabel: "Query",
        columns: [
          { id: "nodes", label: "Index nodes read", marking: "exact" },
          { id: "rows", label: "Rows returned", marking: "exact" },
          { id: "path", label: "Those nodes, in order", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`WHERE badge_no = 71`",
            cells: { nodes: "3", rows: "1", path: "Root, B, L6." },
            calc: { nodes: "1 + 1 + 1", rows: "len([71])" },
          },
          {
            prompt: "`WHERE badge_no = 95`",
            cells: {
              nodes: "3",
              rows: "0",
              path: "Root, C, L8. The leaf has no 95, so the table is never read.",
            },
            calc: { nodes: "1 + 1 + 1", rows: "len([])" },
          },
          {
            prompt: "`WHERE badge_no BETWEEN 44 AND 70`",
            cells: {
              nodes: "5",
              rows: "6",
              path: "Root, B, L4, L5, L6. The 71 in L6 ends the scan.",
            },
            calc: { nodes: "2 + 3", rows: "len([44, 49, 52, 58, 63, 67])" },
          },
          {
            prompt: "`WHERE badge_no >= 92`",
            cells: { nodes: "4", rows: "5", path: "Root, C, L8, L9." },
            calc: { nodes: "2 + 2", rows: "len([97, 102, 105, 110, 118])" },
          },
          {
            prompt: "`WHERE badge_no < 10`",
            cells: {
              nodes: "3",
              rows: "2",
              path: "Root, A, L1. The 12 in L1 ends the scan.",
            },
            calc: { nodes: "2 + 1", rows: "len([3, 9])" },
          },
          {
            prompt: "`ORDER BY badge_no LIMIT 5`",
            cells: {
              nodes: "4",
              rows: "5",
              path: "Root, A, L1, L2. The leaves are already in order, so nothing is sorted.",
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
        "For each query, say whether each index can lead straight to the rows it returns, without reading the whole index or the whole table. Then give the reason for your two answers.",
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
              why: "It asks for one exact value, which both can find.",
            },
          },
          {
            prompt: "`WHERE taken_at BETWEEN '2026-06-01' AND '2026-06-07'`",
            cells: {
              hash: "No",
              btree: "Yes",
              why: "A range needs the times kept in order. A B-tree does that, and a hash scatters them.",
            },
          },
          {
            prompt: "`WHERE extract(hour FROM taken_at) = 3`",
            cells: {
              hash: "No",
              btree: "No",
              why: "Both indexes hold the whole time, and the 3 o'clock readings are spread over every day.",
            },
          },
          {
            prompt: "`ORDER BY taken_at DESC LIMIT 10`",
            cells: {
              hash: "No",
              btree: "Yes",
              why: "Only the B-tree keeps an order, so the latest ten are its last ten entries.",
            },
          },
          {
            prompt:
              "`WHERE taken_at IN ('2026-06-01 12:00', '2026-06-08 12:00', '2026-06-15 12:00')`",
            cells: {
              hash: "Yes",
              btree: "Yes",
              why: "Three exact values are three separate lookups, which both can do.",
            },
          },
          {
            prompt: "`WHERE taken_at <> '2026-06-01 12:00'`",
            cells: {
              hash: "No",
              btree: "No",
              why: "Nearly every reading matches, so there is no small part of either index to go to.",
            },
          },
        ],
      },
      markingNotes: [
        "The rule is reason enough, such as: a hash finds exact values, and a B-tree also gives a range or an order.",
      ],
    },
    {
      id: "build-the-index",
      type: "predict",
      title: "Write out an index by hand",
      subskills: ["what-an-index-is", "index-costs"],
      prompt: [
        "A vet's `pets` table has six rows. Each row's location is its page and slot, so 2.3 is page 2, slot 3. The rows are (1.1, id 1, Rex), (1.2, id 2, Bella), (1.3, id 3, Max), (2.1, id 4, Coco), (2.2, id 5, Max), (2.3, id 6, Alfie).",
        "Someone runs `CREATE INDEX ON pets (name)`. Answer each question about the index.",
      ],
      table: {
        promptLabel: "Question",
        columns: [{ id: "answer", label: "Answer", marking: "judged" }],
        rows: [
          {
            prompt: "What are all the index's entries, in order? Write what each entry holds.",
            cells: {
              answer: "Alfie 2.3, Bella 1.2, Coco 2.1, Max 1.3, Max 2.2, Rex 1.1.",
            },
          },
          {
            prompt:
              "`SELECT * FROM pets WHERE name = 'Max'`: what does the index give, and what must the database still read?",
            cells: {
              answer:
                "Two locations, 1.3 and 2.2. It must still read those two rows from the table.",
            },
          },
          {
            prompt:
              "A new row (3.1, id 7, Daisy) goes in at the end of the table. What is added to the index, and where?",
            cells: { answer: "The entry Daisy 3.1, between Coco and the first Max." },
          },
          {
            prompt: "`UPDATE pets SET name = 'Zara' WHERE id = 1`. What changes in the index?",
            cells: {
              answer: "The entry Rex 1.1 goes, and an entry for Zara is added at the end.",
            },
          },
        ],
      },
      markingNotes: [
        "The two entries for Max may come in either order, but both must be there: an index has one entry per row, not one per name.",
        "Any way of writing an entry is right when it shows the name and the location.",
      ],
    },
    {
      id: "leftmost-prefix",
      type: "predict",
      title: "Which queries a composite index serves",
      subskills: ["composite-order"],
      prompt: [
        "A help desk's `tickets` table has one composite B-tree index on `(team_id, status, opened_at)`, and no other index apart from the primary key.",
        "For each query, say whether the database can seek on this index, that is, jump to a narrow part of it instead of reading all of it. Then name the index columns that narrow the part it reads. Where the query has an `ORDER BY`, also say whether the rows found must still be sorted.",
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
              columns: "`team_id` and `status`, the first two columns of the index.",
            },
          },
          {
            prompt: "`WHERE status = 'open' AND team_id = 7`",
            cells: {
              seek: "Yes",
              columns:
                "`team_id` and `status`. The order of conditions in the `WHERE` clause does not matter, only the order of columns in the index.",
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
              columns: "None. Open tickets are spread across every team.",
            },
          },
          {
            prompt: "`WHERE team_id = 7 AND opened_at > '2026-03-01'`",
            cells: {
              seek: "Yes",
              columns:
                "Only `team_id`. Team 7's entries are sorted by status first, so the dates are not in one run.",
            },
          },
          {
            prompt:
              "`WHERE team_id = 7 AND status = 'open' ORDER BY opened_at DESC LIMIT 20` (sort needed or not?)",
            cells: {
              seek: "Yes",
              columns:
                "`team_id` and `status`. No sort: within one team and status the entries are in `opened_at` order, so the database reads 20 from the end.",
            },
          },
          {
            prompt: "`WHERE team_id = 7 ORDER BY opened_at LIMIT 20` (sort needed or not?)",
            cells: {
              seek: "Yes",
              columns:
                "Only `team_id`. A sort is needed: team 7's entries are in order of status, not of date.",
            },
          },
          {
            prompt: "`WHERE opened_at >= '2026-03-01'`",
            cells: {
              seek: "No",
              columns: "None. Dates are in order only inside each team and status.",
            },
          },
        ],
      },
      markingNotes: [
        "Naming the right columns, and saying whether a sort is needed where the row asks, is a complete answer.",
        "A few databases can skip-scan: one short seek for each team, which pays only when there are few teams. That is a good point to add, but No is the answer for a plain seek.",
      ],
    },
    {
      id: "column-order",
      type: "implement",
      title: "Put the columns in order",
      subskills: ["composite-order"],
      prompt: [
        "A vet clinic's `appointments` table has the columns `id`, `clinic_id`, `vet_id`, `room_id`, `owner_id`, `species` and `starts_at`.",
        "For each row, write the one composite index that best serves the queries in it, with its columns in order, and say why that order. If more than one order is equally good, say so.",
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
              why: "The equality column goes first, so that one clinic's entries sit together in time order and the range is one run.",
            },
          },
          {
            prompt: "`WHERE starts_at >= ? AND vet_id = ?`",
            cells: {
              index: "`(vet_id, starts_at)`",
              why: "The equality column goes before the range column, whatever their order in the `WHERE` clause.",
            },
          },
          {
            prompt: "`WHERE room_id = ? ORDER BY starts_at DESC LIMIT 10`",
            cells: {
              index: "`(room_id, starts_at)`",
              why: "The equality column goes before the sort column, so one room's entries are already in time order.",
            },
          },
          {
            prompt: "`WHERE owner_id = ?`, and also `WHERE owner_id = ? AND species = ?`",
            cells: {
              index: "`(owner_id, species)`",
              why: "Both queries filter on `owner_id`, so it must lead: the first query can then use the index too.",
            },
          },
          {
            prompt: "`WHERE species = ? AND vet_id = ?`, the only query on either column",
            cells: {
              index: "`(vet_id, species)` or `(species, vet_id)`",
              why: "Both conditions are equalities, so the matching entries sit in one run in either order.",
            },
          },
        ],
      },
      markingNotes: [
        "The rule is reason enough: equality columns first, then the range or the sort column.",
        "In the last row either order is right.",
        "A range column placed before an equality column makes the database read every entry in the range, for every clinic or vet.",
      ],
    },
    {
      id: "propose-indexes",
      type: "implement",
      title: "Indexes for a parcel tracker",
      subskills: ["choose-from-queries", "index-costs", "composite-order"],
      prompt: [
        "A courier's `parcels` table has 40 million rows and a primary key on `id`, and no other index. About 2 million parcels are inserted a day, and each changes status about four times.",
        "For each query, say which index you add, if any. Then say which of the queries here it serves, or why this query is not worth an index, weighing how often it runs against the cost of one more index.",
      ],
      answer: {
        promptLabel: "Query and how often it runs",
        columns: [
          { id: "index", label: "Index to add, or none", marking: "judged" },
          { id: "serves", label: "What it serves, or why none", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The tracking page, 3,000 times a minute: `WHERE tracking_code = ?`",
            cells: {
              index: "An index on `tracking_code`, which can be unique.",
              serves: "This query, with a seek to one entry.",
            },
          },
          {
            prompt:
              "The driver app, 500 times a minute: `WHERE depot_id = ? AND status = 'waiting' ORDER BY created_at LIMIT 100`",
            cells: {
              index: "`(depot_id, status, created_at)`",
              serves:
                "This query in full, with no sort, and the daily report in part, because both start from the depot.",
            },
          },
          {
            prompt: "A daily report, once a day: `WHERE depot_id = ? AND created_at >= ?`",
            cells: {
              index: "None.",
              serves:
                "The driver app's index already narrows it to one depot. Another index would cost a write on 2 million inserts a day for one query.",
            },
          },
          {
            prompt:
              "A status change, about 8 million times a day: `UPDATE parcels SET status = ? WHERE id = ?`. Say too what each change costs the indexes you added.",
            cells: {
              index: "None.",
              serves:
                "The primary key finds the row. Each change moves the parcel's entry in the driver app's index, because `status` is one of its columns.",
            },
          },
          {
            prompt: "A monthly audit, run overnight: `WHERE weight_grams > 30000`",
            cells: {
              index: "None.",
              serves: "One scan a month is cheap next to an extra write on every insert all month.",
            },
          },
          {
            prompt:
              "The support desk, about 50 times a day, with the customer waiting on the phone: `WHERE recipient_email = ?`",
            cells: {
              index: "An index on `recipient_email`.",
              serves:
                "This query. Without it each search scans 40 million rows while the customer waits, which is worth one more write per insert.",
            },
          },
        ],
      },
      markingNotes: [
        "An index on `status` alone barely narrows anything, because a few statuses cover most of the rows.",
        "For the daily report, `(depot_id, created_at)` is right too if you say why the report is worth one more write per insert.",
        "An index on every column in the list ignores how often each query runs.",
      ],
    },
    {
      id: "cost-of-every-column",
      type: "predict",
      title: "Counting index entries",
      subskills: ["index-costs"],
      prompt: [
        "A holiday-rental `listings` table has 12 columns, holds 50 million rows, and takes 3,000 inserts a second. The primary key is one of the 12 columns. Each index covers one column, and each index entry takes 40 bytes on disk. A gigabyte (GB) is a billion bytes.",
        "In this database, an update writes one new entry in each index whose column it changes, and nothing in the others.",
        "Give each number.",
      ],
      table: {
        promptLabel: "Quantity",
        columns: [{ id: "value", label: "Value", marking: "exact" }],
        rows: [
          {
            prompt: "Index entries written per second, with only the primary key indexed",
            cells: { value: "3,000" },
            calc: { value: "3_000 * 1" },
          },
          {
            prompt:
              "Index entries written per second, with the primary key and the three columns that the frequent queries filter on indexed",
            cells: { value: "12,000" },
            calc: { value: "3_000 * (1 + 3)" },
          },
          {
            prompt: "Index entries written per second, with every column indexed",
            cells: { value: "36,000" },
            calc: { value: "3_000 * 12" },
          },
          {
            prompt:
              "Index entries written per second, with every column indexed, while 700 existing listings a second also get a new price",
            cells: { value: "36,700" },
            calc: { value: "3_000 * 12 + 700 * 1" },
          },
          {
            prompt: "Disk taken by the indexes on the primary key and the three columns, in GB",
            cells: { value: "8" },
            calc: { value: "50_000_000 * 40 * 4 / 1e9" },
          },
          {
            prompt: "Disk taken by the indexes when every column has one, in GB",
            cells: { value: "24" },
            calc: { value: "50_000_000 * 40 * 12 / 1e9" },
          },
        ],
      },
      markingNotes: [
        "Each entry goes into a different tree, and mostly onto a different page, so inserts slow down as indexes are added.",
        "The indexes also compete with the table for memory, so more reads of both have to go to disk.",
      ],
    },
    {
      id: "does-it-help",
      type: "predict",
      title: "Does the index help?",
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
              why: "The index is sorted by `email` as stored, not by `lower(email)`.",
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
        question: "What does one leaf entry of a plain B-tree index on `customers.surname` hold?",
        options: [
          {
            correct: false,
            text: "A surname and the rest of that customer's columns.",
            wrongIdea: "An index is a second copy of the whole table in another order.",
          },
          {
            correct: false,
            text: "A surname and the number of customers who have it.",
            wrongIdea: "An index keeps one entry per value with a count, not one entry per row.",
          },
          {
            correct: true,
            text: "A surname and the place where its row is stored.",
          },
          {
            correct: false,
            text: "A hash of a surname and the page that holds it.",
            wrongIdea: "A B-tree stores hashes, when it keeps the values themselves in order.",
          },
        ],
      },
      {
        id: "word-in-the-middle",
        subskill: "what-an-index-is",
        question:
          "A `tickets` table has a B-tree index on `subject`, sorted character by character. Which filter can the index narrow to a small part of itself?",
        options: [
          {
            correct: false,
            text: "`WHERE subject LIKE '%refund%'`",
            wrongIdea: "An index on a text column finds a word anywhere in the text.",
          },
          {
            correct: false,
            text: "`WHERE subject <> 'Refund request'`",
            wrongIdea:
              "An index narrows any filter that names its column, even when most rows match.",
          },
          {
            correct: true,
            text: "`WHERE subject LIKE 'Refund for%'`",
          },
          {
            correct: false,
            text: "`WHERE length(subject) < 16`",
            wrongIdea: "An index on a column also serves values worked out from it.",
          },
        ],
      },
      {
        id: "range-on-a-hash",
        subskill: "b-tree-lookups",
        question:
          "A `products` table has one index on `price`, and it is a hash index. How does the database answer `WHERE price BETWEEN 120 AND 180`?",
        options: [
          {
            correct: false,
            text: "It reads the whole table, because no kind of index can serve a range.",
            wrongIdea: "Indexes of every kind serve only exact matches.",
          },
          {
            correct: false,
            text: "It finds 120 in the index, then reads on from there until it passes 180.",
            wrongIdea: "A hash index keeps neighbouring values side by side.",
          },
          {
            correct: true,
            text: "It reads the whole table, because this index keeps its entries in no order.",
          },
          {
            correct: false,
            text: "It finds 120 and 180 in the index, then reads the rows stored between them.",
            wrongIdea: "The rows of the table are stored in the order of the index.",
          },
        ],
      },
      {
        id: "levels-for-a-big-table",
        subskill: "b-tree-lookups",
        question:
          "Each node of a B-tree index holds up to 250 entries and is full. The table has 400 million rows. About how many index nodes does one equality lookup read?",
        options: [
          { correct: true, text: "4" },
          {
            correct: false,
            text: "1,600,000",
            wrongIdea: "A lookup reads the index from end to end, like a scan.",
          },
          {
            correct: false,
            text: "29",
            wrongIdea: "A B-tree node holds one key, so a lookup halves the rows at each step.",
          },
          {
            correct: false,
            text: "1",
            wrongIdea: "A B-tree goes straight to the entry, as a hash index does.",
          },
        ],
      },
      {
        id: "what-an-insert-writes",
        subskill: "index-costs",
        question: "A table has five indexes, counting the primary key. What does one insert write?",
        options: [
          {
            correct: false,
            text: "The row, and an entry in each of the five when it is next read.",
            wrongIdea:
              "An index costs nothing on writes, because it catches up when a query uses it.",
          },
          {
            correct: true,
            text: "The row, and an entry in each of the five as part of the insert.",
          },
          {
            correct: false,
            text: "The row, and one entry in a structure that all five indexes share.",
            wrongIdea: "The indexes of a table share one structure.",
          },
          {
            correct: false,
            text: "The row, and five new entries in a batch job that runs overnight.",
            wrongIdea: "An index costs nothing on writes, because it is rebuilt later.",
          },
        ],
      },
      {
        id: "sensor-table",
        subskill: "index-costs",
        question:
          "A table takes 40,000 sensor readings a second and keeps two years of them. Its only query is a nightly batch that adds up yesterday's readings for each sensor. Beside the primary key, which indexes do you add?",
        options: [
          {
            correct: false,
            text: "None, since a job that runs once a day can afford to scan the table.",
            wrongIdea: "A rare query can always afford a scan, even of two years to find one day.",
          },
          {
            correct: false,
            text: "One on the sensor, since the batch groups its totals by sensor.",
            wrongIdea:
              "An index should follow the grouping, when it is the filter that picks the rows.",
          },
          {
            correct: true,
            text: "One on the reading's time, since the batch wants a single day.",
          },
          {
            correct: false,
            text: "One on each of time, sensor and value, since the batch uses all three.",
            wrongIdea:
              "More indexes speed up one job enough to be worth three more entries per insert.",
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
          "Each of 35 warehouses ships 200 parcels a day. A query reads one warehouse's parcels over 90 days: `WHERE warehouse = ? AND shipped_on BETWEEN ? AND ?`. How many index entries does it read with each column order?",
        options: [
          {
            correct: false,
            text: "About 18,000 with either order, because both indexes hold both columns.",
            wrongIdea: "The column order of a composite index does not matter.",
          },
          {
            correct: true,
            text: "About 18,000 with `(warehouse, shipped_on)`, and 630,000 the other way round.",
          },
          {
            correct: false,
            text: "About 18,000 with `(shipped_on, warehouse)`, and 630,000 the other way round.",
            wrongIdea: "The range column should lead, because it cuts down the dates first.",
          },
          {
            correct: false,
            text: "About 630,000 with either order, because a range reads every warehouse.",
            wrongIdea: "A range stops an index from narrowing by any other column.",
          },
        ],
      },
      {
        id: "first-name-search",
        subskill: "composite-order",
        question:
          "Searches by `last_name` use an index on `(last_name, first_name)`. A new screen will search by `first_name` alone, just as often. What do you do?",
        options: [
          {
            correct: false,
            text: "Nothing: the index already holds every `first_name`, so both can seek.",
            wrongIdea: "An index serves a search on any column it holds, whatever the order.",
          },
          {
            correct: false,
            text: "Change it to `(first_name, last_name)`, which then serves both searches.",
            wrongIdea: "A search by the second column still works when the two are swapped.",
          },
          {
            correct: true,
            text: "Add an index that starts with `first_name`, and keep the existing one.",
          },
          {
            correct: false,
            text: "Rebuild the index, so that its `first_name` values are sorted as well.",
            wrongIdea: "One index can keep each of its columns in a sorted run of its own.",
          },
        ],
      },
      {
        id: "posts-index",
        subskill: "choose-from-queries",
        question:
          "A `posts` table takes new posts all day. The home page runs `WHERE author_id = ? ORDER BY created_at DESC LIMIT 15` thousands of times a minute. Once a week an admin filters on `word_count`, and does not mind waiting. Which indexes do you add?",
        options: [
          {
            correct: false,
            text: "`(author_id, created_at)` and `(word_count)`",
            wrongIdea:
              "Every column that a query filters on earns an index, however rarely it runs.",
          },
          {
            correct: false,
            text: "`(author_id)` and `(created_at)`",
            wrongIdea: "Two single-column indexes do the same job as one composite index.",
          },
          {
            correct: false,
            text: "`(created_at, author_id)` and no other",
            wrongIdea: "The sort column should lead, because sorting is the slow part.",
          },
          { correct: true, text: "`(author_id, created_at)` and no other" },
        ],
      },
      {
        id: "date-function",
        subskill: "choose-from-queries",
        question:
          "`WHERE date(created_at) = '2026-04-03'` is slow, though the timestamp column `created_at` has a B-tree index. Which change fixes it?",
        options: [
          {
            correct: false,
            text: "Filter on `created_at = '2026-04-03'`, with no function around the column.",
            wrongIdea: "A timestamp equals its date, when it equals only midnight on that day.",
          },
          {
            correct: true,
            text: "Filter on `created_at >= '2026-04-03' AND created_at < '2026-04-04'`.",
          },
          {
            correct: false,
            text: "Keep the filter and add `ORDER BY created_at`, so that the index is used.",
            wrongIdea: "Sorting by an indexed column lets the filter seek on it.",
          },
          {
            correct: false,
            text: "Keep the filter and index `(created_at, id)`, so that no row is read twice.",
            wrongIdea: "A wider index on the same column can serve what the first one could not.",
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
            asks: "What your indexes cost on writes and in storage, and why this table can afford them.",
            subskills: ["index-costs"],
          },
        ],
      },
      {
        id: "explain",
        fields: [
          {
            id: "answer",
            label: "Why it is slow",
            asks: "Why the index does not help the query on city alone, in terms of how its entries are ordered.",
            subskills: ["what-an-index-is", "composite-order"],
          },
          {
            id: "example",
            label: "Sample entries",
            asks: "About six entries in the order the index keeps them, with those for one city marked.",
            subskills: ["what-an-index-is", "composite-order"],
          },
          {
            id: "mechanism",
            label: "With the countries listed",
            asks: "What the database does with the index once the query names the countries, and why that is fast.",
            subskills: ["b-tree-lookups", "composite-order"],
          },
          {
            id: "instead",
            label: "What you would do",
            asks: "Keep the list of countries or add an index, and what your choice costs.",
            subskills: ["choose-from-queries", "index-costs"],
          },
        ],
      },
      {
        id: "reasons",
        fields: [
          {
            id: "first",
            label: "First reason",
            asks: "One reason not to, with what it costs or the query it fails to help.",
            subskills: ["index-costs"],
          },
          {
            id: "second",
            label: "Second reason",
            asks: "A different reason, in the same way.",
            subskills: ["index-costs", "what-an-index-is"],
          },
          {
            id: "instead",
            label: "What to do instead",
            asks: "How you would choose which columns to index.",
            subskills: ["choose-from-queries"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "orders-table",
        form: "index-plan",
        prompt:
          "Propose indexes for four queries on an orders table and say which queries each one serves. The table has a primary key on `id`, no other index, and about 45 new orders a minute. The queries are: a customer's orders, newest first, shown on every visit to the account page; one order by its order number; a warehouse's unshipped orders, oldest first, polled every few seconds by the packing screens; and the total value of orders placed between two dates, run once a night.",
        judgeLooksFor: [
          "`(customer_id, created_at)`, which narrows to one customer and gives the sort order.",
          "An index on the order number, which narrows to one order.",
          "`(warehouse_id, status, created_at)` or an equivalent that fixes the warehouse and the status before the date, which narrows and gives the sort order.",
          "The nightly total left without an index because one scan a night is affordable, or given one on the date with its cost weighed.",
          "The cost: one more entry per index for every new order, more for a change of status, and disk space for each index, which is small at 45 orders a minute.",
        ],
      },
      {
        id: "country-then-city",
        form: "explain",
        prompt:
          "An `addresses` table has one index, on country then city. Explain why it does not help a query on city alone. Then explain why the query becomes fast when it also names every country the shop sells to, all 7 of them, as in `country IN (...) AND city = ?`, and say what you would do.",
        judgeLooksFor: [
          "The index is sorted by country first, and by city only within each country, so the entries for a city are not in one run that the database can seek to.",
          "Sample entries in index order, in which the marked city could sit under any country.",
          "With the countries named, the database seeks once for each pair of country and city, so 7 short seeks replace a scan.",
          "A choice with its cost: the list must be kept up to date and gets slower as countries are added, or an index that starts with city costs one more entry on every write.",
        ],
      },
      {
        id: "every-column",
        form: "reasons",
        prompt:
          "A colleague wants an index on every column of a busy bookings table, to be safe. Give two reasons not to index every column, and say how you would choose instead.",
        judgeLooksFor: [
          "Two different reasons, each with its cost or the query it fails to help, such as an extra entry to write in every index for each insert, disk and memory taken from the table, or an index on a column with few values that narrows nothing.",
          "Columns chosen from the queries that run often: what each one filters and sorts on.",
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
