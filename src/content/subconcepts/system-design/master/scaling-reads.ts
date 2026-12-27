// SD-M1.1 Scaling Reads and Writes, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Hop = { from: string; to: string; text: string; lost?: boolean };
type Var = { name: string; value: string | number };

// Preset A: Iris posts, and the post is fanned out to her six followers' feeds, two per batch.

const feedLinks = [
  { from: "iris", to: "api" },
  { from: "bo", to: "api" },
  { from: "api", to: "posts" },
  { from: "api", to: "queue" },
  { from: "queue", to: "worker" },
  { from: "worker", to: "feeds" },
  { from: "api", to: "feeds" },
];

/** Feed lists before post 51: every follower's feed already holds post 44 from another account. */
const oldFeeds: [string, string][] = [
  ["feed:ann", "44"],
  ["feed:bo", "44"],
  ["feed:cal", "44"],
  ["feed:dev", "44"],
  ["feed:eve", "44"],
  ["feed:fin", "44"],
];

/** The feed lists once the first `n` followers have post 51 at the front. */
function feedsAfter(n: number): [string, string][] {
  return oldFeeds.map(([key, ids], i) => [key, i < n ? `51, ${ids}` : ids]);
}

function feedSystem(
  posts: (string | number)[][],
  jobs: number,
  feeds: [string, string][],
  request: Hop | null,
  highlight: string[] = [],
) {
  return {
    type: "system" as const,
    components: [
      { id: "iris", label: "Iris", kind: "client" as const },
      { id: "bo", label: "Bo", kind: "client" as const },
      { id: "api", label: "API", kind: "service" as const },
      {
        id: "posts",
        label: "Posts table",
        kind: "store" as const,
        data: [{ kind: "table" as const, name: "posts", columns: ["id", "author"], rows: posts }],
      },
      {
        id: "queue",
        label: "Fan-out queue",
        kind: "queue" as const,
        counters: [{ name: "jobs", value: jobs }],
      },
      { id: "worker", label: "Fan-out worker", kind: "worker" as const },
      {
        id: "feeds",
        label: "Feed cache",
        kind: "cache" as const,
        data: [{ kind: "dict" as const, name: "feed lists", entries: feeds, highlight }],
      },
    ],
    links: feedLinks,
    request,
  };
}

const feedShards = [
  { id: "f1", label: "Feed shard 1" },
  { id: "f2", label: "Feed shard 2" },
  { id: "f3", label: "Feed shard 3" },
];
/** Where each follower's feed lives. */
const shardOf: [string, string][] = [
  ["ann", "f1"],
  ["bo", "f2"],
  ["cal", "f3"],
  ["dev", "f1"],
  ["eve", "f2"],
  ["fin", "f3"],
];

/** Feed entries for post 51, one key per follower reached so far. */
function feedEntries(n: number) {
  return {
    type: "keyspace" as const,
    layout: "buckets" as const,
    nodes: feedShards,
    keys: shardOf.slice(0, n).map(([who, node]) => ({ key: `${who}: post 51`, node })),
  };
}

const olderPost = [44, "jo"];
const post51 = [51, "iris"];

// Preset B: writes w1 to w7 reach a store that finishes one write every 100 ms.

function burstSystem(depth: number, written: number, refused: number, request: Hop | null) {
  return {
    type: "system" as const,
    components: [
      { id: "writers", label: "Writers", kind: "client" as const },
      {
        id: "queue",
        label: "Queue, holds 3",
        kind: "queue" as const,
        counters: [{ name: "depth", value: `${depth} of 3` }],
      },
      {
        id: "store",
        label: "Store, one write per 100 ms",
        kind: "store" as const,
        counters: [
          { name: "taken", value: written },
          { name: "refused", value: refused },
        ],
      },
    ],
    links: [
      { from: "writers", to: "queue" },
      { from: "queue", to: "store" },
    ],
    request,
  };
}

function directSystem(written: number, refused: number, request: Hop | null) {
  return {
    type: "system" as const,
    components: [
      { id: "writers", label: "Writers", kind: "client" as const },
      {
        id: "store",
        label: "Store, one write per 100 ms",
        kind: "store" as const,
        counters: [
          { name: "taken", value: written },
          { name: "refused", value: refused },
        ],
      },
    ],
    links: [{ from: "writers", to: "store" }],
    request,
  };
}

/** Each write as a key in its bucket: the queue, the store, or refused. `taken` just left the queue. */
function writes(placed: [string, string][], taken?: string, withQueue = true) {
  return {
    type: "keyspace" as const,
    layout: "buckets" as const,
    nodes: [
      ...(withQueue ? [{ id: "queue", label: "Queue" }] : []),
      { id: "store", label: "Store" },
      { id: "refused", label: "Refused", status: "removed" as const },
    ],
    keys: placed.map(([key, node]) => ({ key, node, moved: key === taken })),
  };
}

// Preset C: site 12 sends 18,000 events a second to an events table whose partitions take 6,000.

function partitionSystem(load: Var[], withP5: boolean, request: Hop | null) {
  const partition = (id: string, label: string) => ({
    id,
    label,
    kind: "store" as const,
    counters: load.filter((v) => v.name.startsWith(label)).map((v) => ({ ...v, name: "writes/s" })),
  });
  const parts = withP5 ? ["P1", "P2", "P3", "P4", "P5"] : ["P1", "P2", "P3", "P4"];
  return {
    type: "system" as const,
    components: [
      { id: "dash", label: "Dashboard", kind: "client" as const },
      { id: "api", label: "Events API", kind: "service" as const },
      ...parts.map((p) => partition(p.toLowerCase(), p)),
    ],
    links: [
      { from: "dash", to: "api" },
      ...parts.map((p) => ({ from: "api", to: p.toLowerCase() })),
    ],
    request,
  };
}

const before: Var[] = [
  { name: "P1", value: "1,000 of 6,000" },
  { name: "P2", value: "800 of 6,000" },
  { name: "P3", value: "18,000 of 6,000" },
  { name: "P4", value: "600 of 6,000" },
];
const beforeWithP5: Var[] = [...before, { name: "P5", value: "0 of 6,000" }];
const afterSplit: Var[] = [
  { name: "P1", value: "5,500 of 6,000" },
  { name: "P2", value: "5,300 of 6,000" },
  { name: "P3", value: "0 of 6,000" },
  { name: "P4", value: "5,100 of 6,000" },
  { name: "P5", value: "4,500 of 6,000" },
];

const siteKeys: [string, string][] = [
  ["site 3", "p1"],
  ["site 8", "p2"],
  ["site 12", "p3"],
  ["site 20", "p4"],
];
const pieces: [string, string][] = [
  ["12#0", "p1"],
  ["12#1", "p2"],
  ["12#2", "p5"],
  ["12#3", "p4"],
];

function partitions(withP5: boolean, placed: number, p5Added = false) {
  return {
    type: "keyspace" as const,
    layout: "buckets" as const,
    nodes: [
      { id: "p1", label: "P1" },
      { id: "p2", label: "P2" },
      { id: "p3", label: "P3" },
      { id: "p4", label: "P4" },
      ...(withP5
        ? [{ id: "p5", label: "P5", status: p5Added ? ("added" as const) : ("up" as const) }]
        : []),
    ],
    keys: [...siteKeys, ...pieces.slice(0, placed)].map(([key, node]) => ({ key, node })),
  };
}

export default {
  id: "system-design.scaling-patterns.scaling-reads",
  code: "SD-M1.1",
  track: "system-design",
  tier: "master",
  subtier: 1,
  pattern: "Scaling Patterns",
  name: "Scaling Reads and Writes",
  summary:
    "Scale a system past what one database can serve: fix slow reads in order from indexes to caches, build feeds on write or on read by account size, and on the write side choose the store, partition, queue bursts, batch, and split keys that stay hot.",
  buildsOn: [
    "system-design.core-concepts.caching",
    "system-design.core-concepts.sharding",
    "system-design.building-blocks.queues-and-streams",
  ],
  followedBy: [],

  triggers: [
    "read-heavy",
    "feed",
    "an account with 50 million followers",
    "write-heavy",
    "burst",
    "counter",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Fix slow reads cheapest first. An index turns a scan into a lookup. Denormalising keeps a value where it is read, such as a follower count on the user row, to skip a join. Replicas share the remaining reads. Caches and a CDN come last: they bring staleness.",
      },
      {
        kind: "text",
        text: "A feed is built either when a post is written, by adding its ID to each follower's feed, or when it is read, by merging the latest posts of every followed account. The first costs a write per follower; the second, a query per followed account on every read. Which suits which account is yours to find.",
      },
      {
        kind: "text",
        text: "A hot key sends all reads of one value to one node. When a popular entry expires, its readers all miss and query the database at once: a stampede. A half-hour time to live serves data up to half an hour old; say so.",
      },
      {
        kind: "text",
        text: "Writes have their own order: a store suited to the writes, then partitioning, then a queue for bursts, then batching. Decide early what to refuse when the queue is not enough.",
      },
      {
        kind: "text",
        text: "A key lives on one partition. A key with more writes than a partition takes is split into keys such as `room:5#0` to `room:5#3`, and reads gather the pieces. Resharding moves data onto new partitions: a migration, not a setting.",
      },
    ],
    links: [],
    references: [
      {
        title: "Common Patterns",
        url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/patterns",
      },
      {
        title: "Caching for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/caching",
      },
      {
        title: "Sharding in System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/sharding",
      },
    ],
  },

  rubric: {
    subskills: [
      {
        id: "read-ladder",
        title: "Read fixes in order",
        statement:
          "Apply read fixes in order: indexes, denormalisation, read replicas, then caches and a CDN.",
        opening:
          '"A recipe site\'s search page filters 3 million recipes by cuisine and cooking time, and it takes 2.4 seconds. What do you try, and in what order?"',
        level4:
          '"I look at the query plan first. If it scans, a composite index on cuisine then cooking time turns a pass over every row into a lookup of the matching range, O(log n) to find the start instead of O(n), and that is usually the whole fix. If the page then joins ratings and authors on every load, I keep the average rating and the author name on the recipe row, so one read serves the page, and I accept that a rating change now writes two places. If every query is fast but the primary is busy with sheer volume, I add read replicas, and I remember they lag, so a user who just saved a recipe reads it from the primary. Only then do I cache the popular searches and put the images on a CDN. I would not start with the cache: it hides the slow query only on hits, every miss still takes 2.4 seconds, and it adds data that can be stale."',
        belowLevel4:
          "The player reaches for a cache or replicas first, without asking whether the query uses an index.",
        followUps: [
          {
            when: "The player puts a cache in front first.",
            ask: '"Half the searches are different every time. What does a reader with an uncached search wait?"',
          },
        ],
      },
      {
        id: "fan-out",
        title: "Feed on write or read",
        statement:
          "Choose between building a feed when a post is written and building it when it is read, and treat accounts with very many followers differently.",
        opening:
          '"A running club app shows each member the latest runs of the people they follow. Most members follow about 55 people, and one coach has 900,000 followers. How do you build the feed?"',
        level4:
          '"For ordinary members I build on write. When a member with a few hundred followers logs a run, a worker adds its ID to each follower\'s feed list, a few hundred cheap writes, and every feed read is one lookup. For the coach that would be 900,000 writes per run, and the last followers would wait while every other run queued behind it. So accounts over a threshold, say 100,000 followers, are not fanned out. Their runs are stored once, and when a member opens the feed I merge the precomputed list with the recent runs of the few big accounts they follow, one extra query each. Pure build-on-read would cost about 55 queries on every feed load, which is why it is not the default. I would also skip fan-out to members who have not opened the app in a month and build theirs on their next visit."',
        belowLevel4:
          "The player picks one rule for every account, or cannot say what one post by the coach costs under the other rule.",
        followUps: [
          {
            when: "The player builds every feed on write.",
            ask: '"The coach logs a run. How many feed writes is that, and what happens to runs posted just after it?"',
          },
        ],
      },
      {
        id: "hot-reads",
        title: "Hot keys and stampedes",
        statement:
          "Handle hot keys and a stampede on expiry, and state the staleness that a cache allows.",
        opening:
          '"A cup final score key is read 45,000 times a second, its cache entry lives for 11 seconds, and rebuilding it takes 80 ms. What happens at each expiry, and how old can a score be?"',
        level4:
          '"At expiry every reader in the 80 ms before the first rebuild finishes misses, about 3,600 queries for one value, and they all hit the database together. I let one reader rebuild while the others wait for it or keep serving the old value, so the database sees one query, and I refresh a hot entry shortly before it expires. The key is also hot: 45,000 reads a second on one cache node. I keep a few copies under different names and pick one per read, or hold a one-second copy in each app server. A score can be up to 11 seconds old, plus the rebuild, unless the writer also deletes the key on each goal. For a score that is acceptable; for a bet that settles on it, I read the source."',
        belowLevel4:
          "The player says a cache keeps data fresh, or cannot put a number on how stale a read can be.",
      },
      {
        id: "write-ladder",
        title: "Write fixes in order",
        statement:
          "Apply write fixes in order: a suitable store, then partitioning, then queues, then batching.",
        opening:
          '"104,000 delivery vans each report their position every 13 seconds into one relational table with several indexes, and writes are falling behind. What do you change, in order?"',
        level4:
          "\"That is 8,000 inserts a second, steady, into a table built for transactions. First the store: positions are an append-only stream that nobody updates, so a log-structured store such as Cassandra, or a time-series store, suits them, and the current position per van can live in an in-memory store. If one node of that is not enough, I partition by van ID, which spreads load evenly and keeps one van's history together. A queue comes next only if arrivals are bursty, since it absorbs peaks but adds no capacity. Last, batching: the ingest service can group a second of positions into one write per partition, which cuts request overhead at the cost of a second's delay. Batching first is also defensible, because it is cheap, as long as I say what delay it adds. Starting with a queue would only hide the problem for as long as the queue lasts.\"",
        belowLevel4:
          "The player adds a queue and calls the write problem solved, or partitions a store that does not suit the writes.",
      },
      {
        id: "bursts",
        title: "Bursts and dropping",
        statement:
          "Absorb a burst with a queue and decide what to drop when the queue is not enough.",
        opening:
          '"A sensor network normally sends 2,600 readings a second, and a storm triples that for 25 minutes. The store takes 6,500 a second. What happens, and what do you drop if the storm gets worse?"',
        level4:
          '"During the storm 7,800 a second arrive and 6,500 are written, so the queue grows by 1,300 a second, to 1.95 million after 25 minutes. Afterwards it drains at 3,900 a second, which takes about 8 minutes, so readings are that late at worst. The queue must be sized for that, and bounded. If the storm is worse, I drop by value: older readings from a sensor that has sent a newer one are replaced by the newest, routine readings are sampled, and alarms are never dropped. Producers that are refused get a 503 with Retry-After. An unbounded queue is the alternative I reject: it turns overload into lag nobody chose, and then into an outage when it runs out of memory."',
        belowLevel4:
          "The player says the queue lets the store keep up, or has no rule for what to drop once it is full.",
      },
      {
        id: "hot-keys",
        title: "Split keys, reshard",
        statement: "Split a hot key, and explain what resharding involves.",
        opening:
          '"One chat room with 1.5 million members is the hot partition of your message table, and adding shards has not helped. Why not, and what do you do? Later you move from 26 shards to 52: walk me through it."',
        level4:
          "\"Every message of the room has the same partition key, so it lands on one shard however many shards there are. I split the key: the room's messages go to `room#0` to `room#k-1`, chosen by a hash of the message ID, with k set from the write rate over one shard's limit. Reads of recent messages then query k pieces and merge them by time, so I keep k small and only split rooms that need it. Moving to 52 shards is a migration: create the new shards, write to both the old and the new home of each key, copy the existing rows across in throttled batches, check counts, move reads, stop writing the old home, then delete what moved. Doubling moves half the keys under hash modulo and under consistent hashing alike; the ring only moves fewer when I add a few shards rather than double.\"",
        belowLevel4:
          "The player says more shards fix a hot key, or describes resharding as changing a setting.",
      },
    ],
  },

  drills: [
    {
      id: "fan-out-trace",
      type: "trace",
      title: "One post fanned out to 1,200 feeds",
      subskills: ["fan-out"],
      prompt: [
        "Lena has 1,200 followers, and feeds are built on write. When she posts, the API writes one row to the posts table and puts one fan-out job on a queue.",
        "A fan-out worker reads her follower list once, which takes no measurable time, then adds the post's ID to the front of each follower's feed list in the feed cache, 300 followers per batch. Each batch takes 35 ms. A feed list keeps its newest 500 IDs and drops the oldest.",
        "Times are measured from the moment the worker takes the job. Give the number each row asks for, and the state afterwards.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "number", label: "Number", marking: "exact" },
          { id: "state", label: "State afterwards", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Lena publishes post 8812. Rows written to the posts table.",
            cells: {
              number: "1",
              state: "Post 8812 is stored once, and one job for it waits on the queue.",
            },
            calc: { number: "1" },
          },
          {
            prompt: "Batches the worker runs for post 8812.",
            cells: { number: "4", state: "4 batches of 300 followers." },
            calc: { number: "1_200 / 300", state: "1_200 / 300" },
          },
          {
            prompt: "Followers whose feed holds post 8812 once batch 1 is done.",
            cells: {
              number: "300",
              state: "The other 900 still see their feed without it.",
            },
            calc: { number: "300 * 1", state: "1_200 - 300" },
          },
          {
            prompt: "When the last follower's feed holds post 8812, in ms.",
            cells: { number: "140", state: "After all 4 batches, at 35 ms each." },
            calc: { number: "1_200 / 300 * 35", state: "1_200 / 300" },
          },
          {
            prompt:
              "Omar follows Lena, and his list already held 500 IDs. IDs in his list afterwards.",
            cells: {
              number: "500",
              state: "8812 is at the front, and his oldest ID has been dropped.",
            },
            calc: { number: "500 + 1 - 1" },
          },
          {
            prompt: "Omar opens his home feed. Reads of the feed cache to get his list of IDs.",
            cells: {
              number: "1",
              state:
                "One lookup of his list. The posts behind the first IDs are then fetched by ID, and nothing is merged at read time.",
            },
            calc: { number: "1" },
          },
          {
            prompt:
              "Lena deletes post 8812 an hour later, and no follower has had 500 newer posts since. Feed lists that still hold its ID.",
            cells: {
              number: "1,200",
              state:
                "The post row is marked deleted. The feeds are cleaned by another fan-out job, or the read path skips IDs whose post is gone.",
            },
            calc: { number: "1_200" },
          },
        ],
      },
    },
    {
      id: "burst-trace",
      type: "trace",
      title: "A ten-second burst into a queue",
      subskills: ["bursts", "write-ladder"],
      prompt: [
        "A store accepts at most 2,000 writes a second. Normal traffic is 1,500 writes a second, and the queue in front of the store is empty.",
        "The queue holds at most 40,000 writes. When it is full, new writes are refused with 503. The store writes as fast as it can whenever the queue holds anything, oldest first.",
        "From t = 0 s to t = 10 s, writes arrive at 5,000 a second. Then traffic returns to normal.",
        "The last three rows change one thing each, as stated.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "value", label: "Value", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Queue depth at t = 4 s.",
            cells: {
              value: "12,000",
              why: "It grows by the 3,000 a second the store cannot take.",
            },
            calc: { value: "(5_000 - 2_000) * 4", why: "5_000 - 2_000" },
          },
          {
            prompt: "Queue depth at t = 10 s, when the burst ends.",
            cells: { value: "30,000", why: "3,000 a second for ten seconds." },
            calc: { value: "(5_000 - 2_000) * 10", why: "5_000 - 2_000" },
          },
          {
            prompt: "Seconds a write that joins the queue at t = 10 s waits before it is stored.",
            cells: {
              value: "15",
              why: "30,000 writes are ahead of it, and the store takes 2,000 a second.",
            },
            calc: { value: "30_000 / 2_000", why: "(5_000 - 2_000) * 10" },
          },
          {
            prompt: "When the queue is empty again, in seconds.",
            cells: {
              value: "70",
              why: "After the burst it shrinks by only 500 a second, because normal traffic keeps arriving.",
            },
            calc: { value: "10 + 30_000 / (2_000 - 1_500)", why: "2_000 - 1_500" },
          },
          {
            prompt: "Writes refused.",
            cells: { value: "0", why: "The peak, 30,000, stays under the 40,000 limit." },
            calc: { value: "0", why: "(5_000 - 2_000) * 10" },
          },
          {
            prompt: "The queue holds at most 18,000 instead. When does it fill, in seconds?",
            cells: { value: "6", why: "18,000 at 3,000 a second." },
            calc: { value: "18_000 / (5_000 - 2_000)", why: "5_000 - 2_000" },
          },
          {
            prompt: "With the 18,000 limit, writes refused during the burst.",
            cells: {
              value: "12,000",
              why: "From 6 s to 10 s the store still takes 2,000 a second, and the other 3,000 a second are refused.",
            },
            calc: {
              value: "(10 - 6) * (5_000 - 2_000)",
              why: ["18_000 / (5_000 - 2_000)", "2_000", "5_000 - 2_000"],
            },
          },
          {
            prompt: "With no queue at all, writes refused during the burst.",
            cells: {
              value: "30,000",
              why: "The store takes the same 2,000 a second either way. The queue changes when writes are stored, not how many the store can take.",
            },
            calc: { value: "(5_000 - 2_000) * 10", why: "2_000" },
          },
        ],
      },
    },
    {
      id: "drain-time",
      type: "predict",
      title: "How long a backlog takes to drain",
      subskills: ["bursts", "write-ladder"],
      prompt: [
        "A queue holds a backlog of 90,000 messages. A pool of consumers takes them off the queue and writes each one to a store.",
        "Each row says how fast new messages arrive and what limits the writes. Give the time the backlog takes to drain, or write `Never`, and say why.",
      ],
      table: {
        promptLabel: "Situation",
        columns: [
          { id: "seconds", label: "Drain time (s)", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "1,000 new messages a second. The store takes 4,000 writes a second.",
            cells: { seconds: "30", why: "The backlog shrinks by 3,000 a second." },
            calc: { seconds: "90_000 / (4_000 - 1_000)", why: "4_000 - 1_000" },
          },
          {
            prompt:
              "The same, and the team doubles the consumers from 8 to 16. The store still takes 4,000 writes a second.",
            cells: {
              seconds: "30",
              why: "The store is the limit, not the consumers. More consumers only queue at the store.",
            },
            calc: { seconds: "90_000 / (4_000 - 1_000)" },
          },
          {
            prompt: "4,000 new messages a second. The store takes 4,000 writes a second.",
            cells: {
              seconds: "Never",
              why: "Arrivals match capacity, so the backlog never shrinks. Only more capacity or fewer writes help.",
            },
          },
          {
            prompt:
              "1,000 new messages a second. Consumers group 4 messages into each write, and the store takes 4,000 writes a second of up to 4 rows each.",
            cells: {
              seconds: "6",
              why: "Batching raises the rows stored to 16,000 a second, so the backlog shrinks by 15,000 a second.",
            },
            calc: {
              seconds: "90_000 / (4 * 4_000 - 1_000)",
              why: ["4 * 4_000", "4 * 4_000 - 1_000"],
            },
          },
          {
            prompt:
              "1,000 new messages a second, each still written to the store. The store takes 4,000 writes a second. The backlog holds van positions from 3,000 vans, and only each van's newest position in the backlog is kept.",
            cells: {
              seconds: "1",
              why: "Keep only the newest message per van, which leaves 3,000 writes. Throwing away superseded messages is the best thing to drop.",
            },
            calc: { seconds: "3_000 / (4_000 - 1_000)", why: "3_000" },
          },
        ],
      },
    },
    {
      id: "fifty-million",
      type: "predict",
      title: "The cost of an account with 50 million followers",
      subskills: ["fan-out"],
      prompt: [
        "A photo app builds feeds on write by default. Its feed store accepts 500,000 writes a second in total, shared by every fan-out job.",
        "An account called Nova has 50 million followers and posts 12 times a day. Give each number, and say what it means for the design.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "value", label: "Value", marking: "exact" },
          { id: "means", label: "What it means", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Feed writes for one Nova post, built on write.",
            cells: { value: "50,000,000", means: "One write per follower." },
            calc: { value: "50 * 1_000_000" },
          },
          {
            prompt: "Seconds the whole feed store is busy with that one post.",
            cells: {
              value: "100",
              means:
                "For 100 s no other account's post reaches any feed, and Nova's last followers see the post 100 s late.",
            },
            calc: { value: "50 * 1_000_000 / 500_000", means: "50 * 1_000_000 / 500_000" },
          },
          {
            prompt: "Feed writes a day for Nova's posts, built on write.",
            cells: {
              value: "600,000,000",
              means: "20 minutes of the whole store's capacity every day, for one account.",
            },
            calc: {
              value: "50 * 1_000_000 * 12",
              means: "50 * 1_000_000 * 12 / 500_000 / 60",
            },
          },
          {
            prompt: "Feed writes for one Nova post, built on read.",
            cells: {
              value: "0",
              means: "The post is stored once. Each follower's read merges it in.",
            },
            calc: { value: "0" },
          },
          {
            prompt:
              "A follower follows 300 accounts, and every feed is built on read. Queries per home-feed load.",
            cells: {
              value: "300",
              means:
                "One per followed account, on every load, for every user. That is why reading is not the default.",
            },
            calc: { value: "300 * 1" },
          },
          {
            prompt:
              "Hybrid: Nova and two other accounts with over a million followers are pulled at read time, and everyone else is pushed. Queries per load for a follower of all three.",
            cells: {
              value: "4",
              means:
                "One read of the pushed feed list, plus one for each of the three pulled accounts.",
            },
            calc: { value: "1 + 3" },
          },
        ],
      },
    },
    {
      id: "hybrid-rule",
      type: "implement",
      title: "The hybrid fan-out rule",
      subskills: ["fan-out"],
      prompt: [
        "A short-video app has 200 million users. The median account has 150 followers, and about 4,000 accounts have more than a million. The feed store takes 2 million writes a second.",
        "Write the hybrid fan-out rule: one row per decision, with the value you choose and the reason.",
      ],
      answer: {
        promptLabel: "Decision",
        columns: [
          { id: "value", label: "Value", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Threshold",
            cells: {
              value: "Push for accounts under 100,000 followers, pull for accounts above.",
              why: "A post at the threshold costs 100,000 writes, 0.05 s of the whole store. Above it the cost grows with each follower, while there are few enough such accounts to merge at read time.",
            },
            calc: { why: "100_000 / 2_000_000" },
          },
          {
            prompt: "An account under the threshold posts",
            cells: {
              value: "Store the post, then fan out on write from a queue, in batches.",
              why: "A few hundred writes, done off the request path, make every follower's read one lookup.",
            },
          },
          {
            prompt: "An account over the threshold posts",
            cells: {
              value: "Store the post once. No fan-out.",
              why: "Millions of writes per post would hold up every other post's fan-out.",
            },
          },
          {
            prompt: "A user opens the feed",
            cells: {
              value:
                "Read the user's pushed list, fetch the recent posts of the big accounts they follow, merge by time, and cache the result for a short while.",
              why: "Most users follow only a few big accounts, so the extra queries are few.",
            },
          },
          {
            prompt: "Followers who have not opened the app in 30 days",
            cells: {
              value: "Skip them in fan-out, and build their feed on read when they return.",
              why: "Writes to feeds nobody reads are wasted.",
            },
          },
          {
            prompt: "An account crosses the threshold",
            cells: {
              value:
                "Mark it as pulled from its next post on. Use a lower threshold to switch back, so an account near the line does not flip.",
              why: "Entries already pushed stay valid, so nothing needs to be rewritten.",
            },
          },
        ],
      },
      markingNotes: [
        "Any threshold from about 10,000 to 1 million followers is accepted when the player derives it from the store's capacity or the cost of one post.",
        "A rule that pushes for every account, or pulls for every account, fails the row for the threshold.",
        "The read row must merge pushed and pulled posts; reading only the pushed list loses the big accounts' posts.",
      ],
    },
    {
      id: "first-read-fix",
      type: "predict",
      title: "The first fix for six slow reads",
      subskills: ["read-ladder"],
      prompt: [
        "Each slow read runs on one PostgreSQL primary. Choose the first fix to try, working down the order indexes, denormalisation, read replicas, then a cache or a CDN, and say why the earlier steps do not apply.",
      ],
      table: {
        promptLabel: "Slow read",
        columns: [
          {
            id: "fix",
            label: "First fix",
            marking: "choice",
            options: ["Index", "Denormalise", "Read replicas", "Cache", "CDN"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "`SELECT * FROM orders WHERE customer_id = ?` reads all 40 million rows on every call.",
            cells: {
              fix: "Index",
              why: "A scan where a lookup would do. Nothing else is worth trying until the query uses an index.",
            },
          },
          {
            prompt:
              "A product page joins products, sellers and reviews to show the seller's name and the average rating. Every join uses an index, and the joins are most of the time.",
            cells: {
              fix: "Denormalise",
              why: "The indexes are in place. Keeping the name and the average on the product row removes the joins, at the cost of updating them on change.",
            },
          },
          {
            prompt:
              "Every query uses an index and runs in 3 ms, but the primary's CPU is at 90 percent from 25,000 such reads a second. Writes are 2 percent of the load.",
            cells: {
              fix: "Read replicas",
              why: "Each read is already cheap; there are just too many. Replicas share them, and lag matters only for a user reading their own fresh write.",
            },
          },
          {
            prompt:
              "The same top-ten chart is computed 4,000 times a minute from the replicas, and it changes once a minute.",
            cells: {
              fix: "Cache",
              why: "One result read thousands of times between changes. A one-minute time to live costs nothing users would notice.",
            },
          },
          {
            prompt: "Users in 40 countries download the same 3 MB screenshots of the app.",
            cells: {
              fix: "CDN",
              why: "Static bytes read far from the servers. A CDN serves them from near each user.",
            },
          },
          {
            prompt:
              "A query on `created_at` between two dates scans the whole table, and the team proposes Redis in front of it.",
            cells: {
              fix: "Index",
              why: "A cache would hide the scan only on hits, and every new date range would still scan. An index on `created_at` serves the range directly.",
            },
          },
        ],
      },
    },
    {
      id: "stampede",
      type: "predict",
      title: "A hot product page expires",
      subskills: ["hot-reads"],
      prompt: [
        "The cache entry `page:4417` is read 6,000 times a second. On a miss, the reader rebuilds it from the database, which takes 250 ms, and writes it back with a time to live of 120 s. The database slows down once more than 300 of these rebuild queries run at once.",
        "For each setup, give the number of rebuild queries that reach the database when the entry expires, unless the row asks for something else, and say what readers see.",
      ],
      table: {
        promptLabel: "Setup",
        columns: [
          { id: "queries", label: "Number", marking: "exact" },
          { id: "readers", label: "What readers see", marking: "judged" },
        ],
        rows: [
          {
            prompt: "No protection.",
            cells: {
              queries: "1,500",
              readers:
                "Every reader in the first 250 ms misses and queries. That is 5 times what the database takes, so the rebuilds slow down and even more readers miss.",
            },
            calc: { queries: "6_000 * 0.25", readers: ["250", "6_000 * 0.25 / 300"] },
          },
          {
            prompt:
              "One rebuild per key at a time: the first reader takes a lock, and the others wait for its result.",
            cells: { queries: "1", readers: "A wait of up to 250 ms, then the new page." },
            calc: { queries: "1", readers: "250" },
          },
          {
            prompt: "Readers keep getting the expired page while one reader rebuilds it.",
            cells: {
              queries: "1",
              readers: "No wait, but a page up to 250 ms older than the time to live allows.",
            },
            calc: { queries: "1", readers: "250" },
          },
          {
            prompt:
              "The key is copied to 3 cache nodes under different names, and each read picks one at random. Reads a second on each node.",
            cells: {
              queries: "2,000",
              readers: "No single node carries the whole key, so the hot node is gone.",
            },
            calc: { queries: "6_000 / 3" },
          },
          {
            prompt:
              "The same 3 copies, each with its own time to live, and no protection. Rebuild queries when one copy expires.",
            cells: {
              queries: "500",
              readers:
                "A third of the stampede, because only a third of the readers use that copy.",
            },
            calc: { queries: "6_000 / 3 * 0.25" },
          },
          {
            prompt:
              "The page is never invalidated on write. Oldest page a reader can see, in seconds.",
            cells: {
              queries: "120",
              readers: "A price change can take 2 minutes to show, plus a rebuild.",
            },
            calc: { queries: "120", readers: "120 / 60" },
          },
        ],
      },
    },
    {
      id: "how-stale",
      type: "predict",
      title: "How stale each read can be",
      subskills: ["hot-reads", "read-ladder"],
      prompt: [
        "For each read, give the age in seconds of the oldest data a user can be shown, and say whether that is acceptable for the feature.",
      ],
      table: {
        promptLabel: "Read",
        columns: [
          { id: "age", label: "Oldest (s)", marking: "exact" },
          { id: "ok", label: "Acceptable", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Seats left on a flight search page, cached with a time to live of 30 s and not invalidated.",
            cells: {
              age: "30",
              ok: "Yes",
              why: "A search result is a guide. The booking step must read the real count before it sells a seat.",
            },
            calc: { age: "30" },
          },
          {
            prompt:
              "A bank balance shown right after the user's own transfer, cached for 300 s and not invalidated.",
            cells: {
              age: "300",
              ok: "No",
              why: "The user just changed it and will see the old balance for up to 5 minutes. Delete the key on the write, or read the balance from the primary.",
            },
            calc: { age: "300", why: "300 / 60" },
          },
          {
            prompt: "The list of countries in a sign-up form, cached for one day.",
            cells: {
              age: "86,400",
              ok: "Yes",
              why: "It almost never changes, and a day-old list harms nobody.",
            },
            calc: { age: "24 * 60 * 60" },
          },
          {
            prompt:
              "A profile photo served by a CDN for an hour, where every upload gets a new URL and the profile row points at it.",
            cells: {
              age: "0",
              ok: "Yes",
              why: "A new photo has a new URL that no cache holds, so the new photo shows as soon as the profile row does.",
            },
            calc: { age: "0" },
          },
          {
            prompt:
              "A user edits their bio and reloads. Reads go to replicas that lag the primary by up to 2 s.",
            cells: {
              age: "2",
              ok: "No",
              why: "They may see their old bio and think the save failed. Read a user's own profile from the primary for a short while after they change it.",
            },
            calc: { age: "2" },
          },
        ],
      },
    },
    {
      id: "next-write-fix",
      type: "predict",
      title: "The next fix for five write problems",
      subskills: ["write-ladder"],
      prompt: [
        "Each row describes a write problem. Choose the next fix, working down the order a suitable store, partitioning, a queue, then batching, and say why.",
      ],
      table: {
        promptLabel: "Write problem",
        columns: [
          {
            id: "fix",
            label: "Next fix",
            marking: "choice",
            options: ["A suitable store", "Partitioning", "A queue", "Batching"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Click events go into a relational table with five indexes and a foreign key. Each insert takes 6 ms, 2,500 arrive a second, and nobody reads a single event back.",
            cells: {
              fix: "A suitable store",
              why: "Append-only events pay for indexes and constraints they never use. An append-friendly store, or a log, takes them far more cheaply.",
            },
          },
          {
            prompt:
              "A log-structured store on one node is at its limit with 70,000 writes a second, steady all day, spread evenly over 2 million users.",
            cells: {
              fix: "Partitioning",
              why: "The store suits the writes and the load is steady, so it needs more machines. User ID spreads the load evenly.",
            },
          },
          {
            prompt:
              "Orders average 400 a second against a capacity of 1,500, but a flash sale brings 4,000 a second for 90 seconds.",
            cells: {
              fix: "A queue",
              why: "Capacity is fine on average, and the peak is short. The backlog peaks at 225,000 and drains in about 205 s.",
            },
            calc: {
              why: ["(4_000 - 1_500) * 90", "round((4_000 - 1_500) * 90 / (1_500 - 400))"],
            },
          },
          {
            prompt:
              "Meters send one row per request, 40,000 requests a second. The store's disks are mostly idle, but it handles at most 15,000 requests a second.",
            cells: {
              fix: "Batching",
              why: "The cost is per request, not per row. Ten rows per request makes it 4,000 requests a second.",
            },
            calc: { why: "40_000 / 10" },
          },
          {
            prompt:
              "A partitioned, write-friendly store runs every partition at its limit all day, and each write already carries many rows. The team proposes a queue in front.",
            cells: {
              fix: "Partitioning",
              why: "The overload is steady, so a queue would only grow until it overflowed. More partitions add the capacity that is missing.",
            },
          },
        ],
      },
    },
    {
      id: "split-hot-partition",
      type: "trace",
      title: "Splitting site 31's partition key",
      subskills: ["hot-keys"],
      prompt: [
        "An events table is partitioned by `site_id`, and each partition accepts at most 4,000 writes a second. Site 31 sends 30,000 events a second, and every other site sends under 500.",
        "The team splits site 31's key into pieces `31#0`, `31#1` and so on. Each event picks a piece at random, and the pieces hash to different partitions.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "value", label: "Value", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Writes a second to site 31's partition before the split.",
            cells: {
              value: "30,000",
              why: "All of them, 7.5 times the limit, so writes fail or queue.",
            },
            calc: { value: "30_000", why: "30_000 / 4_000" },
          },
          {
            prompt:
              "The team adds 10 partitions first, without splitting. Writes a second to site 31's partition.",
            cells: {
              value: "30,000",
              why: "One key still lives on one partition. New partitions help other keys, not this one.",
            },
            calc: { value: "30_000" },
          },
          {
            prompt: "The fewest pieces that keep each piece within the limit.",
            cells: { value: "8", why: "7 pieces would leave each above 4,000." },
            calc: { value: "-(-30_000 // 4_000)", why: ["8 - 1", "4_000"] },
          },
          {
            prompt: "Writes a second to each piece with 8 pieces.",
            cells: { value: "3,750", why: "The 30,000 spread evenly by the random choice." },
            calc: { value: "30_000 / 8" },
          },
          {
            prompt: "Queries to read site 31's events for the last hour, with 8 pieces.",
            cells: {
              value: "8",
              why: "One per piece, merged by time. Every read pays for the split, so only hot keys are split.",
            },
            calc: { value: "8" },
          },
          {
            prompt: "Site 31 doubles to 60,000 events a second. Pieces needed.",
            cells: {
              value: "15",
              why: "14 would leave each above 4,000. Existing events stay where they are; new events spread over all 15.",
            },
            calc: { value: "-(-60_000 // 4_000)", why: "15 - 1" },
          },
        ],
      },
    },
    {
      id: "reshard-plan",
      type: "implement",
      title: "From 8 shards to 16 without losing a write",
      subskills: ["hot-keys"],
      prompt: [
        "A message table runs on 8 shards, and a row's shard is `user_id mod 8`. It must move to 16 shards, `user_id mod 16`, while users keep reading and writing.",
        "Write the steps in order, and say what each one protects against.",
      ],
      answer: {
        promptLabel: "Step",
        columns: [
          { id: "action", label: "Action", marking: "judged" },
          { id: "protects", label: "Protects against", marking: "judged" },
        ],
        rows: [
          {
            prompt: "1",
            cells: {
              action:
                "Work out which rows move: those whose `user_id mod 16` is 8 or more, half of them, each from shard s to shard s + 8. Create the 8 new shards.",
              protects: "Copying rows that do not need to move.",
            },
            calc: { action: "16 - 8" },
          },
          {
            prompt: "2",
            cells: {
              action: "Write every change to both the old and the new home of its row.",
              protects: "Losing writes made while the copy runs.",
            },
          },
          {
            prompt: "3",
            cells: {
              action: "Copy the existing rows that move, in throttled batches.",
              protects: "Overloading the live shards during the copy.",
            },
          },
          {
            prompt: "4",
            cells: {
              action: "Compare counts or checksums per user between old and new homes.",
              protects: "Switching to incomplete data.",
            },
          },
          {
            prompt: "5",
            cells: {
              action: "Move reads to `user_id mod 16`, then stop writing the old homes.",
              protects: "Reading from a shard that is not yet complete.",
            },
          },
          {
            prompt: "6",
            cells: {
              action: "Delete the moved rows from the old shards.",
              protects: "Wasted space, and stale rows found by a later bug.",
            },
          },
        ],
      },
      markingNotes: [
        "Mark the rows as one sequence: a step counts in whichever row it appears, as long as the check comes before the switch and the delete is last.",
        "The double writes and the copy may be in either order only if the copy skips rows changed after the double writes began. Copying first with no double writes fails: writes during the copy are lost.",
        "An answer that changes the modulus and restarts fails the drill.",
        "Mentioning that consistent hashing, from SD-D2.3, would move fewer rows when a single shard is added earns credit but is not required.",
      ],
    },
    {
      id: "which-step",
      type: "trigger",
      title: "Ten unlabelled symptoms",
      subskills: ["read-ladder", "fan-out", "write-ladder", "bursts", "hot-keys"],
      prompt: [
        "Each symptom is shown without a label.",
        "Name the scaling step it calls for and the words that decided it.",
      ],
      statements: [
        {
          text: "Product pages are read-heavy, 400 views for every edit, and the database CPU is pinned by reads that already use their indexes.",
          answer: "Read replicas, then a cache",
          subconcept: "system-design.scaling-patterns.scaling-reads",
          why: '"Read-heavy" with the index step already done: the next read fix is sharing the reads.',
        },
        {
          text: "Each user's home feed of the people they follow takes three seconds to assemble from about 180 queries.",
          answer: "Build the feed on write",
          subconcept: "system-design.scaling-patterns.scaling-reads",
          why: 'A "feed" assembled from one query per followed account on every read.',
        },
        {
          text: "A pop singer, an account with 50 million followers, posts a photo and the feed workers fall an hour behind.",
          answer: "Pull that account's posts at read time",
          subconcept: "system-design.scaling-patterns.scaling-reads",
          why: '"An account with 50 million followers" breaks building on write.',
        },
        {
          text: "Telemetry is write-heavy: 90,000 inserts a second, and the single relational primary is at its limit.",
          answer: "A store suited to appends, then partitioning",
          subconcept: "system-design.scaling-patterns.scaling-reads",
          why: '"Write-heavy" and steady: the write fixes, in order.',
        },
        {
          text: "Sign-ups arrive in a burst of ten times normal for two minutes after each TV advert, and the database falls over every time.",
          answer: "A queue in front of the writes, with a rule for what to refuse",
          subconcept: "system-design.scaling-patterns.scaling-reads",
          why: 'A short "burst" over capacity that a queue can hold.',
        },
        {
          text: "The view counter on the most popular videos takes 50,000 increments a second, and that one row is the slowest thing in the database.",
          answer: "Split the counter key, or batch the increments",
          subconcept: "system-design.scaling-patterns.scaling-reads",
          why: 'One "counter" taking more writes than one row or partition can.',
        },
        {
          text: "Looking up a parcel by its tracking number takes four seconds, and the plan shows a full table scan.",
          answer: "An index",
          subconcept: "system-design.storage-fundamentals.database-indexing",
          why: '"Full table scan" is an indexing problem, which SD-P4.1 covers.',
        },
        {
          text: "Ten years of support tickets with attachments add up to 60 TB, too much data for one machine.",
          answer: "Sharding",
          subconcept: "system-design.core-concepts.sharding",
          why: '"Too much data for one machine" is size, not load, which SD-D2.3 covers.',
        },
        {
          text: "Transcribing each uploaded podcast takes too long to do in the request, about two minutes.",
          answer: "A queue and background workers",
          subconcept: "system-design.building-blocks.queues-and-streams",
          why: '"Takes too long to do in the request" moves work off the request path, which SD-D3.2 covers.',
        },
        {
          text: 'Product wants users to "read your own writes", yet a user who saves a new display name and reloads sees the old one for a second.',
          answer: "Read-your-writes: read the user's own data from the leader for a while",
          subconcept: "system-design.core-concepts.replication-and-cap",
          why: '"Read your own writes" is a replication guarantee, which SD-D2.2 covers.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "system", type: "system" },
      { id: "keys", type: "keyspace" },
    ],
    presets: [
      {
        id: "A",
        label: "One post fanned out to six feeds, then read",
        steps: [
          {
            caption:
              "Iris has six followers. Feeds are built on write, two followers per batch, and every feed already holds post 44.",
            views: [feedSystem([olderPost], 0, oldFeeds, null), feedEntries(0)],
          },
          {
            caption: "Iris posts.",
            views: [
              feedSystem([olderPost], 0, oldFeeds, {
                from: "iris",
                to: "api",
                text: "POST /posts",
              }),
              feedEntries(0),
            ],
          },
          {
            caption: "The API stores post 51 once.",
            views: [
              feedSystem([olderPost, post51], 0, oldFeeds, {
                from: "api",
                to: "posts",
                text: "insert post 51",
              }),
              feedEntries(0),
            ],
          },
          {
            caption: "The API queues one fan-out job and answers Iris at once.",
            views: [
              feedSystem([olderPost, post51], 1, oldFeeds, {
                from: "api",
                to: "queue",
                text: "fan-out job for post 51",
              }),
              feedEntries(0),
            ],
          },
          {
            caption: "The worker takes the job and reads Iris's follower list.",
            ask: {
              kind: "value",
              prompt: "How many batches will post 51 need?",
              answer: "3: six followers, two per batch.",
            },
            views: [
              feedSystem([olderPost, post51], 0, oldFeeds, {
                from: "queue",
                to: "worker",
                text: "job: post 51",
              }),
              feedEntries(0),
            ],
          },
          {
            caption: "Batch 1 puts post 51 at the front of Ann's and Bo's feeds.",
            views: [
              feedSystem(
                [olderPost, post51],
                0,
                feedsAfter(2),
                { from: "worker", to: "feeds", text: "batch 1: Ann, Bo" },
                ["feed:ann", "feed:bo"],
              ),
              feedEntries(2),
            ],
          },
          {
            caption: "Batch 2 reaches Cal and Dev.",
            views: [
              feedSystem(
                [olderPost, post51],
                0,
                feedsAfter(4),
                { from: "worker", to: "feeds", text: "batch 2: Cal, Dev" },
                ["feed:cal", "feed:dev"],
              ),
              feedEntries(4),
            ],
          },
          {
            caption: "Batch 3 reaches Eve and Fin, and the fan-out is done.",
            ask: {
              kind: "value",
              prompt: "How many writes has post 51 cost in total?",
              answer: "7: one row in the posts table and six feed entries.",
            },
            views: [
              feedSystem(
                [olderPost, post51],
                0,
                feedsAfter(6),
                { from: "worker", to: "feeds", text: "batch 3: Eve, Fin" },
                ["feed:eve", "feed:fin"],
              ),
              feedEntries(6),
            ],
          },
          {
            caption: "Bo opens his home feed.",
            views: [
              feedSystem([olderPost, post51], 0, feedsAfter(6), {
                from: "bo",
                to: "api",
                text: "GET /feed",
              }),
              feedEntries(6),
            ],
          },
          {
            caption: "The feed cache answers with Bo's list in one lookup.",
            ask: {
              kind: "choice",
              prompt: "Which store answers this read?",
              options: ["The feed cache", "The posts table"],
              answer: "The feed cache",
            },
            views: [
              feedSystem(
                [olderPost, post51],
                0,
                feedsAfter(6),
                { from: "api", to: "feeds", text: "read feed:bo" },
                ["feed:bo"],
              ),
              feedEntries(6),
            ],
          },
          {
            caption: "The API fetches the two posts by ID.",
            views: [
              feedSystem([olderPost, post51], 0, feedsAfter(6), {
                from: "api",
                to: "posts",
                text: "get posts 51 and 44",
              }),
              feedEntries(6),
            ],
          },
          {
            caption: "Bo sees post 51 above post 44.",
            views: [
              feedSystem([olderPost, post51], 0, feedsAfter(6), {
                from: "api",
                to: "bo",
                text: "200 with posts 51, 44",
              }),
              feedEntries(6),
            ],
          },
        ],
        switches: [
          {
            id: "pulled-account",
            label: "Iris has 2 million followers, so her posts are pulled",
            steps: [
              {
                caption:
                  "Iris is over the threshold, so her posts are not fanned out. Bo's feed holds post 44.",
                views: [feedSystem([olderPost], 0, oldFeeds, null), feedEntries(0)],
              },
              {
                caption: "Iris posts.",
                views: [
                  feedSystem([olderPost], 0, oldFeeds, {
                    from: "iris",
                    to: "api",
                    text: "POST /posts",
                  }),
                  feedEntries(0),
                ],
              },
              {
                caption: "The API stores post 51 once, and queues nothing.",
                ask: {
                  kind: "value",
                  prompt: "How many writes has post 51 cost?",
                  answer: "1, however many followers Iris has.",
                },
                views: [
                  feedSystem([olderPost, post51], 0, oldFeeds, {
                    from: "api",
                    to: "posts",
                    text: "insert post 51",
                  }),
                  feedEntries(0),
                ],
              },
              {
                caption: "Bo opens his home feed.",
                views: [
                  feedSystem([olderPost, post51], 0, oldFeeds, {
                    from: "bo",
                    to: "api",
                    text: "GET /feed",
                  }),
                  feedEntries(0),
                ],
              },
              {
                caption: "The feed cache gives Bo's pushed list, which does not hold post 51.",
                views: [
                  feedSystem(
                    [olderPost, post51],
                    0,
                    oldFeeds,
                    { from: "api", to: "feeds", text: "read feed:bo" },
                    ["feed:bo"],
                  ),
                  feedEntries(0),
                ],
              },
              {
                caption: "The API asks the posts table for Iris's latest posts.",
                ask: {
                  kind: "choice",
                  prompt: "Which store answers for Iris's post?",
                  options: ["The feed cache", "The posts table"],
                  answer: "The posts table",
                },
                views: [
                  feedSystem([olderPost, post51], 0, oldFeeds, {
                    from: "api",
                    to: "posts",
                    text: "latest posts by Iris",
                  }),
                  feedEntries(0),
                ],
              },
              {
                caption: "The API merges the two by time, and Bo sees post 51 above post 44.",
                views: [
                  feedSystem([olderPost, post51], 0, oldFeeds, {
                    from: "api",
                    to: "bo",
                    text: "200 with posts 51, 44",
                  }),
                  feedEntries(0),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Seven writes, a store that takes one per 100 ms, a queue of 3",
        steps: [
          {
            caption:
              "Writes w1 to w4 arrive together at 0 ms, and w5 to w7 at 150 ms. The store finishes one write every 100 ms.",
            views: [burstSystem(0, 0, 0, null), writes([])],
          },
          {
            caption: "At 0 ms the store is idle, so w1 passes through the queue straight to it.",
            views: [
              burstSystem(0, 1, 0, { from: "queue", to: "store", text: "w1" }),
              writes([["w1", "store"]]),
            ],
          },
          {
            caption: "w2 waits in the queue.",
            views: [
              burstSystem(1, 1, 0, { from: "writers", to: "queue", text: "w2" }),
              writes([
                ["w1", "store"],
                ["w2", "queue"],
              ]),
            ],
          },
          {
            caption: "w3 waits behind it.",
            views: [
              burstSystem(2, 1, 0, { from: "writers", to: "queue", text: "w3" }),
              writes([
                ["w1", "store"],
                ["w2", "queue"],
                ["w3", "queue"],
              ]),
            ],
          },
          {
            caption: "w4 fills the queue.",
            ask: {
              kind: "value",
              prompt: "Without the queue, what would have happened to w2, w3 and w4?",
              answer: "All three refused, because the store was busy with w1.",
            },
            views: [
              burstSystem(3, 1, 0, { from: "writers", to: "queue", text: "w4" }),
              writes([
                ["w1", "store"],
                ["w2", "queue"],
                ["w3", "queue"],
                ["w4", "queue"],
              ]),
            ],
          },
          {
            caption: "At 100 ms w1 is done, and the store takes w2 from the queue.",
            views: [
              burstSystem(2, 2, 0, { from: "queue", to: "store", text: "w2" }),
              writes(
                [
                  ["w1", "store"],
                  ["w2", "store"],
                  ["w3", "queue"],
                  ["w4", "queue"],
                ],
                "w2",
              ),
            ],
          },
          {
            caption: "At 150 ms w5 takes the free place in the queue.",
            views: [
              burstSystem(3, 2, 0, { from: "writers", to: "queue", text: "w5" }),
              writes([
                ["w1", "store"],
                ["w2", "store"],
                ["w3", "queue"],
                ["w4", "queue"],
                ["w5", "queue"],
              ]),
            ],
          },
          {
            caption: "w6 finds the queue full and is refused with 503.",
            ask: {
              kind: "choice",
              prompt: "What happens to w7?",
              options: ["It waits in the queue", "It is refused"],
              answer: "It is refused",
            },
            views: [
              burstSystem(3, 2, 1, { from: "queue", to: "writers", text: "503 for w6" }),
              writes([
                ["w1", "store"],
                ["w2", "store"],
                ["w3", "queue"],
                ["w4", "queue"],
                ["w5", "queue"],
                ["w6", "refused"],
              ]),
            ],
          },
          {
            caption: "w7 is refused too.",
            views: [
              burstSystem(3, 2, 2, { from: "queue", to: "writers", text: "503 for w7" }),
              writes([
                ["w1", "store"],
                ["w2", "store"],
                ["w3", "queue"],
                ["w4", "queue"],
                ["w5", "queue"],
                ["w6", "refused"],
                ["w7", "refused"],
              ]),
            ],
          },
          {
            caption: "At 200 ms the store takes w3.",
            views: [
              burstSystem(2, 3, 2, { from: "queue", to: "store", text: "w3" }),
              writes(
                [
                  ["w1", "store"],
                  ["w2", "store"],
                  ["w3", "store"],
                  ["w4", "queue"],
                  ["w5", "queue"],
                  ["w6", "refused"],
                  ["w7", "refused"],
                ],
                "w3",
              ),
            ],
          },
          {
            caption: "At 300 ms it takes w4.",
            views: [
              burstSystem(1, 4, 2, { from: "queue", to: "store", text: "w4" }),
              writes(
                [
                  ["w1", "store"],
                  ["w2", "store"],
                  ["w3", "store"],
                  ["w4", "store"],
                  ["w5", "queue"],
                  ["w6", "refused"],
                  ["w7", "refused"],
                ],
                "w4",
              ),
            ],
          },
          {
            caption: "At 400 ms it takes w5, and the queue is empty.",
            ask: {
              kind: "value",
              prompt: "Did the queue let the store write any faster?",
              answer:
                "No. It still finished one write per 100 ms. The queue only let writes wait for the store instead of being refused.",
            },
            views: [
              burstSystem(0, 5, 2, { from: "queue", to: "store", text: "w5" }),
              writes(
                [
                  ["w1", "store"],
                  ["w2", "store"],
                  ["w3", "store"],
                  ["w4", "store"],
                  ["w5", "store"],
                  ["w6", "refused"],
                  ["w7", "refused"],
                ],
                "w5",
              ),
            ],
          },
        ],
        switches: [
          {
            id: "no-queue",
            label: "Remove the queue",
            steps: [
              {
                caption:
                  "The same seven writes go straight to the store, which refuses any write that arrives while it is busy.",
                views: [directSystem(0, 0, null), writes([], undefined, false)],
              },
              {
                caption: "At 0 ms the store takes w1 and is busy until 100 ms.",
                views: [
                  directSystem(1, 0, { from: "writers", to: "store", text: "w1" }),
                  writes([["w1", "store"]], undefined, false),
                ],
              },
              {
                caption: "w2 arrives while the store is busy and is refused.",
                views: [
                  directSystem(1, 1, { from: "store", to: "writers", text: "503 for w2" }),
                  writes(
                    [
                      ["w1", "store"],
                      ["w2", "refused"],
                    ],
                    undefined,
                    false,
                  ),
                ],
              },
              {
                caption: "w3 is refused.",
                views: [
                  directSystem(1, 2, { from: "store", to: "writers", text: "503 for w3" }),
                  writes(
                    [
                      ["w1", "store"],
                      ["w2", "refused"],
                      ["w3", "refused"],
                    ],
                    undefined,
                    false,
                  ),
                ],
              },
              {
                caption: "w4 is refused.",
                views: [
                  directSystem(1, 3, { from: "store", to: "writers", text: "503 for w4" }),
                  writes(
                    [
                      ["w1", "store"],
                      ["w2", "refused"],
                      ["w3", "refused"],
                      ["w4", "refused"],
                    ],
                    undefined,
                    false,
                  ),
                ],
              },
              {
                caption: "At 150 ms the store is free again and takes w5.",
                views: [
                  directSystem(2, 3, { from: "writers", to: "store", text: "w5" }),
                  writes(
                    [
                      ["w1", "store"],
                      ["w2", "refused"],
                      ["w3", "refused"],
                      ["w4", "refused"],
                      ["w5", "store"],
                    ],
                    undefined,
                    false,
                  ),
                ],
              },
              {
                caption: "w6 arrives while it is busy and is refused.",
                views: [
                  directSystem(2, 4, { from: "store", to: "writers", text: "503 for w6" }),
                  writes(
                    [
                      ["w1", "store"],
                      ["w2", "refused"],
                      ["w3", "refused"],
                      ["w4", "refused"],
                      ["w5", "store"],
                      ["w6", "refused"],
                    ],
                    undefined,
                    false,
                  ),
                ],
              },
              {
                caption: "w7 is refused, so five of seven writes are lost instead of two.",
                views: [
                  directSystem(2, 5, { from: "store", to: "writers", text: "503 for w7" }),
                  writes(
                    [
                      ["w1", "store"],
                      ["w2", "refused"],
                      ["w3", "refused"],
                      ["w4", "refused"],
                      ["w5", "store"],
                      ["w6", "refused"],
                      ["w7", "refused"],
                    ],
                    undefined,
                    false,
                  ),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: "Site 12 outgrows its partition, and its key is split in four",
        steps: [
          {
            caption:
              "Partitions take 6,000 writes a second. Site 12 sends 18,000, and its key lives on P3.",
            views: [partitionSystem(before, false, null), partitions(false, 0)],
          },
          {
            caption: "A fifth partition joins, and no key moves to it.",
            ask: {
              kind: "value",
              prompt: "How many writes a second does P3 take now?",
              answer: "Still 18,000. Site 12 is one key, and one key lives on one partition.",
            },
            views: [partitionSystem(beforeWithP5, true, null), partitions(true, 0, true)],
          },
          {
            caption: "The team splits site 12 into four pieces. Piece 12#0 hashes to P1.",
            views: [partitionSystem(beforeWithP5, true, null), partitions(true, 1)],
          },
          {
            caption: "Piece 12#1 hashes to P2.",
            views: [partitionSystem(beforeWithP5, true, null), partitions(true, 2)],
          },
          {
            caption: "Piece 12#2 hashes to P5.",
            views: [partitionSystem(beforeWithP5, true, null), partitions(true, 3)],
          },
          {
            caption: "Piece 12#3 hashes to P4.",
            views: [partitionSystem(beforeWithP5, true, null), partitions(true, 4)],
          },
          {
            caption:
              "New events pick a piece at random, so each piece takes 4,500 a second and every partition is under its limit.",
            views: [partitionSystem(afterSplit, true, null), partitions(true, 4)],
          },
          {
            caption: "The dashboard asks for site 12's last hour.",
            ask: {
              kind: "value",
              prompt: "How many queries will the API send for new events?",
              answer: "4, one per piece, merged by time.",
            },
            views: [
              partitionSystem(afterSplit, true, {
                from: "dash",
                to: "api",
                text: "GET /sites/12/events?last=1h",
              }),
              partitions(true, 4),
            ],
          },
          {
            caption: "The API reads piece 12#0 from P1.",
            views: [
              partitionSystem(afterSplit, true, { from: "api", to: "p1", text: "read 12#0" }),
              partitions(true, 4),
            ],
          },
          {
            caption: "It reads piece 12#1 from P2.",
            views: [
              partitionSystem(afterSplit, true, { from: "api", to: "p2", text: "read 12#1" }),
              partitions(true, 4),
            ],
          },
          {
            caption: "It reads piece 12#2 from P5.",
            views: [
              partitionSystem(afterSplit, true, { from: "api", to: "p5", text: "read 12#2" }),
              partitions(true, 4),
            ],
          },
          {
            caption: "It reads piece 12#3 from P4, then merges the four by time.",
            views: [
              partitionSystem(afterSplit, true, { from: "api", to: "p4", text: "read 12#3" }),
              partitions(true, 4),
            ],
          },
        ],
      },
    ],
  },

  questions: {
    multipleChoice: [
      {
        id: "scan-first-fix",
        subskill: "read-ladder",
        question:
          "A report query filters a 65-million-row table by region and month, and the plan shows a sequential scan. What do you try first?",
        options: [
          {
            correct: false,
            text: "Put Redis in front of the query.",
            wrongIdea: "A cache is the first fix for a slow read.",
          },
          {
            correct: false,
            text: "Add three read replicas.",
            wrongIdea:
              "Each replica still scans every row; replicas share reads, they do not shorten them.",
          },
          { correct: true, text: "An index on region, then month." },
          {
            correct: false,
            text: "Shard the table by region.",
            wrongIdea: "Sharding is the first answer to load.",
          },
        ],
      },
      {
        id: "read-order",
        subskill: "read-ladder",
        question: "Which order of read fixes fits a slow page best, cheapest and safest first?",
        options: [
          {
            correct: false,
            text: "A cache, then indexes, then read replicas",
            wrongIdea: "A cache is the first fix for a slow read.",
          },
          {
            correct: true,
            text: "Indexes, denormalisation, read replicas, then a cache and a CDN",
          },
          {
            correct: false,
            text: "Read replicas, then indexes, then a cache",
            wrongIdea: "Adds machines before checking whether the query itself is slow.",
          },
          {
            correct: false,
            text: "A CDN and a cache, then indexes if that is not enough",
            wrongIdea: "A cache is the first fix for a slow read.",
          },
        ],
      },
      {
        id: "club-goal-clip",
        subskill: "fan-out",
        question:
          "A sports app builds every feed on write. A club with 17 million followers posts a goal clip. What goes wrong?",
        options: [
          {
            correct: true,
            text: "17 million feed writes for one post, so the last followers see it late and other posts queue behind it",
          },
          {
            correct: false,
            text: "Nothing: building on write suits every account.",
            wrongIdea: "Building a feed on write suits an account with millions of followers.",
          },
          {
            correct: false,
            text: "The club's followers get slow feed reads.",
            wrongIdea:
              "Confuses the read cost of building on read with the write cost of building on write.",
          },
          {
            correct: false,
            text: "The club's own feed list overflows.",
            wrongIdea: "The writes go to the followers' feeds, not the poster's.",
          },
        ],
      },
      {
        id: "feed-rule",
        subskill: "fan-out",
        question:
          "Most users follow about 85 accounts, and a few accounts have millions of followers. Which feed rule fits?",
        options: [
          {
            correct: false,
            text: "Build every feed on write, including for the biggest accounts.",
            wrongIdea: "Building a feed on write suits an account with millions of followers.",
          },
          {
            correct: false,
            text: "Build every feed on read.",
            wrongIdea: "Ignores that every feed load would then query about 85 accounts.",
          },
          {
            correct: true,
            text: "Push most accounts' posts on write, and pull the biggest accounts' posts at read time.",
          },
          {
            correct: false,
            text: "Build on write, and write all of a big account's followers in one transaction.",
            wrongIdea: "Building a feed on write suits an account with millions of followers.",
          },
        ],
      },
      {
        id: "rebuild-count",
        subskill: "hot-reads",
        question:
          "A cache key read 9,000 times a second expires, and rebuilding it takes 110 ms. With no protection, about how many rebuild queries reach the database?",
        options: [
          { correct: false, text: "1", wrongIdea: "Assumes the first miss stops the others." },
          { correct: true, text: "990" },
          {
            correct: false,
            text: "9,000",
            wrongIdea: "Counts a whole second of misses instead of the rebuild time.",
          },
          { correct: false, text: "99", wrongIdea: "Uses a tenth of the rebuild time." },
        ],
      },
      {
        id: "cache-over-scan",
        subskill: "hot-reads",
        question:
          "A price page is slow because its query scans, and the team adds a cache with a ten-minute time to live. What has the cache done?",
        options: [
          {
            correct: true,
            text: "Hidden the scan on hits, while every miss still scans and readers can see prices up to ten minutes old",
          },
          {
            correct: false,
            text: "Fixed it, because a cache is the right first step for a slow read",
            wrongIdea: "A cache is the first fix for a slow read.",
          },
          {
            correct: false,
            text: "Made prices more consistent, since every reader sees the same copy",
            wrongIdea: "A cache makes data more consistent.",
          },
          {
            correct: false,
            text: "Removed the need for an index",
            wrongIdea: "A cache is the first fix for a slow read.",
          },
        ],
      },
      {
        id: "hot-cache-node",
        subskill: "hot-reads",
        question:
          "One cache node serves a single key read 64,000 times a second and is at its limit. Which change spreads that load?",
        options: [
          {
            correct: false,
            text: "Add more nodes to the cache cluster.",
            wrongIdea: "Sharding removes a hot key.",
          },
          {
            correct: true,
            text: "Keep several copies of the key under different names, and have each read pick one.",
          },
          {
            correct: false,
            text: "Reshard the cache with a new hash function.",
            wrongIdea: "Sharding removes a hot key.",
          },
          {
            correct: false,
            text: "Raise the key's time to live.",
            wrongIdea: "A longer life changes misses, not the reads per second on the node.",
          },
        ],
      },
      {
        id: "event-log-store",
        subskill: "write-ladder",
        question:
          "An event log takes 27,000 inserts a second into a relational table with six indexes and is falling behind. Nobody updates an event. What is the first write fix?",
        options: [
          { correct: true, text: "Move the log to a store built for appends." },
          {
            correct: false,
            text: "Put a queue in front so the table keeps up.",
            wrongIdea: "A queue raises the write capacity of the store behind it.",
          },
          {
            correct: false,
            text: "Add read replicas.",
            wrongIdea: "Replicas copy every write, so they add no write capacity.",
          },
          {
            correct: false,
            text: "Shard the relational table at once.",
            wrongIdea: "Skips asking whether the store suits the writes at all.",
          },
        ],
      },
      {
        id: "steady-overload-queue",
        subskill: "write-ladder",
        question:
          "A partitioned store is behind all day, at full capacity, and the team proposes a queue in front of it. What will the queue change?",
        options: [
          {
            correct: false,
            text: "The store will catch up, because the queue raises its throughput.",
            wrongIdea: "A queue raises the write capacity of the store behind it.",
          },
          {
            correct: true,
            text: "Writes will wait in a backlog that keeps growing, because the store's capacity is unchanged.",
          },
          {
            correct: false,
            text: "The hot partitions will cool down, because the queue spreads keys.",
            wrongIdea: "A queue keeps each key going to the same partition.",
          },
          {
            correct: false,
            text: "Writes will be stored sooner, because consumers write in parallel.",
            wrongIdea: "A queue raises the write capacity of the store behind it.",
          },
        ],
      },
      {
        id: "spike-depth",
        subskill: "bursts",
        question:
          "A store takes 3,500 writes a second, normal traffic is 850 a second, and a 36-second spike brings 7,400 a second. How deep is the queue when the spike ends?",
        options: [
          { correct: true, text: "140,400" },
          {
            correct: false,
            text: "0, because the queue lets the store keep up",
            wrongIdea: "A queue raises the write capacity of the store behind it.",
          },
          {
            correct: false,
            text: "266,400",
            wrongIdea: "Forgets that the store keeps writing during the spike.",
          },
          {
            correct: false,
            text: "235,800",
            wrongIdea: "Subtracts normal traffic instead of the store's capacity.",
          },
        ],
      },
      {
        id: "what-to-drop",
        subskill: "bursts",
        question:
          "During a spike, the queue in front of an order store is full. What should be refused first?",
        options: [
          {
            correct: false,
            text: "Nothing: make the queue bigger, since it raises what the store can take",
            wrongIdea: "A queue raises the write capacity of the store behind it.",
          },
          {
            correct: true,
            text: "Work that can be redone or lost, such as analytics events, with a 503 and Retry-After to the sender",
          },
          {
            correct: false,
            text: "New orders, because they are the slowest writes",
            wrongIdea: "Drops the most valuable work to protect the least.",
          },
          {
            correct: false,
            text: "The oldest queued orders, removed silently",
            wrongIdea: "Losing accepted work without telling anyone.",
          },
        ],
      },
      {
        id: "more-partitions-hot-key",
        subskill: "hot-keys",
        question:
          "One partition key takes 23 times more writes than any other. What does doubling the number of partitions do for that key?",
        options: [
          {
            correct: false,
            text: "Halves its load, since keys are spread more thinly.",
            wrongIdea: "Sharding removes a hot key.",
          },
          { correct: true, text: "Nothing: the key still lives on one partition." },
          {
            correct: false,
            text: "Spreads its writes over the new partitions.",
            wrongIdea: "Sharding removes a hot key.",
          },
          {
            correct: false,
            text: "Moves it to the least busy partition, which fixes it.",
            wrongIdea: "Any partition it lands on takes all of its writes.",
          },
        ],
      },
      {
        id: "reshard-safely",
        subskill: "hot-keys",
        question:
          "A table moves from 21 shards to 42, both by `id mod N`, while users keep writing. Which plan loses no writes?",
        options: [
          {
            correct: false,
            text: "Change N to 42 in the config and restart.",
            wrongIdea: "Treats resharding as a setting, with no copy.",
          },
          {
            correct: false,
            text: "Copy the rows, then switch, writing only to the old shards during the copy.",
            wrongIdea: "Writes made during the copy never reach the new shards.",
          },
          {
            correct: true,
            text: "Write to both homes, copy the rows that move, verify, then switch reads and stop the old writes.",
          },
          {
            correct: false,
            text: "Nothing needs moving: adding shards spreads the existing keys.",
            wrongIdea: "Sharding removes a hot key.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "feed-choice",
        fields: [
          {
            id: "rule",
            label: "Rule",
            asks: "When the feed is built, for which accounts.",
            subskills: ["fan-out"],
          },
          {
            id: "costs",
            label: "Costs",
            asks: "The writes per post and the queries per feed load under each rule, with the numbers.",
            subskills: ["fan-out"],
          },
          {
            id: "threshold",
            label: "Threshold",
            asks: "Where the rule changes and how you chose it.",
            subskills: ["fan-out"],
          },
          {
            id: "edges",
            label: "Edge cases",
            asks: "Inactive users, new follows and deleted posts.",
            subskills: ["fan-out", "hot-reads"],
          },
        ],
      },
      {
        id: "fix-order",
        fields: [
          {
            id: "first-look",
            label: "First look",
            asks: "What you check before changing anything.",
            subskills: ["read-ladder"],
          },
          {
            id: "fixes",
            label: "Fixes in order",
            asks: "Each fix, in the order you would try it, and what it costs.",
            subskills: ["read-ladder"],
          },
          {
            id: "staleness",
            label: "Staleness",
            asks: "How old the data shown can be after your fixes, and who would notice.",
            subskills: ["hot-reads"],
          },
        ],
      },
      {
        id: "hot-write",
        fields: [
          {
            id: "load",
            label: "Load",
            asks: "The writes a second on the hottest key, against what one partition or node takes.",
            subskills: ["write-ladder", "hot-keys"],
          },
          {
            id: "write-path",
            label: "Write path",
            asks: "How each write is stored: the store, the keys, any queue or batching.",
            subskills: ["write-ladder", "hot-keys"],
          },
          {
            id: "read-path",
            label: "Read path",
            asks: "How a reader gets the current value, and what that costs.",
            subskills: ["hot-keys", "hot-reads"],
          },
          {
            id: "accuracy",
            label: "Accuracy",
            asks: "How far behind or how wrong the value a reader sees can be.",
            subskills: ["hot-reads"],
          },
        ],
      },
      {
        id: "burst-plan",
        fields: [
          {
            id: "arithmetic",
            label: "Arithmetic",
            asks: "Arrivals against capacity, the backlog at the peak, and the time to drain it.",
            subskills: ["bursts"],
          },
          {
            id: "queued",
            label: "Queued",
            asks: "What goes into a queue, and how large the queue may grow.",
            subskills: ["bursts", "write-ladder"],
          },
          {
            id: "dropped",
            label: "Dropped",
            asks: "What is refused or thrown away, in what order, and what senders are told.",
            subskills: ["bursts"],
          },
        ],
      },
      {
        id: "design",
        fields: [
          {
            id: "requirements",
            label: "Requirements",
            asks: 'Functional requirements as "users can" statements, and non-functional ones with numbers.',
            subskills: ["read-ladder", "write-ladder"],
          },
          {
            id: "entities",
            label: "Core entities",
            asks: "The things the system stores.",
            subskills: ["fan-out"],
          },
          {
            id: "api",
            label: "API",
            asks: "The endpoints that serve the functional requirements.",
            subskills: ["fan-out"],
          },
          {
            id: "components",
            label: "Components",
            asks: "The components and the calls between them.",
            subskills: ["read-ladder", "write-ladder", "bursts"],
          },
          {
            id: "data-flow",
            label: "Data flow",
            asks: "Numbered steps for the main write and the main read.",
            subskills: ["fan-out", "hot-reads"],
          },
          {
            id: "deep-dives",
            label: "Deep dives",
            asks: "The scaling problems you chose to go deep on, with numbers.",
            subskills: ["fan-out", "hot-reads", "bursts", "hot-keys"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "feed-precompute",
        form: "feed-choice",
        prompt:
          "Decide between precomputing and computing on read for a feed where a typical user follows 200 accounts and one account has 50 million followers.",
        judgeLooksFor: [
          "Precomputing on write for ordinary accounts, so a feed read is one lookup.",
          "The cost of computing on read: about 200 queries on every feed load.",
          "The cost of pushing the big account: 50 million writes per post.",
          "A hybrid rule with a stated threshold, and big accounts merged in at read time.",
          "At least one edge case, such as skipping inactive users.",
        ],
      },
      {
        id: "four-second-dashboard",
        form: "fix-order",
        prompt:
          "A dashboard query takes four seconds. List the fixes in the order you would try them.",
        judgeLooksFor: [
          "Reading the query plan before changing anything.",
          "An index first, if the plan shows a scan.",
          "Further fixes in an order from cheapest to most stale, each with its cost, such as a summary table and then a cache.",
        ],
      },
      {
        id: "like-counter",
        form: "hot-write",
        prompt: "Design a like counter for a post that receives 100,000 likes a second.",
        judgeLooksFor: [
          "That one counter row or key cannot take 100,000 writes a second.",
          "Splitting the counter into several keys, or batching increments in memory and flushing them each second.",
          "Reads that sum the pieces, cached briefly.",
          "Whether each like must be unique per user, and where that is checked.",
          "How far behind the shown count may be.",
        ],
      },
      {
        id: "ten-times-traffic",
        form: "burst-plan",
        prompt:
          "Traffic is ten times normal for five minutes. Decide what to queue and what to drop.",
        judgeLooksFor: [
          "The backlog worked out from arrivals minus capacity, and the time to drain it.",
          "Queuing work that can wait, such as emails and analytics, with a bounded queue.",
          "Keeping the request path for work users wait on, and shedding the rest early.",
          "What is dropped first, and a 503 with Retry-After for refused requests.",
        ],
      },
      {
        id: "photo-feed",
        form: "design",
        prompt: "Design a photo-sharing feed with uploads, follows and a home timeline.",
        judgeLooksFor: [
          "Photos in object storage behind a CDN, with metadata in the database.",
          "A home timeline built on write for most accounts and on read for very large ones.",
          "The fan-out done by workers from a queue, off the upload request.",
          "A feed read that is one lookup plus a merge, with its staleness stated.",
        ],
      },
      {
        id: "ten-million-pushes",
        form: "design",
        prompt: "Design a notification service that sends 10 million push messages in an hour.",
        judgeLooksFor: [
          "The rate: about 2,800 messages a second on average, with peaks above it.",
          "A queue between creating notifications and sending them, partitioned so workers scale out.",
          "Batching sends to the push providers, and respecting their rate limits.",
          "Retries with backoff, idempotent sends, and a dead-letter queue.",
          "What is dropped or delayed first when the providers slow down.",
        ],
      },
    ],
    design: [
      {
        id: "news-feed",
        form: "design",
        prompt:
          "Design a social news feed: users post, follow other users, and read a home feed of the people they follow, newest first. Some accounts have millions of followers.",
        judgeLooksFor: [
          "Requirements: users can post, follow others and read a home feed newest first, with numbers such as users, feed reads a second, and how late a post may appear.",
          "Entities and API: users, follows and posts, with endpoints to post, to follow and to read the feed a page at a time, such as with a cursor.",
          "The home feed read made cheap, such as by writing post IDs into a stored feed per follower, or by merging recent posts at read time with a reason it can keep up.",
          "Accounts with millions of followers handled apart, such as by leaving their posts out of the fan-out and merging them in when the feed is read.",
          "Numbered steps for a new post and for a feed read, with any fan-out done in the background so posting stays fast.",
          "A deep dive with numbers on a scaling problem, such as the writes one post causes, the storage for feeds, or a post so popular that its cache key is hot.",
        ],
        link: {
          title: "Design Facebook's News Feed",
          url: "https://www.hellointerview.com/learn/system-design/problem-breakdowns/fb-news-feed",
        },
      },
    ],
  },

  defence: [
    '"Which read fix did you try first, and why not a cache?"',
    '"What does one post by your biggest account cost in writes, and where does your rule switch?"',
    '"How stale can the data a reader sees be, and who would notice?"',
    '"Your queue is full. What do you refuse, and what does the sender see?"',
  ],
} satisfies SubconceptInput;
