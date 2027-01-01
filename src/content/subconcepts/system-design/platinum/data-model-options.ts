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
        "For each action, count the rows or documents read or written under each model, reading each distinct row once. Then say what you counted: which rows, and which documents.",
      ],
      table: {
        promptLabel: "Action",
        columns: [
          { id: "normalised", label: "Normalised: rows", marking: "exact" },
          { id: "copied", label: "Denormalised: documents", marking: "exact" },
          { id: "counted", label: "What you counted", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Render the playlist page (rows or documents read)",
            cells: {
              normalised: "13",
              copied: "1",
              counted:
                "Rows: the playlist, its owner, 4 rows of `playlist_tracks`, 4 tracks and 3 artists. Documents: the playlist.",
            },
            calc: { normalised: "1 + 1 + 4 + 4 + 3", copied: "1" },
          },
          {
            prompt:
              "The artist Nova Lark changes her stage name. Her tracks appear in 500 playlists. (rows or documents written)",
            cells: {
              normalised: "1",
              copied: "500",
              counted:
                "Rows: hers in `artists`. Documents: every playlist that holds a copy of her name.",
            },
            calc: { normalised: "1" },
          },
          {
            prompt:
              "One track's title is corrected. It sits in 120 playlists. (rows or documents written)",
            cells: {
              normalised: "1",
              copied: "120",
              counted:
                "Rows: the track's. Documents: every playlist that holds a copy of the title.",
            },
            calc: { normalised: "1" },
          },
          {
            prompt:
              "A fifth track, already in the app's catalogue, is added to this playlist. (rows or documents written)",
            cells: {
              normalised: "1",
              copied: "1",
              counted:
                "Rows: a new one in `playlist_tracks`. Documents: the playlist, with the title and the artist's name copied in.",
            },
            calc: { normalised: "1", copied: "1" },
          },
        ],
      },
      markingNotes: [
        "A join fetches the page with one query, but the database still reads all 13 rows.",
      ],
    },
    {
      id: "into-the-search-index",
      type: "trace",
      title: "From the products table to search",
      subskills: ["search-store"],
      prompt: [
        "An outdoor shop's `products` table is the source of truth. Every committed change is appended to a change log. An indexer reads the log every 2 seconds, at t = 2, 4, 6 and so on, and at once writes what it read to the search index by product ID. The search index makes a write searchable 1 second after it arrives. The indexer records how far it has read only after it has written to the index.",
        "At each moment, which title does the database hold for the product in the row, which title does a search find it under, and why does search show that? Old means the title from before the change in the row.",
      ],
      table: {
        promptLabel: "Moment",
        columns: [
          {
            id: "primary",
            label: "Database",
            marking: "choice",
            options: ["Old title", "New title", "Not there"],
          },
          {
            id: "search",
            label: "Search",
            marking: "choice",
            options: ["Old title", "New title", "Not there"],
          },
          { id: "why", label: "Why search shows that", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "t = 1.0 s. Product 5120 was renamed from Fell boots to Fell walking boots, and the change committed at t = 0.3 s.",
            cells: {
              primary: "New title",
              search: "Old title",
              why: "The change is waiting in the log: the indexer does not read it until t = 2.",
            },
          },
          {
            prompt: "t = 2.5 s. Product 5120 again.",
            cells: {
              primary: "New title",
              search: "Old title",
              why: "The indexer wrote it at t = 2, but it is not searchable until t = 3.",
            },
            calc: { why: "2 + 1" },
          },
          {
            prompt: "t = 3.5 s. Product 5120 again.",
            cells: {
              primary: "New title",
              search: "New title",
              why: "It has been searchable since t = 3.",
            },
            calc: { why: "2 + 1" },
          },
          {
            prompt:
              "t = 3.9 s. A bulk edit that began at t = 3.2 s renames product 5141. It has not committed yet.",
            cells: {
              primary: "Old title",
              search: "Old title",
              why: "Only a committed change goes into the log, so there is nothing for the indexer to read.",
            },
          },
          {
            prompt: "t = 4.5 s. Product 5133 was renamed, and the change committed at t = 2.1 s.",
            cells: {
              primary: "New title",
              search: "Old title",
              why: "It just missed the read at t = 2. It was read at t = 4 and is searchable at t = 5.",
            },
            calc: { why: ["2 + 2", "4 + 1"] },
          },
          {
            prompt: "t = 6.5 s. Product 5158 was deleted, and the delete committed at t = 4.6 s.",
            cells: {
              primary: "Not there",
              search: "Old title",
              why: "The delete was read at t = 6 and shows in search at t = 7.",
            },
            calc: { why: ["4 + 2", "6 + 1"] },
          },
          {
            prompt:
              "t = 12.5 s. Product 5165 was renamed, and the change committed at t = 7.2 s. The indexer wrote it to the index at t = 8 s, then crashed. At t = 11 s it restarted, read the same change again and wrote it again.",
            cells: {
              primary: "New title",
              search: "New title",
              why: "The second write put the same title under the same product ID, so it changed nothing.",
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
              why: "Each copy keeps the old name until something rewrites it.",
            },
          },
          {
            prompt: "The search index entries for her listings",
            cells: {
              action: "It catches up on its own",
              why: "Each listing update goes into the change log, and the indexer carries it into search a little later.",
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
              why: "The cached page expires within 10 minutes, and the next one is built with the new name.",
            },
            accept: { action: ["Update it now"] },
          },
          {
            prompt: "The `seller_id` stored in each listing",
            cells: {
              action: "Leave it as it is",
              why: "Only the name changed. The ID still leads to the same seller.",
            },
          },
        ],
      },
      markingNotes: [
        "Clearing the cached seller page now is right too, when 10 minutes of the old name is too long.",
      ],
    },
    {
      id: "into-a-key-value-store",
      type: "predict",
      title: "After the move to a key-value store",
      subskills: ["relational-default", "store-types"],
      prompt: [
        "A user service moves its `users` table to a key-value store. Each key is a user ID such as `u_8812`, and each value is the whole profile as JSON. The store can get, put and delete one key, and nothing else.",
        "For each operation, say whether gets, puts and deletes by user ID are enough, and what the operation takes.",
      ],
      table: {
        promptLabel: "Operation",
        columns: [
          {
            id: "possible",
            label: "User IDs are enough",
            marking: "choice",
            options: ["Yes", "No"],
          },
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
              takes: "Get the profile, change one field, and put the whole value back.",
            },
          },
          {
            prompt: "Log in by email address",
            cells: {
              possible: "No",
              takes:
                "A second key from each email address to its user ID, which the application must write and keep in step.",
            },
          },
          {
            prompt: "List the users who signed up last week",
            cells: {
              possible: "No",
              takes:
                "A list of user IDs for each week or day, which the application adds to at every sign-up.",
            },
          },
          {
            prompt: "Count users per country",
            cells: {
              possible: "No",
              takes:
                "A count per country that the application keeps, or a copy of the profiles in a store that can group them, such as a relational database.",
            },
          },
          {
            prompt: "Show the profiles of 12 users whose IDs are known",
            cells: { possible: "Yes", takes: "One get for each of the 12 keys." },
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
        "Say whether the copy is worth it. Then name the read it speeds up and the write it makes harder, or say that no write gets harder.",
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
              why: "Comment lists show names without looking up the authors. A rename, which is rare, must rewrite all of that author's comments.",
            },
          },
          {
            prompt:
              "Copy each product's price into the lines of every open shopping cart. Prices change hourly, and the cart must always show the current price.",
            cells: {
              worth: "No",
              why: "The cart would show prices without looking up the products. Every hourly price change would have to rewrite every cart that holds the product.",
            },
          },
          {
            prompt:
              "Store each order's total on the order row when it is placed. Orders never change after checkout.",
            cells: {
              worth: "Yes",
              why: "Order lists show totals without adding up line items. No write gets harder, because an order never changes.",
            },
          },
          {
            prompt:
              "Copy every new post into the feed list of each of the author's followers. One author has 2 million followers and posts 4 times a day.",
            cells: {
              worth: "No",
              why: "Opening a feed becomes one read. Publishing gets harder: this author alone costs 8,000,000 feed writes a day.",
            },
            accept: { worth: ["Yes"] },
            calc: { why: "2_000_000 * 4" },
          },
          {
            prompt:
              "Copy a customer's delivery address into each shipment record. Customers can edit their address book at any time.",
            cells: {
              worth: "Yes",
              why: "A shipment shows its address without looking up the customer. No write gets harder, because the copy must stay as it was when the parcel left.",
            },
          },
        ],
      },
      markingNotes: [
        "For the author with 2 million followers, Yes is right too when you say how many feeds each post must be written to.",
      ],
    },
    {
      id: "what-each-makes-easy",
      type: "predict",
      title: "Stores for a fitness app",
      subskills: ["store-types"],
      prompt: [
        "A fitness app is choosing where to keep each part of its data. It may use the same type of store for more than one part.",
        "For each part, choose the type of store that suits it best, and say what that store makes easy here.",
      ],
      table: {
        promptLabel: "Part of the app",
        columns: [
          {
            id: "store",
            label: "Store",
            marking: "choice",
            options: ["Relational", "Document", "Key-value", "Wide-column"],
          },
          { id: "easy", label: "What it makes easy here", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "People, clubs and who belongs to which. Screens ask for a person's clubs, a club's members, and the clubs two friends share.",
            cells: {
              store: "Relational",
              easy: "Joins: the same few tables answer all three questions, and new ones later.",
            },
          },
          {
            prompt:
              "Finished workouts, each with its exercises and sets nested inside. A workout is saved once and always shown whole, and each sport has its own fields.",
            cells: {
              store: "Document",
              easy: "Writing and reading one whole nested record in one go, with fields that differ from record to record.",
            },
          },
          {
            prompt:
              "Places on paid challenges. Two people must never both be given the last place.",
            cells: {
              store: "Relational",
              easy: "Checking for a place and taking it as one step, in a transaction or under a constraint.",
            },
          },
          {
            prompt: "Login sessions, fetched and renewed by their token on every request.",
            cells: {
              store: "Key-value",
              easy: "A very fast get or put by one key, spread over as many machines as it needs.",
            },
          },
          {
            prompt:
              "Heart-rate samples, one a second for every workout in progress, read back as one workout's samples between two times.",
            cells: {
              store: "Wide-column",
              easy: "Taking a very high rate of writes and keeping each workout's samples together in time order, so that a stretch of one is a single read.",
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
        "Model a recipe as relational rows and as a document, then answer the questions below for each model. In the first row, show what keeps the steps in order and where the reviews go.",
      ],
      answer: {
        promptLabel: "Question",
        columns: [
          { id: "rows", label: "As rows", marking: "judged" },
          { id: "document", label: "As a document", marking: "judged" },
        ],
        rows: [
          {
            prompt: "What is the model?",
            cells: {
              rows: "`recipes(id, title, author_id)`, `ingredients(recipe_id, position, name, quantity)`, `steps(recipe_id, position, text)` and `reviews(id, recipe_id, user_id, stars, body)`, with the authors in `users`.",
              document:
                "`{_id, title, author: {id, name}, ingredients: [{name, quantity}], steps: [text]}`, where the lists keep their own order. Reviews go in a collection of their own, each with its recipe's ID.",
            },
          },
          {
            prompt:
              "What is read to show a recipe with its author's name, but without its reviews?",
            cells: {
              rows: "The recipe, its author, its ingredients and its steps, in one query with joins or a few lookups by ID.",
              document: "One document, because the author's name is copied into it.",
            },
          },
          {
            prompt: "What makes it fast to find the recipes that use tahini?",
            cells: {
              rows: "An index on `ingredients(name)`.",
              document: "An index on the ingredient names inside the documents.",
            },
          },
          {
            prompt: "A recipe that has 20,000 reviews gets one more. What is written?",
            cells: {
              rows: "One new row in `reviews`.",
              document: "One new document in the reviews collection. The recipe's does not change.",
            },
          },
        ],
      },
      markingNotes: [
        "Reviews kept inside the recipe make its document grow without limit, and every new review then writes to that document.",
        "Ingredients and steps belong inside the document: they are read with the recipe, few in number and never shared.",
        "Rows have no order of their own, so the steps need a column such as `position`.",
        "A document that holds only the author's ID is fine too. The page then takes a second read for the name.",
      ],
    },
    {
      id: "patterns-before-store",
      type: "implement",
      title: "Access patterns before the store",
      subskills: ["queries-first", "relational-default", "search-store"],
      prompt: [
        "A community tool library lends tools to its members. Every screen of the app shows the member's current loans. Members search the catalogue by words in a tool's description, with the best matches first. A nightly job emails members whose loans are overdue. One tool must never be lent to two members at once. Staff can open a tool's loan history, newest loan first.",
        "For each access pattern, write what it filters on, sorts by or must check. Then choose the store that serves it, using as few stores as the patterns allow.",
      ],
      answer: {
        promptLabel: "Access pattern",
        columns: [
          { id: "shape", label: "Filter, sort or check", marking: "judged" },
          {
            id: "store",
            label: "Store",
            marking: "choice",
            options: [
              "Relational database",
              "Key-value store",
              "Wide-column store",
              "Search index",
            ],
          },
        ],
        rows: [
          {
            prompt: "A member's current loans",
            cells: {
              shape: "Filters on the member's ID and on loans not yet returned.",
              store: "Relational database",
            },
          },
          {
            prompt: "Tools found by description",
            cells: {
              shape:
                "Filters on words anywhere in the text, and sorts by how well each tool matches.",
              store: "Search index",
            },
          },
          {
            prompt: "Overdue loans",
            cells: {
              shape: "Filters on a due date before today and on loans not yet returned.",
              store: "Relational database",
            },
          },
          {
            prompt: "Lending a tool",
            cells: {
              shape: "Checks that the tool has no open loan and records the new one, as one step.",
              store: "Relational database",
            },
          },
          {
            prompt: "A tool's loan history",
            cells: {
              shape: "Filters on the tool's ID and sorts by loan date, newest first.",
              store: "Relational database",
            },
          },
        ],
      },
      markingNotes: [
        "The rule about lending a tool twice needs a transaction or a constraint over the loans, so the other patterns that read loans use the same store.",
        "The search index is fed from the relational database, which stays the source of truth for the tools.",
      ],
    },
    {
      id: "stay-or-leave",
      type: "implement",
      title: "Stay relational, or leave it",
      subskills: ["relational-default", "store-types"],
      prompt: [
        "For each workload, choose the store. If you leave the relational default, name one thing you give up. If you stay, name one thing you keep.",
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
          { id: "given-up", label: "Given up by leaving, or kept by staying", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A dental clinic's patients, appointments and invoices. No slot may be booked twice.",
            cells: {
              store: "Relational",
              "given-up":
                "Kept: a rule inside the database that stops two bookings of one slot, and joins from patients to invoices.",
            },
          },
          {
            prompt:
              "Shopping carts, read and written whole by cart ID, at 60,000 writes a second at peak. A lost cart is an annoyance, not a disaster.",
            cells: {
              store: "Key-value",
              "given-up":
                "Given up: finding carts by anything but their ID, such as those holding one product, and joins.",
            },
            accept: { store: ["Document"] },
          },
          {
            prompt:
              "Delivery-van GPS pings at 250,000 writes a second, always read as one van's pings between two times.",
            cells: {
              store: "Wide-column",
              "given-up":
                "Given up: cheap queries by anything but van and time, joins, and transactions across vans.",
            },
          },
          {
            prompt:
              "A form builder where each customer designs forms with their own fields, and each submission is shown whole.",
            cells: {
              store: "Document",
              "given-up":
                "Given up: a schema that the database checks, so the application must check each submission, and joins.",
            },
            accept: { store: ["Relational"] },
          },
          {
            prompt: "An equipment tracker used by 40 staff inside one company.",
            cells: {
              store: "Relational",
              "given-up":
                "Kept: joins, constraints, and any query the staff think of later. The load is no reason to leave.",
            },
          },
        ],
      },
      markingNotes: [
        "Any one of the things listed is enough.",
        "For the form builder, Relational is right too, with each submission in a JSON column. It keeps joins and transactions.",
        "For the carts, Document is right too. It gives up joins and constraints.",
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
          "A team is building a feature that handles returned parcels. One engineer wants a document store and another wants a relational database. Which of these would do most to settle it?",
        options: [
          {
            correct: false,
            text: "A diagram of the entities and how they relate to one another.",
            wrongIdea: "The shape of the data decides the store, whatever is asked of it.",
          },
          {
            correct: true,
            text: "A list of the reads and writes the feature makes, and how often.",
          },
          {
            correct: false,
            text: "A forecast of how many rows there will be three years from now.",
            wrongIdea: "The size of the data decides the store, whatever is asked of it.",
          },
          {
            correct: false,
            text: "A benchmark of both stores on the same machine, one record at a time.",
            wrongIdea:
              "One store is faster at everything, so the store can be chosen before the queries.",
          },
        ],
      },
      {
        id: "profile-in-one-read",
        subskill: "store-types",
        question:
          "A user's profile has nested addresses and preferences. The app must load a whole profile by reading one record, and support staff must be able to find profiles cheaply by the city in an address. Which design does both?",
        options: [
          {
            correct: false,
            text: "A key-value store, with the user ID as key and the profile as value.",
            wrongIdea: "A key-value store can search by what is inside its values.",
          },
          {
            correct: false,
            text: "A wide-column store, partitioned by user ID, with the city as a column.",
            wrongIdea: "A wide-column store finds rows cheaply by any column, not only by the key.",
          },
          {
            correct: true,
            text: "A document store, with one document per user and an index on the city.",
          },
          {
            correct: false,
            text: "A relational database, with addresses in a table indexed on the city.",
            wrongIdea: "A join over several tables is the same as reading one record.",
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
            text: "A key-value store with one key per reading, since it scales better than tables.",
            wrongIdea: "A non-relational store always scales better, whatever the reads ask for.",
          },
        ],
      },
      {
        id: "good-reason-to-leave",
        subskill: "relational-default",
        question:
          "Four teams ask to move their data out of the company's relational database. Whose case is strongest?",
        options: [
          {
            correct: false,
            text: "Staff records: the table gains new columns every few months.",
            wrongIdea: "A schema that changes needs a store without a schema.",
          },
          {
            correct: false,
            text: "Stock levels: the table has reached 70 million rows and is growing.",
            wrongIdea: "A large table is too much for a relational database, even with indexes.",
          },
          {
            correct: true,
            text: "Device settings: 90,000 writes a second, read back by device ID.",
          },
          {
            correct: false,
            text: "Order pages: each one joins five tables to show a single order.",
            wrongIdea: "Joins are slow even when they follow indexed keys for one order.",
          },
        ],
      },
      {
        id: "what-is-given-up",
        subskill: "relational-default",
        question:
          "Invoices move from relational tables to a document store. Each invoice becomes one document, stored under its invoice number, with its lines and its customer's ID inside. Which guarantee does the database stop giving?",
        options: [
          {
            correct: false,
            text: "That an invoice and its lines are saved together or not at all.",
            wrongIdea: "A document store cannot write one document as a single step.",
          },
          {
            correct: false,
            text: "That two invoices are never stored under the same number.",
            wrongIdea: "Only a relational database can keep a key unique.",
          },
          {
            correct: false,
            text: "That an invoice is still there after the server restarts.",
            wrongIdea: "Only a relational database writes its data safely to disk.",
          },
          {
            correct: true,
            text: "That the customer an invoice points to really exists.",
          },
        ],
      },
      {
        id: "old-copies",
        subskill: "denormalisation",
        question:
          "Each review holds its reviewer's ID and a copy of their display name. A month after one reviewer changed their name, half of their reviews show the new name and half show the old one. What is the most likely cause?",
        options: [
          {
            correct: false,
            text: "The database is still passing the new name on to the remaining copies.",
            wrongIdea: "The database keeps copied data in step on its own.",
          },
          {
            correct: true,
            text: "The job that rewrites the copies stopped before it reached them all.",
          },
          {
            correct: false,
            text: "Nobody has opened the other reviews since the name was changed.",
            wrongIdea: "A copy is brought up to date when someone reads it.",
          },
          {
            correct: false,
            text: "The other reviews hold an ID that still leads to the old name.",
            wrongIdea: "A change of name leaves the old name behind under the same ID.",
          },
        ],
      },
      {
        id: "define-denormalisation",
        subskill: "denormalisation",
        question: "Which of these changes to a library's database is a denormalisation?",
        options: [
          {
            correct: false,
            text: "Moving author names to a table of their own, so that each is stored once.",
            wrongIdea: "Denormalising means splitting tables up, when that is normalising.",
          },
          {
            correct: false,
            text: "Indexing books by author name, so that a search by author reads less.",
            wrongIdea: "Any structure that speeds up reads is a denormalisation.",
          },
          {
            correct: false,
            text: "Splitting loans into a table per year, so that this year's stays small.",
            wrongIdea: "Dividing a table's rows is a denormalisation, when it is partitioning.",
          },
          {
            correct: true,
            text: "Storing each book's title on its loans, so that a loan list needs no join.",
          },
        ],
      },
      {
        id: "fan-out-writes",
        subskill: "denormalisation",
        question:
          "An app copies the full text of every post into the feed of each follower, so that opening a feed reads one list. Which of these causes the most writes?",
        options: [
          {
            correct: false,
            text: "A million people open their feeds within the same minute.",
            wrongIdea: "Reading the copies costs writes too.",
          },
          {
            correct: false,
            text: "A person with 900 followers publishes 35 posts in a day.",
            wrongIdea: "The number of posts matters more than the number of copies.",
          },
          {
            correct: true,
            text: "A person with 350,000 followers corrects a typo in one post.",
          },
          {
            correct: false,
            text: "Fifty people with 600 followers each publish a post at once.",
            wrongIdea:
              "Posts that arrive together cost more writes than one post with many copies.",
          },
        ],
      },
      {
        id: "source-of-truth",
        subskill: "search-store",
        question:
          "A shop's product database feeds its search index through a change log. To fix a wrong price quickly, someone corrects it in the search index and nowhere else. What happens?",
        options: [
          {
            correct: false,
            text: "The indexer sees that the two differ and copies the fix to the database.",
            wrongIdea: "The feed between the two stores runs both ways.",
          },
          {
            correct: true,
            text: "The fix lasts until the product next changes, and then the index loses it.",
          },
          {
            correct: false,
            text: "Checkout charges the corrected price, because it is the latest version.",
            wrongIdea: "The newest copy is the true one, whichever store holds it.",
          },
          {
            correct: false,
            text: "The indexer stops at that product, because the two prices conflict.",
            wrongIdea: "The indexer compares the two stores before it writes.",
          },
        ],
      },
      {
        id: "index-lost",
        subskill: "search-store",
        question:
          "A disk failure destroys a shop's search index. The change log that feeds it keeps the last 7 days of changes. How does the team get a complete, current index back?",
        options: [
          {
            correct: false,
            text: "Restart the indexer, and let it carry on from the last change it recorded.",
            wrongIdea: "The feed refills an index, when it only carries changes to it.",
          },
          {
            correct: false,
            text: "Replay the log from its oldest change, and let the index fill up as it goes.",
            wrongIdea: "The log holds every product, not only those changed in the last 7 days.",
          },
          {
            correct: false,
            text: "Restore last night's copy of the index, then carry on from the newest change.",
            wrongIdea:
              "A restored copy is current, when it lacks every change made since it was taken.",
          },
          {
            correct: true,
            text: "Load every product from the database, then apply the changes logged meanwhile.",
          },
        ],
      },
      {
        id: "search-lag",
        subskill: "search-store",
        question:
          "A seller saves a new price and is taken to the listing's page, which is filled from the search index. The index is fed from the database and runs about 3 seconds behind, so the page shows the old price. Which is the soundest fix?",
        options: [
          {
            correct: true,
            text: "Fill the listing's page from the database, and keep the index for searches.",
          },
          {
            correct: false,
            text: "Write the new price to the index first, and to the database after that.",
            wrongIdea:
              "The index can be the source of truth, even when the database write then fails.",
          },
          {
            correct: false,
            text: "Put the database write and the index write into one database transaction.",
            wrongIdea: "A database transaction also covers a write to another store.",
          },
          {
            correct: false,
            text: "Hold the seller's page back for 3 seconds after each save before loading it.",
            wrongIdea: "A delay that is usually 3 seconds is never longer.",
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
            asks: "The document's shape: what is embedded, what is kept elsewhere, and why.",
            subskills: ["store-types", "denormalisation"],
          },
          {
            id: "easy",
            label: "Queries each makes easy",
            asks: "For each model, one or two queries it serves cheaply.",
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
            asks: "For each workload, its main reads and writes, and the key, filter or rule each one depends on.",
            subskills: ["queries-first"],
          },
          {
            id: "store",
            label: "Store",
            asks: "The store for each workload, and the access pattern that decides it.",
            subskills: ["store-types", "relational-default"],
          },
          {
            id: "given-up",
            label: "Given up",
            asks: "For each store that is not relational, one thing it gives up, and why that is acceptable.",
            subskills: ["relational-default"],
          },
          {
            id: "search",
            label: "Search",
            asks: "Where text search runs, how it is fed, and which store is the source of truth.",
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
          "Model a blog post with comments as rows and as a document, and list the queries each makes easy. Every post and every comment has an author, and a popular post collects thousands of comments.",
        judgeLooksFor: [
          "Rows: `posts` and `comments`, with `post_id` as a foreign key, and a table of authors that both point to.",
          "Document: the post with its text, and the comments either embedded up to a stated limit or kept in a collection of their own, with the reason.",
          "A query that the rows serve cheaply, such as one person's comments across all posts.",
          "A query that the document serves cheaply, such as one post with its newest comments in one read.",
          "For each model, a query or write that gets harder, such as renaming an author whose name is copied into documents.",
          "A choice tied to the access pattern that decided it.",
        ],
      },
      {
        id: "three-workloads",
        form: "store-choice",
        prompt:
          "Choose and defend a database for a booking system, a chat history and product search.",
        judgeLooksFor: [
          "The main reads and writes of each workload, with the key, filter or rule each depends on.",
          "Booking: relational, because a seat or slot must not be sold twice and a transaction or constraint enforces it.",
          "Chat history: a wide-column store, partitioned by conversation and sorted by time, or relational with an index on the same two columns, with the reason.",
          "Product search: a search index fed from the relational catalogue, which stays the source of truth.",
          "One thing each non-relational choice gives up, and why that is acceptable here.",
        ],
      },
      {
        id: "copied-author-name",
        form: "copy-and-sync",
        prompt:
          "A news site copies an author's name into each post, so that a post's page needs one read. One author has written 6,400 posts, and keeps publishing. State what must happen when the name changes, including to a post published while the change is under way.",
        judgeLooksFor: [
          "The authors table is the source of truth, and each post keeps the author's ID beside the copied name.",
          "The author's row changes first, so that a post published from then on copies the new name.",
          "A job then finds the author's posts by author ID and rewrites the copied name in each.",
          "Readers can see the old name on some posts and the new name on others until the job ends, with a rough idea of how long that is.",
          "A job that fails part of the way is run again, which is safe because writing the same name twice changes nothing.",
        ],
      },
      {
        id: "search-in-step",
        form: "copy-and-sync",
        prompt:
          "A job board's API writes each vacancy to the database and then to the search index, and search still lists some vacancies that employers withdrew weeks ago. Explain how a search index stays in step with the primary database when it is fed from the database instead. Follow one withdrawn vacancy through your steps, and say how to correct the vacancies that are already wrong.",
        judgeLooksFor: [
          "The database is the source of truth, and the index is a copy.",
          "The withdrawal commits in the database, is recorded in a change log through change data capture or an outbox, and is then carried to the index by an indexer, by vacancy ID.",
          "Search can still list the vacancy for a short while, in seconds.",
          "An indexer that fails reads the change again when it restarts, which is harmless because each write or removal goes by ID.",
          "The vacancies already wrong are put right from the database, by rebuilding the index or by comparing the two.",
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
