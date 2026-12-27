// SD-P4.2 Data Models and Choosing a Database, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Hop = { from: string; to: string; text: string; lost?: boolean };
type Status = "up" | "down" | "unhealthy";

// Preset A: order 7702 and its neighbour 7703, stored three ways.
const customers = [
  [41, "Ines Duarte"],
  [58, "Tom Reyes"],
];
const orders = [
  [7702, 41, "2026-11-02"],
  [7703, 58, "2026-11-03"],
];
const orderItems = [
  [7702, 305, 2],
  [7702, 318, 1],
  [7703, 305, 1],
];
const products = [
  [305, "Mug", 950],
  [318, "Teapot", 2400],
];

/** The order stored as rows in four tables, with the rows read so far highlighted. */
function asRows(read: { c?: number[]; o?: number[]; i?: number[]; p?: number[] } = {}) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "table" as const,
        name: "orders",
        columns: ["id", "customer_id", "placed_at"],
        rows: orders,
        highlight: read.o ?? [],
      },
      {
        kind: "table" as const,
        name: "customers",
        columns: ["id", "name"],
        rows: customers,
        highlight: read.c ?? [],
      },
      {
        kind: "table" as const,
        name: "order_items",
        columns: ["order_id", "product_id", "qty"],
        rows: orderItems,
        highlight: read.i ?? [],
      },
      {
        kind: "table" as const,
        name: "products",
        columns: ["id", "name", "price_pence"],
        rows: products,
        highlight: read.p ?? [],
      },
    ],
  };
}

/** The same orders as documents, each holding its customer and items. */
function asDocuments(highlight: number[] = []) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "table" as const,
        name: "orders collection",
        columns: ["_id", "document"],
        rows: [
          [
            7702,
            '{customer: {id: 41, name: "Ines Duarte"}, placed_at: "2026-11-02", items: [{product: 305, name: "Mug", price_pence: 950, qty: 2}, {product: 318, name: "Teapot", price_pence: 2400, qty: 1}]}',
          ],
          [
            7703,
            '{customer: {id: 58, name: "Tom Reyes"}, placed_at: "2026-11-03", items: [{product: 305, name: "Mug", price_pence: 950, qty: 1}]}',
          ],
        ],
        highlight,
      },
    ],
  };
}

/** The same orders as opaque values under keys. */
function asKeyValue(highlight: string[] = []) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "dict" as const,
        name: "key-value store",
        entries: [
          ["order:7702", "Ines Duarte, 2026-11-02, Mug x2 at 950, Teapot x1 at 2400"],
          ["order:7703", "Tom Reyes, 2026-11-03, Mug x1 at 950"],
        ] as [string, string][],
        highlight,
      },
    ],
  };
}

/** Client, order service and one store, with a count of the rows or values read. */
function orderSystem(storeLabel: string, reads: number, request: Hop | null) {
  return {
    type: "system" as const,
    components: [
      { id: "client", label: "Client", kind: "client" as const },
      { id: "service", label: "Order service", kind: "service" as const },
      {
        id: "db",
        label: storeLabel,
        kind: "store" as const,
        counters: [{ name: "reads", value: reads }],
      },
    ],
    links: [
      { from: "client", to: "service" },
      { from: "service", to: "db" },
    ],
    request,
  };
}

// Preset B: a cottage listing renamed, and the copy of it in the search index.
type Listing = [number, string];
const flat: Listing = [214, "Harbour flat"];
const loft: Listing = [214, "Harbour loft"];

function feedData(db: Listing, log: [number, string][], search: Listing, hi: string[] = []) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "table" as const,
        name: "listings, in the database",
        columns: ["id", "title"],
        rows: [db],
        highlight: hi.includes("db") ? [0] : [],
      },
      {
        kind: "table" as const,
        name: "change log",
        columns: ["seq", "change"],
        rows: log,
        highlight: hi.includes("log") ? [0] : [],
      },
      {
        kind: "table" as const,
        name: "search index",
        columns: ["id", "title"],
        rows: [search],
        highlight: hi.includes("search") ? [0] : [],
      },
    ],
  };
}

function feedSystem(request: Hop | null) {
  return {
    type: "system" as const,
    components: [
      { id: "editor", label: "Owner's app", kind: "client" as const },
      { id: "api", label: "Listings API", kind: "service" as const },
      { id: "db", label: "Database", kind: "store" as const },
      { id: "log", label: "Change log", kind: "queue" as const },
      { id: "indexer", label: "Indexer", kind: "worker" as const },
      { id: "search", label: "Search index", kind: "store" as const },
      { id: "guest", label: "Guest", kind: "client" as const },
    ],
    links: [
      { from: "editor", to: "api" },
      { from: "api", to: "db" },
      { from: "db", to: "log" },
      { from: "log", to: "indexer" },
      { from: "indexer", to: "search" },
      { from: "guest", to: "search" },
    ],
    request,
  };
}

/** The switch of preset B: the API writes to the database and then to search itself. */
function dualWriteData(db: Listing, search: Listing, hi: string[] = []) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "table" as const,
        name: "listings, in the database",
        columns: ["id", "title"],
        rows: [db],
        highlight: hi.includes("db") ? [0] : [],
      },
      {
        kind: "table" as const,
        name: "search index",
        columns: ["id", "title"],
        rows: [search],
        highlight: hi.includes("search") ? [0] : [],
      },
    ],
  };
}

function dualWriteSystem(api: Status, request: Hop | null) {
  return {
    type: "system" as const,
    components: [
      { id: "editor", label: "Owner's app", kind: "client" as const },
      { id: "api", label: "Listings API", kind: "service" as const, status: api },
      { id: "db", label: "Database", kind: "store" as const },
      { id: "search", label: "Search index", kind: "store" as const },
      { id: "guest", label: "Guest", kind: "client" as const },
    ],
    links: [
      { from: "editor", to: "api" },
      { from: "api", to: "db" },
      { from: "api", to: "search" },
      { from: "guest", to: "search" },
    ],
    request,
  };
}

const change1: [number, string][] = [[1, "214 title = Harbour loft"]];

export default {
  id: "system-design.storage-fundamentals.data-model-options",
  code: "SD-P4.2",
  track: "system-design",
  tier: "platinum",
  subtier: 3,
  pattern: "Storage Fundamentals",
  name: "Data Models and Choosing a Database",
  summary:
    "Choose where data lives from the queries it must serve: relational by default, a document, key-value or wide-column store when a stated access pattern pays for what it gives up, copies only where reads earn them, and a search index fed from the primary store for text.",
  buildsOn: [
    "system-design.relational-data.relational-modelling-and-sql",
    "system-design.relational-data.transactions-and-acid",
    "system-design.storage-fundamentals.database-indexing",
  ],
  followedBy: [
    "system-design.core-concepts.sharding",
    "system-design.technology-deep-dives.core-databases-in-depth",
    "system-design.building-blocks.blob-storage-and-cdn",
    "system-design.delivery-framework.requirements-and-estimation",
  ],

  triggers: [
    "which database",
    "flexible schema",
    "access pattern",
    "lookup by key only",
    "search by text",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Choose the data model from the queries, not the other way round. List what the application reads and writes, how often, and by which key, filter or sort order. Then pick the store that makes those operations cheap.",
      },
      {
        kind: "text",
        text: "A relational database stores each fact once, in tables joined by keys, and gives transactions, constraints and any query SQL can express. A document store keeps an entity and its nested parts in one document, so the whole record is one read. A key-value store gets and puts a value by its key, and nothing more. A wide-column store groups rows under a partition key and keeps them sorted inside it, which suits very high write rates read back by key and range.",
      },
      {
        kind: "text",
        text: "Relational is the default. Leaving it should buy something a requirement names, and each departure gives something up; what, for each store, is for your notes.",
      },
      {
        kind: "text",
        text: "Denormalising copies data to where it is read. A film record that holds its director's name renders without a second lookup, but when the director's name is corrected, every film that copied it must be found and changed.",
      },
      {
        kind: "text",
        text: "Text search needs a store built for it. The database stays the source of truth, and the search store is a copy fed from it.",
      },
    ],
    links: [
      {
        title: "Data Modeling for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/data-modeling",
      },
      {
        title: "Key Technologies",
        url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/key-technologies",
      },
      {
        title: "DynamoDB Deep Dive for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/deep-dives/dynamodb",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "queries-first",
        title: "Queries first",
        statement: "Start from the queries the application runs, then choose the model.",
        opening: '"We are building a pet-sitting marketplace. Which database should we use?"',
        level4:
          '"Before I name one, I list the queries. Owners search for sitters near them who are free on given dates, which is a filter on location and availability. A booking must never give one sitter two overlapping stays, which is a check and a write that must happen together. Each booking has a message thread read newest first, and each sitter page shows reviews. Most of that is relations between owners, sitters, stays and reviews with one rule that needs a transaction, so I start with a relational database and index the availability and the thread lookups, which makes each one O(log n) to find. If sitter search grows into free-text search over profiles, I add a search index fed from the database. The edge case is the overlap rule: two owners booking the last free week at the same moment, which the transaction or an exclusion constraint has to stop. Choosing a document store first would have made that rule the application\'s job."',
        belowLevel4:
          "The player names a database before saying what it must serve, or picks one for its reputation.",
        followUps: [
          {
            when: "The player names a store straight away.",
            ask: '"Which query does that store make easy here, and which query does it make hard?"',
          },
        ],
      },
      {
        id: "store-types",
        title: "Four store types",
        statement:
          "Describe relational, document, key-value and wide-column stores by what each makes easy.",
        opening:
          '"Tell me what a relational, a document, a key-value and a wide-column store each make easy, using a ferry ticketing app as the example."',
        level4:
          '"Relational makes it easy to keep facts once and ask any question later: sailings, vessels, passengers and tickets in tables, joins for the manifest, and a transaction so the last seat on a sailing is sold once. Document makes one whole thing one read: a booking with its passengers and vehicles nested inside, fetched by booking reference, at the cost of joins and of copies when shared data changes. Key-value makes a lookup by key only cheap and easy to spread over many machines, such as a session or a cart by its ID, and makes every other query impossible without a second key. Wide-column makes huge write rates easy when reads follow one partition key and a sort order, such as each vessel\'s position pings by time, and makes ad hoc queries hard. A lookup on any of them is roughly constant or logarithmic in size; the difference is which lookups exist at all."',
        belowLevel4:
          'The player describes the stores by product names or by "SQL versus NoSQL" without saying which queries each serves.',
      },
      {
        id: "relational-default",
        title: "Relational by default",
        statement:
          "Default to a relational database and state what is given up with each departure.",
        opening:
          '"A colleague wants a document store for a payroll system because the schema might change. What do you say?"',
        level4:
          '"I would keep payroll relational. It is full of relations, employees to contracts to pay runs to payslips, and of rules that must hold in every state, such as one payslip per employee per run and totals that match, which constraints and transactions enforce for me. A changing schema is handled by migrations, or a JSON column for the few fields that truly vary. Moving to a document store would give up joins across employees and runs, constraints the database checks, and, depending on the store, transactions across documents, and it would buy a flexible shape that payroll does not need. I would leave relational for a stated reason: a lookup by key only at a write rate one machine cannot take, as for a key-value store, or a partition-and-sort access pattern at huge volume, as for wide-column. The edge case is reporting: even then I would copy data into a relational warehouse for the questions nobody planned."',
        belowLevel4:
          'The player says a non-relational store "scales better" as the whole reason, or cannot name what a departure gives up.',
      },
      {
        id: "denormalisation",
        title: "Denormalisation",
        statement: "Explain denormalisation as faster reads paid for with harder writes.",
        opening:
          '"A forum shows each thread with its 30 latest replies and each reply author\'s avatar. Would you copy the avatar URL into each reply?"',
        level4:
          '"Copying it means the thread renders from the reply rows alone, with no lookup per author, so the read cost drops from one read per distinct author to none. The price is on the write side: when someone changes their avatar, every reply they ever wrote must be updated, which for a prolific author is thousands of rows, and until that finishes old and new avatars show side by side. Copies never stay in step on their own, so the update has to be a job I build and can rerun. Here reads vastly outnumber avatar changes, but a join or a batch lookup of the 30 authors by ID is also cheap, so I would not copy it yet: I would copy only when a measured read path needs it. If I did copy, I would store the author ID as well, so the copy can always be rebuilt."',
        belowLevel4:
          "The player denormalises without naming the write that gets harder, or assumes the copies update themselves.",
      },
      {
        id: "search-store",
        title: "A search store",
        statement:
          "Add a search-optimised store for text queries and keep it fed from the primary store.",
        opening:
          '"Customers of a second-hand bookshop want to search by text across its 2.6 million listings. How do you add that, and how does the search stay up to date?"',
        level4:
          '"A B-tree cannot find a word in the middle of a description, so I add a search store with an inverted index that maps each word to the listings holding it and ranks the matches. The database stays the source of truth. Each committed change goes to a change log, through change data capture or an outbox table written in the same transaction, and an indexer reads the log and writes each listing to the search store by its ID, so a replay is harmless. A new listing is therefore searchable after a short delay, seconds rather than at once, which I would state as a requirement. I would not have the API write to both stores, because a crash between the two writes leaves them disagreeing with nothing to repair it. If the search store is lost, I rebuild it from the database. Search reads cost roughly the size of the matching lists, not the whole catalogue."',
        belowLevel4:
          "The player uses `LIKE '%word%'` on the database, writes to both stores from the API, or treats the search index as the only copy.",
      },
    ],
  },

  drills: [
    {
      id: "render-reads",
      type: "trace",
      title: "Reads and writes, normalised and copied",
      subskills: ["denormalisation", "store-types"],
      prompt: [
        "A music app shows a playlist page: the playlist's name, its owner's display name, and each track's title and artist name. This playlist has 4 tracks by 3 different artists.",
        "The normalised model has five tables: `playlists`, `users`, `playlist_tracks` with one row per track on a playlist, `tracks`, and `artists`. The denormalised model is one document per playlist, holding the owner's name and each track's title and artist name.",
        "For each action, count the rows or documents read or written under each model, reading each distinct row once. Then say what the numbers show.",
      ],
      table: {
        promptLabel: "Action",
        columns: [
          { id: "normalised", label: "Normalised: rows", marking: "exact" },
          { id: "copied", label: "Denormalised: documents", marking: "exact" },
          { id: "note", label: "What it shows", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Render the playlist page (rows or documents read)",
            cells: {
              normalised: "13",
              copied: "1",
              note: "One playlist, one owner, 4 link rows, 4 tracks and 3 artists, from 5 tables, against one document. A join sends it as one query, but the database still reads all 13 rows.",
            },
            calc: {
              normalised: "1 + 1 + 4 + 4 + 3",
              copied: "1",
              note: [
                "1 + 1 + 4 + 4 + 3",
                "len(['playlists', 'users', 'playlist_tracks', 'tracks', 'artists'])",
              ],
            },
          },
          {
            prompt:
              "The artist Nova Lark changes her stage name. Her tracks appear in 500 playlists. (rows or documents written)",
            cells: {
              normalised: "1",
              copied: "500",
              note: "One artist row, against every playlist document that copied her name. Until the last one is written, some pages show the old name.",
            },
            calc: { normalised: "1" },
          },
          {
            prompt:
              "One track's title is corrected. It sits in 120 playlists. (rows or documents written)",
            cells: {
              normalised: "1",
              copied: "120",
              note: "The same trade: the copy that saved reads must now be found and changed in each place.",
            },
            calc: { normalised: "1" },
          },
          {
            prompt: "A fifth track is added to this playlist. (rows or documents written)",
            cells: {
              normalised: "1",
              copied: "1",
              note: "One link row, against one document rewritten with the new track, its title and its artist's name copied in.",
            },
            calc: { normalised: "1", copied: "1" },
          },
        ],
      },
    },
    {
      id: "into-the-search-index",
      type: "trace",
      title: "A rename on its way to search",
      subskills: ["search-store"],
      prompt: [
        "An outdoor shop's `products` table is the source of truth. Every committed change is appended to a change log. An indexer reads the log every 2 seconds, at t = 2, 4, 6 and so on, and writes what it read to the search index by product ID. The search index makes a write searchable 1 second after it arrives. The indexer records how far it has read only after it has written to the index.",
        "For each moment, give the title of the product named in the row as the database holds it and as search sees it, and say what a shopper gets.",
      ],
      table: {
        promptLabel: "Moment",
        columns: [
          {
            id: "primary",
            label: "Database",
            marking: "choice",
            options: ["Old title", "New title", "Absent"],
          },
          {
            id: "search",
            label: "Search",
            marking: "choice",
            options: ["Old title", "New title", "Absent"],
          },
          { id: "note", label: "What happens", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "t = 0.3 s: product 5120 is renamed from Fell boots to Fell walking boots, and the change commits.",
            cells: {
              primary: "New title",
              search: "Old title",
              note: "The change is in the log, waiting for the indexer.",
            },
          },
          {
            prompt:
              "t = 1.0 s: a shopper searches for walking boots. The row asks about product 5120.",
            cells: {
              primary: "New title",
              search: "Old title",
              note: "Product 5120 is not found by the new word. A search for fell boots still finds it under the old title.",
            },
          },
          {
            prompt:
              "t = 2.0 s: the indexer reads the log and writes product 5120 to the search index.",
            cells: {
              primary: "New title",
              search: "Old title",
              note: "Written, but not searchable until t = 3.0 s.",
            },
            calc: { note: "2.0 + 1" },
          },
          {
            prompt: "t = 2.1 s: product 5133 is renamed, and the change commits.",
            cells: {
              primary: "New title",
              search: "Old title",
              note: "It just missed the read at t = 2.0, so it waits for t = 4.0 and is searchable at t = 5.0: 2.9 s after its commit, close to the worst case of 3 s.",
            },
            calc: { note: ["2.0 + 2", "4.0 + 1", "5.0 - 2.1", "2 + 1"] },
          },
          {
            prompt:
              "t = 3.0 s: the shopper searches for walking boots again. The row asks about product 5120.",
            cells: {
              primary: "New title",
              search: "New title",
              note: "Found, 2.7 s after the commit.",
            },
            calc: { note: "3.0 - 0.3" },
          },
          {
            prompt:
              "t = 4.0 s: the indexer writes product 5133, then crashes before it records how far it read. At t = 9.0 s it restarts, reads the same change again and writes it again. The row asks about product 5133 at t = 9.5 s.",
            cells: {
              primary: "New title",
              search: "New title",
              note: "It writes product 5133 a second time. Writing the same title to the same product ID leaves the index as it was, so the replay does no harm.",
            },
          },
          {
            prompt:
              "t = 10.0 s: the whole search index is deleted by mistake. The row asks about product 5120.",
            cells: {
              primary: "New title",
              search: "Absent",
              note: "Nothing is lost. Rebuild the index by reading the products from the database, the source of truth.",
            },
          },
        ],
      },
    },
    {
      id: "a-copied-name-changes",
      type: "predict",
      title: "A copied name changes",
      subskills: ["denormalisation", "search-store"],
      prompt: [
        "A crafts marketplace keeps sellers in a `sellers` table. It copies each seller's shop name into every listing document, and into each order at checkout, where it is printed on the receipt. The search index is fed from the listings through a change log. Each seller page is cached for 10 minutes.",
        "Seller Mae renames her shop from Mae Makes to Thread and Thimble. She has 300 listings and 1,200 past orders.",
        "For each place the name lives, say what must happen to it, and why.",
      ],
      table: {
        promptLabel: "Where the name lives",
        columns: [
          {
            id: "action",
            label: "What must happen",
            marking: "choice",
            options: ["Update it now", "Leave it as it is", "It catches up on its own"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Mae's row in `sellers`",
            cells: { action: "Update it now", why: "It is the source of truth for the name." },
          },
          {
            prompt: "The shop name inside each of her 300 listing documents",
            cells: {
              action: "Update it now",
              why: "Each copy keeps the old name until something rewrites it. A job must find all 300 by seller ID and change each one.",
            },
          },
          {
            prompt: "The search index entries for her listings",
            cells: {
              action: "It catches up on its own",
              why: "The listing updates go into the change log, and the indexer carries them into search a little later.",
            },
          },
          {
            prompt: "The shop name on her 1,200 past orders",
            cells: {
              action: "Leave it as it is",
              why: "An order records what the buyer saw when they paid. It is a snapshot, not a copy to keep in step.",
            },
          },
          {
            prompt: "The cached seller page",
            cells: {
              action: "It catches up on its own",
              why: "It expires within 10 minutes. Invalidate it now only if the old name may not show for that long.",
            },
            accept: { action: ["Update it now"] },
          },
          {
            prompt: "The `seller_id` stored in each listing",
            cells: {
              action: "Leave it as it is",
              why: "The ID did not change. Keeping it beside the copy is what lets the job find every listing.",
            },
          },
        ],
      },
    },
    {
      id: "into-a-key-value-store",
      type: "predict",
      title: "After the move to a key-value store",
      subskills: ["relational-default", "store-types"],
      prompt: [
        "A user service moves its `users` table to a key-value store. Each key is a user ID such as `u_8812`, and each value is the whole profile as JSON. The store can get, put and delete one key, and nothing else.",
        "For each operation, say whether the store can still do it directly, and what it would take.",
      ],
      table: {
        promptLabel: "Operation",
        columns: [
          { id: "possible", label: "Directly", marking: "choice", options: ["Yes", "No"] },
          { id: "takes", label: "What it takes", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Show the profile of user `u_8812`",
            cells: { possible: "Yes", takes: "One get by key." },
          },
          {
            prompt: "Change that user's display name",
            cells: {
              possible: "Yes",
              takes:
                "Get the profile, change one field, put the whole value back. Two writers doing this at once can overwrite each other's change.",
            },
          },
          {
            prompt: "Log in by email address",
            cells: {
              possible: "No",
              takes:
                "The key is the user ID. It needs a second key from each email to its user ID, which the application must write and keep in step.",
            },
          },
          {
            prompt: "List the users who signed up last week",
            cells: {
              possible: "No",
              takes:
                "Nothing is sorted by sign-up date. It needs a scan of every key, if the store offers one, or a separate index kept by the application.",
            },
          },
          {
            prompt: "Count users per country",
            cells: {
              possible: "No",
              takes:
                "A full scan, or a copy of the data in a store that can group, such as a relational warehouse.",
            },
          },
          {
            prompt: "Delete user `u_8812`",
            cells: {
              possible: "Yes",
              takes:
                "One delete, plus deleting the email key and any other key the application added, with nothing to make the deletes happen together.",
            },
          },
        ],
      },
    },
    {
      id: "copy-or-not",
      type: "predict",
      title: "Is the copy worth it?",
      subskills: ["denormalisation"],
      prompt: [
        "Each row proposes copying data to where it is read.",
        "Say whether the copy is worth it, and name the read it speeds up and the write it makes harder.",
      ],
      table: {
        promptLabel: "Proposal",
        columns: [
          { id: "worth", label: "Worth it", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Read gained, write made harder", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Copy each comment author's name into the comment. Comments are read 1,000 times for each one written, and authors rename themselves about once a year.",
            cells: {
              worth: "Yes",
              why: "Every comment list renders without an author lookup. A rename must rewrite that author's comments, which is rare and can run as a background job.",
            },
          },
          {
            prompt:
              "Copy each product's price into the lines of every open shopping cart. Prices change hourly, and the cart must always show the current price.",
            cells: {
              worth: "No",
              why: "The copy would be stale within the hour, and every price change would have to rewrite every cart holding the product. Read the price when the cart is shown.",
            },
          },
          {
            prompt:
              "Store each order's total on the order row when it is placed. Orders never change after checkout.",
            cells: {
              worth: "Yes",
              why: "Order lists show totals without adding up line items. Nothing changes after checkout, so there is no later write to pay for it.",
            },
          },
          {
            prompt:
              "Copy every new post into the feed list of each of the author's followers. One author has 2 million followers and posts 4 times a day.",
            cells: {
              worth: "No",
              why: "Each feed read becomes one read, but this author alone costs 8,000,000 feed writes a day. Copy posts for ordinary authors and merge this author's posts in at read time.",
            },
            accept: { worth: ["Yes"] },
            calc: { why: "2_000_000 * 4" },
          },
          {
            prompt:
              "Copy a customer's delivery address into each shipment record. Customers can edit their address book at any time.",
            cells: {
              worth: "Yes",
              why: "The shipment must keep the address it was sent to, so this copy is a snapshot. Later edits must not change it, so no write is made harder.",
            },
          },
        ],
      },
    },
    {
      id: "what-each-makes-easy",
      type: "predict",
      title: "Four stores for a fitness app",
      subskills: ["store-types"],
      prompt: [
        "A fitness app keeps users, their friends, workouts with nested exercises and sets, login sessions, and heart-rate samples recorded every second during a workout.",
        "For each store type, say what it makes easy, what it makes hard, and which part of this app suits it best.",
      ],
      table: {
        promptLabel: "Store",
        columns: [
          { id: "easy", label: "Makes easy", marking: "judged" },
          { id: "hard", label: "Makes hard", marking: "judged" },
          { id: "fits", label: "Fits this part", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Relational",
            cells: {
              easy: "Each fact stored once, joins, constraints, transactions, and any query written later.",
              hard: "Spreading writes over many machines, and reading a deeply nested record without joins.",
              fits: "Users and friends: relations queried in many ways.",
            },
          },
          {
            prompt: "Document",
            cells: {
              easy: "Reading or writing one whole entity with its nested parts in one go, and fields that vary between records.",
              hard: "Joins across documents, and keeping data copied into many documents in step.",
              fits: "A workout with its exercises and sets, always shown and saved whole.",
            },
          },
          {
            prompt: "Key-value",
            cells: {
              easy: "A get or put by key, very fast, and easy to spread over many machines.",
              hard: "Any query that is not a lookup by key.",
              fits: "Login sessions, fetched by session token.",
            },
          },
          {
            prompt: "Wide-column",
            cells: {
              easy: "Very high write rates, read back by partition key and a sorted range inside it.",
              hard: "Queries by anything other than the partition and sort keys, joins, and transactions across partitions.",
              fits: "Heart-rate samples, partitioned by workout and sorted by time.",
            },
          },
        ],
      },
    },
    {
      id: "rows-and-a-document",
      type: "implement",
      title: "A recipe as rows and as a document",
      subskills: ["store-types", "queries-first", "denormalisation"],
      prompt: [
        "A cooking site has recipes. Each recipe has a title and an author, an ordered list of ingredients with quantities, an ordered list of steps, and reviews from other users with a star rating. Popular recipes collect tens of thousands of reviews.",
        "Model a recipe as relational rows and as a document, then say how each model handles the operations below.",
      ],
      answer: {
        promptLabel: "Aspect",
        columns: [
          { id: "rows", label: "As rows", marking: "judged" },
          { id: "document", label: "As a document", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The model",
            cells: {
              rows: "`recipes(id, title, author_id)`, `ingredients(recipe_id, position, name, quantity)`, `steps(recipe_id, position, text)`, `reviews(id, recipe_id, user_id, stars, body, created_at)`.",
              document:
                "`{_id, title, author: {id, name}, ingredients: [{name, quantity}], steps: [text]}`, with reviews in their own collection keyed by recipe ID.",
            },
          },
          {
            prompt: "Show one recipe page",
            cells: {
              rows: "Read the recipe, its ingredients and its steps: three lookups by recipe ID, or one join.",
              document: "One read of one document.",
            },
          },
          {
            prompt: "Find recipes that use tahini",
            cells: {
              rows: "An index on `ingredients(name)`, then the matching recipes.",
              document:
                "An index on the ingredient names inside the documents, which document stores offer.",
            },
          },
          {
            prompt: "Average star rating per recipe",
            cells: {
              rows: "One `GROUP BY` over `reviews`.",
              document:
                "A grouping query over the reviews collection, or a running total kept on each recipe and updated with each review.",
            },
          },
          {
            prompt: "A recipe gets its 20,000th review",
            cells: {
              rows: "One more row in `reviews`.",
              document:
                "One more document in the reviews collection. Embedding reviews in the recipe would make the document grow without limit, which is why they stay out.",
            },
          },
          {
            prompt: "The author changes their display name",
            cells: {
              rows: "One row in the users table; nothing else changes.",
              document: "Every recipe document that copied the author's name must be updated.",
            },
          },
        ],
      },
      markingNotes: [
        "Reviews embedded in the recipe document fail that row: the player must say the document would grow without limit.",
        "Ingredients and steps embedded in the document are expected: they are read with the recipe, bounded in number, and never shared.",
        "A rows model without `position` columns loses the order of ingredients and steps and is marked down.",
        "Storing only the author ID in the document, with a second read for the name, is accepted if the player says why.",
      ],
    },
    {
      id: "patterns-before-store",
      type: "implement",
      title: "Access patterns before the store",
      subskills: ["queries-first", "relational-default", "search-store"],
      prompt: [
        "A community tool library lends tools to its members. Every screen of the app shows the member's current loans. Members search the catalogue by words in a tool's description. A nightly job emails members whose loans are overdue. One tool must never be lent to two members at once. Staff can see a tool's full loan history.",
        "Before choosing a store, write each access pattern: what it reads or writes, its shape, and what it needs from the store. Then choose the model in the last row.",
      ],
      answer: {
        promptLabel: "Access pattern",
        columns: [
          { id: "shape", label: "Shape", marking: "judged" },
          { id: "needs", label: "What it needs", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A member's current loans",
            cells: {
              shape: "Read by member ID, loans not yet returned, on every screen.",
              needs: "An index on loans by member, so it is a seek, not a scan.",
            },
          },
          {
            prompt: "Search tools by description",
            cells: {
              shape: "Words anywhere in a text field, best matches first.",
              needs: "A search index fed from the database.",
            },
          },
          {
            prompt: "Overdue loans",
            cells: {
              shape: "A range on the due date, among unreturned loans, once a night.",
              needs:
                "Little: a once-a-night job can afford a scan, or a small index on the due date.",
            },
          },
          {
            prompt: "Lend a tool",
            cells: {
              shape: "Check that the tool is free and record the loan, as one step.",
              needs: "A transaction, or a constraint allowing one open loan per tool.",
            },
          },
          {
            prompt: "A tool's loan history",
            cells: {
              shape: "Read by tool ID, sorted by date.",
              needs: "An index on loans by tool and date.",
            },
          },
          {
            prompt: "The model",
            cells: {
              shape: "Members, tools and loans, related to each other and queried several ways.",
              needs:
                "A relational database with those indexes, plus a search index for descriptions fed from it.",
            },
          },
        ],
      },
      markingNotes: [
        "A player who names a store before writing the patterns is below level 4 on starting from the queries, even if the store is right.",
        "A document or key-value store for loans is marked down unless the player says how the one-open-loan rule is enforced.",
        "Searching descriptions with `LIKE '%word%'` fails the search row.",
      ],
    },
    {
      id: "stay-or-leave",
      type: "implement",
      title: "Stay relational, or leave it",
      subskills: ["relational-default", "store-types"],
      prompt: [
        "For each workload, choose the store and say what is given up compared with a relational database.",
      ],
      answer: {
        promptLabel: "Workload",
        columns: [
          {
            id: "store",
            label: "Store",
            marking: "choice",
            options: ["Relational", "Document", "Key-value", "Wide-column"],
          },
          { id: "given-up", label: "Given up", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A dental clinic's patients, appointments and invoices. No slot may be booked twice.",
            cells: {
              store: "Relational",
              "given-up":
                "Nothing. The relations and the double-booking rule are what a relational database is for.",
            },
          },
          {
            prompt:
              "Shopping carts, read and written whole by cart ID, at 60,000 writes a second at peak. A lost cart is an annoyance, not a disaster.",
            cells: {
              store: "Key-value",
              "given-up":
                "Every query except by cart ID, such as carts holding a given product, and joins.",
            },
            accept: { store: ["Document"] },
          },
          {
            prompt:
              "Delivery-van GPS pings at 250,000 writes a second, always read as one van's pings between two times.",
            cells: {
              store: "Wide-column",
              "given-up":
                "Queries by anything but van and time, joins, and transactions across vans. Other questions need a copy elsewhere.",
            },
          },
          {
            prompt:
              "A form builder where each customer designs forms with their own fields, and each submission is shown whole.",
            cells: {
              store: "Document",
              "given-up":
                "Joins, and a schema the database enforces. The application must check each submission's shape.",
            },
            accept: { store: ["Relational"] },
          },
          {
            prompt: "An equipment tracker used by 40 staff inside one company.",
            cells: {
              store: "Relational",
              "given-up": "Nothing. There is no load to justify leaving the default.",
            },
          },
        ],
      },
      markingNotes: [
        "For the form builder, Relational with a JSON column for the submission is accepted when the player says how the shape is checked.",
        'A departure justified only by "it scales better" fails its row: the player must name the access pattern that pays for it.',
        "For the carts, Document is accepted if the player still names what is given up.",
      ],
    },
    {
      id: "match-the-store",
      type: "trigger",
      title: "Nine unlabelled requirements",
      subskills: ["queries-first", "store-types", "search-store"],
      prompt: [
        "Each requirement is shown without a label.",
        "Name the store or the earlier idea it calls for, and the words that decided it.",
      ],
      statements: [
        {
          text: "We are starting a booking site for climbing gyms, with members, classes and bookings. Which database should hold them?",
          answer: "Relational",
          subconcept: "system-design.storage-fundamentals.data-model-options",
          why: '"Which database", for related entities and bookings that must not overfill a class: the default fits and gives transactions.',
        },
        {
          text: "Every product category has its own attributes, and merchandisers add new ones each week without waiting for a release. We need a flexible schema.",
          answer: "A document store, or a JSON column in a relational table",
          subconcept: "system-design.storage-fundamentals.data-model-options",
          why: '"Flexible schema": fields vary per record and change without a migration.',
        },
        {
          text: "The only access pattern is fetching a session by its token, millions of times a minute.",
          answer: "Key-value",
          subconcept: "system-design.storage-fundamentals.data-model-options",
          why: '"Access pattern" with one lookup and nothing else: a key-value store does exactly that.',
        },
        {
          text: "A messaging app shows one conversation's messages newest first, 40 at a time, and writes a billion messages a day. That is the access pattern for nearly every read.",
          answer: "Wide-column",
          subconcept: "system-design.storage-fundamentals.data-model-options",
          why: '"Access pattern" of one partition read in sorted order, at a write rate beyond one machine: partition by conversation, sort by time.',
        },
        {
          text: "Shortened links are a lookup by key only: given the code, return the long URL.",
          answer: "Key-value",
          subconcept: "system-design.storage-fundamentals.data-model-options",
          why: '"Lookup by key only": nothing else is ever asked of this data.',
        },
        {
          text: "Job seekers search by text across every advert's title and description, and expect the best matches first.",
          answer: "A search index fed from the primary database",
          subconcept: "system-design.storage-fundamentals.data-model-options",
          why: '"Search by text", ranked: an inverted index, with the database as the source of truth.',
        },
        {
          text: "The returns desk looks up a parcel by its barcode, and the query is slow, a little slower each week as parcels pile up.",
          answer: "Not a store choice: an index",
          subconcept: "system-design.storage-fundamentals.database-indexing",
          why: '"Looks up a parcel by its barcode" is a filter on one column, and "the query is slow", more so as the table grows: most likely a missing index, not the wrong store, which SD-P4.1 covers.',
        },
        {
          text: "Moving credit between two accounts must debit one and credit the other, all or nothing.",
          answer: "Not a store choice: a transaction",
          subconcept: "system-design.relational-data.transactions-and-acid",
          why: '"All or nothing": the requirement is atomicity, which SD-G4.2 covers, and it argues for staying relational.',
        },
        {
          text: "The archive of scanned forms has outgrown its disks: too much data for one machine, and it grows every day.",
          answer: "Not a store choice: sharding",
          subconcept: "system-design.core-concepts.sharding",
          why: '"Too much data for one machine": the problem is size, which SD-D2.3 covers.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "store", type: "mapping" },
      { id: "system", type: "system" },
    ],
    presets: [
      {
        id: "A",
        label: "Render order 7702, stored as rows",
        steps: [
          {
            caption:
              "Order 7702 is stored as rows in four tables. The order page needs the customer's name and each item's name, price and quantity.",
            views: [asRows(), orderSystem("Relational database", 0, null)],
          },
          {
            caption: "The client asks for the order page.",
            views: [
              asRows(),
              orderSystem("Relational database", 0, {
                from: "client",
                to: "service",
                text: "GET /orders/7702",
              }),
            ],
          },
          {
            caption: "The service reads the order row.",
            views: [
              asRows({ o: [0] }),
              orderSystem("Relational database", 1, {
                from: "service",
                to: "db",
                text: "read order 7702",
              }),
            ],
          },
          {
            caption: "It reads the customer the order points to.",
            views: [
              asRows({ o: [0], c: [0] }),
              orderSystem("Relational database", 2, {
                from: "service",
                to: "db",
                text: "read customer 41",
              }),
            ],
          },
          {
            caption: "It reads the order's items through the index on `order_id`.",
            views: [
              asRows({ o: [0], c: [0], i: [0, 1] }),
              orderSystem("Relational database", 4, {
                from: "service",
                to: "db",
                text: "read items of order 7702",
              }),
            ],
          },
          {
            caption: "It reads product 305.",
            ask: {
              kind: "value",
              prompt:
                "The order, the customer and both item rows have been read. How many more rows must be read before the page is ready?",
              answer: "Two: products 305 and 318, for their names and prices.",
            },
            views: [
              asRows({ o: [0], c: [0], i: [0, 1], p: [0] }),
              orderSystem("Relational database", 5, {
                from: "service",
                to: "db",
                text: "read product 305",
              }),
            ],
          },
          {
            caption: "It reads product 318.",
            views: [
              asRows({ o: [0], c: [0], i: [0, 1], p: [0, 1] }),
              orderSystem("Relational database", 6, {
                from: "service",
                to: "db",
                text: "read product 318",
              }),
            ],
          },
          {
            caption:
              "The page is ready after six rows from four tables. A join would send this as one query, but the database reads the same six rows.",
            views: [
              asRows({ o: [0], c: [0], i: [0, 1], p: [0, 1] }),
              orderSystem("Relational database", 6, {
                from: "service",
                to: "client",
                text: "200, order page",
              }),
            ],
          },
        ],
        switches: [
          {
            id: "as-document",
            label: "Store each order as one document",
            steps: [
              {
                caption:
                  "Each order is one document, holding its customer's name and each item's name and price.",
                views: [asDocuments(), orderSystem("Document store", 0, null)],
              },
              {
                caption: "The client asks for the order page.",
                views: [
                  asDocuments(),
                  orderSystem("Document store", 0, {
                    from: "client",
                    to: "service",
                    text: "GET /orders/7702",
                  }),
                ],
              },
              {
                caption: "The service reads document 7702, and it holds everything the page needs.",
                ask: {
                  kind: "value",
                  prompt: "How many reads does the page need now?",
                  answer: "One.",
                },
                views: [
                  asDocuments([0]),
                  orderSystem("Document store", 1, {
                    from: "service",
                    to: "db",
                    text: "read document 7702",
                  }),
                ],
              },
              {
                caption:
                  "The page is ready after one read. The price is that the customer's name and the product names are now copies.",
                views: [
                  asDocuments([0]),
                  orderSystem("Document store", 1, {
                    from: "service",
                    to: "client",
                    text: "200, order page",
                  }),
                ],
              },
            ],
          },
          {
            id: "as-key-value",
            label: "Store each order as a value under its key",
            steps: [
              {
                caption:
                  "Each order is an opaque value under the key `order:` and its ID. The store can only get and put by key.",
                views: [asKeyValue(), orderSystem("Key-value store", 0, null)],
              },
              {
                caption: "The client asks for the order page.",
                views: [
                  asKeyValue(),
                  orderSystem("Key-value store", 0, {
                    from: "client",
                    to: "service",
                    text: "GET /orders/7702",
                  }),
                ],
              },
              {
                caption: "One get by key returns the whole order.",
                views: [
                  asKeyValue(["order:7702"]),
                  orderSystem("Key-value store", 1, {
                    from: "service",
                    to: "db",
                    text: "get order:7702",
                  }),
                ],
              },
              {
                caption: "The page is ready after one read.",
                views: [
                  asKeyValue(["order:7702"]),
                  orderSystem("Key-value store", 1, {
                    from: "service",
                    to: "client",
                    text: "200, order page",
                  }),
                ],
              },
              {
                caption: "Support now asks which orders contain product 305.",
                ask: {
                  kind: "value",
                  prompt: "Which keys must the service read to answer?",
                  answer:
                    "Every key in the store. No key leads from a product to its orders, so it must scan them all, if the store can scan at all.",
                },
                views: [
                  asKeyValue(),
                  orderSystem("Key-value store", 1, {
                    from: "client",
                    to: "service",
                    text: "orders containing product 305",
                  }),
                ],
              },
              {
                caption: "The scan reads order 7702, which contains it.",
                views: [
                  asKeyValue(["order:7702"]),
                  orderSystem("Key-value store", 2, {
                    from: "service",
                    to: "db",
                    text: "scan: order:7702",
                  }),
                ],
              },
              {
                caption: "The scan reads order 7703, which contains it too.",
                views: [
                  asKeyValue(["order:7702", "order:7703"]),
                  orderSystem("Key-value store", 3, {
                    from: "service",
                    to: "db",
                    text: "scan: order:7703",
                  }),
                ],
              },
              {
                caption:
                  "Two orders, found only by reading every value. With millions of orders this query is out of reach.",
                views: [
                  asKeyValue(["order:7702", "order:7703"]),
                  orderSystem("Key-value store", 3, {
                    from: "service",
                    to: "client",
                    text: "200, 2 orders",
                  }),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "A renamed listing reaches search through the change log",
        steps: [
          {
            caption:
              "Listing 214 is called Harbour flat in the database and in the search index. The database is the source of truth.",
            views: [feedData(flat, [], flat), feedSystem(null)],
          },
          {
            caption: "The owner renames the listing.",
            views: [
              feedData(flat, [], flat),
              feedSystem({
                from: "editor",
                to: "api",
                text: "PATCH /listings/214, title Harbour loft",
              }),
            ],
          },
          {
            caption: "The API updates the row, and the change commits.",
            views: [
              feedData(loft, [], flat, ["db"]),
              feedSystem({ from: "api", to: "db", text: "UPDATE listing 214, commit" }),
            ],
          },
          {
            caption: "The committed change is appended to the change log.",
            views: [
              feedData(loft, change1, flat, ["log"]),
              feedSystem({ from: "db", to: "log", text: "change 1" }),
            ],
          },
          {
            caption: "A guest searches for loft.",
            views: [
              feedData(loft, change1, flat),
              feedSystem({ from: "guest", to: "search", text: "search: loft" }),
            ],
          },
          {
            caption: "Search still holds Harbour flat, so there is no match.",
            ask: {
              kind: "choice",
              prompt:
                "The change is in the log, and a guest searches for loft. Will they find listing 214?",
              options: ["Yes", "No"],
              answer: "No",
            },
            views: [
              feedData(loft, change1, flat, ["search"]),
              feedSystem({ from: "search", to: "guest", text: "0 results" }),
            ],
          },
          {
            caption: "The indexer reads change 1 from the log.",
            views: [
              feedData(loft, change1, flat, ["log"]),
              feedSystem({ from: "log", to: "indexer", text: "change 1" }),
            ],
          },
          {
            caption: "The indexer writes listing 214 to search by its ID.",
            ask: {
              kind: "value",
              prompt: "If the indexer crashed now and read change 1 again, what would happen?",
              answer: "It would write the same title to listing 214 again, which changes nothing.",
            },
            views: [
              feedData(loft, change1, loft, ["search"]),
              feedSystem({ from: "indexer", to: "search", text: "upsert 214, Harbour loft" }),
            ],
          },
          {
            caption: "The guest searches for loft again.",
            views: [
              feedData(loft, change1, loft),
              feedSystem({ from: "guest", to: "search", text: "search: loft" }),
            ],
          },
          {
            caption:
              "This time listing 214 is found: search caught up a short while after the commit.",
            views: [
              feedData(loft, change1, loft, ["search"]),
              feedSystem({ from: "search", to: "guest", text: "1 result: 214" }),
            ],
          },
        ],
        switches: [
          {
            id: "dual-write",
            label: "The API writes to the database and then to search itself",
            steps: [
              {
                caption:
                  "There is no change log. The API writes each change to the database, then to search.",
                views: [dualWriteData(flat, flat), dualWriteSystem("up", null)],
              },
              {
                caption: "The owner renames the listing.",
                views: [
                  dualWriteData(flat, flat),
                  dualWriteSystem("up", {
                    from: "editor",
                    to: "api",
                    text: "PATCH /listings/214, title Harbour loft",
                  }),
                ],
              },
              {
                caption: "The API updates the row, and the change commits.",
                views: [
                  dualWriteData(loft, flat, ["db"]),
                  dualWriteSystem("up", {
                    from: "api",
                    to: "db",
                    text: "UPDATE listing 214, commit",
                  }),
                ],
              },
              {
                caption: "The API crashes, and its write to search never arrives.",
                views: [
                  dualWriteData(loft, flat),
                  dualWriteSystem("down", {
                    from: "api",
                    to: "search",
                    text: "upsert 214, Harbour loft",
                    lost: true,
                  }),
                ],
              },
              {
                caption: "Later, with the API restarted, a guest searches for flat.",
                views: [
                  dualWriteData(loft, flat),
                  dualWriteSystem("up", { from: "guest", to: "search", text: "search: flat" }),
                ],
              },
              {
                caption: "Search still finds Harbour flat, a title the listing no longer has.",
                ask: {
                  kind: "value",
                  prompt: "What will bring search back in step with the database?",
                  answer:
                    "Nothing in this design. Only a full rebuild from the database, or a feed of its committed changes, would.",
                },
                views: [
                  dualWriteData(loft, flat, ["search"]),
                  dualWriteSystem("up", {
                    from: "search",
                    to: "guest",
                    text: "1 result: 214, Harbour flat",
                  }),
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
        id: "first-step",
        subskill: "queries-first",
        question:
          "A team must choose a database for a new returns-handling feature. What should they do first?",
        options: [
          {
            correct: true,
            text: "List the queries the feature will run, how often, and what each filters and sorts on.",
          },
          {
            correct: false,
            text: "Pick the store the team knows best, then shape the queries to fit it.",
            wrongIdea: "The store is chosen before the queries are known.",
          },
          {
            correct: false,
            text: "Pick a document store now, since requirements always change later.",
            wrongIdea: "The store is chosen before the queries are known.",
          },
          {
            correct: false,
            text: "Pick a key-value store, since a non-relational store will scale better whatever the queries are.",
            wrongIdea: "A non-relational store always scales better.",
          },
        ],
      },
      {
        id: "venue-saturday",
        subskill: "queries-first",
        question:
          "A team stored bookings in a key-value store keyed by booking ID. A month later the product asks for every booking at one venue next Saturday. What went wrong?",
        options: [
          {
            correct: false,
            text: "Nothing: the store scales better than a relational one, so one missing query is a fair price.",
            wrongIdea: "A non-relational store always scales better.",
          },
          {
            correct: true,
            text: "The store was picked before the access patterns were listed, and this one needs a lookup by venue and date that the key cannot give.",
          },
          {
            correct: false,
            text: "The query is fine: the store will find bookings by venue once it has enough data.",
            wrongIdea: "A key-value store can query inside its values.",
          },
          {
            correct: false,
            text: "The team should have waited to list queries until after launch.",
            wrongIdea: "The store is chosen before the queries are known.",
          },
        ],
      },
      {
        id: "profile-in-one-read",
        subskill: "store-types",
        question:
          "Which store makes it easiest to fetch one user's whole profile, with nested addresses and preferences, in one read, while still filtering profiles on a field inside them?",
        options: [
          { correct: true, text: "A document store." },
          {
            correct: false,
            text: "A key-value store, which can filter on fields inside each value.",
            wrongIdea: "A key-value store can query inside its values.",
          },
          {
            correct: false,
            text: "A search index, used as the only home of the profiles.",
            wrongIdea: "A search index can be the source of truth.",
          },
          {
            correct: false,
            text: "A wide-column store, because a non-relational store always scales better.",
            wrongIdea: "A non-relational store always scales better.",
          },
        ],
      },
      {
        id: "meter-readings",
        subskill: "store-types",
        question:
          "A utility appends a reading every minute for each of its electricity meters, and every read asks for one meter's readings over a time window. Which store fits best?",
        options: [
          {
            correct: true,
            text: "A wide-column store, partitioned by meter and sorted by time.",
          },
          {
            correct: false,
            text: "A key-value store with one key per meter whose value holds every reading.",
            wrongIdea: "A value that grows for ever is as cheap to rewrite as a small one.",
          },
          {
            correct: false,
            text: "A document store with one document per meter holding every reading.",
            wrongIdea: "A document can grow without limit.",
          },
          {
            correct: false,
            text: "Any non-relational store, since each of them scales better than relational.",
            wrongIdea: "A non-relational store always scales better.",
          },
        ],
      },
      {
        id: "good-reason-to-leave",
        subskill: "relational-default",
        question: "Which is a sound reason to move a workload off the relational default?",
        options: [
          {
            correct: false,
            text: "Non-relational stores scale better, so it is safer to start there.",
            wrongIdea: "A non-relational store always scales better.",
          },
          {
            correct: true,
            text: "Its only access pattern is a lookup by key, at a write rate one machine cannot take.",
          },
          {
            correct: false,
            text: "Choosing the store early lets the team skip listing the queries.",
            wrongIdea: "The store is chosen before the queries are known.",
          },
          {
            correct: false,
            text: "The data has relationships between several entities.",
            wrongIdea: "Relations are a reason to leave the relational model.",
          },
        ],
      },
      {
        id: "what-is-given-up",
        subskill: "relational-default",
        question:
          "Invoices move from a relational table to a key-value store keyed by invoice ID. What is given up?",
        options: [
          {
            correct: true,
            text: "Queries by anything but the invoice ID, and joins.",
          },
          {
            correct: false,
            text: "Nothing that matters: a non-relational store always scales better and serves the same queries.",
            wrongIdea: "A non-relational store always scales better.",
          },
          {
            correct: false,
            text: "Only the SQL syntax; every query still works through the key.",
            wrongIdea: "A key-value store can query inside its values.",
          },
          {
            correct: false,
            text: "The ability to keep more than one field per invoice.",
            wrongIdea: "A value can hold only one field.",
          },
        ],
      },
      {
        id: "old-copies",
        subskill: "denormalisation",
        question:
          "Each review stores a copy of its reviewer's display name. A reviewer renames themself. What happens to the copies?",
        options: [
          {
            correct: true,
            text: "They keep the old name until a job finds and updates each one.",
          },
          {
            correct: false,
            text: "The database updates them, because a copy follows its source.",
            wrongIdea: "Copied data stays consistent on its own.",
          },
          {
            correct: false,
            text: "They update the next time someone reads them.",
            wrongIdea: "Copied data stays consistent on its own.",
          },
          {
            correct: false,
            text: "They are deleted, since they no longer match.",
            wrongIdea: "The database polices copies.",
          },
        ],
      },
      {
        id: "define-denormalisation",
        subskill: "denormalisation",
        question: "Which sentence describes denormalisation?",
        options: [
          {
            correct: false,
            text: "Splitting tables so that each fact is stored once.",
            wrongIdea: "Confuses denormalisation with normalisation.",
          },
          {
            correct: true,
            text: "Copying data to where it is read, so reads get faster and every change must update each copy.",
          },
          {
            correct: false,
            text: "Copying data to where it is read, after which the copies keep themselves in step.",
            wrongIdea: "Copied data stays consistent on its own.",
          },
          {
            correct: false,
            text: "Removing the indexes from a table to speed up writes.",
            wrongIdea: "Confuses denormalisation with dropping indexes.",
          },
        ],
      },
      {
        id: "fan-out-writes",
        subskill: "denormalisation",
        question:
          "Each new post is copied into the feed of every follower. An account with 350,000 followers posts 9 times a day. How many feed writes is that a day?",
        options: [
          { correct: true, text: "3,150,000" },
          {
            correct: false,
            text: "9",
            wrongIdea: "A post is written once however many feeds hold a copy.",
          },
          {
            correct: false,
            text: "350,000",
            wrongIdea: "Counts the copies of one post, not of the day's posts.",
          },
          {
            correct: false,
            text: "About 38,900",
            wrongIdea: "Divides the followers by the posts.",
          },
        ],
      },
      {
        id: "source-of-truth",
        subskill: "search-store",
        question:
          "A shop adds text search over its catalogue. Where should the catalogue's source of truth live?",
        options: [
          {
            correct: true,
            text: "In the primary database, with the search index a copy fed from its changes.",
          },
          {
            correct: false,
            text: "In the search index alone, since it already holds every field.",
            wrongIdea: "A search index can be the source of truth.",
          },
          {
            correct: false,
            text: "In both, with the API writing to each and trusting them to agree.",
            wrongIdea: "Copied data stays consistent on its own.",
          },
          {
            correct: false,
            text: "In whichever store was set up first, before the queries were written down.",
            wrongIdea: "The store is chosen before the queries are known.",
          },
        ],
      },
      {
        id: "index-lost",
        subskill: "search-store",
        question: "The search cluster loses its data in a disk failure. What follows?",
        options: [
          {
            correct: true,
            text: "Rebuild it by reading every product from the database. Nothing is lost.",
          },
          {
            correct: false,
            text: "The products are gone, because the search index was their only full copy.",
            wrongIdea: "A search index can be the source of truth.",
          },
          {
            correct: false,
            text: "Nothing needs doing: the index will refill itself from the database without a feed or a rebuild.",
            wrongIdea: "Copied data stays consistent on its own.",
          },
          {
            correct: false,
            text: "Copy the search index back into the database to restore it.",
            wrongIdea: "A search index can be the source of truth.",
          },
        ],
      },
      {
        id: "search-lag",
        subskill: "search-store",
        question: "Why is a newly added product sometimes missing from search for a few seconds?",
        options: [
          {
            correct: false,
            text: "It should never be: a copy stays in step with its source on its own.",
            wrongIdea: "Copied data stays consistent on its own.",
          },
          {
            correct: false,
            text: "The search index is the source of truth, and the database is behind it.",
            wrongIdea: "A search index can be the source of truth.",
          },
          {
            correct: true,
            text: "The index is fed after the commit, through a log or a queue, so it trails the database.",
          },
          {
            correct: false,
            text: "The database write failed and will be retried.",
            wrongIdea: "Any delay means a failure.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "two-models",
        fields: [
          {
            id: "rows",
            label: "As rows",
            asks: "The tables, their keys and the foreign keys between them.",
            subskills: ["store-types", "queries-first"],
          },
          {
            id: "document",
            label: "As a document",
            asks: "The document's shape: what is embedded, what is referenced, and why.",
            subskills: ["store-types", "denormalisation"],
          },
          {
            id: "easy",
            label: "Queries each makes easy",
            asks: "For each model, the queries it serves in one cheap read.",
            subskills: ["queries-first", "store-types"],
          },
          {
            id: "hard",
            label: "What each makes hard",
            asks: "For each model, one query or write that gets harder, and why.",
            subskills: ["denormalisation", "relational-default"],
          },
          {
            id: "choice",
            label: "Choice",
            asks: "The model you would ship, and the access pattern that decided it.",
            subskills: ["relational-default", "queries-first"],
          },
        ],
      },
      {
        id: "store-choice",
        fields: [
          {
            id: "patterns",
            label: "Access patterns",
            asks: "For each workload, what it reads and writes, how often, and by which key or filter.",
            subskills: ["queries-first"],
          },
          {
            id: "store",
            label: "Store",
            asks: "The store for each workload.",
            subskills: ["store-types", "relational-default"],
          },
          {
            id: "given-up",
            label: "Given up",
            asks: "For each store that is not relational, what it gives up and why that is acceptable.",
            subskills: ["relational-default"],
          },
          {
            id: "search",
            label: "Search",
            asks: "Where text search runs, and how it is fed.",
            subskills: ["search-store"],
          },
        ],
      },
      {
        id: "copy-and-sync",
        fields: [
          {
            id: "copies",
            label: "Where the data lives",
            asks: "Every copy of the data, and which one is the source of truth.",
            subskills: ["denormalisation", "search-store"],
          },
          {
            id: "write-path",
            label: "Write path",
            asks: "Numbered steps from the write to every copy being updated.",
            subskills: ["denormalisation", "search-store"],
          },
          {
            id: "window",
            label: "While copies disagree",
            asks: "What a reader can see while the copies differ, and for how long.",
            subskills: ["denormalisation", "search-store"],
          },
          {
            id: "failure",
            label: "Failure and repair",
            asks: "What happens if a step fails, and how the copies are brought back in step.",
            subskills: ["search-store", "denormalisation"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "blog-two-ways",
        form: "two-models",
        prompt:
          "Model a blog post with comments as rows and as a document, and list the queries each makes easy.",
        judgeLooksFor: [
          "Rows: `posts` and `comments` with `post_id` as a foreign key, and an author table referenced by ID.",
          "Document: the post with its text and metadata; comments either embedded with a stated limit, or kept in their own collection because they grow without limit.",
          "Rows make it easy to list one user's comments across all posts and to count comments per post.",
          "The document makes it easy to render one post with its comments in one read.",
          "A copied author name named as a write that gets harder.",
          "A choice tied to the access pattern that decided it.",
        ],
      },
      {
        id: "three-workloads",
        form: "store-choice",
        prompt:
          "Choose and defend a database for a booking system, a chat history and product search.",
        judgeLooksFor: [
          "Booking: relational, because a seat or slot must not be sold twice and a transaction or constraint enforces it.",
          "Chat history: a wide-column store partitioned by conversation and sorted by time, or relational until the write rate demands otherwise, with the reason.",
          "Product search: a search index fed from the relational catalogue, which stays the source of truth.",
          "What each non-relational choice gives up, stated.",
          "Access patterns written before the stores are named.",
        ],
      },
      {
        id: "copied-author-name",
        form: "copy-and-sync",
        prompt:
          "Copy an author's name into each post and state what must happen when the name changes.",
        judgeLooksFor: [
          "The authors table stays the source of truth, and each post keeps the author ID beside the copied name.",
          "A rename updates the author row, then a job finds every post by author ID and rewrites the copy.",
          "Readers can see old and new names side by side until the job finishes.",
          "The job can be rerun safely, and a failed run is repaired by running it again.",
        ],
      },
      {
        id: "search-in-step",
        form: "copy-and-sync",
        prompt: "Explain how a search index stays in step with the primary database.",
        judgeLooksFor: [
          "The database is the source of truth, and the index is a copy.",
          "Committed changes flow through change data capture or an outbox into a log, and an indexer writes them to the index by ID.",
          "A short delay before a change is searchable, stated as expected behaviour.",
          "Replaying a change is harmless, because each write sets a document by its ID.",
          "A lost index is rebuilt from the database.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Which query did you list first, and how did it decide the store?"',
    '"Name one thing your choice gives up, and the requirement that makes that acceptable."',
    '"Where is the source of truth for each piece of data, and which copies can be stale?"',
    '"A new query arrives next month that your keys do not serve. What do you do?"',
  ],
} satisfies SubconceptInput;
