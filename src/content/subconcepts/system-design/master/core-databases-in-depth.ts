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
              why: "At t = 210, once A and B have applied it. C, D and E still hold the old value.",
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
              why: "At t = 260, when C makes three. The write takes 60 ms instead of 10.",
            },
            calc: { why: ["260 - 200", "210 - 200"] },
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
              why: "The third copy is D's at t = 400, inside the client's limit, so the write takes 200 ms: a quorum waits for the slowest replica it needs.",
            },
            calc: { why: "400 - 200" },
          },
          {
            prompt:
              "W = 4, and C and E crashed at t = 150, before the coordinator noticed, so it still sent to all five",
            cells: {
              outcome: "Failure",
              why: "Only A, B and D apply it, one short of four, so the client gives up at t = 700. The write is not rolled back: A, B and D keep it, and a later read may return it.",
            },
            calc: { why: "200 + 500" },
          },
          {
            prompt: "W = 1: a read at t = 230 with R = 1, E answering first",
            cells: {
              outcome: "Old value",
              why: "1 + 1 = 2. Fast both ways, and stale until the slow replicas catch up, even with every node healthy.",
            },
            calc: { why: "1 + 1" },
          },
        ],
      },
    },
    {
      id: "write-path",
      type: "trace",
      title: "One column through Cassandra's write path",
      subskills: ["cassandra-quorum"],
      prompt: [
        "One Cassandra replica holds the row `user:5` with the column `email`. Every write appends to the commit log and updates the memtable, which keeps one value per column: the one with the newest timestamp. A flush writes the memtable to a new SSTable on disk and empties it.",
        "A read merges the memtable and every SSTable and keeps the value with the newest timestamp. A delete writes a tombstone: a marker with its own timestamp.",
        "After each event, give the number of SSTables and what a read of `email` returns.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "sstables", label: "SSTables", marking: "exact" },
          {
            id: "read",
            label: "A read returns",
            marking: "choice",
            options: ["ana@mail", "ben@mail", "cat@mail", "Nothing"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Write ana@mail with timestamp 10",
            cells: {
              sstables: "0",
              read: "ana@mail",
              why: "The value is in the commit log and the memtable. Nothing is on disk as an SSTable yet.",
            },
            calc: { sstables: "0" },
          },
          {
            prompt: "Flush",
            cells: {
              sstables: "1",
              read: "ana@mail",
              why: "The memtable becomes the first SSTable.",
            },
            calc: { sstables: "0 + 1" },
          },
          {
            prompt: "Write ben@mail with timestamp 30",
            cells: {
              sstables: "1",
              read: "ben@mail",
              why: "No read of the old value was needed to write. A read now finds ana@mail on disk and ben@mail in memory, and 30 beats 10.",
            },
            calc: { sstables: "1" },
          },
          {
            prompt: "A delayed write of cat@mail with timestamp 20 arrives",
            cells: {
              sstables: "1",
              read: "ben@mail",
              why: "It arrived last, but 20 is older than 30, so the memtable keeps ben@mail. Order of arrival does not matter; timestamps do.",
            },
            calc: { sstables: "1" },
          },
          {
            prompt: "Flush",
            cells: { sstables: "2", read: "ben@mail", why: "A second, immutable SSTable." },
            calc: { sstables: "1 + 1" },
          },
          {
            prompt: "Delete email with timestamp 40",
            cells: {
              sstables: "2",
              read: "Nothing",
              why: "The tombstone at 40 is newer than every value, so the read returns nothing, though both values are still on disk.",
            },
            calc: { sstables: "2" },
          },
          {
            prompt: "Flush, then compact every SSTable into one",
            cells: {
              sstables: "1",
              read: "Nothing",
              why: "The flush makes 3 SSTables and compaction merges them into 1, dropping ana@mail and ben@mail. The tombstone stays until gc_grace_seconds, 10 days by default, has passed, so a replica that missed the delete cannot bring ben@mail back.",
            },
            calc: { sstables: "2 + 1 - 2", why: ["2 + 1", "864_000 / 86_400"] },
          },
        ],
      },
    },
    {
      id: "inverted-index",
      type: "trace",
      title: "An inverted index for three recipes",
      subskills: ["inverted-index"],
      prompt: [
        'A search store indexes three recipe titles: A is "Lemon cake with poppy seeds", B is "Poppy seed bagel" and C is "Lemon and ginger tea".',
        'Analysis lower-cases each title, splits it on spaces, and drops the stop words "and" and "with". There is no stemming unless a row says so.',
        "Build the index by hand and answer each question. Write a list of titles in alphabetical order, or best match first where the row ranks them.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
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
            cells: { answer: "A, B", why: "Lists are kept in document order." },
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
              why: "B matches both words and A matches one. Real stores rank with a score such as BM25, which also weighs rare terms more.",
            },
          },
          {
            prompt:
              "Query poppy seed, every word required, with a stemmer that indexes seeds as seed",
            cells: {
              answer: "A, B",
              why: "seed now lists A and B, so both match. Analysis decides what can be found.",
            },
            accept: { answer: ["B, A"] },
          },
          {
            prompt: "Postings lists read for any two-word query",
            cells: {
              answer: "2",
              why: "One per word, however many documents there are. No document is scanned.",
            },
            calc: { answer: "1 + 1" },
          },
        ],
      },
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
              "Written to the database at t = 0; change data capture delivers it to the store 1.5 s later; searched at t = 2",
            cells: {
              found: "Not found",
              why: "It reaches the store at 1.5, and the next refresh is at 2.6. The pipeline's lag and the refresh add up.",
            },
            calc: { why: "0 + 1.5" },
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
              why: "The request returns at t = 0.6, after the refresh. The writer pays the wait instead of the reader.",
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
              why: "Reads 25 items from one partition. No Scan.",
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
              why: "The table's key cannot answer by member. The index is eventually consistent, which moderation can accept.",
            },
          },
          {
            prompt: "A live thread during a cup final, taking 4,000 posts a second",
            cells: {
              design:
                "Split the thread's key into at least 4 buckets, such as thread#0 to thread#3, chosen by a hash of the post ID, and read a page by querying every bucket and merging by post ID.",
              why: "One key value takes about 1,000 writes a second. Reads now cost one Query per bucket.",
            },
            calc: { design: ["4_000 / 1_000", "4_000 / 1_000 - 1"] },
          },
        ],
      },
      markingNotes: [
        "A timestamp alone as the sort key is marked down unless the player handles two posts with the same timestamp.",
        "A Scan with a filter for the moderation list fails the row: a filter is applied after the whole table is read.",
        "A local secondary index on member is not accepted for the moderation list: it keeps the thread as partition key, so it cannot list one member across threads.",
        "The bucket row needs the read cost named: splitting the key multiplies the Queries for every page.",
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
            cells: { operation: "Query on the table", why: "One partition key, all sort keys." },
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
              why: "No key starts with the order ID. If this is a real access pattern, add an index keyed on the order ID.",
            },
          },
          {
            prompt: "Every order with status shipped, placed this week",
            cells: {
              operation: "Query on the index",
              why: "The index's partition key is the status and its sort key the date. With few statuses, each is a hot key, so a busy shop would add a suffix.",
            },
          },
          {
            prompt: "Customer c7's orders over £100",
            cells: {
              operation: "Query on the table",
              why: "The amount is not in a key, so a filter drops rows after they are read: the cost is every order of c7.",
            },
          },
          {
            prompt: "The total value of every order ever placed",
            cells: {
              operation: "Scan",
              why: "Nothing in the keys groups all orders. A running total updated on each write is the usual fix.",
            },
          },
        ],
      },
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
              why: "Far under every limit, and it needs transactions. Keep a standby for failover.",
            },
          },
          {
            prompt: "A news site: 20 writes and 90,000 reads a second, 30 GB.",
            cells: {
              setup: "Primary and read replicas",
              why: "Reads need 3 replicas at 30,000 each, or fewer behind a cache. A reader may see an article a moment after it is published.",
            },
            calc: { why: "90_000 / 30_000" },
          },
          {
            prompt: "A sensor platform: 2 million sensors each write every 10 s.",
            cells: {
              setup: "Spread across nodes",
              why: "200,000 writes a second, 10 times one primary. Replicas copy every write, so they add nothing here.",
            },
            calc: { why: ["2_000_000 / 10", "2_000_000 / 10 / 20_000"] },
          },
          {
            prompt: "An audit log: 500 writes a second, 40 TB and growing.",
            cells: {
              setup: "Spread across nodes",
              why: "Storage runs out, not writes: 40 TB is 4 times what one machine holds. Moving old years to cheap storage is the other answer.",
            },
            calc: { why: "40 / 10" },
          },
          {
            prompt:
              "A shop: 300 writes and 2,000 reads a second, but nightly reports run for an hour and slow checkout.",
            cells: {
              setup: "Primary and read replicas",
              why: "The reports move to a replica, where a little lag does not matter, and checkout keeps the primary to itself.",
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
              "The app writes the table, then the index. The index call times out after the table has committed.",
            cells: {
              result: "Drifts",
              sees: "Search shows the old product until something rewrites it, and nothing will.",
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
              sees: "Search is 10 minutes stale, then catches up from the queue in order. Nothing is lost.",
            },
          },
          {
            prompt:
              "Change data capture, and a redelivered old update reaches the indexer after a newer one. The indexer passes the row's version and the store rejects older versions.",
            cells: {
              result: "Stays in step",
              sees: "The older update is refused, so the newer price stays.",
            },
          },
          {
            prompt: "The same redelivery, with the indexer overwriting whatever arrives last.",
            cells: {
              result: "Drifts",
              sees: "The old price comes back and stays until the product changes again.",
            },
          },
          {
            prompt:
              "Product descriptions are written only to the search index, never to the table. A mapping change then forces a rebuild of the index from the table.",
            cells: {
              result: "Drifts",
              sees: "There is nothing to rebuild from: the index was the only copy. A search index must be fed from a source of truth.",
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
              why: "Transactions across rows and constraints, at a volume one primary handles.",
            },
          },
          {
            prompt:
              "Hotel search: free text, filters on price and stars, results ranked by relevance.",
            cells: {
              store: "Elasticsearch",
              why: "Full-text search and ranked results, fed from PostgreSQL, which stays the source of truth.",
            },
          },
          {
            prompt:
              "Login sessions read by session ID 40,000 times a second, with single-digit millisecond reads. The team wants no servers to run.",
            cells: {
              store: "DynamoDB",
              why: "One key lookup per read, at any scale, fully managed. Redis would also fit if losing sessions on a failure is acceptable.",
            },
          },
          {
            prompt:
              "A clickstream of 250,000 events a second, written in two regions and read by user and day.",
            cells: {
              store: "Cassandra",
              why: "Append-heavy writes spread over a ring, writable in both regions, keyed by user and day and clustered by time.",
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
        "DynamoDB is accepted for the clickstream with a key of user and day; the player should note the per-key write limit and the cost at this volume.",
        "For the daily prices, PostgreSQL fails the row unless the player splits the writes across several primaries: one primary does not take 50,000 writes a second.",
        "Elasticsearch as the only store of hotels fails the search row.",
      ],
    },
    {
      id: "name-the-store",
      type: "trigger",
      title: "Eight unlabelled access patterns",
      subskills: ["choose-store"],
      prompt: [
        "Each requirement is shown without a label.",
        "Name the store or building block it points to, and the words that decided it.",
      ],
      statements: [
        {
          text: "The team cannot settle PostgreSQL or DynamoDB for an orders service. An order and its payment must commit together, and finance asks for a new report every month.",
          answer: "PostgreSQL",
          subconcept: "system-design.technology-deep-dives.core-databases-in-depth",
          why: "Multi-row transactions and questions not known in advance favour a relational database.",
        },
        {
          text: "Every query is known up front and has a partition key and sort key: one device's readings over a time range, for millions of devices.",
          answer: "DynamoDB or Cassandra",
          subconcept: "system-design.technology-deep-dives.core-databases-in-depth",
          why: '"Partition key and sort key" with fixed access patterns at large scale.',
        },
        {
          text: "Writes must keep flowing in every region when one data centre is cut off, and the interviewer wants tunable consistency: a like count may be stale, but a user's own settings may not.",
          answer: "DynamoDB or Cassandra",
          subconcept: "system-design.technology-deep-dives.core-databases-in-depth",
          why: '"Tunable consistency" and writes in every region: Cassandra sets the level per request, and DynamoDB offers global tables and strongly consistent reads.',
        },
        {
          text: "Support agents need full-text search over 20 million tickets, with spelling mistakes forgiven.",
          answer: "A search store such as Elasticsearch, fed from the database",
          subconcept: "system-design.technology-deep-dives.core-databases-in-depth",
          why: '"Full-text search" with fuzzy matching is what an inverted index and analysis are for.',
        },
        {
          text: 'Shoppers expect ranked results: the best match for "waterproof walking boots" first, not the newest product.',
          answer: "A search store such as Elasticsearch, fed from the database",
          subconcept: "system-design.technology-deep-dives.core-databases-in-depth",
          why: '"Ranked results" by relevance need scoring, which a search store provides.',
        },
        {
          text: "A running app shows a leaderboard of the month's longest distances, reordered after every run.",
          answer: "A sorted set in Redis",
          subconcept: "system-design.infrastructure-components.rate-limiter-and-distributed-cache",
          why: '"Leaderboard" points to an in-memory sorted structure, SD-M6.1.',
        },
        {
          text: "The query is slow: it lists one customer's orders by date, and the plan shows the whole table read.",
          answer: "An index on customer and date",
          subconcept: "system-design.storage-fundamentals.database-indexing",
          why: '"The query is slow" with a full table read is SD-P4.1, not a new store.',
        },
        {
          text: "Show every pharmacy within a radius of 1 km of the user.",
          answer: "A geospatial index",
          subconcept: "system-design.data-shape-patterns.proximity-based-services",
          why: '"Within a radius" is SD-M4.2.',
        },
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
          "What does one PostgreSQL primary give that a store partitioned by key usually does not?",
        options: [
          {
            correct: true,
            text: "Transactions and joins across any rows, and new queries without a new table design.",
          },
          {
            correct: false,
            text: "Write capacity that grows as read replicas are added.",
            wrongIdea: "Replicas add write capacity.",
          },
          {
            correct: false,
            text: "Writes that spread across machines by themselves as the data grows.",
            wrongIdea: "One primary scales its writes by itself.",
          },
          {
            correct: false,
            text: "Writes in two regions at once with no conflicts.",
            wrongIdea: "One primary can be in two places.",
          },
        ],
      },
      {
        id: "write-bound-primary",
        subskill: "postgres-limits",
        question:
          "A primary spends its time on writes and can no longer keep up. Which step adds write capacity?",
        options: [
          {
            correct: false,
            text: "Add three read replicas.",
            wrongIdea: "Replicas add write capacity.",
          },
          {
            correct: true,
            text: "Split the data by a key across several primaries, after trying a bigger machine.",
          },
          {
            correct: false,
            text: "Switch replication to synchronous.",
            wrongIdea:
              "Waiting for more replicas adds write capacity, when it only makes each write slower.",
          },
          {
            correct: false,
            text: "Put a cache in front of the database.",
            wrongIdea: "A cache absorbs writes.",
          },
        ],
      },
      {
        id: "queries-after-table",
        subskill: "dynamo-keys",
        question:
          "A team builds a DynamoDB table keyed by user ID, then learns that support must list tickets by status. What went wrong?",
        options: [
          {
            correct: false,
            text: "Nothing: a table is designed first, and queries are added later at no cost.",
            wrongIdea: "A DynamoDB table is designed before the queries are known.",
          },
          {
            correct: true,
            text: "The keys were chosen before the access patterns. Add an index keyed on status, and list the patterns before the next table.",
          },
          {
            correct: false,
            text: "Scan the table with a filter on status; filters make Scans cheap.",
            wrongIdea: "A filter reduces what a Scan reads.",
          },
          {
            correct: false,
            text: "Copy the schema of the old relational database and add joins.",
            wrongIdea: "A DynamoDB table is designed before the queries are known.",
          },
        ],
      },
      {
        id: "query-shape",
        subskill: "dynamo-keys",
        question:
          "A table of meter readings has partition key `meterId` and sort key `readAt`. Which request is a single Query?",
        options: [
          {
            correct: false,
            text: "Every reading from every meter in the last hour.",
            wrongIdea: "A Query can span partition keys.",
          },
          { correct: true, text: "One meter's readings between two times." },
          {
            correct: false,
            text: "Every meter whose last reading was above a threshold.",
            wrongIdea: "A DynamoDB table is designed before the queries are known.",
          },
          {
            correct: false,
            text: "Readings with a given value, for any meter.",
            wrongIdea: "A Query can span partition keys.",
          },
        ],
      },
      {
        id: "healthy-but-stale",
        subskill: "cassandra-quorum",
        question:
          "Three replicas, every node healthy. A client writes at ONE and then reads at ONE. Can it read the old value?",
        options: [
          {
            correct: false,
            text: "No. With every node healthy, any setting returns the latest value.",
            wrongIdea: "Quorum settings do not matter while every node is healthy.",
          },
          {
            correct: true,
            text: "Yes. The read can reach a replica the write has not reached yet.",
          },
          {
            correct: false,
            text: "No. The coordinator always reads the replica it wrote to.",
            wrongIdea: "Reads and writes always meet on the same replica.",
          },
          {
            correct: false,
            text: "Only if a node crashes between the write and the read.",
            wrongIdea: "Quorum settings do not matter while every node is healthy.",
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
            wrongIdea: "Quorum settings do not matter while every node is healthy.",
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
        question: "What does an inverted index map?",
        options: [
          {
            correct: false,
            text: "Each document to the terms it contains.",
            wrongIdea: "Confuses it with the forward index.",
          },
          { correct: true, text: "Each term to the documents that contain it." },
          {
            correct: false,
            text: "Each document ID to the only stored copy of the document.",
            wrongIdea: "A search index can be the source of truth.",
          },
          {
            correct: false,
            text: "Each term to the next most likely term.",
            wrongIdea: "Confuses search with prediction.",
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
        question: "A product is indexed at t = 0, and a search at t = 0.2 s does not find it. Why?",
        options: [
          {
            correct: false,
            text: "It is a bug: a document is searchable the moment it is written.",
            wrongIdea: "A new document is searchable the moment it is written.",
          },
          {
            correct: true,
            text: "Searches see new documents only after the next refresh, about once a second by default.",
          },
          {
            correct: false,
            text: "The document was lost and must be sent again.",
            wrongIdea: "Not visible means not stored.",
          },
          {
            correct: false,
            text: "The search hit a replica shard, and replicas are never searched.",
            wrongIdea: "Replicas are not searched.",
          },
        ],
      },
      {
        id: "sync-method",
        subskill: "search-freshness",
        question: "Which way of feeding a search index keeps it in step with the database?",
        options: [
          {
            correct: false,
            text: "Write only to the index, and treat it as the record.",
            wrongIdea: "A search index can be the source of truth.",
          },
          {
            correct: false,
            text: "Write to the database and then the index from the app, and expect both to succeed.",
            wrongIdea: "Two writes from the app cannot fail apart.",
          },
          {
            correct: true,
            text: "Capture the database's changes into a queue and apply them in order, with versions, to the index.",
          },
          {
            correct: false,
            text: "Index synchronously, so the change is searchable before the user's request returns.",
            wrongIdea: "A new document is searchable the moment it is written.",
          },
        ],
      },
      {
        id: "store-for-text",
        subskill: "choose-store",
        question:
          "An online bookshop needs search over titles and blurbs, ranked by relevance. Which design fits?",
        options: [
          {
            correct: false,
            text: "Elasticsearch as the only store of books.",
            wrongIdea: "A search index can be the source of truth.",
          },
          {
            correct: true,
            text: "Books in PostgreSQL, fed into Elasticsearch for search.",
          },
          {
            correct: false,
            text: "PostgreSQL with `LIKE '%term%'` on the blurb.",
            wrongIdea: "A pattern match ranks results.",
          },
          {
            correct: false,
            text: "DynamoDB with a Scan and a filter on the blurb.",
            wrongIdea: "A filter reduces what a Scan reads.",
          },
        ],
      },
      {
        id: "store-for-events",
        subskill: "choose-store",
        question:
          "A delivery fleet writes 600,000 location pings a second in three regions, read back by vehicle and hour. Which store fits?",
        options: [
          {
            correct: false,
            text: "One PostgreSQL primary with an index on vehicle and time.",
            wrongIdea: "One primary scales to any write rate.",
          },
          {
            correct: true,
            text: "Cassandra, keyed by vehicle and hour and clustered by time.",
          },
          {
            correct: false,
            text: "DynamoDB, creating the table now and working out the queries later.",
            wrongIdea: "A DynamoDB table is designed before the queries are known.",
          },
          {
            correct: false,
            text: "Elasticsearch as the store of record.",
            wrongIdea: "A search index can be the source of truth.",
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
            asks: "Which key can get too busy or too big, and how you split it.",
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
            asks: "What happens when a replica is down, and when a write fails part-way.",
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
            asks: "The lists read, how they are combined, and the result.",
            subskills: ["inverted-index"],
          },
          {
            id: "ranking",
            label: "Ranking",
            asks: "The order of the results, and why.",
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
          "Access patterns listed first: recent messages of a conversation, paging back, and any per-user listing.",
          "DynamoDB: conversation ID as partition key and a unique, time-sortable message ID as sort key, with a secondary index for any per-user pattern.",
          "Cassandra: conversation ID, perhaps with a time bucket, as partition key and the message ID as a clustering column in descending order.",
          "A bucket added to the key for very busy or very old conversations, so a partition stays bounded.",
          "A consistency level stated for Cassandra, such as LOCAL_QUORUM for writes and reads.",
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
          "A failed write is not rolled back, and last-write-wins depends on clocks.",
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
          "A note that only two postings lists are read.",
        ],
      },
      {
        id: "product-index-sync",
        form: "index-sync",
        prompt: "Keep a product search index in step with the product table.",
        judgeLooksFor: [
          "The product table is the source of truth, and the index can be rebuilt from it.",
          "Change data capture or a transactional outbox, not dual writes from the app.",
          "Upserts by product ID with the row version, so redelivered or out-of-order changes cannot regress the index.",
          "Freshness stated: pipeline lag plus the refresh interval.",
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
