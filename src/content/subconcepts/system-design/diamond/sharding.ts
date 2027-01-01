// SD-D2.3 Sharding and Consistent Hashing, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Status = "up" | "down" | "unhealthy" | "added" | "removed";
type KeyNode = { id: string; label: string; position?: number; status?: Status };

/** Keys placed in one bucket per node, so the load bars count them. */
function buckets(nodes: KeyNode[], placed: [number, string][], moved: number[] = []) {
  return {
    type: "keyspace" as const,
    layout: "buckets" as const,
    nodes,
    keys: placed.map(([hash, node]) => ({ key: `key ${hash}`, node, moved: moved.includes(hash) })),
  };
}

/** Keys drawn at their hash on a ring of positions 0 to 99. */
function ring(nodes: KeyNode[], placed: [number, string][], moved: number[] = []) {
  return {
    type: "keyspace" as const,
    layout: "ring" as const,
    nodes,
    keys: placed.map(([hash, node]) => ({
      key: `key ${hash}`,
      position: hash,
      node,
      moved: moved.includes(hash),
    })),
  };
}

// Preset A: eight keys by hash % 3, then hash % 4 when node D joins.
const abc: KeyNode[] = [
  { id: "a", label: "A" },
  { id: "b", label: "B" },
  { id: "c", label: "C" },
];
const mod3: [number, string][] = [
  [13, "b"],
  [26, "c"],
  [39, "a"],
  [43, "b"],
  [54, "a"],
  [68, "c"],
  [79, "b"],
  [94, "b"],
];
const mod4: [number, string][] = [
  [13, "b"],
  [26, "c"],
  [39, "d"],
  [43, "d"],
  [54, "c"],
  [68, "a"],
  [79, "d"],
  [94, "c"],
];
const movedByMod = [39, 43, 54, 68, 79, 94];

// Preset B: the same eight keys on a ring with A at 22, B at 46 and C at 82.
const ringNodes = (d?: Status, b?: Status): KeyNode[] => [
  { id: "a", label: "A", position: 22 },
  { id: "b", label: "B", position: 46, ...(b ? { status: b } : {}) },
  ...(d ? [{ id: "d", label: "D", position: 63, status: d }] : []),
  { id: "c", label: "C", position: 82 },
];
const onRing: [number, string][] = [
  [13, "a"],
  [26, "b"],
  [39, "b"],
  [43, "b"],
  [54, "c"],
  [68, "c"],
  [79, "c"],
  [94, "a"],
];
const afterJoin: [number, string][] = onRing.map(([h, n]) => [h, h === 54 ? "d" : n]);
const afterLeave: [number, string][] = afterJoin.map(([h, n]) => [h, n === "b" ? "d" : n]);

// The switch of preset B: each node has two points.
const points = (d?: Status, b?: Status): KeyNode[] => [
  { id: "b2", label: "B, point 2", position: 2, ...(b ? { status: b } : {}) },
  { id: "a2", label: "A, point 2", position: 4 },
  ...(d
    ? [
        { id: "d1", label: "D, point 1", position: 20, status: d },
        { id: "c2", label: "C, point 2", position: 25 },
        { id: "d2", label: "D, point 2", position: 36, status: d },
      ]
    : [{ id: "c2", label: "C, point 2", position: 25 }]),
  { id: "a1", label: "A, point 1", position: 45 },
  { id: "b1", label: "B, point 1", position: 67, ...(b ? { status: b } : {}) },
  { id: "c1", label: "C, point 1", position: 88 },
];
const onPoints: [number, string][] = [
  [13, "c2"],
  [26, "a1"],
  [39, "a1"],
  [43, "a1"],
  [54, "b1"],
  [68, "c1"],
  [79, "c1"],
  [94, "b2"],
];
const pointsJoin: [number, string][] = onPoints.map(([h, n]) => [
  h,
  h === 13 ? "d1" : h === 26 ? "d2" : n,
]);
const pointsLeave: [number, string][] = pointsJoin.map(([h, n]) => [
  h,
  h === 54 ? "c1" : h === 94 ? "a2" : n,
]);

export default {
  id: "system-design.core-concepts.sharding",
  code: "SD-D2.3",
  track: "system-design",
  tier: "diamond",
  subtier: 2,
  pattern: "Core Concepts",
  name: "Sharding and Consistent Hashing",
  summary:
    "Split a dataset over several databases once one machine is truly not enough: choose a shard key that spreads load and keeps the common query on one shard, know what the split costs, and place keys so that adding a node moves few of them.",
  buildsOn: [
    "system-design.storage-fundamentals.database-indexing",
    "system-design.storage-fundamentals.data-model-options",
    "system-design.scaling-a-service.load-balancing",
  ],
  followedBy: [
    "system-design.scaling-patterns.scaling-reads",
    "system-design.technology-deep-dives.core-databases-in-depth",
    "system-design.infrastructure-components.rate-limiter-and-distributed-cache",
    "system-design.building-blocks.queues-and-streams",
    "system-design.data-shape-patterns.proximity-based-services",
    "system-design.realtime-and-asynchronous-patterns.real-time-updates",
  ],

  triggers: [
    "too much data for one machine",
    "partition by",
    "hot partition",
    "add or remove a node",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Sharding splits one dataset over several databases, each holding a slice called a shard. It is for data or writes one machine cannot take. Try cheaper fixes first: the right index, a bigger machine, read replicas, a cache, or archiving rows nobody reads.",
      },
      {
        kind: "text",
        text: "The shard key decides which shard holds each row. A good key spreads writes evenly and puts the rows of the most common query on one shard. A library app that looks up loans by member might shard on member ID.",
      },
      {
        kind: "text",
        text: "Range sharding gives each shard a band of key values, so neighbouring keys stay together. Hash sharding places a row by a hash of its key, spreading keys evenly but scattering ranges. Directory sharding keeps a lookup table from key to shard, so any key can move, at the price of a lookup and one more component.",
      },
      {
        kind: "text",
        text: "Sharding has costs: a shard can run hot, work that spans shards gets slow and hard, and growing to more shards means moving data.",
      },
      {
        kind: "text",
        text: "Placing keys by hash modulo the node count is simple, but changing the count reshuffles keys. Consistent hashing puts nodes and keys on a ring, and a key belongs to the next node clockwise, so a new node takes keys from one neighbour. What breaks with one point per node is yours to work out.",
      },
    ],
    links: [
      {
        title: "Sharding in System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/sharding",
      },
      {
        title: "Consistent Hashing for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/consistent-hashing",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "before",
        title: "Before sharding",
        statement: "Say what should be tried before sharding.",
        opening:
          '"Your one Postgres database holds 600 GB and the dashboard is slow. The team wants to shard. What do you ask first?"',
        level4:
          '"What exactly is slow, and what the machine is short of. If one query scans a big table, an index fixes it. If reads dominate, read replicas and a cache take them off the primary. If the disk is filling, I compare the growth rate with the largest disk on offer, and archive cold rows. A bigger machine buys time with no code change. That much data fits comfortably on one machine, so I would shard only when the data or the write rate outgrows the largest box, because sharding makes every cross-shard query, transaction and schema change harder for good."',
        belowLevel4: "The player shards first, or cannot say what the machine is short of.",
      },
      {
        id: "shard-key",
        title: "Choosing a shard key",
        statement: "Choose a shard key that spreads load and keeps the common query on one shard.",
        opening:
          '"A podcast app stores every play with the listener, the episode and the time. The common query is one listener\'s recent plays. Pick a shard key."',
        level4:
          "\"Listener ID, hashed. Writes spread, because there are many listeners and none plays far more than the rest, and the common query reads one listener's plays from one shard. Time would put every new play on the newest shard. Episode would make a hit episode a hot shard and scatter each listener's history. The cost is the other query: plays per episode now touch every shard, so I would keep those counts in a separate table keyed by episode. Before trusting the spread I would check the heaviest listener, such as a test account that plays all day.\"",
        belowLevel4:
          "The player picks a key that spreads load but scatters the common query, or the reverse, and cannot name the trade.",
        followUps: [
          {
            when: "The player picks time.",
            ask: '"Where do all of today\'s writes go?"',
          },
        ],
      },
      {
        id: "strategies",
        title: "Range, hash, directory",
        statement: "Compare range, hash and directory sharding.",
        opening:
          '"Compare range, hash and directory sharding for a table of invoices keyed by invoice number, where each new invoice gets the next number."',
        level4:
          '"Range keeps invoices in order, so reading a span of numbers touches one or two shards, but every new invoice has the highest number, so the newest range takes every write. Hash spreads new invoices evenly, but a span of numbers is scattered over every shard. Directory keeps a table from key, or group of keys, to shard, so I can move any group, such as one large customer, but every lookup consults the directory, which must be cached and kept available. For rising numbers and lookups of one invoice I pick hash. I would choose range only if spans were the main query, and a directory only if I needed to place groups by hand."',
        belowLevel4:
          "The player cannot say what range sharding does with rising keys, or what a directory costs.",
      },
      {
        id: "costs",
        title: "Costs of sharding",
        statement:
          "Name the costs: hot spots, cross-shard queries, cross-shard transactions and resharding.",
        opening: '"You sharded a marketplace by seller. Six months later, what has become harder?"',
        level4:
          '"Four things. Hot spots: one big seller can load one shard far more than the rest. Cross-shard queries: anything by buyer, by product or by day now asks every shard and merges the answers. Cross-shard transactions: an order with items from two sellers touches two shards, so one local transaction no longer covers it, and I need a two-step protocol or a design that keeps it on one shard. Resharding: when shards fill up, moving to more of them means copying data while it keeps changing. I would plan for that from the start with many more logical shards than machines, so that growth moves whole logical shards."',
        belowLevel4:
          "The player names only hot spots, or treats sharding as free once it is set up.",
      },
      {
        id: "modulo-vs-ring",
        title: "Modulo against a ring",
        statement:
          "Show that hashing modulo N moves almost every key when N changes, and that a ring moves only the keys of one arc.",
        opening:
          '"A cache tier of 75 servers places keys by hash modulo 75, and a 76th server is added. Roughly what share of keys move, and what would a ring do instead?"',
        level4:
          '"A key stays only if its hash leaves the same remainder for 75 and for 76, which is one hash in 76, so about 99 percent of keys move. The cache is nearly cold, and the database takes the misses. On a ring, each key belongs to the next server clockwise. The new server takes only the keys between itself and the server before it, all from one neighbour, and everything else stays. With one point per server that arc may be large or tiny, so I would use virtual nodes to take a fair share from many servers."',
        belowLevel4:
          "The player says modulo moves only the new node's share of keys, or cannot say which keys a ring moves.",
      },
      {
        id: "virtual-nodes",
        title: "Virtual nodes",
        statement: "Explain what virtual nodes fix.",
        opening:
          '"A ring has three servers with one point each. What can go wrong, and what do virtual nodes change?"',
        level4:
          '"With one point each, arc lengths depend on where the points happen to land, so one server can own far more of the ring than another. When a server leaves, its whole arc goes to the next one clockwise, which can double that neighbour\'s load, and a new server relieves only one neighbour. Virtual nodes give each server many points, so it owns many small arcs that average out to a fair share, and a server that leaves spreads its keys over all the others. I can also give a bigger machine more points. The cost is a larger table of points to keep and search, which is small."',
        belowLevel4:
          "The player thinks a ring is even on its own, or that virtual nodes are extra machines.",
      },
    ],
  },

  drills: [
    {
      id: "before-sharding",
      type: "predict",
      title: "Shard now, or not yet",
      subskills: ["before"],
      prompt: [
        "Each team says its database needs sharding. Say whether to shard now, and what you would do first, with the fact that decides it.",
      ],
      table: {
        promptLabel: "Situation",
        columns: [
          {
            id: "shard",
            label: "Shard?",
            marking: "choice",
            options: ["Shard now", "Not yet"],
          },
          { id: "instead", label: "What to do first, and why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "An orders database of 300 GB. The order-history page takes 3 seconds because its query reads the whole orders table, and CPU sits at 90 percent.",
            cells: {
              shard: "Not yet",
              instead:
                "Add an index for the history query. Reading the whole table is the problem, and shards would be read whole too.",
            },
          },
          {
            prompt:
              "Reads are 95 percent of traffic and keep the one database at 85 percent CPU. The data is 400 GB on a 4 TB disk.",
            cells: {
              shard: "Not yet",
              instead:
                "Add read replicas and a cache for the hot reads. Writes are light, so the leader copes.",
            },
          },
          {
            prompt:
              "The data is 1.2 TB on a machine whose disks hold 8 TB, and it grows 100 GB a month.",
            cells: {
              shard: "Not yet",
              instead:
                "Nothing urgent: at this rate the disks fill in 68 months. Archiving old rows would buy more time.",
            },
            calc: { instead: "(8000 - 1200) / 100" },
          },
          {
            prompt:
              "Writes peak at 4,000 a second. The machine has handled 20,000 a second in load tests.",
            cells: {
              shard: "Not yet",
              instead: "Nothing yet: the machine can take 5 times the writes it gets.",
            },
            calc: { instead: "20000 / 4000" },
          },
          {
            prompt:
              "One events table is 60 TB and grows 3 TB a month. It already runs on the largest machine on offer, and writes use 70 percent of its capacity.",
            cells: {
              shard: "Shard now",
              instead:
                "Choose the shard key from the main query. There is no bigger machine, and the data and the writes are outgrowing this one.",
            },
          },
          {
            prompt: "A 50 GB table locks up for minutes every night while a reporting job runs.",
            cells: {
              shard: "Not yet",
              instead:
                "Run the report on a read replica, or in small batches, because the nightly job is what locks the table.",
            },
          },
        ],
      },
      markingNotes: [
        "Any cheaper step that removes the row's own bottleneck is right, and most rows have more than one.",
      ],
    },
    {
      id: "ten-writes",
      type: "trace",
      title: "Ten writes under two shard keys",
      subskills: ["shard-key", "costs"],
      prompt: [
        "A fitness app stores workout logs on three shards, A, B and C. Two shard keys are on the table.",
        "By user: the shard is the user's hash modulo 3, where 0 is A, 1 is B and 2 is C. Each user's hash is given.",
        "By date: A holds logs dated January to April, B May to August, and C September to December.",
        "Today is 14 October, and ten logs arrive in the order below. Give the shard for each log under both keys. In the last row, give the shard that ends up with the most logs under each key.",
      ],
      table: {
        promptLabel: "Log",
        columns: [
          { id: "user", label: "By user", marking: "choice", options: ["A", "B", "C"] },
          { id: "date", label: "By date", marking: "choice", options: ["A", "B", "C"] },
        ],
        rows: [
          { prompt: "Ada (hash 52), dated 14 October", cells: { user: "B", date: "C" } },
          { prompt: "Bo (hash 81), dated 14 October", cells: { user: "A", date: "C" } },
          { prompt: "Cy (hash 23), dated 14 October", cells: { user: "C", date: "C" } },
          {
            prompt: "Dev (hash 64), dated 2 August and logged late",
            cells: { user: "B", date: "B" },
          },
          { prompt: "Eli (hash 90), dated 14 October", cells: { user: "A", date: "C" } },
          { prompt: "Fen (hash 35), dated 14 October", cells: { user: "C", date: "C" } },
          { prompt: "Ada (hash 52) again, dated 14 October", cells: { user: "B", date: "C" } },
          {
            prompt: "Gus (hash 47), imported from an old app and dated 28 March",
            cells: { user: "C", date: "A" },
          },
          { prompt: "Hal (hash 18), dated 14 October", cells: { user: "A", date: "C" } },
          { prompt: "Ivy (hash 70), dated 14 October", cells: { user: "B", date: "C" } },
          {
            prompt: "After all ten logs: the shard that holds the most",
            cells: { user: "B", date: "C" },
          },
        ],
      },
      markingNotes: [
        "By user, the ten logs land 3 on A, 4 on B and 3 on C. By date, they land 1, 1 and 8.",
        "Both of Ada's logs have the same hash, so under the user key her history reads from one shard.",
      ],
    },
    {
      id: "cross-shard",
      type: "predict",
      title: "Which operations cross shards",
      subskills: ["shard-key", "costs"],
      prompt: [
        "A recipe site stores reviews. Each review has a recipe ID, an author ID, a star rating and a time, and the site has many shards.",
        "For each operation, say how many shards it must touch if reviews are sharded by a hash of recipe ID, and if they are sharded by a hash of author ID.",
      ],
      table: {
        promptLabel: "Operation",
        columns: [
          {
            id: "by-recipe",
            label: "By recipe ID",
            marking: "choice",
            options: ["One shard", "Every shard"],
          },
          {
            id: "by-author",
            label: "By author ID",
            marking: "choice",
            options: ["One shard", "Every shard"],
          },
        ],
        rows: [
          {
            prompt: "Show every review of one recipe",
            cells: { "by-recipe": "One shard", "by-author": "Every shard" },
          },
          {
            prompt: "Show every review one author has written",
            cells: { "by-recipe": "Every shard", "by-author": "One shard" },
          },
          {
            prompt: "The average rating of one recipe",
            cells: { "by-recipe": "One shard", "by-author": "Every shard" },
          },
          {
            prompt: "The newest reviews on the whole site",
            cells: { "by-recipe": "Every shard", "by-author": "Every shard" },
          },
          {
            prompt: "An author edits their review of a recipe, with both IDs known",
            cells: { "by-recipe": "One shard", "by-author": "One shard" },
          },
          {
            prompt: "Delete an author's account and every review they wrote, in one transaction",
            cells: { "by-recipe": "Every shard", "by-author": "One shard" },
          },
        ],
      },
      markingNotes: [
        "A recipe's reviews come from many authors, so the author key scatters them, and the recipe key scatters an author's reviews in the same way.",
        "For the average under the author key, each shard returns a sum and a count, and the site combines them.",
        "For the newest reviews, each shard returns its newest few and the results are merged, whichever key is used.",
        "Under the recipe key, deleting an account is a transaction across shards. A rare delete may be worth that cost when recipe pages are the common read.",
      ],
    },
    {
      id: "choose-key",
      type: "implement",
      title: "Six workloads to place",
      subskills: ["shard-key"],
      prompt: [
        "One database machine here holds 12 TB. For each workload, say whether to shard it.",
        "Where you would, give the shard key and one thing that key makes worse: a query that must now ask every shard, or a single key that could run hot.",
        "Where you would not, give the reason in place of a key, and write `none` for what it makes worse.",
      ],
      answer: {
        promptLabel: "Workload",
        columns: [
          { id: "shard", label: "Shard it?", marking: "choice", options: ["Yes", "No"] },
          { id: "key", label: "Shard key, or why not", marking: "judged" },
          { id: "worse", label: "What the key makes worse", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Trips in a ride-hailing app, 53 TB. The common query is a rider's past trips. Drivers check their weekly earnings far less often.",
            cells: {
              shard: "Yes",
              key: "Rider ID, hashed",
              worse: "A driver's weekly earnings must ask every shard.",
            },
          },
          {
            prompt:
              "Readings from 50,000 sensors, one every 10 seconds from each, 96 TB in all. The common query is one sensor's last day.",
            cells: {
              shard: "Yes",
              key: "Sensor ID, hashed",
              worse: "A question about all the sensors at one moment must ask every shard.",
            },
          },
          {
            prompt:
              "Every move of every match in an online game, 27 TB. The common query replays one match.",
            cells: {
              shard: "Yes",
              key: "Match ID, hashed",
              worse: "One player's moves across all their matches must ask every shard.",
            },
          },
          {
            prompt: "A product catalogue of 5 million items, 20 GB in all, browsed by category.",
            cells: {
              shard: "No",
              key: "It fits on one machine many times over, so an index on category is enough.",
              worse: "None",
            },
          },
          {
            prompt:
              "Likes on posts, 24 TB. The common query is how many likes a post has; whether one user has liked it is asked with both IDs known.",
            cells: {
              shard: "Yes",
              key: "Post ID, hashed",
              worse: "A post that goes viral is one key that runs hot.",
            },
          },
          {
            prompt:
              "Shared documents edited by several people, 42 TB with their edit history. The common query opens one document with its history.",
            cells: {
              shard: "Yes",
              key: "Document ID, hashed",
              worse: "Listing the documents shared with one user must ask every shard.",
            },
          },
        ],
      },
      markingNotes: [
        "Any key that keeps the common query on one shard and spreads the writes is right, with or without the word hashed.",
        "Anything true that the key makes worse is right, not only the example shown.",
        "Time alone does not suit the sensors, because every current reading would go to one shard.",
        "A key with few values, such as category or country, caps the number of shards and loads them unevenly.",
      ],
    },
    {
      id: "strategies",
      type: "predict",
      title: "Range, hash or directory",
      subskills: ["strategies"],
      prompt: ["For each need, choose range, hash or directory sharding, and say why."],
      table: {
        promptLabel: "Need",
        columns: [
          {
            id: "strategy",
            label: "Strategy",
            marking: "choice",
            options: ["Range", "Hash", "Directory"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A monitoring tool's main query reads one machine's metrics between two times. Keys are the machine name followed by the time.",
            cells: {
              strategy: "Range",
              why: "Keys sort by machine, then time, so the span sits in one band on one or two shards. Hashing would scatter it.",
            },
          },
          {
            prompt:
              "Order IDs rise by one with each order, and almost every query fetches one order by ID.",
            cells: {
              strategy: "Hash",
              why: "Range would send every new order to the shard holding the highest IDs.",
            },
          },
          {
            prompt:
              "One customer holds 40 percent of the data and must move to a shard of its own without moving anyone else.",
            cells: {
              strategy: "Directory",
              why: "Only a lookup table can send one chosen key to one chosen shard.",
            },
          },
          {
            prompt: "A members list is shown in alphabetical order, one page of names at a time.",
            cells: {
              strategy: "Range",
              why: "Each page is a span of names, read from one shard.",
            },
          },
          {
            prompt:
              "Keys are email addresses, every lookup is for one exact address, and many addresses start with the same few letters.",
            cells: {
              strategy: "Hash",
              why: "Bands by letter would be uneven, and no query reads a span. Hashing spreads the addresses.",
            },
          },
          {
            prompt:
              "Tenants are moved between shards by hand as they grow, while the app keeps running.",
            cells: {
              strategy: "Directory",
              why: "Moving a tenant is one change to the table, and no other key moves.",
            },
          },
          {
            prompt:
              "An archive of newspaper pages from finished years. Nothing is added to it any more, and readers ask for every page between two dates.",
            cells: {
              strategy: "Range",
              why: "The pages between two dates sit together in one band, and with no new pages no band takes all the writes.",
            },
          },
        ],
      },
    },
    {
      id: "what-it-costs",
      type: "predict",
      title: "What sharding by user costs",
      subskills: ["costs"],
      prompt: [
        "A social app has sharded its users, and everything keyed to a user, by a hash of user ID over 16 shards.",
        "For each feature, name the cost it runs into and one way to handle it.",
      ],
      table: {
        promptLabel: "Feature",
        columns: [
          {
            id: "cost",
            label: "Cost",
            marking: "choice",
            options: ["Hot spot", "Cross-shard query", "Cross-shard transaction", "Resharding"],
          },
          { id: "handle", label: "How to handle it", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Sign-up checks that the chosen username is not already taken.",
            cells: {
              cost: "Cross-shard query",
              handle: "Keep a separate usernames table sharded by username, and check there.",
            },
          },
          {
            prompt: "One user sends credits to another user.",
            cells: {
              cost: "Cross-shard transaction",
              handle:
                "The two balances can sit on different shards, so one local transaction cannot cover both. Record the transfer as pending on the sender's shard, then apply it to the receiver in a step that is safe to retry.",
            },
          },
          {
            prompt:
              "A singer with millions of followers posts, and fans open her profile thousands of times a second.",
            cells: {
              cost: "Hot spot",
              handle: "Cache her profile and posts, and serve reads from replicas of her shard.",
            },
          },
          {
            prompt: "The 16 shards are 80 percent full, and the team must move to 24.",
            cells: {
              cost: "Resharding",
              handle:
                "Copy data to the new layout in the background while writing to both, then switch reads over.",
            },
          },
          {
            prompt: "A weekly report counts sign-ups per country.",
            cells: {
              cost: "Cross-shard query",
              handle:
                "Ask every shard and add the counts, off-peak, or feed a separate analytics store.",
            },
          },
          {
            prompt:
              "One bot account writes a log entry every few milliseconds, and its shard fills twice as fast as the others.",
            cells: {
              cost: "Hot spot",
              handle: "Limit the bot's rate, or split that user's rows by a second key.",
            },
          },
        ],
      },
      markingNotes: [
        "Any way of handling the cost that works is right, such as two-phase commit across the two shards for the credits.",
        "A system that began with many more logical shards than machines can grow by moving whole logical shards.",
      ],
    },
    {
      id: "ring-join",
      type: "trace",
      title: "Eight keys on a ring, then a fifth node",
      subskills: ["modulo-vs-ring"],
      prompt: [
        "A ring has positions 0 to 99. Nodes N1, N2, N3 and N4 sit at positions 10, 35, 60 and 85. A key belongs to the first node at or clockwise after its position, wrapping from 99 back to 0.",
        "Then node N5 joins at position 72.",
        "For each key, give its owner before and after N5 joins.",
      ],
      table: {
        promptLabel: "Key",
        columns: [
          {
            id: "before",
            label: "Before",
            marking: "choice",
            options: ["N1", "N2", "N3", "N4"],
          },
          {
            id: "after",
            label: "After",
            marking: "choice",
            options: ["N1", "N2", "N3", "N4", "N5"],
          },
        ],
        rows: [
          { prompt: "Key at 3", cells: { before: "N1", after: "N1" } },
          { prompt: "Key at 17", cells: { before: "N2", after: "N2" } },
          { prompt: "Key at 29", cells: { before: "N2", after: "N2" } },
          { prompt: "Key at 41", cells: { before: "N3", after: "N3" } },
          { prompt: "Key at 58", cells: { before: "N3", after: "N3" } },
          { prompt: "Key at 66", cells: { before: "N4", after: "N5" } },
          { prompt: "Key at 77", cells: { before: "N4", after: "N4" } },
          { prompt: "Key at 93", cells: { before: "N1", after: "N1" } },
        ],
      },
      markingNotes: [
        "N5 takes the arc after 60 and up to 72, which was N4's. N4 keeps the rest, up to 85.",
        "The key at 93 is past the last node, so it wraps round to N1.",
      ],
    },
    {
      id: "count-moves",
      type: "predict",
      title: "How many keys move",
      subskills: ["modulo-vs-ring"],
      prompt: [
        "Count the keys that change owner in each case, and say how you know. Under modulo placement a key goes to node `hash % N`. On a ring a key belongs to the first node at or clockwise after it.",
      ],
      table: {
        promptLabel: "Case",
        columns: [
          { id: "moved", label: "Keys that move", marking: "exact", format: "A number" },
          { id: "why", label: "How you know", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Eight keys at 1, 19, 32, 56, 61, 73, 89 and 98, placed by modulo, as N goes from 5 to 6",
            cells: {
              moved: "5",
              why: "Only the keys at 1, 32 and 61 leave the same remainder for 5 and for 6.",
            },
            calc: {
              moved: "sum(1 for h in [1, 19, 32, 56, 61, 73, 89, 98] if h % 5 != h % 6)",
            },
          },
          {
            prompt:
              "The same eight keys on a ring of positions 0 to 99 with nodes at 11, 28, 49, 69 and 87, when a sixth joins at 62",
            cells: { moved: "2", why: "Only the keys at 56 and 61 lie between 49 and 62." },
            calc: { moved: "len([h for h in [1, 19, 32, 56, 61, 73, 89, 98] if 49 < h <= 62])" },
          },
          {
            prompt: "100 keys with hashes 0 to 99, by modulo, as N goes from 4 to 5",
            cells: {
              moved: "80",
              why: "A key stays only when its hash modulo 20 is below 4, which is 4 hashes in every 20.",
            },
            calc: { moved: "sum(1 for h in range(100) if h % 4 != h % 5)", why: "4 * 5" },
          },
          {
            prompt: "The same 100 keys, by modulo, as N goes from 5 back to 4",
            cells: {
              moved: "80",
              why: "The same keys have different remainders for 4 and for 5, whichever way N changes.",
            },
            calc: { moved: "sum(1 for h in range(100) if h % 5 != h % 4)" },
          },
          {
            prompt: "1,000,000 keys with hashes 0 to 999,999, by modulo, as N goes from 10 to 11",
            cells: {
              moved: "909,090",
              why: "A key stays only when its hash modulo 110 is below 10, which is one chance in 11.",
            },
            accept: { moved: ["909,091", "About 909,090", "About 909,091"] },
            calc: {
              moved: "sum(1 for h in range(1_000_000) if h % 10 != h % 11)",
              why: "10 * 11",
            },
          },
          {
            prompt:
              "The same keys, spread evenly on a ring of 10 evenly spaced nodes, when an 11th joins halfway along one arc",
            cells: {
              moved: "50,000",
              why: "It takes half of one node's arc, and every other arc stays as it was.",
            },
            calc: { moved: "1_000_000 / 10 / 2" },
          },
          {
            prompt: "The same ring of 10, when one node leaves",
            cells: {
              moved: "100,000",
              why: "Its whole arc goes to the next node clockwise, and no other key moves.",
            },
            calc: { moved: "1_000_000 / 10" },
          },
        ],
      },
      markingNotes: [
        "For a million keys, 909,091 is right too: it is ten keys in every eleven, to the nearest whole number.",
      ],
    },
    {
      id: "virtual-nodes",
      type: "predict",
      title: "Four nodes on a ring, two layouts",
      subskills: ["virtual-nodes"],
      prompt: [
        "A ring has positions 0 to 99, and a key belongs to the first point at or clockwise after it, wrapping from 99 to 0. Keys are spread evenly, so a node's share is the number of positions it owns.",
        "Layout 1: nodes A, B, C and D have one point each, at 5, 12, 50 and 90.",
        "Layout 2: each node has three points. A is at 6, 40 and 83; B at 23, 66 and 91; C at 31, 57 and 99; D at 14, 48 and 74.",
        "Give how many positions each node owns, or write `Gone` for a node that has left. Then say whether the nodes share the load fairly, and why.",
      ],
      table: {
        promptLabel: "Layout",
        columns: [
          { id: "a", label: "A", marking: "exact", format: "A number, or Gone" },
          { id: "b", label: "B", marking: "exact", format: "A number, or Gone" },
          { id: "c", label: "C", marking: "exact", format: "A number, or Gone" },
          { id: "d", label: "D", marking: "exact", format: "A number, or Gone" },
          { id: "fair", label: "Fair, and why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Layout 1",
            cells: {
              a: "15",
              b: "7",
              c: "38",
              d: "40",
              fair: "No. Where each single point happens to land decides the load, so D carries more than five times what B does.",
            },
            calc: {
              a: "(5 + 1) + (99 - 90)",
              b: "12 - 5",
              c: "50 - 12",
              d: "90 - 50",
            },
          },
          {
            prompt: "Layout 1, after D leaves",
            cells: {
              a: "55",
              b: "7",
              c: "38",
              d: "Gone",
              fair: "No. D's whole arc goes to A, the first point clockwise after 90, and A now owns over half the ring.",
            },
            accept: { d: ["0"] },
            calc: { a: "(5 + 1) + (99 - 90) + (90 - 50)", b: "12 - 5", c: "50 - 12" },
          },
          {
            prompt: "Layout 2",
            cells: {
              a: "25",
              b: "26",
              c: "25",
              d: "24",
              fair: "Yes. Each node owns three small arcs, which add up to about a quarter for everyone.",
            },
            calc: {
              a: "(6 + 1) + (40 - 31) + (83 - 74)",
              b: "(23 - 14) + (66 - 57) + (91 - 83)",
              c: "(31 - 23) + (57 - 48) + (99 - 91)",
              d: "(14 - 6) + (48 - 40) + (74 - 66)",
            },
          },
          {
            prompt: "Layout 2, after D leaves",
            cells: {
              a: "33",
              b: "34",
              c: "33",
              d: "Gone",
              fair: "Yes. D's three arcs go to B, C and A in turn, so each takes a third of D's keys.",
            },
            accept: { d: ["0"] },
            calc: {
              a: "(6 + 1) + (40 - 31) + (83 - 74) + (74 - 66)",
              b: "(23 - 14) + (66 - 57) + (91 - 83) + (14 - 6)",
              c: "(31 - 23) + (57 - 48) + (99 - 91) + (48 - 40)",
            },
          },
        ],
      },
    },
  ],

  visualisation: {
    views: [{ id: "keys", type: "keyspace" }],
    presets: [
      {
        id: "A",
        label: "Eight keys by hash modulo 3, then a fourth node",
        steps: [
          {
            caption: "Three nodes. A key goes to node hash % 3, where 0 is A, 1 is B and 2 is C.",
            views: [buckets(abc, [])],
          },
          {
            caption: "Key 13 goes to B, because 13 % 3 is 1.",
            views: [buckets(abc, mod3.slice(0, 1))],
          },
          {
            caption: "Key 26 goes to C, because 26 % 3 is 2.",
            views: [buckets(abc, mod3.slice(0, 2))],
          },
          {
            caption: "Key 39 goes to A, because 39 % 3 is 0.",
            ask: {
              kind: "choice",
              prompt: "Which node does key 39 go to?",
              options: ["A", "B", "C"],
              answer: "A",
            },
            views: [buckets(abc, mod3.slice(0, 3))],
          },
          {
            caption: "Key 43 goes to B.",
            views: [buckets(abc, mod3.slice(0, 4))],
          },
          {
            caption: "Key 54 goes to A.",
            views: [buckets(abc, mod3.slice(0, 5))],
          },
          {
            caption: "Key 68 goes to C.",
            views: [buckets(abc, mod3.slice(0, 6))],
          },
          {
            caption: "Key 79 goes to B.",
            views: [buckets(abc, mod3.slice(0, 7))],
          },
          {
            caption: "Key 94 goes to B, which now holds four keys.",
            views: [buckets(abc, mod3)],
          },
          {
            caption:
              "Node D joins, and every key is placed again by hash % 4. Six of the eight keys change node.",
            ask: {
              kind: "value",
              prompt: "How many of the eight keys will change node?",
              answer: "Six. Only keys 13 and 26 keep their node.",
            },
            views: [buckets([...abc, { id: "d", label: "D", status: "added" }], mod4, movedByMod)],
          },
          {
            caption: "D leaves again, and the same six keys move back.",
            views: [
              buckets([...abc, { id: "d", label: "D", status: "removed" }], mod3, movedByMod),
            ],
          },
        ],
      },
      {
        id: "B",
        label: "The same keys on a ring, then a node joins and one leaves",
        steps: [
          {
            caption:
              "Three nodes on a ring of positions 0 to 99. A key belongs to the first node at or clockwise after it.",
            views: [ring(ringNodes(), [])],
          },
          {
            caption: "Key 13 belongs to A at 22.",
            views: [ring(ringNodes(), onRing.slice(0, 1))],
          },
          {
            caption: "Key 26 belongs to B at 46.",
            views: [ring(ringNodes(), onRing.slice(0, 2))],
          },
          {
            caption: "Key 39 belongs to B.",
            views: [ring(ringNodes(), onRing.slice(0, 3))],
          },
          {
            caption: "Key 43 belongs to B.",
            views: [ring(ringNodes(), onRing.slice(0, 4))],
          },
          {
            caption: "Key 54 belongs to C at 82.",
            views: [ring(ringNodes(), onRing.slice(0, 5))],
          },
          {
            caption: "Key 68 belongs to C.",
            views: [ring(ringNodes(), onRing.slice(0, 6))],
          },
          {
            caption: "Key 79 belongs to C.",
            views: [ring(ringNodes(), onRing.slice(0, 7))],
          },
          {
            caption: "Key 94 is past every node, so it wraps round to A.",
            ask: {
              kind: "choice",
              prompt: "Which node owns key 94?",
              options: ["A", "B", "C"],
              answer: "A",
            },
            views: [ring(ringNodes(), onRing)],
          },
          {
            caption:
              "Node D joins at 63 and takes the arc from 47 to 63 from C. Only key 54 moves.",
            ask: {
              kind: "value",
              prompt: "Which keys will change owner?",
              answer: "Only key 54, which moves from C to D.",
            },
            views: [ring(ringNodes("added"), afterJoin, [54])],
          },
          {
            caption: "B leaves, and its three keys all go to D, the next node clockwise.",
            ask: {
              kind: "value",
              prompt: "Where will B's keys go?",
              answer: "All three to D. D now holds half of the eight keys.",
            },
            views: [ring(ringNodes("up", "removed"), afterLeave, [26, 39, 43])],
          },
        ],
        switches: [
          {
            id: "virtual-nodes",
            label: "Give each node two points on the ring",
            steps: [
              {
                caption:
                  "A, B and C have two points each. A node's load is the keys on both its points: A 3, B 2, C 3.",
                views: [ring(points(), onPoints)],
              },
              {
                caption:
                  "D joins with points at 20 and 36. It takes key 13 from C and key 26 from A.",
                ask: {
                  kind: "value",
                  prompt: "Which nodes will give D their keys?",
                  answer: "Two different nodes: C gives key 13 and A gives key 26.",
                },
                views: [ring(points("added"), pointsJoin, [13, 26])],
              },
              {
                caption:
                  "B leaves. Key 54 goes to C and key 94 goes to A, so B's load is shared out.",
                ask: {
                  kind: "value",
                  prompt: "Where will B's two keys go?",
                  answer: "To two different nodes: key 54 to C, key 94 to A.",
                },
                views: [ring(points("up", "removed"), pointsLeave, [54, 94])],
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
        id: "slow-scan",
        subskill: "before",
        question:
          "A clinic's database holds 200 GB. Looking a patient up by phone number takes 4 seconds, and the query plan shows that all 9 million patient rows are read each time. Which change removes the cause?",
        options: [
          {
            correct: false,
            text: "Split the patients over four shards, so that each lookup has a quarter of the rows to read.",
            wrongIdea: "Sharding is the first answer to a slow query.",
          },
          {
            correct: true,
            text: "Index the phone number column, so that a lookup goes straight to the rows that match it.",
          },
          {
            correct: false,
            text: "Move to a machine with twice the memory, so that the whole patient table stays cached.",
            wrongIdea: "Reading every row is fine once the rows are in memory.",
          },
          {
            correct: false,
            text: "Send the lookups to a read replica, so that they stop competing with the clinic's writes.",
            wrongIdea: "A slow query is quick on a copy of the same data.",
          },
        ],
      },
      {
        id: "read-heavy-db",
        subskill: "before",
        question:
          "A shop's leader and its two read replicas all run at 88 percent CPU. Writes are light, and nearly all the reads fetch one product by its primary key. Half of them are for the same few hundred products. What comes first?",
        options: [
          {
            correct: false,
            text: "Shard by product ID, so that each machine holds and serves its own part of the catalogue.",
            wrongIdea: "Sharding is the first answer to load.",
          },
          {
            correct: false,
            text: "Archive products that are out of stock, so that each read has a smaller table to search.",
            wrongIdea: "A lookup by primary key slows down in step with the table's size.",
          },
          {
            correct: true,
            text: "Cache the most-read products for a minute, so that repeated reads skip the database.",
          },
          {
            correct: false,
            text: "Add an index on product ID and category, so that each read touches fewer rows.",
            wrongIdea: "Another index speeds up a lookup that already goes straight to one row.",
          },
        ],
      },
      {
        id: "notes-key",
        subskill: "shard-key",
        question:
          "A notes app opens on a list of everything you have written, and that is nearly all its traffic. Which shard key fits?",
        options: [
          {
            correct: false,
            text: "Note ID, hashed",
            wrongIdea: "Spreading rows evenly is all a shard key has to do.",
          },
          {
            correct: false,
            text: "Creation time, in ranges",
            wrongIdea: "Notes written at the same time are read together.",
          },
          { correct: true, text: "Author ID, hashed" },
          {
            correct: false,
            text: "The author's country",
            wrongIdea: "Any column makes a good shard key.",
          },
        ],
      },
      {
        id: "status-key",
        subskill: "shard-key",
        question:
          "A team has 12 shards and places each order by a hash of its status, which is pending, paid or shipped. What goes wrong?",
        options: [
          {
            correct: false,
            text: "Orders with the same status overwrite each other, because a shard key must be unique.",
            wrongIdea: "A shard key has to identify one row.",
          },
          {
            correct: false,
            text: "Hashing spreads the orders evenly, but a list of paid orders has to ask every shard.",
            wrongIdea: "Hashing spreads any column evenly.",
          },
          {
            correct: false,
            text: "The shards fill evenly for now, and drift apart once a thirteenth shard is added.",
            wrongIdea: "A shard key causes trouble only when the number of shards changes.",
          },
          {
            correct: true,
            text: "The orders sit on three shards at most, and one of those holds most of them.",
          },
        ],
      },
      {
        id: "keeps-order",
        subskill: "strategies",
        question:
          "Order numbers count up from 1. All day, the finance team reads runs of them, such as orders 40,000 to 41,000. How should order numbers map to shards, so that each read touches the fewest?",
        options: [
          { correct: true, text: "Each shard holds one range of order numbers" },
          {
            correct: false,
            text: "The shard is a hash of the order number, modulo the number of shards",
            wrongIdea: "A hash keeps keys in their order.",
          },
          {
            correct: false,
            text: "A lookup table gives each new order the shard with the fewest orders",
            wrongIdea: "A lookup table keeps the keys it lists in order on the shards.",
          },
          {
            correct: false,
            text: "Each order goes to the next server on a consistent hash ring",
            wrongIdea: "Neighbours on a ring of hashes are neighbours by key too.",
          },
        ],
      },
      {
        id: "directory-cost",
        subskill: "strategies",
        question:
          "A team replaces hash sharding with a directory: a table that maps each tenant to its shard. What do they now pay that they did not pay before?",
        options: [
          {
            correct: false,
            text: "Moving one tenant to another shard means working out the place of every tenant again.",
            wrongIdea: "A directory reshuffles keys when one of them moves.",
          },
          {
            correct: true,
            text: "Each request needs the table to find its shard, so all of them fail if it cannot be read.",
          },
          {
            correct: false,
            text: "New tenants all go to the newest shard, so that shard takes most of the writes.",
            wrongIdea: "A directory fills its shards in order, as ranges of a rising key do.",
          },
          {
            correct: false,
            text: "Two tenants can no longer share a shard, so small tenants waste most of a machine.",
            wrongIdea: "A directory gives each entry a shard of its own.",
          },
        ],
      },
      {
        id: "by-customer",
        subskill: "costs",
        question:
          "A shop shards its orders by a hash of customer ID. Order IDs are random, and each row also holds the product and the time. Which request has to ask every shard?",
        options: [
          {
            correct: false,
            text: "The newest 20 orders of the customer who is signed in",
            wrongIdea: "A list sorted by time has to be gathered from every shard.",
          },
          {
            correct: false,
            text: "What one customer spent last year, added up by month",
            wrongIdea: "Adding up many rows means asking every shard.",
          },
          {
            correct: false,
            text: "Whether the customer at the checkout bought this product before",
            wrongIdea: "A question about a product needs the rows sharded by product.",
          },
          { correct: true, text: "The state of an order, from the order ID in a customer's email" },
        ],
      },
      {
        id: "rising-ids",
        subskill: "costs",
        question:
          "Support tickets are range-sharded on a number that rises by one with each ticket. One shard is far busier with writes than the others. Which change puts that right?",
        options: [
          {
            correct: false,
            text: "Cut the busy shard's range in half and give one half to a new machine.",
            wrongIdea: "Two halves of a busy range share its new rows equally.",
          },
          {
            correct: false,
            text: "Add two read replicas to the busy shard and send its list pages to them.",
            wrongIdea: "Replicas take writes off a shard.",
          },
          {
            correct: true,
            text: "Place each ticket by a hash of its number in place of its range.",
          },
          {
            correct: false,
            text: "Move the oldest tickets off the busy shard and into an archive.",
            wrongIdea: "A shard with fewer rows gets fewer writes.",
          },
        ],
      },
      {
        id: "modulo-growth",
        subskill: "modulo-vs-ring",
        question:
          "A cluster of 104 nodes places keys by hash modulo 104, and a 105th node is added. About what share of keys change node?",
        options: [
          {
            correct: false,
            text: "About one in 105",
            wrongIdea: "Modulo hashing moves few keys when a node is added.",
          },
          { correct: true, text: "Nearly all: about 104 in 105" },
          {
            correct: false,
            text: "None: keys keep their node until they are written again",
            wrongIdea: "A key's node is fixed when it is written, not worked out on each lookup.",
          },
          {
            correct: false,
            text: "Exactly half",
            wrongIdea: "Half the keys move whatever number of nodes is added.",
          },
        ],
      },
      {
        id: "ring-join-moves",
        subskill: "modulo-vs-ring",
        question:
          "On a ring with one point per node, a key belongs to the next node clockwise. A new node joins. Which keys move?",
        options: [
          {
            correct: false,
            text: "Nearly all of them, because every key's place is worked out again",
            wrongIdea: "A ring reshuffles keys as modulo placement does.",
          },
          {
            correct: false,
            text: "Those between the new node and the next node clockwise after it",
            wrongIdea: "A node owns the keys that come after it on the ring.",
          },
          {
            correct: false,
            text: "An equal share from every node, so that the loads stay level",
            wrongIdea: "A ring spreads load evenly without virtual nodes.",
          },
          { correct: true, text: "Those between the new node and the nearest node before it" },
        ],
      },
      {
        id: "why-virtual",
        subskill: "virtual-nodes",
        question:
          "A ring of cache servers has one point for each server. The team changes it to 100 points for each. What do they gain?",
        options: [
          {
            correct: false,
            text: "Each server also keeps its neighbours' keys, so a crash empties no part of the cache.",
            wrongIdea: "Extra points on the ring are extra copies of the data.",
          },
          {
            correct: true,
            text: "Each server's share comes out closer to equal, and a crashed one's keys spread over the rest.",
          },
          {
            correct: false,
            text: "Each server can hold more keys, because the ring now counts it as a hundred servers.",
            wrongIdea: "Points on the ring add capacity.",
          },
          {
            correct: false,
            text: "Each key has a hundred servers to choose from, so it can go to the least busy one.",
            wrongIdea: "A key with many points near it can pick its server by load.",
          },
        ],
      },
      {
        id: "one-leaves",
        subskill: "virtual-nodes",
        question:
          "A ring has three nodes with one point each, and one node fails. Where do its keys go?",
        options: [
          {
            correct: false,
            text: "Evenly to the two survivors",
            wrongIdea: "A ring shares out a lost node's keys even when each node has one point.",
          },
          { correct: true, text: "All to the next node clockwise" },
          {
            correct: false,
            text: "Nowhere: they stay unowned until the node returns",
            wrongIdea: "A key belongs to one node for good, whatever the ring looks like now.",
          },
          {
            correct: false,
            text: "Evenly to every node, because hashing is uniform",
            wrongIdea: "A node that leaves makes the ring hash every key again.",
          },
        ],
      },
      {
        id: "bigger-server",
        subskill: "virtual-nodes",
        question:
          "A ring gives each of its cache servers 250 points. A new server has twice the memory of the rest. How should it join, so that it holds twice as many keys as they do?",
        options: [
          {
            correct: false,
            text: "With 250 points, since a server with more memory takes in more keys",
            wrongIdea: "A ring sends each server the share that suits its size.",
          },
          {
            correct: false,
            text: "With 125 points, since each of them then covers an arc twice as long",
            wrongIdea: "Fewer points mean longer arcs for the server that owns them.",
          },
          {
            correct: true,
            text: "With 500 points, scattered round the ring as everyone else's are",
          },
          {
            correct: false,
            text: "With 250 points, placed side by side to make one long arc",
            wrongIdea: "Points next to each other join up into one large share.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "shard-keys",
        fields: [
          {
            id: "key",
            label: "Shard key",
            asks: "The key for each workload, and the strategy: range, hash or directory.",
            subskills: ["shard-key", "strategies"],
          },
          {
            id: "queries",
            label: "Queries",
            asks: "The query each key keeps on one shard, and the query it sends to every shard.",
            subskills: ["shard-key", "costs"],
          },
          {
            id: "hot",
            label: "Hot spots",
            asks: "One key that could run hot, and what you would do about it.",
            subskills: ["costs"],
          },
          {
            id: "before",
            label: "Before sharding",
            asks: "What you would try before sharding, and what would tell you that it is time.",
            subskills: ["before"],
          },
        ],
      },
      {
        id: "explain",
        fields: [
          {
            id: "mechanism",
            label: "What happens",
            asks: "Where the writes and reads go, and why.",
            subskills: ["costs", "shard-key"],
          },
          {
            id: "effect",
            label: "What people see",
            asks: "What users and operators notice, and when.",
            subskills: ["costs"],
          },
          {
            id: "fix",
            label: "A better key",
            asks: "The key or strategy you would use instead, and what it costs.",
            subskills: ["shard-key", "strategies"],
          },
        ],
      },
      {
        id: "key-moves",
        fields: [
          {
            id: "modulo",
            label: "Under modulo",
            asks: "Each key's node before and after, and the keys that move.",
            subskills: ["modulo-vs-ring"],
          },
          {
            id: "ring",
            label: "On the ring",
            asks: "Each key's node before and after, and the keys that move.",
            subskills: ["modulo-vs-ring"],
          },
          {
            id: "load",
            label: "Load on the ring",
            asks: "How many keys each node on the ring holds after the join, and what virtual nodes would change.",
            subskills: ["virtual-nodes"],
          },
          {
            id: "shows",
            label: "What this shows",
            asks: "Which scheme moves fewer keys when a node joins, and why.",
            subskills: ["modulo-vs-ring"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "three-keys",
        form: "shard-keys",
        prompt:
          "Choose a shard key for chat messages, for orders, and for a multi-tenant product with one very large tenant.",
        judgeLooksFor: [
          "Chat messages keyed by conversation ID, hashed, so that one conversation's history reads from one shard.",
          "Orders keyed by customer ID, hashed, so that one customer's orders read from one shard.",
          "Tenant ID for the multi-tenant product, with a strategy that lets the very large tenant be placed apart or split, such as a directory or a second key.",
          "For each key, a query it sends to every shard, such as everything one person wrote, sales of one product, or a report over all tenants.",
          "A key that could run hot, such as the very large tenant, and what to do about it.",
          "A cheaper step to try before sharding, such as an index, a replica or a bigger machine, and a sign that it is no longer enough, such as data or writes outgrowing the largest machine.",
        ],
      },
      {
        id: "creation-date",
        form: "explain",
        prompt: "Explain why sharding by creation date creates a hot shard.",
        judgeLooksFor: [
          "Every new row carries today's date, so all writes go to the one shard holding the newest range.",
          "Recent rows are also the most read, so reads pile onto the same shard.",
          "What people notice: slow or failing writes and recent pages when the site is busy, while the other shards sit idle, until the newest range passes to another shard and that one runs hot.",
          "A better key, such as a hash of user ID or a hashed key combined with the date, and its cost, such as a query over a span of dates asking every shard.",
        ],
      },
      {
        id: "key-moves",
        form: "key-moves",
        prompt:
          "A ring has positions 0 to 99, and a key belongs to the first node at or clockwise after it, wrapping from 99 to 0. Nodes P, Q, R and S sit at 15, 40, 65 and 90. Eight keys have hashes 7, 21, 37, 44, 59, 70, 86 and 97. Node T joins at 52. Under modulo placement, P to S are nodes 0 to 3 and T is node 4, so a key goes to hash % 4 before and hash % 5 after. Work out which keys move under each scheme.",
        judgeLooksFor: [
          "Ring: 7 and 97 on P, 21 and 37 on Q, 44 and 59 on R, 70 and 86 on S before the join. Only key 44 moves, from R to T.",
          "Modulo: seven keys move: 7 from S to R, 37 from Q to R, 44 from P to T, 59 from S to T, 70 from R to P, 86 from R to Q and 97 from Q to R. Key 21 stays on Q.",
          "Load on the ring after the join: P 2, Q 2, R 1, S 2 and T 1.",
          "With one point each, T relieves only R. With virtual nodes it would take a little from several nodes.",
          "The ring moves fewer keys, because only the arc before the new node changes owner, while a new N changes most remainders.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Which of your queries touch more than one shard, and how often do they run?"',
    '"What did you try before sharding, and what number told you it was not enough?"',
    '"One shard runs twice as hot as the rest. What do you check first, and what do you change?"',
    '"You add a node next month. How many keys move, and where does the load go?"',
  ],
} satisfies SubconceptInput;
