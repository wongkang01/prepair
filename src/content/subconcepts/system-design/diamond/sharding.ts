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
        "Each team says its database needs sharding. Say whether to shard now, and what to do instead or first.",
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
          { id: "instead", label: "Instead or first", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "An orders database of 300 GB. The order-history page takes 3 seconds because its query reads the whole orders table, and CPU sits at 90 percent.",
            cells: {
              shard: "Not yet",
              instead:
                "Add an index for the history query. The scan is the problem, and a sharded scan is still a scan.",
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
                "At this rate the disks fill in 68 months. Archive old rows and look again in a year.",
            },
            calc: { instead: "(8000 - 1200) / 100" },
          },
          {
            prompt:
              "Writes peak at 4,000 a second. The machine has handled 20,000 a second in load tests.",
            cells: {
              shard: "Not yet",
              instead: "There is 5 times headroom on writes. Nothing needs doing yet.",
            },
            calc: { instead: "20000 / 4000" },
          },
          {
            prompt:
              "One events table is 60 TB and grows 3 TB a month. It already runs on the largest machine on offer, and writes use 70 percent of its capacity.",
            cells: {
              shard: "Shard now",
              instead:
                "There is no bigger machine, and both the data and the writes are outgrowing one box. Choose the shard key from the main query.",
            },
          },
          {
            prompt: "A 50 GB table locks up for minutes every night while a reporting job runs.",
            cells: {
              shard: "Not yet",
              instead: "Run the report on a read replica, or in small batches.",
            },
          },
        ],
      },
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
        "Today is 14 October, and ten logs arrive in the order below. Give the shard for each log under both keys.",
      ],
      table: {
        promptLabel: "Log",
        columns: [
          { id: "user", label: "By user", marking: "choice", options: ["A", "B", "C"] },
          { id: "date", label: "By date", marking: "choice", options: ["A", "B", "C"] },
          { id: "note", label: "Note", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Ada (hash 52), dated 14 October",
            cells: { user: "B", date: "C", note: "52 modulo 3 is 1." },
            calc: { note: "52 % 3" },
          },
          {
            prompt: "Bo (hash 81), dated 14 October",
            cells: { user: "A", date: "C", note: "81 modulo 3 is 0." },
            calc: { note: "81 % 3" },
          },
          {
            prompt: "Cy (hash 23), dated 14 October",
            cells: { user: "C", date: "C", note: "23 modulo 3 is 2." },
            calc: { note: "23 % 3" },
          },
          {
            prompt: "Dev (hash 64), dated 2 August and logged late",
            cells: { user: "B", date: "B", note: "64 modulo 3 is 1, and August is in B's band." },
            calc: { note: "64 % 3" },
          },
          {
            prompt: "Eli (hash 90), dated 14 October",
            cells: { user: "A", date: "C", note: "90 modulo 3 is 0." },
            calc: { note: "90 % 3" },
          },
          {
            prompt: "Fen (hash 35), dated 14 October",
            cells: { user: "C", date: "C", note: "35 modulo 3 is 2." },
            calc: { note: "35 % 3" },
          },
          {
            prompt: "Ada (hash 52) again, dated 14 October",
            cells: {
              user: "B",
              date: "C",
              note: "The same user lands on the same shard, so Ada's history reads from one place.",
            },
          },
          {
            prompt: "Gus (hash 47), imported from an old app and dated 28 March",
            cells: { user: "C", date: "A", note: "47 modulo 3 is 2, and March is in A's band." },
            calc: { note: "47 % 3" },
          },
          {
            prompt: "Hal (hash 18), dated 14 October",
            cells: { user: "A", date: "C", note: "18 modulo 3 is 0." },
            calc: { note: "18 % 3" },
          },
          {
            prompt: "Ivy (hash 70), dated 14 October",
            cells: {
              user: "B",
              date: "C",
              note: "70 modulo 3 is 1. After ten logs, by user: A 3, B 4, C 3. By date: A 1, B 1, C 8. Every log written today lands on C, and C stays the hot shard until January.",
            },
            calc: {
              note: [
                "70 % 3",
                "sum(1 for h in [52, 81, 23, 64, 90, 35, 52, 47, 18, 70] if h % 3 == 0)",
                "sum(1 for h in [52, 81, 23, 64, 90, 35, 52, 47, 18, 70] if h % 3 == 1)",
                "sum(1 for h in [52, 81, 23, 64, 90, 35, 52, 47, 18, 70] if h % 3 == 2)",
                "10 - 2",
              ],
            },
          },
        ],
      },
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
          { id: "note", label: "Note", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Show every review of one recipe",
            cells: {
              "by-recipe": "One shard",
              "by-author": "Every shard",
              note: "A recipe's reviews come from many authors, so the author key scatters them.",
            },
          },
          {
            prompt: "Show every review one author has written",
            cells: {
              "by-recipe": "Every shard",
              "by-author": "One shard",
              note: "The mirror image of the row above.",
            },
          },
          {
            prompt: "The average rating of one recipe",
            cells: {
              "by-recipe": "One shard",
              "by-author": "Every shard",
              note: "Under the author key each shard returns a sum and a count, and the two are combined.",
            },
          },
          {
            prompt: "The newest reviews on the whole site",
            cells: {
              "by-recipe": "Every shard",
              "by-author": "Every shard",
              note: "No key helps. Each shard returns its newest few and the results are merged.",
            },
          },
          {
            prompt: "An author edits their review of a recipe, with both IDs known",
            cells: {
              "by-recipe": "One shard",
              "by-author": "One shard",
              note: "With both IDs known, either key finds the row.",
            },
          },
          {
            prompt: "Delete an author's account and every review they wrote, in one transaction",
            cells: {
              "by-recipe": "Every shard",
              "by-author": "One shard",
              note: "Under the recipe key this is a cross-shard transaction. Recipe pages are still the common read, so the site may accept that cost for a rare delete.",
            },
          },
        ],
      },
    },
    {
      id: "choose-key",
      type: "implement",
      title: "A shard key for six workloads",
      subskills: ["shard-key"],
      prompt: [
        "For each workload, choose a shard key, say whether the common query stays on one shard, and name the risk you would watch.",
      ],
      answer: {
        promptLabel: "Workload",
        columns: [
          { id: "key", label: "Shard key", marking: "judged" },
          {
            id: "one",
            label: "Common query on one shard",
            marking: "choice",
            options: ["Yes", "No"],
          },
          { id: "risk", label: "Risk to watch", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Trips in a ride-hailing app. The common query is a rider's past trips. Drivers check their weekly earnings far less often.",
            cells: {
              key: "Rider ID, hashed",
              one: "Yes",
              risk: "Driver earnings touch every shard. Keep a running total per driver in a separate table keyed by driver.",
            },
          },
          {
            prompt:
              "Readings from 50,000 sensors, one every 10 seconds from each. The common query is one sensor's last day.",
            cells: {
              key: "Sensor ID, hashed, with rows ordered by time inside each shard",
              one: "Yes",
              risk: "That is 5,000 writes a second, which the sensor key spreads evenly. A query across all sensors for one minute touches every shard, and time alone as the key would send every current write to one shard.",
            },
            calc: { risk: "50000 / 10" },
          },
          {
            prompt:
              "Every move of every match in an online game. The common query replays one match.",
            cells: {
              key: "Match ID",
              one: "Yes",
              risk: "A very long match is one heavy key, but matches end, so the risk is small.",
            },
          },
          {
            prompt: "A product catalogue of 5 million items, 20 GB in all, browsed by category.",
            cells: {
              key: "None: do not shard",
              one: "Yes",
              risk: "It fits one machine many times over. Index the category and cache the popular pages.",
            },
          },
          {
            prompt:
              "Likes on posts. The common query is how many likes a post has; whether one user has liked it is asked with both IDs known.",
            cells: {
              key: "Post ID",
              one: "Yes",
              risk: "A post that goes viral is a hot key. Split its count into several counters and add them up on read.",
            },
          },
          {
            prompt:
              "Shared documents edited by several people. The common query opens one document with its edit history.",
            cells: {
              key: "Document ID",
              one: "Yes",
              risk: "Listing the documents shared with one user touches every shard. Keep a per-user index keyed by user.",
            },
          },
        ],
      },
      markingNotes: [
        "Any key that keeps the common query on one shard and spreads writes earns the row, if the player names the query it hurts.",
        "Time alone as the key fails the sensor row.",
        "Sharding the catalogue fails that row unless the player states a size or rate that one machine cannot take.",
        "A key with few values, such as category or country, fails any row: it caps the number of shards and loads them unevenly.",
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
              "Keys are rising numbers, and every lookup must find its shard with no extra hop to another service.",
            cells: {
              strategy: "Hash",
              why: "A directory adds a hop unless it is cached, and range sends every new key to one shard.",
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
                "Copy data to the new layout in the background while writing to both, then switch reads over. Starting with far more logical shards than machines would make this a move of whole logical shards.",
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
          { id: "note", label: "Note", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Key at 3",
            cells: { before: "N1", after: "N1", note: "N1 at 10 is the first node clockwise." },
          },
          {
            prompt: "Key at 17",
            cells: { before: "N2", after: "N2", note: "Between 10 and 35." },
          },
          {
            prompt: "Key at 29",
            cells: { before: "N2", after: "N2", note: "Between 10 and 35." },
          },
          {
            prompt: "Key at 41",
            cells: { before: "N3", after: "N3", note: "Between 35 and 60." },
          },
          {
            prompt: "Key at 58",
            cells: { before: "N3", after: "N3", note: "Between 35 and 60." },
          },
          {
            prompt: "Key at 66",
            cells: {
              before: "N4",
              after: "N5",
              note: "Between 60 and 72: the arc that N5 took from N4.",
            },
          },
          {
            prompt: "Key at 77",
            cells: { before: "N4", after: "N4", note: "Between 72 and 85, still N4's." },
          },
          {
            prompt: "Key at 93",
            cells: { before: "N1", after: "N1", note: "Past 85, so it wraps round to N1." },
          },
        ],
      },
    },
    {
      id: "count-moves",
      type: "predict",
      title: "How many keys move",
      subskills: ["modulo-vs-ring"],
      prompt: [
        "Count the keys that change owner in each case. Under modulo placement a key goes to node `hash % N`. On a ring a key belongs to the first node at or clockwise after it.",
      ],
      table: {
        promptLabel: "Case",
        columns: [
          { id: "moved", label: "Keys that move", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Eight keys at 3, 17, 29, 41, 58, 66, 77 and 93, placed by modulo, as N goes from 4 to 5",
            cells: {
              moved: "6",
              why: "Only the keys at 3 and 41 leave the same remainder for 4 and for 5.",
            },
            calc: {
              moved: "sum(1 for h in [3, 17, 29, 41, 58, 66, 77, 93] if h % 4 != h % 5)",
            },
          },
          {
            prompt:
              "The same eight keys on a ring of positions 0 to 99 with nodes at 10, 35, 60 and 85, when N5 joins at 72",
            cells: { moved: "1", why: "Only the key at 66, in the arc from 60 to 72." },
            calc: { moved: "len([h for h in [3, 17, 29, 41, 58, 66, 77, 93] if 60 < h <= 72])" },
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
              why: "Removing a node is just as bad: the same keys disagree.",
            },
            calc: { moved: "sum(1 for h in range(100) if h % 5 != h % 4)" },
          },
          {
            prompt:
              "1,000,000 keys spread evenly, by modulo, as N goes from 10 to 11, to the nearest whole number",
            cells: {
              moved: "909,091",
              why: "A key stays only when its hash modulo 110 is below 10, which is one chance in 11.",
            },
            accept: { moved: ["About 909,091"] },
            calc: { moved: "round(1_000_000 * 10 / 11)", why: "10 * 11" },
          },
          {
            prompt:
              "The same keys on a ring of 10 evenly spaced nodes, when an 11th joins halfway along one arc",
            cells: {
              moved: "50,000",
              why: "It takes half of one node's arc. Every other node keeps all its keys, but the new node and its neighbour now hold half the load of each of the rest.",
            },
            calc: { moved: "1_000_000 / 10 / 2" },
          },
          {
            prompt: "The same ring of 10, when one node leaves",
            cells: {
              moved: "100,000",
              why: "Its whole arc moves to the next node clockwise, which now holds twice the load of any other.",
            },
            calc: { moved: "1_000_000 / 10" },
          },
        ],
      },
    },
    {
      id: "virtual-nodes",
      type: "predict",
      title: "One point each, or three",
      subskills: ["virtual-nodes"],
      prompt: [
        "A ring has positions 0 to 99, and a key belongs to the first point at or clockwise after it, wrapping from 99 to 0. Keys are spread evenly, so a node's share is the number of positions it owns.",
        "Layout 1: nodes A, B, C and D have one point each, at 5, 12, 50 and 90.",
        "Layout 2: each node has three points. A is at 6, 40 and 83; B at 23, 66 and 91; C at 31, 57 and 99; D at 14, 48 and 74.",
        "Give how many positions each node owns, or write `Gone` for a node that has left.",
      ],
      table: {
        promptLabel: "Layout",
        columns: [
          { id: "a", label: "A", marking: "exact" },
          { id: "b", label: "B", marking: "exact" },
          { id: "c", label: "C", marking: "exact" },
          { id: "d", label: "D", marking: "exact" },
          { id: "note", label: "What it shows", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Layout 1",
            cells: {
              a: "15",
              b: "7",
              c: "38",
              d: "40",
              note: "A owns 91 to 99 and 0 to 5. Where the points happen to land decides the load, and D carries more than five times what B does.",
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
              note: "D's whole arc goes to A, the first point clockwise after 90.",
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
              note: "Three small arcs each bring every share close to a quarter.",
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
              note: "D's arcs go to B, C and A in turn, so each survivor takes a third of D's keys.",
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
    {
      id: "needs-sharding",
      type: "trigger",
      title: "Eight unlabelled requirements",
      subskills: ["before", "modulo-vs-ring"],
      prompt: [
        "Each requirement is shown without a label.",
        "Decide whether it calls for sharding. If it does not, name what it does call for. Give the words that decided it.",
      ],
      statements: [
        {
          text: "The events table is 45 TB and grows by 3 TB a month: too much data for one machine, even the largest we can rent.",
          answer: "Sharding",
          subconcept: "system-design.core-concepts.sharding",
          why: '"Too much data for one machine", with no bigger machine left to move to.',
        },
        {
          text: "The interviewer asks how you would partition by customer once the orders no longer fit in one database.",
          answer: "Sharding, with the customer as the shard key",
          subconcept: "system-design.core-concepts.sharding",
          why: '"Partition by" names a shard key. Check that it keeps the common query on one shard.',
        },
        {
          text: "One shard of the activity table sits at 95 percent CPU while the other seven idle: a hot partition.",
          answer: "A better shard key, or splitting the hot key",
          subconcept: "system-design.core-concepts.sharding",
          why: '"Hot partition" means the key concentrates load. More shards under the same key would not help.',
        },
        {
          text: "The cache cluster gains or loses a server most weeks. Each time we add or remove a node, the hit rate falls to almost nothing for an hour.",
          answer: "Consistent hashing with virtual nodes",
          subconcept: "system-design.core-concepts.sharding",
          why: '"Add or remove a node" with almost every key moving is modulo placement. A ring moves only one arc.',
        },
        {
          text: "The same data is requested again and again: the top hundred product pages take most of all reads.",
          answer: "A cache",
          subconcept: "system-design.core-concepts.caching",
          why: '"Requested again and again" calls for SD-D2.1. Sharding would not reduce the reads of one hot page.',
        },
        {
          text: "The query is slow: finding one customer's invoices runs a full table scan over 40 million rows.",
          answer: "An index",
          subconcept: "system-design.storage-fundamentals.database-indexing",
          why: '"The query is slow" and "full table scan" call for SD-P4.1. A scan split over shards is still a scan.',
        },
        {
          text: "The database must stay up during a failure of any one machine.",
          answer: "Replication with failover",
          subconcept: "system-design.core-concepts.replication-and-cap",
          why: '"Must stay up during a failure" needs copies, SD-D2.2. Sharding alone leaves each slice on one machine.',
        },
        {
          text: "The API gets more traffic than one server can take at lunchtime, while the database sits at 20 percent CPU.",
          answer: "More API instances behind a load balancer",
          subconcept: "system-design.scaling-a-service.load-balancing",
          why: '"More traffic than one server can take", and the database is idle, so SD-P2.2 scales the tier that is short.',
        },
      ],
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
          "A 200 GB database is slow because the search page reads a whole table on every request. What comes first?",
        options: [
          {
            correct: false,
            text: "Shard the table over four machines.",
            wrongIdea: "Sharding is the first answer to load.",
          },
          { correct: true, text: "An index for the search query." },
          {
            correct: false,
            text: "Shard by each row's creation date.",
            wrongIdea: "Sharding is the first answer to load.",
          },
          {
            correct: false,
            text: "Add more application servers.",
            wrongIdea: "Scales a tier that is not the bottleneck.",
          },
        ],
      },
      {
        id: "read-heavy-db",
        subskill: "before",
        question:
          "Reads keep one database at 87 percent CPU. Writes are light, and the data is 150 GB. What comes first?",
        options: [
          {
            correct: false,
            text: "Shard by user ID.",
            wrongIdea: "Sharding is the first answer to load.",
          },
          {
            correct: false,
            text: "Shard by country, since every user has one.",
            wrongIdea: "Any column makes a good shard key.",
          },
          { correct: true, text: "Read replicas and a cache." },
          {
            correct: false,
            text: "A bigger disk.",
            wrongIdea: "Fixes storage, which is not what is short.",
          },
        ],
      },
      {
        id: "notes-key",
        subskill: "shard-key",
        question: "A notes app's main query lists one user's notes. Which shard key fits?",
        options: [
          {
            correct: false,
            text: "Note ID, hashed",
            wrongIdea: "Any column makes a good shard key.",
          },
          {
            correct: false,
            text: "Creation time, in ranges",
            wrongIdea: "Any column makes a good shard key.",
          },
          { correct: true, text: "User ID, hashed" },
          {
            correct: false,
            text: "The user's country",
            wrongIdea: "Any column makes a good shard key.",
          },
        ],
      },
      {
        id: "status-key",
        subskill: "shard-key",
        question: "Why is an order's status (pending, paid or shipped) a poor shard key?",
        options: [
          {
            correct: true,
            text: "It has three values, so there can be at most three shards, and most orders sit in one status.",
          },
          {
            correct: false,
            text: "It is not poor once hashed, since hashing spreads any column evenly.",
            wrongIdea: "Any column makes a good shard key.",
          },
          {
            correct: false,
            text: "It is not poor: any column works if the shards are big enough.",
            wrongIdea: "Any column makes a good shard key.",
          },
          {
            correct: false,
            text: "Text columns cannot be hashed.",
            wrongIdea: "Confuses the key's type with how it spreads.",
          },
        ],
      },
      {
        id: "keeps-order",
        subskill: "strategies",
        question:
          "Which strategy keeps neighbouring keys together, so that reading a span of keys touches few shards?",
        options: [
          { correct: true, text: "Range" },
          { correct: false, text: "Hash", wrongIdea: "Assumes hashing keeps keys in order." },
          {
            correct: false,
            text: "Directory, because a lookup is always fastest",
            wrongIdea: "Ignores the extra lookup a directory adds.",
          },
          {
            correct: false,
            text: "Modulo of the key",
            wrongIdea: "Assumes hashing keeps keys in order.",
          },
        ],
      },
      {
        id: "directory-cost",
        subskill: "strategies",
        question: "What does directory sharding cost that hash sharding does not?",
        options: [
          {
            correct: false,
            text: "It cannot move one key to a new shard.",
            wrongIdea: "Inverts a directory's main strength.",
          },
          {
            correct: true,
            text: "A lookup on each request, and a directory service that must stay up and correct.",
          },
          {
            correct: false,
            text: "It spreads keys less evenly than range sharding.",
            wrongIdea: "Confuses where keys go with how they are found.",
          },
          {
            correct: false,
            text: "Nothing, since the table is tiny.",
            wrongIdea: "Ignores the extra component and hop.",
          },
        ],
      },
      {
        id: "by-customer",
        subskill: "costs",
        question: "Orders are sharded by customer. Which query becomes a cross-shard query?",
        options: [
          {
            correct: false,
            text: "One customer's past orders",
            wrongIdea: "Misses that the key keeps these together.",
          },
          { correct: true, text: "Total sales of one product across all customers" },
          {
            correct: false,
            text: "One order, given its customer",
            wrongIdea: "Misses that the key finds the shard.",
          },
          {
            correct: false,
            text: "A customer's newest order",
            wrongIdea: "Misses that the key keeps these together.",
          },
        ],
      },
      {
        id: "rising-ids",
        subskill: "costs",
        question:
          "Rows are range-sharded on an ID that rises by one with each new row. What happens?",
        options: [
          {
            correct: false,
            text: "Writes spread evenly, because IDs are unique.",
            wrongIdea: "Any column makes a good shard key.",
          },
          {
            correct: true,
            text: "Every new row goes to the last shard, which runs hot.",
          },
          {
            correct: false,
            text: "Every write becomes a cross-shard transaction.",
            wrongIdea: "Mixes up the costs of sharding.",
          },
          {
            correct: false,
            text: "Nothing changes until the shards are resized.",
            wrongIdea: "Assumes trouble starts only at resharding.",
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
            wrongIdea: "Modulo hashing moves few keys when a node is added.",
          },
          {
            correct: false,
            text: "Exactly half",
            wrongIdea: "Applies a rule that holds only when the node count doubles.",
          },
        ],
      },
      {
        id: "ring-join-moves",
        subskill: "modulo-vs-ring",
        question: "On a ring with one point per node, a new node joins. Which keys move?",
        options: [
          {
            correct: false,
            text: "Almost all of them, as with modulo placement",
            wrongIdea:
              "Modulo hashing moves few keys when a node is added, so a ring must be the same.",
          },
          {
            correct: false,
            text: "An equal share from every node",
            wrongIdea: "A ring spreads load evenly without virtual nodes.",
          },
          {
            correct: true,
            text: "Only the keys between the new node and the point before it, all taken from one neighbour",
          },
          {
            correct: false,
            text: "None until each key is next written",
            wrongIdea: "Forgets that the owner is worked out from the ring on every lookup.",
          },
        ],
      },
      {
        id: "why-virtual",
        subskill: "virtual-nodes",
        question: "What do virtual nodes fix?",
        options: [
          {
            correct: false,
            text: "Nothing: a ring already spreads load evenly.",
            wrongIdea: "A ring spreads load evenly without virtual nodes.",
          },
          {
            correct: true,
            text: "Uneven arcs, and a leaving node's load landing on one neighbour.",
          },
          {
            correct: false,
            text: "They add capacity without adding machines.",
            wrongIdea: "Mistakes points on the ring for extra machines.",
          },
          {
            correct: false,
            text: "They make modulo placement move fewer keys.",
            wrongIdea: "Modulo hashing moves few keys when a node is added.",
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
            wrongIdea: "A ring spreads load evenly without virtual nodes.",
          },
          { correct: true, text: "All to the next node clockwise" },
          {
            correct: false,
            text: "Nowhere: they stay unowned until the node returns",
            wrongIdea: "Forgets that the owner is worked out from the ring on every lookup.",
          },
          {
            correct: false,
            text: "Evenly to every node, because hashing is uniform",
            wrongIdea: "A ring spreads load evenly without virtual nodes.",
          },
        ],
      },
      {
        id: "bigger-server",
        subskill: "virtual-nodes",
        question:
          "One cache server has twice the memory of the others. How does a ring with virtual nodes use it?",
        options: [
          { correct: true, text: "Give it twice as many points on the ring." },
          {
            correct: false,
            text: "Nothing is needed: the ring gives each server a share to suit it.",
            wrongIdea: "A ring spreads load evenly without virtual nodes.",
          },
          {
            correct: false,
            text: "Move its single point to the middle of the ring.",
            wrongIdea: "Assumes one point's place can set a server's share.",
          },
          {
            correct: false,
            text: "Place its keys by modulo instead.",
            wrongIdea: "Mixes two placement schemes.",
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
            asks: "The key or tenant that could run hot, and what you would do about it.",
            subskills: ["costs"],
          },
          {
            id: "before",
            label: "Before sharding",
            asks: "Whether this data needs sharding yet, and what you would try first.",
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
            label: "Load afterwards",
            asks: "How many keys each node holds after the join, and what virtual nodes would change.",
            subskills: ["virtual-nodes"],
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
          "Chat messages keyed by conversation ID, so a conversation's history reads from one shard, ordered by time inside it.",
          "Orders keyed by customer ID, with the cost named: reports per product or per seller touch every shard.",
          "Tenant ID for the multi-tenant product, with the very large tenant given shards of its own or split by a second key, for example through a directory.",
          "None of the three sharded by time alone.",
        ],
      },
      {
        id: "creation-date",
        form: "explain",
        prompt: "Explain why sharding by creation date creates a hot shard.",
        judgeLooksFor: [
          "Every new row carries today's date, so all writes go to the one shard holding the newest range.",
          "That shard runs hot while the others hold old rows and sit idle, and the heat moves on when the range rolls over.",
          "Recent rows are also the most read, so reads pile onto the same shard.",
          "A fix: hash a key such as user ID, or combine a hashed key with the date.",
        ],
      },
      {
        id: "key-moves",
        form: "key-moves",
        prompt:
          "A ring has positions 0 to 99, and a key belongs to the first node at or clockwise after it, wrapping from 99 to 0. Nodes P, Q, R and S sit at 15, 40, 65 and 90. Eight keys have hashes 7, 21, 37, 44, 59, 70, 86 and 97. Node T joins at 52. Under modulo placement, P to S are nodes 0 to 3 and T is node 4, so a key goes to hash % 4 before and hash % 5 after. Give the keys that move under each scheme.",
        judgeLooksFor: [
          "Ring before: 7 on P; 21 and 37 on Q; 44 and 59 on R; 70 and 86 on S; 97 wraps to P.",
          "Ring after: only key 44 moves, from R to T, because only it lies between 40 and 52.",
          "Modulo: only key 21 keeps its node; the other seven move.",
          "The conclusion that modulo moves almost every key and the ring moves one arc, and that with one point each T relieves only R.",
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
