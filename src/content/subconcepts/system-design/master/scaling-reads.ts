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
          '"I look at the query plan first. If it scans, a composite index on cuisine then cooking time turns a pass over every row into a lookup of the matching range, O(log n) to find the start instead of O(n), and that is usually the whole fix. If the page then joins ratings and authors on every load, I keep the average rating and the author name on the recipe row, so one read serves the page, and I accept that a rating change now writes two places. If every query is fast but the primary is busy with sheer volume, I add read replicas, and I remember they lag, so a user who just saved a recipe reads it from the primary. If the same few searches come back all day, I can cache those before I add replicas, and the images go on a CDN. I would not start with the cache: it hides the slow query only on hits, every miss still takes 2.4 seconds, and it adds data that can be stale."',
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
          '"One chat room with 1.5 million members is the hot partition of your message table. To fix it, a colleague wants to go from 26 shards to 52. What would that move take, and how would you cool the room down?"',
        level4:
          "\"Going to 52 shards is a migration: create the new shards, write to both the old and the new home of each key, copy the existing rows across in throttled batches, check counts, move reads, stop writing the old home, then delete what moved. Doubling moves half the keys under hash modulo and under consistent hashing alike; the ring only moves fewer when I add a few shards rather than double. And none of it cools the room, because every message of the room has the same partition key and lands on one shard however many there are. So I split the key instead: the room's messages go to `room#0` to `room#k-1`, chosen by a hash of the message ID, with k set from the write rate over one shard's limit. Reads of recent messages then query k pieces and merge them by time, so I keep k small and only split rooms that need it.\"",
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
        "Lena has 1,200 followers, and feeds are built on write. When she posts, the API writes one row to the posts table, puts one fan-out job on a queue and answers her.",
        "A fan-out worker reads her follower list once, which takes no measurable time, then adds the post's ID to the front of each follower's feed list in the feed cache, 300 followers per batch. Each batch takes 35 ms. A feed list keeps its newest 500 IDs and drops the oldest.",
        "Times are measured from the moment the worker takes the job. Each row asks for a number, and then a question about it. Answer both.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "number", label: "Number", marking: "exact" },
          { id: "state", label: "Answer to the question", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Lena publishes post 8812. Rows written to the posts table. What is still to be done when the API answers her?",
            cells: {
              number: "1",
              state: "The whole fan-out: one job for the post waits on the queue.",
            },
            calc: { number: "1" },
          },
          {
            prompt:
              "Batches the worker runs for post 8812. How many would it run if Lena had one more follower?",
            cells: { number: "4", state: "5, the last one for a single follower." },
            calc: { number: "1_200 / 300", state: "-(-1_201 // 300)" },
          },
          {
            prompt:
              "Followers whose feed holds post 8812 once batch 1 is done. What do the other followers see if they open the app now?",
            cells: {
              number: "300",
              state: "Their feed without the post.",
            },
            calc: { number: "300 * 1" },
          },
          {
            prompt:
              "When the last follower's feed holds post 8812, in ms. When would it be with twice as many followers and one worker?",
            cells: { number: "140", state: "After 280 ms, twice as long." },
            calc: { number: "1_200 / 300 * 35", state: "2_400 / 300 * 35" },
          },
          {
            prompt:
              "Omar follows Lena, and his list already held 500 IDs. IDs in his list afterwards. What has changed in it?",
            cells: {
              number: "500",
              state: "8812 is at the front, and his oldest ID has been dropped.",
            },
            calc: { number: "500 + 1 - 1" },
          },
          {
            prompt:
              "Omar opens his home feed. Reads of the feed cache to get his list of IDs. What must still be fetched before he sees anything?",
            cells: {
              number: "1",
              state: "The posts themselves, looked up by the first IDs in the list.",
            },
            calc: { number: "1" },
          },
          {
            prompt:
              "Lena deletes post 8812 an hour later, and no follower has had 500 newer posts since. Feed lists that still hold its ID. How do you keep it off her followers' screens?",
            cells: {
              number: "1,200",
              state:
                "Skip an ID whose post is gone when a feed is read, or remove it from the lists with another fan-out job.",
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
        "Give each value, and how you get it. The last three rows change one thing each, as stated.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "value", label: "Value", marking: "exact" },
          { id: "why", label: "How you get it", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Queue depth at t = 4 s.",
            cells: {
              value: "12,000",
              why: "It grows by the 3,000 a second the store cannot take, for 4 s.",
            },
            calc: { value: "(5_000 - 2_000) * 4", why: ["5_000 - 2_000", "4"] },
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
            prompt: "When the queue is empty again, in seconds from t = 0.",
            cells: {
              value: "70",
              why: "After the burst it shrinks by only 500 a second, because normal traffic keeps arriving. That takes 60 s.",
            },
            calc: {
              value: "10 + 30_000 / (2_000 - 1_500)",
              why: ["2_000 - 1_500", "30_000 / (2_000 - 1_500)"],
            },
          },
          {
            prompt: "Writes refused.",
            cells: { value: "0", why: "The peak, 30,000, stays under the 40,000 limit." },
            calc: { value: "0", why: "(5_000 - 2_000) * 10" },
          },
          {
            prompt:
              "The queue holds at most 18,000 instead. When does it fill, in seconds from t = 0?",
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
              why: "The store takes 2,000 a second, and the other 3,000 a second have nowhere to wait.",
            },
            calc: { value: "(5_000 - 2_000) * 10", why: ["2_000", "5_000 - 2_000"] },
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
        "Each row says how fast new messages arrive and what limits the writes. Give the time the backlog takes to drain, or write `Never`, and say how you get it.",
      ],
      table: {
        promptLabel: "Situation",
        columns: [
          {
            id: "seconds",
            label: "Drain time (s)",
            marking: "exact",
            format: "Seconds, or Never",
          },
          { id: "why", label: "How you get it", marking: "judged" },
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
              why: "The store is the limit, not the consumers, so the backlog still shrinks by 3,000 a second.",
            },
            calc: { seconds: "90_000 / (4_000 - 1_000)", why: "4_000 - 1_000" },
          },
          {
            prompt: "4,000 new messages a second. The store takes 4,000 writes a second.",
            cells: {
              seconds: "Never",
              why: "Arrivals match capacity, so the backlog never shrinks.",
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
              why: "Only 3,000 messages are left to write, and they shrink by 3,000 a second.",
            },
            calc: { seconds: "3_000 / (4_000 - 1_000)", why: ["3_000", "4_000 - 1_000"] },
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
        "A photo app builds feeds on write by default. Its feed store accepts 500,000 writes a second in total, shared by every fan-out job. Users load their feed far more often than they post.",
        "An account called Nova has 50 million followers and posts 12 times a day. Each row asks for a number, and then a question about it. Answer both.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "value", label: "Number", marking: "exact" },
          { id: "means", label: "Answer to the question", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Feed writes for one Nova post, built on write. Where does each one go?",
            cells: { value: "50,000,000", means: "To the feed list of one follower." },
            calc: { value: "50 * 1_000_000" },
          },
          {
            prompt:
              "Seconds the whole feed store is busy with that one post. Would twice as many fan-out workers shorten that?",
            cells: {
              value: "100",
              means: "No. The store's 500,000 writes a second are the limit, not the workers.",
            },
            calc: { value: "50 * 1_000_000 / 500_000" },
          },
          {
            prompt:
              "Feed writes a day for Nova's posts, built on write. How many minutes a day does that keep the whole store busy?",
            cells: {
              value: "600,000,000",
              means: "20 minutes.",
            },
            calc: {
              value: "50 * 1_000_000 * 12",
              means: "50 * 1_000_000 * 12 / 500_000 / 60",
            },
          },
          {
            prompt:
              "Feed writes for one Nova post, built on read. Who does the work instead, and when?",
            cells: {
              value: "0",
              means:
                "Each follower's feed load, which fetches Nova's latest posts and merges them in.",
            },
            calc: { value: "0" },
          },
          {
            prompt:
              "A follower follows 300 accounts, and every feed is built on read. Queries per home-feed load. Why does the app not use this rule for every account?",
            cells: {
              value: "300",
              means:
                "Feeds are loaded far more often than posts are written, so the queries on every load would cost more than the few writes of an ordinary post.",
            },
            calc: { value: "300 * 1" },
          },
          {
            prompt:
              "Hybrid: Nova and two other accounts with over a million followers are pulled at read time, and everyone else is pushed. Queries per load for a follower of all three. What is each one for?",
            cells: {
              value: "4",
              means:
                "One reads the pushed feed list, and one each fetches the three pulled accounts.",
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
        "Write the hybrid fan-out rule: one row per decision, with what you do and the reason.",
      ],
      answer: {
        promptLabel: "Decision",
        columns: [
          { id: "value", label: "What you do", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Which accounts are pushed and which are pulled: give the follower count",
            cells: {
              value: "Push for accounts under 100,000 followers, pull for accounts above.",
              why: "A post at the threshold costs 100,000 writes, 0.05 s of the whole store, and above it the cost grows with each follower.",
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
            prompt: "A user opens the feed: what is read, and why it stays quick",
            cells: {
              value:
                "Read the user's pushed list, fetch the recent posts of the big accounts they follow, and merge the two by time.",
              why: "One lookup covers most accounts, and a user follows only a few big ones, so the extra queries are few.",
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
            prompt:
              "An account crosses the threshold: how its next posts are handled, and why its older ones need no work",
            cells: {
              value: "From its next post on, it is pulled instead of pushed.",
              why: "The entries already pushed to followers' lists are still right.",
            },
          },
        ],
      },
      markingNotes: [
        "Any threshold from about 10,000 to 1 million followers is sound when it comes from the store's capacity or the cost of one post.",
        "One rule for every account does not work here: pushing costs millions of writes for a big account's post, and pulling costs every reader a query per followed account.",
        "A feed read has to merge both kinds. The pushed list alone would leave out the big accounts.",
        "A lower threshold for switching back keeps an account near the line from flipping between the two rules.",
      ],
    },
    {
      id: "first-read-fix",
      type: "predict",
      title: "The first fix for six slow reads",
      subskills: ["read-ladder"],
      prompt: [
        "Each slow read runs on PostgreSQL. Choose the fix to try first: the one that deals with the cause in the row and brings the least extra machinery and stale data. Say what in the row points to it.",
      ],
      table: {
        promptLabel: "Slow read",
        columns: [
          {
            id: "fix",
            label: "First fix",
            marking: "choice",
            options: ["Cache", "CDN", "Denormalise", "Index", "Read replicas"],
          },
          { id: "why", label: "What points to it", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "`SELECT * FROM orders WHERE customer_id = ?` reads all 40 million rows on every call.",
            cells: {
              fix: "Index",
              why: "It scans the whole table to find one customer's orders, where a lookup would do.",
            },
          },
          {
            prompt:
              "A product page joins products, sellers and reviews to show the seller's name and the average rating. Every join uses an index, and the joins are most of the time.",
            cells: {
              fix: "Denormalise",
              why: "The indexes are in place and the joins are the cost. The name and the average can be kept on the product row.",
            },
          },
          {
            prompt:
              "Every query uses an index and runs in 3 ms, but the primary's CPU is at 90 percent from 25,000 such reads a second, spread over millions of different rows. Writes are 2 percent of the load.",
            cells: {
              fix: "Read replicas",
              why: "Each read is already cheap, and there are too many for one machine. Few rows are read twice, so a cache would miss.",
            },
          },
          {
            prompt:
              "The same top-ten chart is computed 4,000 times a minute from the replicas. Its query is as short as it can be, and the chart changes once a minute.",
            cells: {
              fix: "Cache",
              why: "One result is read thousands of times between changes.",
            },
          },
          {
            prompt: "Users in 40 countries download the same 3 MB screenshots of the app.",
            cells: {
              fix: "CDN",
              why: "The same static files are read far from the servers.",
            },
          },
          {
            prompt:
              "A query on `created_at` between two dates scans the whole table. Nearly every request asks for different dates, and the team proposes Redis in front of it.",
            cells: {
              fix: "Index",
              why: "The scan is the cause. With new dates each time, a cache would nearly always miss and the query would still scan.",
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
        "Each row asks for a number, and then a question. Answer both. Rebuild queries are those that reach the database when the entry expires, before the first rebuild is done.",
      ],
      table: {
        promptLabel: "Setup",
        columns: [
          { id: "queries", label: "Number", marking: "exact" },
          { id: "readers", label: "Answer to the question", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "No protection. Rebuild queries. What does the database do, and what does that do to the number of misses?",
            cells: {
              queries: "1,500",
              readers:
                "It slows down, because that is 5 times what it takes. The rebuilds then last longer, so even more readers miss.",
            },
            calc: { queries: "6_000 * 0.25", readers: "6_000 * 0.25 / 300" },
          },
          {
            prompt:
              "One rebuild per key at a time: the first reader takes a lock, and the others wait for its result. Rebuild queries. What do the other readers notice?",
            cells: { queries: "1", readers: "A wait of up to 250 ms, then the new page." },
            calc: { queries: "1", readers: "250" },
          },
          {
            prompt:
              "Readers keep getting the expired page while one reader rebuilds it. Rebuild queries. What do the other readers notice?",
            cells: {
              queries: "1",
              readers: "No wait, and a page up to 250 ms past its time to live.",
            },
            calc: { queries: "1", readers: "250" },
          },
          {
            prompt:
              "The entry is copied to 3 cache nodes, and each read picks a copy at random. Reads a second on each node. What must happen now when the product's price changes?",
            cells: {
              queries: "2,000",
              readers: "All 3 copies must be deleted or updated, not one.",
            },
            calc: { queries: "6_000 / 3", readers: "3" },
          },
          {
            prompt:
              "The same 3 copies, each with its own time to live, and no protection. Rebuild queries when one copy expires. Why is it not the same as with a single entry?",
            cells: {
              queries: "500",
              readers: "Only a third of the readers use that copy.",
            },
            calc: { queries: "6_000 / 3 * 0.25" },
          },
          {
            prompt:
              "One entry, and nothing touches it when the product changes. Oldest page a reader can see, to the nearest second. How could a price change show sooner, with the same time to live?",
            cells: {
              queries: "120",
              readers: "Delete or update the entry when the price is written.",
            },
            calc: { queries: "120" },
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
        "For each read, give the age in seconds of the oldest data a user can be shown. Say whether that is acceptable for the feature and why, and where it is not, what you would change.",
      ],
      table: {
        promptLabel: "Read",
        columns: [
          { id: "age", label: "Oldest (s)", marking: "exact" },
          { id: "ok", label: "Acceptable", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Why, and any change", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Seats left on a flight search page, cached with a time to live of 30 s and not invalidated. Booking reads the real count.",
            cells: {
              age: "30",
              ok: "Yes",
              why: "A search result is a guide, and no seat is sold on the strength of it.",
            },
            calc: { age: "30" },
          },
          {
            prompt:
              "A bank balance shown right after the user's own transfer, cached for 300 s and not invalidated.",
            cells: {
              age: "300",
              ok: "No",
              why: "The user has just changed it and would still see the old balance. Delete the key on the write, or read the balance from the primary.",
            },
            calc: { age: "300" },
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
              "A profile photo served by a CDN for an hour, where every upload gets a new URL and the profile row points at it. Profile rows are not cached.",
            cells: {
              age: "0",
              ok: "Yes",
              why: "A new photo has a new URL that no cache holds, so it shows as soon as the profile row points at it.",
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
        "Each row describes a write problem and what is already in place. Choose the next fix, and say what in the row points to it.",
      ],
      table: {
        promptLabel: "Write problem",
        columns: [
          {
            id: "fix",
            label: "Next fix",
            marking: "choice",
            options: ["A queue", "A suitable store", "Batching", "Partitioning"],
          },
          { id: "why", label: "What points to it", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Click events go into a relational table with five indexes and a foreign key. Each insert takes 6 ms, 2,500 arrive a second, and nobody reads a single event back.",
            cells: {
              fix: "A suitable store",
              why: "Each insert pays for indexes and a constraint that these events never use.",
            },
          },
          {
            prompt:
              "A log-structured store on one node is at its limit with 70,000 writes a second, already sent in batches, steady all day and spread evenly over 2 million users.",
            cells: {
              fix: "Partitioning",
              why: "The store suits the writes and the load is steady, so it needs more machines, and the even spread over users gives it a key.",
            },
          },
          {
            prompt:
              "Orders average 400 a second against a capacity of 1,500, but a flash sale brings 4,000 a second for 90 seconds.",
            cells: {
              fix: "A queue",
              why: "Capacity is ample on average and the peak is short, so the extra orders can wait and be stored after it.",
            },
          },
          {
            prompt:
              "Meters send one row per request, 40,000 requests a second. The store's disks are mostly idle, but it handles at most 15,000 requests a second.",
            cells: {
              fix: "Batching",
              why: "The limit is on requests, not on rows, so each request should carry many rows.",
            },
          },
          {
            prompt:
              "A partitioned, write-friendly store runs every partition at its limit all day, and each write already carries many rows. The team proposes a queue in front.",
            cells: {
              fix: "Partitioning",
              why: "The overload lasts all day, so a queue would never empty. More partitions add the capacity that is missing.",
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
        "Give each value, and how you get it.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "value", label: "Value", marking: "exact" },
          { id: "why", label: "How you get it", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Before the split, the team adds 10 partitions. Writes a second that site 31 alone then sends to one partition.",
            cells: {
              value: "30,000",
              why: "Site 31 is one key, so all of its events still go to one partition.",
            },
            calc: { value: "30_000" },
          },
          {
            prompt: "The fewest pieces that keep each piece within the limit.",
            cells: {
              value: "8",
              why: "30,000 over 4,000 is 7.5, and 7 pieces would leave each above the limit.",
            },
            calc: { value: "-(-30_000 // 4_000)", why: ["30_000 / 4_000", "8 - 1"] },
          },
          {
            prompt: "Writes a second to each piece with that many pieces.",
            cells: {
              value: "3,750",
              why: "The 30,000, spread evenly over 8 by the random choice.",
            },
            calc: { value: "30_000 / 8", why: "-(-30_000 // 4_000)" },
          },
          {
            prompt: "Queries to read site 31's events for the last hour, with that many pieces.",
            cells: {
              value: "8",
              why: "An event can be in any piece, so every piece is read and the results are merged by time.",
            },
            calc: { value: "-(-30_000 // 4_000)" },
          },
          {
            prompt: "Site 31 doubles to 60,000 events a second. Pieces needed.",
            cells: {
              value: "15",
              why: "60,000 over 4,000 is exactly 15.",
            },
            calc: { value: "-(-60_000 // 4_000)", why: "60_000 / 4_000" },
          },
        ],
      },
    },
    {
      id: "reshard-plan",
      type: "implement",
      title: "From 8 shards to 16 while the app runs",
      subskills: ["hot-keys"],
      prompt: [
        "A message table runs on 8 shards, and a row's shard is `user_id mod 8`. It must move to 16 shards, `user_id mod 16`, while users keep reading and writing.",
        "Each row names one part of the move. Say what you do, and one thing that could go wrong if you did not do it that way.",
      ],
      answer: {
        promptLabel: "Part of the move",
        columns: [
          { id: "action", label: "What you do", marking: "judged" },
          { id: "protects", label: "What could go wrong otherwise", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Which rows move, and where each one goes",
            cells: {
              action:
                "Those whose `user_id mod 16` is 8 or more, half of them, each from shard s to shard s + 8.",
              protects: "Rows that could have stayed are copied too, for nothing.",
            },
            calc: { action: "16 - 8" },
          },
          {
            prompt: "Rows that users write or change during the move",
            cells: {
              action: "Write each one to both its old and its new home.",
              protects: "A change made during the copy is missing from the new shard.",
            },
          },
          {
            prompt: "Rows that are already there when the move starts",
            cells: {
              action: "Copy those that move, in small batches with a limit on their speed.",
              protects: "The copy takes the capacity that live traffic needs.",
            },
          },
          {
            prompt: "How you know that the new shards are ready",
            cells: {
              action: "Compare counts or checksums per user between the old and new homes.",
              protects: "Users are switched to data with rows missing, and nobody knows.",
            },
          },
          {
            prompt: "When and how reads move",
            cells: {
              action:
                "Only after that check, to `user_id mod 16`, while writes still go to both homes.",
              protects:
                "Reads find rows missing, or there is no way back if the new shards misbehave.",
            },
          },
          {
            prompt: "The moved rows on the old shards",
            cells: {
              action: "Stop writing them, and delete them last, once reads no longer use them.",
              protects: "They waste space, and a later bug can read stale rows.",
            },
          },
        ],
      },
      markingNotes: [
        "Any real risk of skipping a part, or of doing it at the wrong time, is as good as the one shown.",
        "Changing the modulus and restarting would send half of the users to shards that do not hold their rows.",
        "Consistent hashing would move fewer rows when one shard is added. When the shards double, half the rows move either way.",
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
          "A report query filters a 65-million-row table by region and month. There is an index on month, and the plan still reads 5 million rows for each report. What do you try first?",
        options: [
          {
            correct: false,
            text: "A cache of each report, keyed by region and month",
            wrongIdea: "A cache is the first fix for a slow read.",
          },
          {
            correct: false,
            text: "A second index, on region alone",
            wrongIdea: "Two indexes on one column each work like one index on both.",
          },
          { correct: true, text: "One index on region and then month" },
          {
            correct: false,
            text: "One shard per region, each with its index on month",
            wrongIdea: "Sharding is the first answer to a large table.",
          },
        ],
      },
      {
        id: "read-order",
        subskill: "read-ladder",
        question:
          "A playlist page shows the playlist's total length, added up from as many as 700 tracks on every load. The query uses an index, and the page is still too slow. The length shown must always match the tracks. What do you try first?",
        options: [
          {
            correct: false,
            text: "Cache each page for a minute, so that most loads skip the sum.",
            wrongIdea: "A short time to live means that no reader sees old data.",
          },
          {
            correct: true,
            text: "Keep the total on the playlist's row, and change it with the tracks.",
          },
          {
            correct: false,
            text: "Add two read replicas, so that each one sums part of the tracks.",
            wrongIdea: "Replicas divide the work of one query between them.",
          },
          {
            correct: false,
            text: "Index the tracks by length, so that they can be summed in order.",
            wrongIdea: "An index on the summed column saves adding the rows up.",
          },
        ],
      },
      {
        id: "club-goal-clip",
        subskill: "fan-out",
        question:
          "A sports app builds every feed on write, through one queue, and its feed store takes 80,000 writes a second. A club with 17 million followers posts a clip. A minute later a user with 34 followers posts a photo. When do those 34 see it?",
        options: [
          {
            correct: false,
            text: "At once, because 34 writes take the store no time",
            wrongIdea: "A small fan-out is not held up by a big one ahead of it in the queue.",
          },
          {
            correct: false,
            text: "Late, because their feeds must first be merged with the club's",
            wrongIdea: "Feeds built on write are merged again when they are read.",
          },
          {
            correct: true,
            text: "Late, because the photo's writes wait behind the club's",
          },
          {
            correct: false,
            text: "At once, because each account's posts have a list of their own",
            wrongIdea: "Building on write adds to the poster's list, not to each follower's.",
          },
        ],
      },
      {
        id: "feed-rule",
        subskill: "fan-out",
        question:
          "In a company's internal app, people follow about 85 accounts each and load their feed 24 times a day. The largest account has 5,200 followers, and an account posts about once a day. Which feed rule costs least?",
        options: [
          {
            correct: false,
            text: "Build on read for every account, since each post is then stored once.",
            wrongIdea: "Storing a post once makes the whole feed cheaper, whatever a load costs.",
          },
          {
            correct: false,
            text: "Build on write for most, and on read for the largest, since those are costly to push.",
            wrongIdea: "Every feed needs a hybrid rule, however small its largest account.",
          },
          {
            correct: false,
            text: "Build on read for most, and on write for the largest, since those have the most readers.",
            wrongIdea: "Building a feed on write suits the accounts with the most followers best.",
          },
          {
            correct: true,
            text: "Build on write for every account, since the largest costs a few thousand writes a post.",
          },
        ],
      },
      {
        id: "rebuild-count",
        subskill: "hot-reads",
        question:
          "A cache key is read 9,000 times a second through 4 regions of 7 app servers each. When it expires, each app server lets one of its own readers rebuild it, which takes 110 ms, and holds the rest back. How many rebuild queries reach the database?",
        options: [
          {
            correct: false,
            text: "1",
            wrongIdea: "A lock inside one server also holds back the readers on the others.",
          },
          {
            correct: false,
            text: "4",
            wrongIdea: "The servers of a region share one lock without a shared store.",
          },
          { correct: true, text: "28" },
          {
            correct: false,
            text: "990",
            wrongIdea: "Every reader that misses queries the database, lock or no lock.",
          },
        ],
      },
      {
        id: "cache-over-scan",
        subskill: "hot-reads",
        question:
          "A price page is slow because its query scans a whole table. The team puts a cache with a ten-minute time to live in front of it, and clears nothing when a price changes. What do readers get now?",
        options: [
          {
            correct: false,
            text: "Quick pages on every load, and prices up to ten minutes old",
            wrongIdea: "A cache is the first fix for a slow read, and it speeds up every one.",
          },
          {
            correct: false,
            text: "Slow pages on a miss, and prices as new as the table's",
            wrongIdea: "A cached copy follows the table it came from.",
          },
          {
            correct: false,
            text: "Quick pages on every load, and prices as new as the table's",
            wrongIdea: "A cache makes data fast and keeps it consistent.",
          },
          {
            correct: true,
            text: "Slow pages on a miss, and prices up to ten minutes old",
          },
        ],
      },
      {
        id: "hot-cache-node",
        subskill: "hot-reads",
        question:
          "One cache node serves a single key read 64,000 times a second and is at its limit. Which change takes load off that node?",
        options: [
          {
            correct: true,
            text: "Let each app server keep the value in its own memory for a second.",
          },
          {
            correct: false,
            text: "Add nodes to the cache cluster, so that each one holds fewer keys.",
            wrongIdea: "Sharding removes a hot key.",
          },
          {
            correct: false,
            text: "Place keys with a better hash function, so that they spread evenly.",
            wrongIdea: "A key is hot because the keys are spread unevenly.",
          },
          {
            correct: false,
            text: "Raise the key's time to live, so that fewer reads reach the node.",
            wrongIdea: "Only misses load a cache node, and hits are free.",
          },
        ],
      },
      {
        id: "event-log-store",
        subskill: "write-ladder",
        question:
          "An event log takes 27,000 inserts a second into a relational table with six indexes and is falling behind. Nobody updates an event, and reports read whole days at a time. Why move the log to a store built for appends before sharding the table?",
        options: [
          {
            correct: false,
            text: "The table cannot be sharded until five of its six indexes have been dropped.",
            wrongIdea: "Only tables without extra indexes can be split.",
          },
          {
            correct: true,
            text: "Every shard would still update six indexes that the reports do not use.",
          },
          {
            correct: false,
            text: "A store built for appends can hold the same six indexes and never needs sharding.",
            wrongIdea: "A suitable store takes any number of writes on one machine.",
          },
          {
            correct: false,
            text: "Every report would lock its day on all the shards, so inserts would wait for reports.",
            wrongIdea: "A report that reads a table stops inserts into it.",
          },
        ],
      },
      {
        id: "steady-overload-queue",
        subskill: "write-ladder",
        question:
          "Writes arrive at 8,825 a second all day, and the store takes 8,700. The team puts a queue with room for 1.8 million writes in front of it. What happens?",
        options: [
          {
            correct: false,
            text: "The queue settles at 125 waiting writes, and none are refused.",
            wrongIdea: "A queue finds a balance between arrivals and capacity.",
          },
          {
            correct: false,
            text: "The queue fills in 4 hours, and then all new writes are refused.",
            wrongIdea: "A full queue takes nothing more, even while the store empties it.",
          },
          {
            correct: false,
            text: "The queue stays nearly empty, and the store takes all 8,825.",
            wrongIdea: "A queue raises the write capacity of the store behind it.",
          },
          {
            correct: true,
            text: "The queue fills in 4 hours, and then 125 writes a second are refused.",
          },
        ],
      },
      {
        id: "spike-depth",
        subskill: "bursts",
        question:
          "A 36-second spike brings 7,400 writes a second into an empty queue. The store behind it takes 3,500 a second for the first half of the spike, and slows to 1,750 for the second half. How deep is the queue when the spike ends?",
        options: [
          {
            correct: false,
            text: "140,400",
            wrongIdea: "The store's first speed holds for the whole spike.",
          },
          { correct: true, text: "171,900" },
          {
            correct: false,
            text: "203,400",
            wrongIdea: "The store's later speed counts from the start of the spike.",
          },
          {
            correct: false,
            text: "266,400",
            wrongIdea: "The store writes nothing while the spike lasts.",
          },
        ],
      },
      {
        id: "what-to-drop",
        subskill: "bursts",
        question:
          "A shop's queue carries orders and page-view events to one store. It is full, and the rush shows no sign of ending. Which rule loses the shop the least?",
        options: [
          {
            correct: false,
            text: "Refuse each new order and page view alike, so that the first to come is served.",
            wrongIdea: "First come, first served is fair, whatever the work is worth.",
          },
          {
            correct: false,
            text: "Drop the oldest orders and page views, so that the newest are stored without delay.",
            wrongIdea: "Work that was already accepted can be thrown away unannounced.",
          },
          {
            correct: true,
            text: "Refuse page views while the queue is full, so that the room goes to orders.",
          },
          {
            correct: false,
            text: "Double the size of the queue, so that orders and page views both keep getting in.",
            wrongIdea: "A longer queue raises what the store behind it can take.",
          },
        ],
      },
      {
        id: "more-partitions-hot-key",
        subskill: "hot-keys",
        question:
          "One partition key takes 23 times more writes than any other. The table goes from 19 partitions to 38, with its keys placed by hash. What does that do?",
        options: [
          {
            correct: false,
            text: "It halves the writes on that key's partition, and halves the others' too.",
            wrongIdea: "Sharding removes a hot key.",
          },
          {
            correct: false,
            text: "It halves the writes on that key's partition, and leaves the others as they were.",
            wrongIdea: "New partitions take over part of whichever key is busiest.",
          },
          {
            correct: true,
            text: "It leaves that key's writes on one partition, and spreads the other keys out.",
          },
          {
            correct: false,
            text: "It leaves that key's writes on one partition, and the other keys where they were.",
            wrongIdea: "New partitions stay empty until somebody assigns keys to them.",
          },
        ],
      },
      {
        id: "reshard-safely",
        subskill: "hot-keys",
        question:
          "A table moves from 21 shards to 42, both by `id mod N`, while users keep reading and writing. Which order never loses or hides a row?",
        options: [
          {
            correct: false,
            text: "Copy the old rows, write to both homes, move reads, stop writing the old home.",
            wrongIdea: "A copy takes in the changes made while it runs.",
          },
          {
            correct: true,
            text: "Write to both homes, copy the old rows, move reads, stop writing the old home.",
          },
          {
            correct: false,
            text: "Write to both homes, move reads, copy the old rows, stop writing the old home.",
            wrongIdea: "Once writes go to the new home, reads find every row there.",
          },
          {
            correct: false,
            text: "Copy the old rows, move reads, write to both homes, stop writing the old home.",
            wrongIdea: "A table that has been copied once stays up to date.",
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
            asks: "How each write is stored: the store, the keys, any queue or batching, and what happens when the same user sends the same one twice.",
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
            asks: "Arrivals against capacity, the backlog at the peak, and the time to drain it, with the numbers you assume.",
            subskills: ["bursts"],
          },
          {
            id: "queued",
            label: "Queued",
            asks: "What goes into a queue, what is still done while the user waits, and how large the queue may grow.",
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
            asks: "Numbered steps for each main path, such as a write, a read or a delivery, and how late or how old its result can be.",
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
          "Edge cases handled: inactive users, a new follow and a deleted post, such as by skipping users who have not opened the app for a month.",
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
          "How old the numbers on the dashboard can be after those fixes, and who would notice.",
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
          "What happens to a second like by the same user, and where that is checked.",
          "How far behind the shown count may be.",
        ],
      },
      {
        id: "ten-times-traffic",
        form: "burst-plan",
        prompt:
          "A shop's traffic is ten times normal for five minutes: page loads, orders, confirmation emails and analytics events. Decide what to queue, what to serve first and what to drop.",
        judgeLooksFor: [
          "The backlog worked out from arrivals minus capacity, and the time to drain it.",
          "Queuing work that can wait, such as emails and analytics, with a bounded queue.",
          "The work users wait on, such as loading a page or taking an order, kept out of the queue and served first.",
          "What is dropped first, and a 503 with Retry-After for refused requests.",
        ],
      },
      {
        id: "photo-feed",
        form: "design",
        prompt:
          "Design a photo-sharing feed with uploads, follows and a home timeline. People all over the world use it, and some accounts have millions of followers.",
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
        prompt:
          "Design a notification service that sends 10 million push messages in an hour. Apple and Google deliver them, limit how fast they take them, and sometimes fail. Say what happens to a message that fails, and what waits or is dropped when a provider slows down.",
        judgeLooksFor: [
          "The rate: about 2,800 messages a second on average, with peaks above it.",
          "A queue between creating notifications and sending them, with enough workers for that rate.",
          "Sending no faster than the push providers allow.",
          "What happens to a message that fails, such as retries with backoff, an ID that stops a second delivery, and a dead-letter queue.",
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
