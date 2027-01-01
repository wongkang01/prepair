// SD-M5.3 Databases and Search in Depth, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Status = "up" | "down";

// Preset A: a four-node ring. The key cart:19 hashes to position 30, so its three replicas are
// the next three nodes clockwise: n3 at 50, n4 at 75 and n1 at 0.
function ring(down: Status = "up") {
  return {
    type: "keyspace" as const,
    layout: "ring" as const,
    nodes: [
      { id: "n1", label: "n1", position: 0 },
      { id: "n2", label: "n2", position: 25, status: down },
      { id: "n3", label: "n3", position: 50 },
      { id: "n4", label: "n4", position: 75 },
    ],
    keys: [
      { key: "cart:19, replica 1", position: 30, node: "n3" },
      { key: "cart:19, replica 2", position: 30, node: "n4" },
      { key: "cart:19, replica 3", position: 30, node: "n1" },
    ],
  };
}

const oldCopy = ["2 items", 100];
const newCopy = ["3 items", 200];

/** The copy of cart:19 that each replica holds, in the order n3, n4, n1. */
function copies(
  n3: (string | number)[],
  n4: (string | number)[],
  n1: (string | number)[],
  highlight: number[] = [],
) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "table" as const,
        name: "cart:19 on each replica",
        columns: ["replica", "value", "timestamp"],
        rows: [
          ["n3", ...n3],
          ["n4", ...n4],
          ["n1", ...n1],
        ],
        highlight,
      },
    ],
  };
}

// Preset B: four documents routed to two shards by ID mod 2, each shard with its own inverted
// index. Stop words "for" and "in" are dropped.
function shards(docs: number[]) {
  return {
    type: "keyspace" as const,
    layout: "buckets" as const,
    nodes: [
      { id: "shard-0", label: "shard 0" },
      { id: "shard-1", label: "shard 1" },
    ],
    keys: docs.map((d) => ({ key: `doc ${d}`, node: d % 2 === 0 ? "shard-0" : "shard-1" })),
  };
}

type Postings = [string, number[]][];

function postings(shard0: Postings, shard1: Postings, hi0: string[] = [], hi1: string[] = []) {
  return {
    type: "mapping" as const,
    tables: [
      { kind: "dict" as const, name: "shard 0 terms", entries: shard0, highlight: hi0 },
      { kind: "dict" as const, name: "shard 1 terms", entries: shard1, highlight: hi1 },
    ],
  };
}

const shard1AfterDoc1: Postings = [
  ["quiet", [1]],
  ["river", [1]],
  ["walks", [1]],
];
const shard0AfterDoc2: Postings = [
  ["river", [2]],
  ["fishing", [2]],
  ["beginners", [2]],
];
const shard1AfterDoc3: Postings = [
  ["quiet", [1, 3]],
  ["river", [1]],
  ["walks", [1, 3]],
  ["woods", [3]],
];
const shard0AfterDoc4: Postings = [
  ["river", [2]],
  ["fishing", [2, 4]],
  ["beginners", [2]],
  ["knots", [4]],
];

export default {
  id: "system-design.technology-deep-dives.core-databases-in-depth",
  code: "SD-M5.3",
  track: "system-design",
  tier: "master",
  subtier: 3,
  pattern: "Technology Deep Dives",
  name: "Databases and Search in Depth",
  summary:
    "Know the stores an interview names by what they actually do: PostgreSQL and its single primary, DynamoDB keys chosen from the queries, Cassandra's ring and quorums, and a search store's inverted index fed from the database, then pick among them for a workload.",
  buildsOn: [
    "system-design.storage-fundamentals.data-model-options",
    "system-design.core-concepts.replication-and-cap",
    "system-design.core-concepts.sharding",
  ],
  followedBy: ["system-design.data-intensive-designs.search-and-ai-serving"],

  triggers: [
    "PostgreSQL or DynamoDB",
    "partition key and sort key",
    "tunable consistency",
    "full-text search",
    "ranked results",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "PostgreSQL gives transactions across any rows, joins, constraints and an index on any column. One primary takes every write, and replicas copy its log to serve reads. Where that single primary runs out is for your notes.",
      },
      {
        kind: "text",
        text: "DynamoDB places each item by its partition key and orders items within a partition by an optional sort key. A query names one partition key and a range of sort keys; a global secondary index keys the same items another way. A library might key loans by member and sort them by due date, because that is the question it asks most.",
      },
      {
        kind: "text",
        text: "Cassandra hashes the partition key onto a ring and copies each row to N replicas. A write lands in a commit log and an in-memory table that later flushes to an immutable file, and the newest timestamp wins. Each request says how many replicas must answer: with N = 7, writing to 4 and reading from 4 always shares a replica.",
      },
      {
        kind: "text",
        text: "A search store keeps an inverted index: each term maps to the documents that contain it. An index is split into shards, each with replicas. A new document becomes searchable only at the next refresh, about once a second by default.",
      },
      {
        kind: "text",
        text: "The database stays the source of truth, and the search index is fed from its changes.",
      },
    ],
    links: [
      {
        title: "DynamoDB Deep Dive for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/deep-dives/dynamodb",
      },
      {
        title: "Cassandra Deep Dive for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/deep-dives/cassandra",
      },
      {
        title: "Elasticsearch Deep Dive for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/deep-dives/elasticsearch",
      },
      {
        title: "PostgreSQL documentation: High Availability, Load Balancing, and Replication",
        url: "https://www.postgresql.org/docs/current/high-availability.html",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "postgres-limits",
        title: "One primary and its limits",
        statement: "State what PostgreSQL gives and where a single primary runs out.",
        opening:
          '"A fitness app on one PostgreSQL primary takes 26,000 writes a second at peak and holds 11 TB. What does PostgreSQL still give you, and what runs out first?"',
        level4:
          "\"It gives me ACID transactions across any rows, joins and constraints, an index on any column or expression, and a query planner, so new questions need no new table design. Durability comes from the write-ahead log, which streaming replication ships to standbys: one for failover, more to serve reads, which may lag. What runs out is the one primary. Every write goes to it, so write throughput is one machine's; replicas add read capacity and nothing for writes. Storage is one machine's disk, and vacuum, backups and index builds get slower as tables grow. At 26,000 writes a second I would first check the writes are not wasteful, such as one row per heartbeat that could be batched, and move up a machine size. If that is not enough, I split the writes: by tenant or user across several primaries, with Citus or in the application, and I lose cross-shard joins and transactions. A store built to partition, such as Cassandra, is the other route when the data is mostly appends keyed by one ID.\"",
        belowLevel4:
          "The player says to add read replicas for a write problem, or treats PostgreSQL as unable to scale at all.",
        followUps: [
          {
            when: "The player adds read replicas.",
            ask: '"Every one of those 26,000 writes still goes somewhere. Where?"',
          },
        ],
      },
      {
        id: "dynamo-keys",
        title: "DynamoDB keys",
        statement:
          "Model data in DynamoDB from the access patterns, with a partition key, a sort key and secondary indexes.",
        opening:
          '"Model a parking-garage app in DynamoDB: drivers list their past sessions newest first, and attendants list the cars parked in one garage right now."',
        level4:
          '"I start from the two access patterns. Drivers: partition key the driver ID, sort key the session start time with the session ID appended so two sessions never collide; a Query in descending order with a limit gives the newest page, and the last key returned starts the next page. Attendants: a global secondary index keyed on garage ID, holding only active sessions, which I get by writing an attribute such as activeGarage on entry and removing it on exit, so the index is sparse and stays small. That index is eventually consistent, so a car may show up a moment after it enters. I would not Scan for either, because a Scan reads the whole table. The edge case is a very busy garage: one partition key takes about 1,000 writes a second, which a garage will not reach, but a stadium car park on match day might, and then I would split its key into a few buckets and query each."',
        belowLevel4:
          "The player designs the table as a relational schema first and finds the queries need Scans.",
      },
      {
        id: "cassandra-quorum",
        title: "Cassandra and quorums",
        statement:
          "Describe how Cassandra partitions, replicates and writes, and reason about quorum reads and writes.",
        opening:
          '"Six replicas, writes at 4 and reads at 3. Does a read always see the last successful write? What if you read at 2?"',
        level4:
          '"Cassandra hashes the partition key to a token on the ring, and the replicas are the next N nodes. A write goes to the commit log and the memtable on each replica, later flushed to immutable SSTables that compaction merges; there is no read before write, so writes are cheap, and the newest timestamp wins. With six replicas, W = 4 and R = 3 give 7, more than 6, so every read set shares at least one replica with every acknowledged write set, and the coordinator returns the newest timestamp among the answers. With R = 2 the sum is exactly 6, so the two replicas read can both be among the two that had not got the write, and the read is stale. Two edge cases: a write that fails to reach W is not rolled back on the replicas that took it, so a later read may see it; and last-write-wins trusts clocks, so two writers with skewed clocks can lose an update. I would use QUORUM for both, which is 4 of 6, or LOCAL_QUORUM across data centres."',
        belowLevel4:
          "The player says quorum only matters when nodes fail, or adds W and R without comparing to N.",
        followUps: [
          {
            when: "The player says every node is healthy, so any setting is fine.",
            ask: '"The write has reached three replicas and not yet the other three. Which replicas might a read of two ask?"',
          },
        ],
      },
      {
        id: "inverted-index",
        title: "Inverted index and shards",
        statement:
          "Explain an inverted index, and describe documents, shards and replicas in a search store.",
        opening:
          '"Index these two job adverts by hand: \\"remote data engineer\\" and \\"senior data analyst, remote optional\\". Then answer the query remote analyst."',
        level4:
          '"Analysis first: lower-case and split on spaces and punctuation, so the terms are remote, data, engineer, senior, analyst and optional. The postings: remote and data point to both adverts, engineer to the first, and senior, analyst and optional to the second. With every word required, remote gives both and analyst gives the second, so the second advert matches; with any word, both match and the second ranks first because it has both terms. The query reads two short lists instead of every document, which is why search stays fast as the collection grows. In a search store each document lives in one primary shard, picked by hashing its ID, and each shard is a full inverted index of its own documents with replica copies on other nodes. A query goes to one copy of every shard and the results are merged. The primary shard count is fixed at creation, so I size it for growth, and replicas add read capacity and survive a node loss."',
        belowLevel4:
          "The player describes a search store as scanning documents, or cannot say what a shard holds.",
      },
      {
        id: "search-freshness",
        title: "Freshness and sync",
        statement:
          "Explain why a new document is not searchable at once, and keep the index in step with the primary database.",
        opening:
          '"A seller edits a price, and for two seconds the search page shows the old price while the product page shows the new one. Why, and how do you keep the index in step?"',
        level4:
          '"Two delays add up. The change has to travel from the database to the search store, and once there it becomes searchable only after the next refresh, about once a second by default, because building a searchable segment for every write would be too slow. The product page reads the database, so it is current. To keep the index in step I make the database the source of truth and feed the index from its change log, with change data capture or an outbox table written in the same transaction, through a queue to an indexer. The indexer upserts by product ID with the row\'s version as an external version, so a redelivered old change cannot overwrite a newer one. I avoid dual writes from the app, because when the second write fails the two stores drift silently. For the price on the results page I either accept a second or two of lag, or show the price from the database for the twenty results returned. I keep the ability to rebuild the whole index from the database, which a search store as the only copy would not allow."',
        belowLevel4:
          "The player expects a write to be searchable at once, or proposes writing to both stores from the app.",
      },
      {
        id: "choose-store",
        title: "Choosing the store",
        statement: "Choose among these stores for a workload.",
        opening:
          '"A podcast platform needs listener accounts and payments, episode search, and play events at 150,000 a second. Which store for each?"',
        level4:
          '"Accounts and payments go in PostgreSQL: money needs transactions and constraints, and the volume is modest. Episode search goes in Elasticsearch, fed from PostgreSQL by change data capture, because it needs full-text search and ranked results, and PostgreSQL stays the truth. Play events at 150,000 a second are appends read back by episode and day, so a partitioned store: Cassandra with the partition key episode and day, clustered by time, or DynamoDB with the same keys if we are on AWS and want it managed. The edge case is the day bucket: a hit episode gets millions of plays a day, so I add a bucket number to the key to spread it. I would not put the events in PostgreSQL, because 150,000 writes a second is beyond one primary, and I would not put accounts in Cassandra, because it has no multi-row transactions."',
        belowLevel4:
          "The player picks one store for everything, or names stores without tying each to an access pattern or a volume.",
      },
    ],
  },

  drills: [
    {
      id: "quorum-trace",
      type: "trace",
      title: "A write and a read across five replicas",
      subskills: ["cassandra-quorum"],
      prompt: [
        "The key `basket:88` has five replicas, A to E, each holding an old value written at t = 100 ms. At t = 200 ms a client writes a new value, and the coordinator sends it to all five at once.",
        "A and B apply it at t = 210, C at t = 260, and D and E are slow and apply it at t = 400. The coordinator reports success once W replicas have applied the write, and the client gives up after 500 ms.",
        "A read asks all five replicas and returns once R have answered, taking the newest timestamp among those answers. Replicas answer in the order the row gives.",
        "For each event, give the outcome and why.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          {
            id: "outcome",
            label: "Outcome",
            marking: "choice",
            options: ["Success", "Failure", "Old value", "New value"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "W = 2: the write",
            cells: {
              outcome: "Success",
              why: "A and B have applied it by t = 210, and two is enough.",
            },
          },
          {
            prompt: "W = 2: a read at t = 230 with R = 2, D and E answering first",
            cells: {
              outcome: "Old value",
              why: "Neither D nor E has the write yet. 2 + 2 = 4 is not more than 5, so the replicas read can miss the ones written.",
            },
            calc: { why: "2 + 2" },
          },
          {
            prompt: "W = 2: a read at t = 230 with R = 4, D, E, C and A answering first",
            cells: {
              outcome: "New value",
              why: "C is still old at 230, but A has the write and the newest timestamp wins. 2 + 4 = 6 is more than 5, so any four replicas include one of the two written.",
            },
            calc: { why: "2 + 4" },
          },
          {
            prompt: "W = 3: the write",
            cells: {
              outcome: "Success",
              why: "C is the third to apply it, at t = 260, well inside the client's limit.",
            },
          },
          {
            prompt: "W = 3: a read at t = 270 with R = 3, D, E and C answering first",
            cells: {
              outcome: "New value",
              why: "C has the write. 3 + 3 = 6 is more than 5, so the read cannot miss every written replica.",
            },
            calc: { why: "3 + 3" },
          },
          {
            prompt: "W = 3, and C crashed at t = 150",
            cells: {
              outcome: "Success",
              why: "The third copy is D's at t = 400, 200 ms after the write was sent, which is inside the client's limit.",
            },
            calc: { why: "400 - 200" },
          },
          {
            prompt:
              "W = 4, and C and E crashed at t = 150, before the coordinator noticed, so it still sent to all five. In Why, add what becomes of the copies already written.",
            cells: {
              outcome: "Failure",
              why: "Only A, B and D apply it, one short of four, so the client gives up at t = 700. Nothing is rolled back: A, B and D keep the new value.",
            },
            calc: { why: "200 + 500" },
          },
          {
            prompt: "W = 1: a read at t = 230 with R = 1, E answering first",
            cells: {
              outcome: "Old value",
              why: "E has not applied the write yet. 1 + 1 = 2 is not more than 5, so the two need not meet.",
            },
            calc: { why: "1 + 1" },
          },
        ],
      },
      markingNotes: [
        "A reason is right when it says which replicas have the write at that moment, or when it compares W + R with the five replicas.",
        "A write waits for the slowest replica it needs: with W = 2 it takes 10 ms, with W = 3 it takes 60 ms, and with C down it takes 200 ms.",
      ],
    },
    {
      id: "write-path",
      type: "trace",
      title: "One column through Cassandra's write path",
      subskills: ["cassandra-quorum"],
      prompt: [
        "One Cassandra replica holds the row `user:5` with the column `email`. Every write appends to the commit log and updates the memtable, which keeps one value per column: the one with the newest timestamp. A flush writes the memtable to a new SSTable on disk and empties it.",
        "A read merges the memtable and every SSTable and keeps the value with the newest timestamp. A delete writes a tombstone: a marker with its own timestamp.",
        "After each event, give the number of SSTables, what a read of `email` returns, and why the read returns that.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "sstables", label: "SSTables", marking: "exact", format: "A number" },
          {
            id: "read",
            label: "A read returns",
            marking: "choice",
            options: ["ana@mail", "ben@mail", "cat@mail", "Nothing"],
          },
          { id: "why", label: "Why the read returns that", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Write ana@mail with timestamp 10",
            cells: {
              sstables: "0",
              read: "ana@mail",
              why: "The value is in the memtable, and a read looks there.",
            },
            calc: { sstables: "0" },
          },
          {
            prompt: "Flush",
            cells: {
              sstables: "1",
              read: "ana@mail",
              why: "The value has moved to an SSTable, and a read looks there too.",
            },
            calc: { sstables: "0 + 1" },
          },
          {
            prompt: "Write ben@mail with timestamp 30",
            cells: {
              sstables: "1",
              read: "ben@mail",
              why: "The read finds ana@mail on disk and ben@mail in memory, and timestamp 30 is newer than 10.",
            },
            calc: { sstables: "1" },
          },
          {
            prompt: "A delayed write of cat@mail with timestamp 20 arrives",
            cells: {
              sstables: "1",
              read: "ben@mail",
              why: "cat@mail arrived last, but its timestamp, 20, is older than 30.",
            },
            calc: { sstables: "1" },
          },
          {
            prompt: "Flush",
            cells: {
              sstables: "2",
              read: "ben@mail",
              why: "ben@mail has moved to disk, and it still has the newest timestamp.",
            },
            calc: { sstables: "1 + 1" },
          },
          {
            prompt: "Delete email with timestamp 40",
            cells: {
              sstables: "2",
              read: "Nothing",
              why: "The tombstone's timestamp, 40, is newer than every value's.",
            },
            calc: { sstables: "2" },
          },
          {
            prompt: "Flush, then compact every SSTable into one",
            cells: {
              sstables: "1",
              read: "Nothing",
              why: "The merged SSTable keeps the newest entry for the column, and that is the tombstone.",
            },
            calc: { sstables: "2 + 1 - 2" },
          },
        ],
      },
      markingNotes: [
        "No write had to read the old value first, which is a large part of why Cassandra takes writes so fast.",
        "Compaction drops the two old values but keeps the tombstone for `gc_grace_seconds`, 10 days by default, so that a replica that missed the delete cannot bring the address back.",
      ],
    },
    {
      id: "inverted-index",
      type: "trace",
      title: "An inverted index for three recipes",
      subskills: ["inverted-index"],
      prompt: [
        'A search store indexes three recipe titles: A is "Lemon cake with poppy seeds", B is "Poppy seed bagel" and C is "Lemon and ginger tea".',
        'Analysis lower-cases each title, splits it on spaces, and drops the stop words "and" and "with". There is no stemming unless a row says so.',
        "Build the index by hand, answer each question, and say how you got it. Name titles by their letters, in letter order, or best match first where the row ranks them.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "exact", format: "A number, or letters" },
          { id: "why", label: "How you got it", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Distinct terms in the index",
            cells: {
              answer: "8",
              why: "A gives lemon, cake, poppy and seeds. B adds seed and bagel. C adds ginger and tea.",
            },
            calc: { answer: "4 + 2 + 2" },
          },
          {
            prompt: "The postings list for lemon",
            cells: { answer: "A, C", why: "The two titles that contain the term." },
          },
          {
            prompt: "The postings list for poppy",
            cells: { answer: "A, B", why: "Both titles contain the term." },
          },
          {
            prompt: "Query poppy seed, every word required",
            cells: {
              answer: "B",
              why: "poppy gives A and B, seed gives only B, and the intersection is B. A contains seeds, which is a different term.",
            },
          },
          {
            prompt: "Query poppy seed, any word, ranked by the number of query words matched",
            cells: {
              answer: "B, A",
              why: "B matches both words and A matches one.",
            },
          },
          {
            prompt:
              "Query poppy seed, every word required, with a stemmer that indexes seeds as seed",
            cells: {
              answer: "A, B",
              why: "The list for seed now holds A and B, so both titles match both words.",
            },
            accept: { answer: ["B, A"] },
          },
          {
            prompt: "Postings lists read for any two-word query",
            cells: {
              answer: "2",
              why: "One list for each word of the query.",
            },
            calc: { answer: "1 + 1" },
          },
        ],
      },
      markingNotes: [
        "Real stores rank with a score such as BM25, which also gives a rare term more weight.",
        "The number of lists read stays the same however many documents there are, and no document is scanned.",
      ],
    },
    {
      id: "found-yet",
      type: "predict",
      title: "Is the new document found yet",
      subskills: ["search-freshness"],
      prompt: [
        "A search store refreshes every shard at t = 0.6, 1.6, 2.6 s and so on. A document becomes visible to searches at the first refresh after it reaches the store. Fetching a document by its ID reads the latest version without waiting for a refresh.",
        "For each case, say whether the document is found, and why.",
      ],
      table: {
        promptLabel: "Case",
        columns: [
          { id: "found", label: "Found", marking: "choice", options: ["Found", "Not found"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Indexed at t = 0, searched at t = 0.4",
            cells: { found: "Not found", why: "The first refresh is at 0.6." },
          },
          {
            prompt: "Indexed at t = 0, searched at t = 0.9",
            cells: { found: "Found", why: "The refresh at 0.6 made it visible." },
          },
          {
            prompt: "Indexed at t = 0, fetched by its ID at t = 0.1",
            cells: {
              found: "Found",
              why: "A read by ID does not wait for a refresh. Only searches do.",
            },
          },
          {
            prompt:
              "Written to the database at t = 0; change data capture delivers it to the store 1.7 s later; searched at t = 2",
            cells: {
              found: "Not found",
              why: "It reaches the store at 1.7, and the next refresh is at 2.6.",
            },
            calc: { why: "0 + 1.7" },
          },
          {
            prompt: "The same document, searched at t = 3",
            cells: { found: "Found", why: "The refresh at 2.6 made it visible." },
          },
          {
            prompt:
              "Indexed at t = 0 with a request that waits for the next refresh before it returns; searched just after the request returns",
            cells: {
              found: "Found",
              why: "The request returns only after the refresh at 0.6, so the document is visible by then.",
            },
          },
          {
            prompt:
              "Refreshes are switched off for a bulk load from t = 0 to t = 20; a document indexed at t = 1 is searched at t = 10",
            cells: {
              found: "Not found",
              why: "With no refresh, nothing new becomes visible until refreshes resume after the load.",
            },
          },
        ],
      },
    },
    {
      id: "forum-keys",
      type: "implement",
      title: "Keys for a forum's posts",
      subskills: ["dynamo-keys"],
      prompt: [
        "A hobby forum stores its posts in DynamoDB. Each post belongs to one thread, and post IDs are unique and sort in the order the posts were written. One partition key value can take about 1,000 writes a second.",
        "The access patterns: show a thread oldest first, 25 posts a page; open the next page; delete one post, knowing its thread and ID; list every post one member wrote in the last 7 days, for moderation.",
        "Give the keys and the operation for each part, and say why.",
      ],
      answer: {
        promptLabel: "Part",
        columns: [
          { id: "design", label: "Design", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Partition key",
            cells: {
              design: "The thread ID.",
              why: "Every post of a thread lives together, so one Query reads a page.",
            },
          },
          {
            prompt: "Sort key",
            cells: {
              design: "The post ID.",
              why: "It sorts by write time and is unique, so two posts in the same millisecond do not collide, as a bare timestamp could.",
            },
          },
          {
            prompt: "First page of a thread",
            cells: {
              design: "Query on the thread ID, ascending, with a limit of 25.",
              why: "It reads just those 25 items, from one partition.",
            },
          },
          {
            prompt: "Next page",
            cells: {
              design:
                "The same Query, starting after the last key returned, or with sort key greater than the newest ID shown.",
              why: "Each page costs one Query, however long the thread.",
            },
          },
          {
            prompt: "Delete one post",
            cells: {
              design: "DeleteItem with the thread ID and post ID.",
              why: "The full key names exactly one item.",
            },
          },
          {
            prompt: "One member's posts in the last 7 days",
            cells: {
              design:
                "A global secondary index with the member ID as partition key and the post ID as sort key. Query it for IDs after the first ID of 7 days ago.",
              why: "The table's own key cannot find posts by member, and the index can, in order of time.",
            },
          },
          {
            prompt:
              "A live thread during a cup final, taking 4,000 posts a second. In Why, add what your change costs each time a page is read.",
            cells: {
              design:
                "Split the thread's key into at least 4 buckets, such as thread#0 to thread#3, chosen by a hash of the post ID, and read a page by querying every bucket and merging by post ID.",
              why: "One key value takes about 1,000 writes a second. Each page now costs one Query per bucket.",
            },
            calc: { design: ["4_000 / 1_000", "4_000 / 1_000 - 1"] },
          },
        ],
      },
      markingNotes: [
        "A timestamp alone as the sort key lets two posts written in the same millisecond overwrite each other, unless something unique is added to it.",
        "A Scan with a filter does not suit the moderation list, because the filter is applied after the whole table has been read.",
        "A local secondary index does not suit it either: it keeps the thread as its partition key, so it cannot list one member's posts across threads.",
        "More buckets than four are right too, and each one adds a Query to every page.",
      ],
    },
    {
      id: "which-operation",
      type: "predict",
      title: "What one key design can answer",
      subskills: ["dynamo-keys"],
      prompt: [
        "A DynamoDB table of orders has partition key `customerId` and sort key `placedAt#orderId`, as in `2026-03-14#o81`. A global secondary index has partition key `status` and sort key `placedAt`.",
        "For each request, choose the cheapest operation that answers it, and say why.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          {
            id: "operation",
            label: "Operation",
            marking: "choice",
            options: ["GetItem", "Query on the table", "Query on the index", "Scan"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Every order of customer c7",
            cells: {
              operation: "Query on the table",
              why: "The request names one partition key and wants all of it.",
            },
          },
          {
            prompt: "Customer c7's orders placed in March 2026",
            cells: {
              operation: "Query on the table",
              why: "The sort key starts with the date, so a prefix or range condition on it selects March.",
            },
          },
          {
            prompt: "Order o81 of customer c7, placed on 2026-03-14",
            cells: { operation: "GetItem", why: "Both parts of the key are known." },
          },
          {
            prompt: "Order o81, with the customer unknown",
            cells: {
              operation: "Scan",
              why: "No key of the table or the index starts with the order ID.",
            },
          },
          {
            prompt: "Every order with status shipped, placed this week",
            cells: {
              operation: "Query on the index",
              why: "The index's partition key is the status, and its sort key is the date.",
            },
          },
          {
            prompt: "Customer c7's orders over £100",
            cells: {
              operation: "Query on the table",
              why: "The customer is known but the amount is in no key, so the Query reads c7's orders and a filter drops the rest.",
            },
          },
          {
            prompt: "The total value of every order ever placed",
            cells: {
              operation: "Scan",
              why: "It needs every order, and no single key groups them all.",
            },
          },
        ],
      },
      markingNotes: [
        "A reason is right when it compares what the request knows with the keys of the table and the index.",
        "A request that needs a Scan and runs often is a sign to change the design: an index keyed on the order ID, or a running total updated on each write.",
      ],
    },
    {
      id: "primary-limits",
      type: "predict",
      title: "Where one PostgreSQL primary runs out",
      subskills: ["postgres-limits"],
      prompt: [
        "Assume one PostgreSQL primary on the largest machine available takes about 20,000 simple writes a second and holds about 10 TB comfortably, and each read replica serves about 30,000 reads a second.",
        "For each workload, choose the setup and say what decides it.",
      ],
      table: {
        promptLabel: "Workload",
        columns: [
          {
            id: "setup",
            label: "Setup",
            marking: "choice",
            options: ["One primary", "Primary and read replicas", "Spread across nodes"],
          },
          { id: "why", label: "What decides it", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A booking system: 40 writes and 900 reads a second, 80 GB, and money moves in transactions.",
            cells: {
              setup: "One primary",
              why: "It is far under every limit.",
            },
          },
          {
            prompt: "A news site: 20 writes and 90,000 reads a second, 30 GB.",
            cells: {
              setup: "Primary and read replicas",
              why: "The reads, which need 3 replicas at 30,000 each. The writes are light.",
            },
            calc: { why: "90_000 / 30_000" },
          },
          {
            prompt: "A sensor platform: 2 million sensors each write every 10 s.",
            cells: {
              setup: "Spread across nodes",
              why: "200,000 writes a second, which is 10 times what one primary takes.",
            },
            calc: { why: ["2_000_000 / 10", "2_000_000 / 10 / 20_000"] },
          },
          {
            prompt:
              "An audit log: 500 writes a second, 40 TB and growing, and every year of it must stay open to queries.",
            cells: {
              setup: "Spread across nodes",
              why: "The storage: 40 TB is 4 times what one machine holds.",
            },
            calc: { why: "40 / 10" },
          },
          {
            prompt:
              "A shop: 300 writes and 2,000 reads a second, but nightly reports run for an hour and slow checkout.",
            cells: {
              setup: "Primary and read replicas",
              why: "The reports, which can run on a replica and leave the primary to checkout.",
            },
          },
        ],
      },
    },
    {
      id: "keep-in-step",
      type: "predict",
      title: "Keeping a search index in step",
      subskills: ["search-freshness"],
      prompt: [
        "A product table in PostgreSQL feeds a product search index. For each setup and failure, say whether the index stays in step with the table, and what the user sees.",
      ],
      table: {
        promptLabel: "Setup and failure",
        columns: [
          {
            id: "result",
            label: "Result",
            marking: "choice",
            options: ["Stays in step", "Drifts"],
          },
          { id: "sees", label: "What the user sees", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "The app writes the table, then the index. The index call times out after the table has committed, and nothing tries it again.",
            cells: {
              result: "Drifts",
              sees: "Search goes on showing the old product until someone edits it again.",
            },
          },
          {
            prompt:
              "The app writes the index, then the table. The table rejects the write because the price is negative.",
            cells: {
              result: "Drifts",
              sees: "Search shows a change that never happened.",
            },
          },
          {
            prompt:
              "Change data capture reads the table's write-ahead log into a queue, and the indexer is down for 10 minutes.",
            cells: {
              result: "Stays in step",
              sees: "Search results up to 10 minutes old, and then the current ones once the queue is worked off.",
            },
          },
          {
            prompt:
              "Change data capture, and a redelivered old update reaches the indexer after a newer one. The indexer passes the row's version and the store rejects older versions.",
            cells: {
              result: "Stays in step",
              sees: "The newest version of the product, because the older update is refused.",
            },
          },
          {
            prompt: "The same redelivery, with the indexer overwriting whatever arrives last.",
            cells: {
              result: "Drifts",
              sees: "The old version of the product comes back, and stays until the product changes again.",
            },
          },
          {
            prompt:
              "Product descriptions are written only to the search index, never to the table. A mapping change then forces a rebuild of the index from the table.",
            cells: {
              result: "Drifts",
              sees: "Products with no description, because the index held the only copy.",
            },
          },
        ],
      },
    },
    {
      id: "choose-store",
      type: "implement",
      title: "A store for each part of a travel site",
      subskills: ["choose-store", "postgres-limits"],
      prompt: [
        "A travel site has the workloads below. Choose a store for each and give the reason.",
      ],
      answer: {
        promptLabel: "Workload",
        columns: [
          {
            id: "store",
            label: "Store",
            marking: "choice",
            options: ["PostgreSQL", "DynamoDB", "Cassandra", "Elasticsearch"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Bookings and payments, where a booking and its payment must commit together.",
            cells: {
              store: "PostgreSQL",
              why: "A transaction can cover the booking and its payment, so both commit or neither does.",
            },
          },
          {
            prompt:
              "Hotel search: free text, filters on price and stars, results ranked by relevance.",
            cells: {
              store: "Elasticsearch",
              why: "Free text, filters and ranking together are what a search store's inverted index is built for.",
            },
          },
          {
            prompt:
              "Login sessions read by session ID 40,000 times a second, with single-digit millisecond reads. The team wants no servers to run.",
            cells: {
              store: "DynamoDB",
              why: "Each read is a lookup by one key, which stays fast at this rate, and the service is fully managed.",
            },
          },
          {
            prompt:
              "A clickstream of 250,000 events a second, written in two regions and read by user and day.",
            cells: {
              store: "Cassandra",
              why: "The writes spread over a ring, both regions can take them, and one user's day sits in one partition.",
            },
            accept: { store: ["DynamoDB"] },
          },
          {
            prompt:
              "Daily prices for 2 million hotels over three years, about 2.2 billion rows, rewritten by supplier feeds at 50,000 writes a second and read by hotel and date range.",
            cells: {
              store: "Cassandra",
              why: "Partition by hotel, cluster by date, and a range read is one partition slice. 50,000 writes a second is more than one primary takes.",
            },
            accept: { store: ["DynamoDB"] },
          },
        ],
      },
      markingNotes: [
        "DynamoDB also suits the clickstream, keyed by user and day, and the daily prices, keyed by hotel and sorted by date.",
        "One PostgreSQL primary does not take 50,000 writes a second, so it suits the daily prices only when they are split over several primaries.",
        "The hotels still need a home outside the search store, such as PostgreSQL, from which the index is fed.",
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "store", type: "keyspace" },
      { id: "data", type: "mapping" },
    ],
    presets: [
      {
        id: "A",
        label: "Three replicas, write to one, read from one",
        steps: [
          {
            caption:
              "cart:19 hashes to position 30, so its replicas are the next three nodes clockwise: n3, n4 and n1. Each holds 2 items, written at t = 100.",
            views: [ring(), copies(oldCopy, oldCopy, oldCopy)],
          },
          {
            caption:
              "At t = 200 the client writes 3 items with W = 1. n3 applies it first, and its acknowledgement alone means success.",
            views: [ring(), copies(newCopy, oldCopy, oldCopy, [0])],
          },
          {
            caption:
              "The client reads with R = 1, and n1 answers first with 2 items: the old value.",
            ask: {
              kind: "value",
              prompt: "R = 1 and n1 answers first. What does the client read?",
              answer: "2 items, although its own write succeeded.",
            },
            views: [ring(), copies(newCopy, oldCopy, oldCopy, [2])],
          },
          {
            caption: "n4 applies the write.",
            views: [ring(), copies(newCopy, newCopy, oldCopy, [1])],
          },
          {
            caption:
              "n1 applies the write. Every replica agrees now, but the read had already returned old data.",
            views: [ring(), copies(newCopy, newCopy, newCopy, [2])],
          },
        ],
        switches: [
          {
            id: "read-all",
            label: "Read from all three replicas",
            steps: [
              {
                caption: "The same start: 2 items on n3, n4 and n1.",
                views: [ring(), copies(oldCopy, oldCopy, oldCopy)],
              },
              {
                caption: "The client writes 3 items with W = 1, and n3 applies it.",
                views: [ring(), copies(newCopy, oldCopy, oldCopy, [0])],
              },
              {
                caption: "The client reads with R = 3. n1 answers: 2 items, timestamp 100.",
                views: [ring(), copies(newCopy, oldCopy, oldCopy, [2])],
              },
              {
                caption: "n4 answers: 2 items, timestamp 100.",
                views: [ring(), copies(newCopy, oldCopy, oldCopy, [1])],
              },
              {
                caption: "n3 answers: 3 items, timestamp 200.",
                ask: {
                  kind: "choice",
                  prompt: "Which value does the coordinator return?",
                  options: ["2 items", "3 items"],
                  answer: "3 items",
                },
                views: [ring(), copies(newCopy, oldCopy, oldCopy, [0])],
              },
              {
                caption:
                  "The newest timestamp wins, so the client reads 3 items. The coordinator writes it back to n1, which answered stale.",
                views: [ring(), copies(newCopy, oldCopy, newCopy, [2])],
              },
              {
                caption:
                  "It writes it back to n4 as well. 1 + 3 is more than 3, so the read had to meet the write.",
                views: [ring(), copies(newCopy, newCopy, newCopy, [1])],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Four book titles on two shards, then a query",
        steps: [
          {
            caption:
              'Two shards, each with its own inverted index. A document goes to shard ID mod 2, and "for" and "in" are stop words.',
            views: [shards([]), postings([], [])],
          },
          {
            caption: 'Doc 1, "Quiet river walks", goes to shard 1 and adds three terms.',
            views: [shards([1]), postings([], shard1AfterDoc1, [], ["quiet", "river", "walks"])],
          },
          {
            caption:
              'Doc 2, "River fishing for beginners", goes to shard 0. Its river is a separate entry from shard 1\'s.',
            views: [
              shards([1, 2]),
              postings(shard0AfterDoc2, shard1AfterDoc1, ["river", "fishing", "beginners"]),
            ],
          },
          {
            caption:
              'Doc 3, "Walks in quiet woods", goes to shard 1, extends two lists and adds woods.',
            ask: {
              kind: "value",
              prompt: "Which postings lists in shard 1 change?",
              answer: "quiet and walks gain doc 3, and woods is new.",
            },
            views: [
              shards([1, 2, 3]),
              postings(shard0AfterDoc2, shard1AfterDoc3, [], ["quiet", "walks", "woods"]),
            ],
          },
          {
            caption: 'Doc 4, "Fishing knots", goes to shard 0.',
            views: [
              shards([1, 2, 3, 4]),
              postings(shard0AfterDoc4, shard1AfterDoc3, ["fishing", "knots"]),
            ],
          },
          {
            caption:
              "The query river walks, every word required, goes to both shards. Shard 0 has river but no walks, so it matches nothing.",
            views: [shards([1, 2, 3, 4]), postings(shard0AfterDoc4, shard1AfterDoc3, ["river"])],
          },
          {
            caption:
              "Shard 1 intersects river [1] with walks [1, 3] and returns doc 1. Merging both shards' answers gives doc 1.",
            ask: {
              kind: "value",
              prompt: "What does shard 1 return?",
              answer: "Doc 1, the only one in both lists.",
            },
            views: [
              shards([1, 2, 3, 4]),
              postings(shard0AfterDoc4, shard1AfterDoc3, [], ["river", "walks"]),
            ],
          },
        ],
      },
    ],
  },

  questions: {
    multipleChoice: [
      {
        id: "what-postgres-gives",
        subskill: "postgres-limits",
        question:
          "A shop moves its data from one PostgreSQL primary to Cassandra, with customer ID as the partition key. What does it give up?",
        options: [
          {
            correct: true,
            text: "A new report written as one query that joins orders to products",
          },
          {
            correct: false,
            text: "Reads that go on working while one machine is being replaced",
            wrongIdea: "A store spread over several nodes stops when one of them is away.",
          },
          {
            correct: false,
            text: "Acknowledged writes that are still there after a server restarts",
            wrongIdea: "Only a relational database keeps a log of its writes on disk.",
          },
          {
            correct: false,
            text: "One customer's orders returned in the order they were placed",
            wrongIdea: "A store partitioned by key cannot keep rows sorted.",
          },
        ],
      },
      {
        id: "write-bound-primary",
        subskill: "postgres-limits",
        question:
          "An orders primary is on the largest machine on offer, and inserts take nearly all of its CPU. Which step lets it take more of them?",
        options: [
          {
            correct: false,
            text: "Send every query to three new read replicas",
            wrongIdea: "Replicas add write capacity.",
          },
          { correct: true, text: "Split the orders by customer over two primaries" },
          {
            correct: false,
            text: "Let the primary accept twice as many connections",
            wrongIdea: "More connections mean more work done at once, however busy the CPU is.",
          },
          {
            correct: false,
            text: "Put a write-through cache in front of the primary",
            wrongIdea: "A cache absorbs writes, even when it passes each one on.",
          },
        ],
      },
      {
        id: "queries-after-table",
        subskill: "dynamo-keys",
        question:
          "A DynamoDB table of support tickets has partition key `userId` and is sorted by creation time. Later, each agent needs the tickets assigned to them, newest first. Which change lets one Query return that list?",
        options: [
          {
            correct: false,
            text: "A local secondary index keyed on `agentId`, sorted by creation time",
            wrongIdea: "A local index can have a partition key of its own.",
          },
          {
            correct: false,
            text: "A filter on `agentId`, added to the Query that lists a user's tickets",
            wrongIdea: "A filter can reach items outside the partition that is read.",
          },
          {
            correct: true,
            text: "A global secondary index keyed on `agentId`, sorted by creation time",
          },
          {
            correct: false,
            text: "No new index: a Query that gives `agentId` where it gave `userId`",
            wrongIdea:
              "The queries can be worked out after the table, since any attribute can be looked up.",
          },
        ],
      },
      {
        id: "query-shape",
        subskill: "dynamo-keys",
        question:
          "A table of meter readings has partition key `meterId` and sort key `readAt`, such as `2026-05-01T06:00`. Which request can one Query answer while reading only the items it returns?",
        options: [
          {
            correct: false,
            text: "Every reading above 50 units from one meter",
            wrongIdea: "A Query can select on any attribute without reading the rest.",
          },
          {
            correct: false,
            text: "All readings from the last hour, for every meter",
            wrongIdea: "A Query can span partition keys.",
          },
          {
            correct: false,
            text: "One meter's readings taken at 06:00 on any day",
            wrongIdea: "A sort key can be matched on its end as well as its start.",
          },
          { correct: true, text: "The ten most recent readings from one meter" },
        ],
      },
      {
        id: "healthy-but-stale",
        subskill: "cassandra-quorum",
        question:
          "A user changes their display name, and the next page still shows the old one. This happens about once in a thousand changes. The Cassandra table has three replicas, all healthy, and is written and read at ONE. What explains it?",
        options: [
          {
            correct: false,
            text: "A replica was down for a moment, since healthy replicas always agree with each other.",
            wrongIdea: "Quorum settings do not matter while every node is healthy.",
          },
          {
            correct: false,
            text: "Two replicas still held the old name, and the read returns what most replicas hold.",
            wrongIdea: "Cassandra returns the value that most replicas hold.",
          },
          {
            correct: true,
            text: "The page was read from a replica that the change had not reached at that moment.",
          },
          {
            correct: false,
            text: "The new name was still in the memtable, and a read looks at the files on disk.",
            wrongIdea: "A write can be read only after it has been flushed.",
          },
        ],
      },
      {
        id: "nine-replicas",
        subskill: "cassandra-quorum",
        question:
          "A keyspace has nine replicas. Which setting guarantees that a read sees the last acknowledged write?",
        options: [
          {
            correct: false,
            text: "W = 4, R = 5",
            wrongIdea: "W + R equal to N is enough.",
          },
          { correct: true, text: "W = 6, R = 4" },
          {
            correct: false,
            text: "W = 1, R = 1, as long as every node is up",
            wrongIdea: "Healthy replicas all hold a write as soon as it is acknowledged.",
          },
          {
            correct: false,
            text: "W = 2, R = 7",
            wrongIdea: "W + R equal to N is enough.",
          },
        ],
      },
      {
        id: "what-it-maps",
        subskill: "inverted-index",
        question:
          "A search store holds 70 million articles. Why does a search for one rare word come back so fast?",
        options: [
          {
            correct: false,
            text: "The index lists the words of each article, so the store checks a short summary of each.",
            wrongIdea: "An inverted index maps each document to its words.",
          },
          {
            correct: false,
            text: "Each shard keeps its articles sorted by title, so the store can skip most of them.",
            wrongIdea: "The speed of a word search comes from the order of the documents.",
          },
          {
            correct: true,
            text: "The index lists the articles that hold each word, so the store reads one short list.",
          },
          {
            correct: false,
            text: "The store keeps the results of past searches, so the answer is already in memory.",
            wrongIdea: "Search is fast because of caching.",
          },
        ],
      },
      {
        id: "shard-copies",
        subskill: "inverted-index",
        question:
          "A search index has 13 primary shards and 2 replicas of each. How many shard copies does the cluster hold?",
        options: [
          { correct: false, text: "13", wrongIdea: "Replicas are not shard copies." },
          {
            correct: false,
            text: "15",
            wrongIdea: "Adds the replica count instead of multiplying.",
          },
          { correct: true, text: "39" },
          {
            correct: false,
            text: "26",
            wrongIdea: "Counts the replicas and forgets the primaries.",
          },
        ],
      },
      {
        id: "not-found-yet",
        subskill: "search-freshness",
        question:
          "By default, a search store makes new documents searchable about once a second. Why not after every single write?",
        options: [
          {
            correct: false,
            text: "Each refresh rebuilds all the postings lists, which takes most of a second.",
            wrongIdea: "A new document means building the whole index again.",
          },
          {
            correct: false,
            text: "Each refresh locks the index, so searches would wait behind every write.",
            wrongIdea: "Adding to the index blocks the searches that read it.",
          },
          {
            correct: false,
            text: "Each refresh reads the rows again from the database, which would be overloaded.",
            wrongIdea: "The search store pulls its documents from the database when it refreshes.",
          },
          {
            correct: true,
            text: "Each refresh writes a new segment, and thousands of tiny ones slow the store.",
          },
        ],
      },
      {
        id: "sync-method",
        subskill: "search-freshness",
        question:
          "An app saves product changes to PostgreSQL and must get them into a search index. An app server can crash between any two of its calls. Which way still ends with the index matching the table?",
        options: [
          {
            correct: false,
            text: "Commit to the table, then call the index, and retry that call until it succeeds.",
            wrongIdea: "A retry loop survives the crash of the server that runs it.",
          },
          {
            correct: true,
            text: "Commit the change with an outbox row, and let a worker index from the outbox.",
          },
          {
            correct: false,
            text: "Call the table and the index at the same time, and report an error if either fails.",
            wrongIdea: "An error message undoes the half that went through.",
          },
          {
            correct: false,
            text: "Call the index first, and commit to the table once the change can be searched.",
            wrongIdea: "An index that is ahead of the table does no harm.",
          },
        ],
      },
      {
        id: "store-for-text",
        subskill: "choose-store",
        question:
          "A bookshop keeps its orders and 30,000 titles in one PostgreSQL database. It wants to search titles and blurbs, best match first, at about five searches a second. One developer runs it all and wants no second store. Which design fits?",
        options: [
          {
            correct: false,
            text: "Everything in Elasticsearch, with the orders and payments moved there too",
            wrongIdea: "A search index can be the source of truth.",
          },
          {
            correct: false,
            text: "PostgreSQL, with `LIKE '%word%'` on the titles and blurbs",
            wrongIdea: "A pattern match can put the best match first.",
          },
          { correct: true, text: "PostgreSQL, with its full-text index on the titles and blurbs" },
          {
            correct: false,
            text: "PostgreSQL, with a B-tree index on the titles and blurbs",
            wrongIdea: "A B-tree finds a word anywhere inside a long text.",
          },
        ],
      },
      {
        id: "store-for-events",
        subskill: "choose-store",
        question:
          "A delivery fleet sends 600,000 location pings a second, spread over three regions, and reads them back by vehicle and hour. Which store and layout fit?",
        options: [
          {
            correct: false,
            text: "PostgreSQL, with one primary in each region and an index on vehicle and time",
            wrongIdea: "One primary scales to any write rate once it is close to its writers.",
          },
          {
            correct: true,
            text: "Cassandra, partitioned by vehicle and hour, with the pings clustered by time",
          },
          {
            correct: false,
            text: "Cassandra, partitioned by hour, with the pings clustered by vehicle and time",
            wrongIdea: "A partition key that matches the time keeps writes spread over the ring.",
          },
          {
            correct: false,
            text: "Elasticsearch, with one document for each ping and filters on vehicle and hour",
            wrongIdea: "A search index can take any write rate and be the only record.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "data-model",
        fields: [
          {
            id: "patterns",
            label: "Access patterns",
            asks: "The reads and writes the app makes, with rough rates.",
            subskills: ["dynamo-keys"],
          },
          {
            id: "dynamodb",
            label: "DynamoDB keys",
            asks: "Partition key, sort key and any secondary index, with the operation for each pattern.",
            subskills: ["dynamo-keys"],
          },
          {
            id: "cassandra",
            label: "Cassandra keys",
            asks: "Partition key and clustering columns, and the consistency level for reads and writes.",
            subskills: ["cassandra-quorum"],
          },
          {
            id: "hot-keys",
            label: "Hot partitions",
            asks: "Which key can get too busy or too big, and how you would split it.",
            subskills: ["dynamo-keys", "cassandra-quorum"],
          },
          {
            id: "choice",
            label: "Choice",
            asks: "Which of the two you would ship, and why.",
            subskills: ["choose-store"],
          },
        ],
      },
      {
        id: "quorum",
        fields: [
          {
            id: "verdict",
            label: "Verdict",
            asks: "Whether the setting guarantees reading your own write.",
            subskills: ["cassandra-quorum"],
          },
          {
            id: "argument",
            label: "Argument",
            asks: "Why the read and write sets must or need not overlap, and how the newest value is picked.",
            subskills: ["cassandra-quorum"],
          },
          {
            id: "failures",
            label: "Failures",
            asks: "What happens to writes and reads with one replica down and with two down, and what a write that fails part of the way leaves behind.",
            subskills: ["cassandra-quorum"],
          },
        ],
      },
      {
        id: "inverted",
        fields: [
          {
            id: "analysis",
            label: "Analysis",
            asks: "How each document is turned into terms.",
            subskills: ["inverted-index"],
          },
          {
            id: "postings",
            label: "Postings",
            asks: "Every term with its list of documents.",
            subskills: ["inverted-index"],
          },
          {
            id: "query",
            label: "Query",
            asks: "The lists read, and the result when every word is required and when any word will do.",
            subskills: ["inverted-index"],
          },
          {
            id: "ranking",
            label: "Ranking",
            asks: "The order of the results when any word will do, and why.",
            subskills: ["inverted-index"],
          },
        ],
      },
      {
        id: "index-sync",
        fields: [
          {
            id: "truth",
            label: "Source of truth",
            asks: "Which store owns the data, and why.",
            subskills: ["search-freshness", "choose-store"],
          },
          {
            id: "capture",
            label: "Change capture",
            asks: "How each change leaves the database and reaches the index.",
            subskills: ["search-freshness"],
          },
          {
            id: "order",
            label: "Order and retries",
            asks: "How duplicates and out-of-order changes are handled.",
            subskills: ["search-freshness"],
          },
          {
            id: "freshness",
            label: "Freshness",
            asks: "How long until a change is searchable, and what the user sees meanwhile.",
            subskills: ["search-freshness"],
          },
          {
            id: "rebuild",
            label: "Rebuild",
            asks: "How you rebuild the index from scratch without downtime.",
            subskills: ["search-freshness", "inverted-index"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "chat-in-two-stores",
        form: "data-model",
        prompt: "Model chat messages in DynamoDB and in Cassandra, with keys.",
        judgeLooksFor: [
          "The reads and writes with rough rates, such as sending a message, reading the newest messages of a conversation and paging back.",
          "DynamoDB: conversation ID as partition key and a unique, time-sortable message ID as sort key, with a Query for each read, and a secondary index for any pattern those keys cannot answer.",
          "Cassandra: conversation ID, with or without a time bucket, as partition key and the message ID or time as a clustering column.",
          "A consistency level for Cassandra's writes and reads, such as LOCAL_QUORUM for both.",
          "A conversation that can grow too busy or too big, and its key split, such as with a bucket for the day.",
          "One of the two chosen, with a reason such as who runs it, the cost or the write rate.",
        ],
      },
      {
        id: "two-and-two-of-three",
        form: "quorum",
        prompt:
          "With three replicas, decide whether writing to two and reading from two guarantees reading your own write.",
        judgeLooksFor: [
          "Yes: 2 + 2 = 4 is more than 3, so any two replicas read include one of the two that acknowledged.",
          "The coordinator returns the value with the newest timestamp among those it read.",
          "One replica down still allows both, and two down makes both fail.",
          "A write that fails part of the way is not rolled back, so a later read may return it.",
        ],
      },
      {
        id: "index-by-hand",
        form: "inverted",
        prompt:
          'Build the inverted index for three short documents by hand and answer a two-word query. The documents are 1: "fresh mint tea", 2: "mint chocolate chip" and 3: "green tea ice cream". The query is mint tea.',
        judgeLooksFor: [
          "Terms after lower-casing and splitting: fresh, mint, tea, chocolate, chip, green, ice, cream.",
          "Postings: mint is 1 and 2, tea is 1 and 3, and every other term has one document.",
          "Every word required gives document 1; any word gives 1, 2 and 3, with 1 first because it matches both.",
          "The query reads two lists, the one for mint and the one for tea.",
        ],
      },
      {
        id: "product-index-sync",
        form: "index-sync",
        prompt: "Keep a product search index in step with the product table.",
        judgeLooksFor: [
          "The product table is the source of truth, with a reason such as its transactions, or that the index can be rebuilt from it and not the other way round.",
          "Change data capture or a transactional outbox, not dual writes from the app.",
          "Upserts by product ID with the row version, so redelivered or out-of-order changes cannot regress the index.",
          "How long a change takes to be searchable, which is the pipeline's lag plus the refresh interval, and what the user sees until then, such as the old price in the results.",
          "A rebuild into a new index followed by an alias switch.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Which access pattern decided your keys, and which query would they make expensive?"',
    '"Give me the W, R and N you chose, and one case where a read is still stale."',
    '"A document was written a second ago and a user cannot find it. Walk me through why."',
    '"What would make you move this workload off the store you chose?"',
  ],
} satisfies SubconceptInput;
