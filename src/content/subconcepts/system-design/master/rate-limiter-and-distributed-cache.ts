// SD-M6.1 Redis, Rate Limiters and Caches, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type NodeStatus = "up" | "added";
type RingNode = { id: string; label: string; position: number; status?: NodeStatus };
type RingKey = { key: string; position: number; node: string; moved?: boolean };
type Cell = string | number;

/** A ring of Redis or cache nodes: a key belongs to the first node at or after it, clockwise. */
function ring(nodes: RingNode[], keys: RingKey[]) {
  return {
    type: "keyspace" as const,
    layout: "ring" as const,
    nodes: nodes.map((n) => ({ ...n, status: n.status ?? ("up" as const) })),
    keys,
  };
}

// Preset A: three nodes at 0, 120 and 240 on a ring of 360.
const threeNodes: RingNode[] = [
  { id: "r1", label: "r1", position: 0 },
  { id: "r2", label: "r2", position: 120 },
  { id: "r3", label: "r3", position: 240 },
];
const userKey: RingKey = { key: "user:204", position: 40, node: "r2" };
const viewsKey: RingKey = { key: "views:home", position: 300, node: "r1" };
const boardKey: RingKey = { key: "board:spring", position: 150, node: "r3" };

/** The value of each key in preset A: a sorted set, highest score first, a hash and a string. */
function values(
  board: [string, number][],
  user: [string, string][],
  views: number,
  hi: { board?: number[]; user?: string[]; views?: boolean } = {},
) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "table" as const,
        name: "board:spring, a sorted set, highest first",
        columns: ["member", "score"],
        rows: board,
        highlight: hi.board ?? [],
      },
      {
        kind: "dict" as const,
        name: "user:204, a hash",
        entries: user,
        highlight: hi.user ?? [],
      },
      {
        kind: "dict" as const,
        name: "views:home, a string",
        entries: [["value", views] as [string, number]],
        highlight: hi.views ? ["value"] : [],
      },
    ],
  };
}

const ines: [string, string][] = [["name", "Ines"]];
const inesLeeds: [string, string][] = [
  ["name", "Ines"],
  ["city", "Leeds"],
];

// The switch of preset A: a fourth node joins at 200 and takes the arc from 120 to 200.
const fourNodes: RingNode[] = [...threeNodes, { id: "r4", label: "r4", position: 200 }];

function owners(rows: [string, string][], highlight: number[] = []) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "table" as const,
        name: "which node answers each key",
        columns: ["key", "node"],
        rows,
        highlight,
      },
    ],
  };
}

// Preset B: the token bucket of API key k31, held in the hash tb:k31 on r2.
function bucketKeys(keys: string[]) {
  return ring(
    threeNodes,
    keys.map((key, i) => ({ key, position: 60 + i * 20, node: "r2" })),
  );
}

function bucket(tokens: number, ts: number, log: Cell[][], highlightRow?: number) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "dict" as const,
        name: "tb:k31, a hash",
        entries: [
          ["tokens", tokens],
          ["ts", ts],
        ] as [string, number][],
        highlight: log.length > 0 ? ["tokens", "ts"] : [],
      },
      {
        kind: "table" as const,
        name: "requests so far",
        columns: ["time (s)", "tokens before", "verdict"],
        rows: log,
        highlight: highlightRow === undefined ? [] : [highlightRow],
      },
    ],
  };
}

function windows(counts: [string, number][], log: Cell[][]) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "dict" as const,
        name: "window counters",
        entries: counts,
        highlight: counts.length > 0 ? [counts[counts.length - 1]?.[0] ?? ""] : [],
      },
      {
        kind: "table" as const,
        name: "requests so far",
        columns: ["time (s)", "count after", "verdict"],
        rows: log,
        highlight: log.length > 0 ? [log.length - 1] : [],
      },
    ],
  };
}

// Preset C: one cache node, c2, with room for three keys, on a ring of three cache nodes.
const cacheNodes: RingNode[] = [
  { id: "c1", label: "c1", position: 0 },
  { id: "c2", label: "c2", position: 120 },
  { id: "c3", label: "c3", position: 240 },
];
const keyPositions: Record<string, number> = {
  fox: 60,
  ant: 70,
  bee: 95,
  elk: 110,
  cow: 180,
  dog: 300,
};

/** The ring with the keys cached right now: c2's keys, plus cow on c3 and dog on c1. */
function cacheRing(onC2: string[]) {
  return ring(cacheNodes, [
    { key: "dog", position: keyPositions.dog ?? 0, node: "c1" },
    ...onC2.map((key) => ({ key, position: keyPositions[key] ?? 0, node: "c2" })),
    { key: "cow", position: keyPositions.cow ?? 0, node: "c3" },
  ]);
}

/** c2's hash map and its recency list, most recently used first. */
function lru(list: string[], highlight: string[] = []) {
  return {
    type: "mapping" as const,
    tables: [
      {
        kind: "dict" as const,
        name: "c2 hash map: key to list node",
        entries: [...list].sort().map((key) => [key, `node holding ${key}`] as [string, string]),
        highlight,
      },
      {
        kind: "table" as const,
        name: "c2 recency list, most recent first",
        columns: ["position", "key"],
        rows: list.map((key, i) => [
          i === 0 ? "head" : i === list.length - 1 ? "tail" : "middle",
          key,
        ]),
        highlight: highlight.map((key) => list.indexOf(key)).filter((i) => i >= 0),
      },
    ],
  };
}

export default {
  id: "system-design.infrastructure-components.rate-limiter-and-distributed-cache",
  code: "SD-M6.1",
  track: "system-design",
  tier: "master",
  subtier: 3,
  pattern: "Infrastructure Components",
  name: "Redis, Rate Limiters and Caches",
  summary:
    "Build the components that most designs borrow from Redis: the right structure for each key, a lock that expires, a rate limiter whose counters every server shares, and a cache that evicts the least recently used key and spreads over nodes on a ring, knowing what each loses when a node fails.",
  buildsOn: [
    "system-design.core-concepts.caching",
    "system-design.core-concepts.sharding",
    "system-design.correctness-patterns.dealing-with-contention",
  ],
  followedBy: [
    "system-design.hard-designs-led-by-one-pattern.dispatch-and-geo-at-scale",
    "system-design.hard-designs-led-by-one-pattern.crawl-and-pipeline-systems",
  ],

  triggers: ["design a rate limiter", "design a cache", "leaderboard", "limit per user", "lock"],

  primer: {
    body: [
      {
        kind: "text",
        text: "Redis keeps every key in memory and runs commands one at a time on one thread. Pick each type from the reads you need: a string, which can be a counter; a hash of fields; a sorted set, ordered by score; or a stream, a log each reader consumes at its own position.",
      },
      {
        kind: "text",
        text: "Because commands never interleave, one command or script is atomic without a lock. What a crash or failover costs is for your notes.",
      },
      {
        kind: "text",
        text: "A lock is a key set only if absent, holding a random token, with an expiry so that a dead holder cannot block everyone. Release it only while it holds your token. Whether the expiry makes it safe is yours to judge.",
      },
      {
        kind: "text",
        text: "A rate limiter counts requests per client in a shared store. A fixed window counts per calendar minute, a sliding window the last minute, and a token bucket refills steadily up to a cap and spends a token per request: a bucket of 8 earning 3 a second takes a burst of 8, then 3 a second. With the store down, it fails open or closed.",
      },
      {
        kind: "text",
        text: "An LRU cache pairs a hash map, to find a key, with a list in order of use, to find the oldest. Consistent hashing spreads keys so that a new node takes only one arc.",
      },
    ],
    links: [
      {
        title: "Redis Deep Dive for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/deep-dives/redis",
      },
      {
        title: "API Gateway Deep Dive for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/deep-dives/api-gateway",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "structures",
        title: "Redis structures",
        statement: "Match Redis data structures to uses: strings, hashes, sorted sets and streams.",
        opening:
          '"A quiz app shows the 18 fastest finishers this hour, and keeps a log of every answer that two services read at their own pace. Which Redis structure would you use for each, and why?"',
        level4:
          '"The fastest finishers are a sorted set with the finishing time as the score: ZRANGE from 0 to 17 in ascending order reads them in about log n plus the 18 returned, and ZADD with LT keeps only a player\'s best time. A hash or a list would need a sort on every read. The answer log is a stream: each service reads it through its own consumer group and acknowledges what it has handled, so neither takes entries from the other, and I cap its length. A list would not do for the log, because popping an entry removes it for every reader. The edge case is ties on the board: equal scores are ordered by member name, so I fold a tiebreaker into the score if the order matters. Anything I cannot lose, such as the answers themselves, also goes to the database."',
        belowLevel4:
          "The player stores everything as JSON strings, sorts on every read, or uses a list or pub/sub where several readers each need every entry.",
      },
      {
        id: "single-thread",
        title: "One thread, in memory",
        statement:
          "Explain what in-memory, single-threaded execution gives, and what is lost if a node fails.",
        opening:
          '"A Redis node holding 37 million keys keeps the stock counts for a flash sale. What does its single thread give you, and what happens to the counts if the node dies?"',
        level4:
          '"Commands run one after another, so DECR on a stock key is atomic with no lock, and a short script that checks the count and decrements only above zero cannot be interleaved either. Memory makes each command take microseconds. The same thread means one slow command, such as KEYS over 37 million keys or a huge range, stalls every client, so I use SCAN and bounded ranges, and I scale by splitting keys across nodes rather than by adding cores. Failure is the other side: with no persistence a crash loses everything; a snapshot loses what came after it; an append-only file flushed every second loses about a second; and a promoted asynchronous replica loses whatever it had not received, including writes the client was told had succeeded. For stock that money depends on, I keep the truth in the database with a conditional update and use the Redis count as a fast gate I can rebuild. Rate-limit counters I would happily lose."',
        belowLevel4:
          "The player calls Redis durable because it has replicas, or uses GET then SET for a counter.",
        followUps: [
          {
            when: "The player says the replica has every write.",
            ask: '"Replication is asynchronous. The primary acknowledged a write 50 ms before it died. Where is that write?"',
          },
        ],
      },
      {
        id: "lock-expiry",
        title: "Locks with an expiry",
        statement: "Build a lock with an expiry and state when it is unsafe.",
        opening:
          '"Two copies of a payroll export must never run at once, and an export takes about 90 seconds. Build the lock in Redis, and tell me when it can still let both run."',
        level4:
          '"I take it with SET on a key named for the job, a random token as the value, NX so it is set only if absent, and an expiry well above the slow case, say 5 minutes, renewed by the holder every minute while it runs. I release it with a script that deletes the key only if it still holds my token, so I never delete a lock someone else took after mine expired. The expiry is why a crashed holder cannot block the job for ever, and it is also the hole: if the holder pauses for longer than the expiry, in a long garbage collection or a stalled call, another copy takes the lock and both export. Renewal does not help, because the pause stops the renewal too, and a failover to a replica that never received the lock does the same. So the lock saves work; for correctness the target checks a fencing token, a number that grows with each grant, and refuses a lower one, or the export is idempotent, keyed by the pay period. If the export writes to one database, a unique key on the pay period may do the job without Redis at all."',
        belowLevel4:
          "The player sets a lock with no expiry, releases it with a plain DEL, or says the expiry makes the lock safe.",
        followUps: [
          {
            when: "The player says the expiry makes the lock safe.",
            ask: '"The holder stops for six minutes, then writes. What stops that write?"',
          },
        ],
      },
      {
        id: "limiter-algorithms",
        title: "Limiter algorithms",
        statement:
          "Compare fixed window, sliding window and token bucket, and keep counters in a shared store with atomic updates.",
        opening:
          '"Limit each API key to 45 requests per 15 seconds across 19 gateway servers. Which algorithm, and how do the servers share the count?"',
        level4:
          '"A fixed window is one counter per key per window, cheap and simple, but a client can send 45 at the end of one window and 45 at the start of the next, 90 in a moment. A sliding log keeps every timestamp in a sorted set and is exact, but stores up to 45 entries per key. A sliding window counter weights the previous window\'s count by how much of it still overlaps, close enough with two counters. A token bucket of 45 refilling 3 a second gives the same average and an explicit burst, and is what I would choose, stored as a hash of the token count and the last refill time. The 19 servers cannot each count on their own, because round robin would let one key through up to 19 times the limit, so every check runs in one shared Redis as a single script that refills, decides and writes back, which the single thread makes atomic. I would shard keys over Redis nodes by API key if one node could not keep up, and give each key an expiry of the time to refill fully, 15 seconds, so idle keys vanish."',
        belowLevel4:
          "The player counts on each server, uses GET then SET on a shared counter, or cannot say what a fixed window lets through at its edge.",
        followUps: [
          {
            when: "The player picks a fixed window.",
            ask: '"A client sends 45 requests one second before the window ends and 45 one second after. How many get through?"',
          },
        ],
      },
      {
        id: "fail-open-closed",
        title: "Fail open or closed",
        statement: "Choose between failing open and failing closed.",
        opening:
          '"Your limiter on a coupon endpoint, two redemptions per customer a day, cannot reach its store for three minutes. Do you fail open or closed?"',
        level4:
          '"It depends on what the limit protects, so I weigh what one extra request costs against one refused. Here the limit protects money: a script could redeem thousands of coupons in three minutes, so I fail closed for redemptions with a clear try-again message, while browsing coupons stays open. If the business says lost sales hurt more than leakage, a middle path is a limit kept in each server\'s memory, the allowance split across servers, which is rough but bounded. For a limiter that only protects capacity, such as a public read API, I would fail open, because a broken limiter should not cause the outage it exists to prevent. Either way the call to the store gets a short timeout, say 20 ms, so a slow store does not stall every request, a circuit breaker stops us trying for a few seconds, and an alert fires, because a silent fail-open can run for days. And the redemption itself is a conditional write in the database, which the limiter only backs up."',
        belowLevel4:
          "The player gives one answer for every limiter, or forgets that a slow store needs a timeout before either choice applies.",
      },
      {
        id: "lru-ring",
        title: "LRU cache on a ring",
        statement:
          "Build a cache from a hash map and a recency list, and distribute it with consistent hashing.",
        opening:
          '"A cache spreads its keys over 17 nodes, and each node holds at most 7,000 entries. A client stores a new key, and its node is full. Follow the key from the client to its place in the node, and say what makes each step quick."',
        level4:
          '"The client hashes the key onto a ring where every node owns many virtual points, and the next point clockwise names the node, so no central lookup is needed. Inside the node, a hash map leads from each key to its node in a doubly linked list kept in order of use. The node is full at 7,000 entries, so it takes the tail of the list, the least recently used, unlinks it and deletes it from the map, then adds the new entry at the head and to the map. Each of those steps changes a few pointers, so none of them slows down as the node fills. The map alone would need a scan of all 7,000 to find the oldest, and the list alone a walk to find a key. I use a ring because an eighteenth node then takes about an eighteenth of the keys, where moving from hash mod 17 to mod 18 would move about seventeen keys in eighteen and send most reads to the database at once. The edge case is a hot key, which one node serves whatever the ring does, so I would copy it to several nodes or cache it in each app server for a few seconds."',
        belowLevel4:
          "The player describes LRU without the structures that make it constant time, or spreads keys with hash mod N.",
      },
    ],
  },

  drills: [
    {
      id: "leaderboard-commands",
      type: "trace",
      title: "A weekly board in a sorted set",
      subskills: ["structures"],
      prompt: [
        "A puzzle game keeps this week's board in the sorted set `board:wk31`, which starts empty. ZADD replies with the number of members it added, not the number it updated. Ranks count from 0.",
        "Run the commands in order, and give each reply and why. Write a number on its own.",
      ],
      table: {
        promptLabel: "Command",
        columns: [
          { id: "reply", label: "Reply", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`ZADD board:wk31 340 nadia 290 omar 410 pia`",
            cells: { reply: "3", why: "Three new members." },
            calc: { reply: "1 + 1 + 1" },
          },
          {
            prompt: "`ZADD board:wk31 290 quinn`",
            cells: { reply: "1", why: "One new member." },
            calc: { reply: "1" },
          },
          {
            prompt: "`ZINCRBY board:wk31 75 omar`",
            cells: {
              reply: "365",
              why: "It adds 75 to omar's 290 and replies with the new score.",
            },
            calc: { reply: "290 + 75" },
          },
          {
            prompt: "`ZADD board:wk31 380 nadia`",
            cells: {
              reply: "0",
              why: "nadia is already a member, so her score is set to 380 and nobody is added.",
            },
            calc: { reply: "0" },
          },
          {
            prompt:
              "`ZREVRANGE board:wk31 0 2 WITHSCORES` (write each entry as `name score`, separated by commas)",
            cells: {
              reply: "pia 410, nadia 380, omar 365",
              why: "Highest score first, from rank 0 to rank 2 inclusive.",
            },
            calc: { reply: ["410", "380", "290 + 75"] },
          },
          {
            prompt: "`ZREVRANK board:wk31 quinn`",
            cells: { reply: "3", why: "Rank 0 is the top, and quinn is last of four." },
            calc: { reply: "4 - 1" },
          },
          {
            prompt: "`ZADD board:wk31 GT 300 pia`",
            cells: {
              reply: "0",
              why: "GT only ever raises a score, so pia keeps 410, and nobody is added.",
            },
            calc: { reply: "0" },
          },
          {
            prompt:
              "`ZADD board:wk31 290 rosa`, then `ZREVRANGE board:wk31 3 4` (give the second reply)",
            cells: {
              reply: "rosa, quinn",
              why: "rosa and quinn tie at 290. Equal scores are ordered by member name, and ZREVRANGE reverses that too, so rosa comes first.",
            },
          },
          {
            prompt: "`ZREMRANGEBYRANK board:wk31 0 -5`",
            cells: {
              reply: "1",
              why: "This command counts ranks from the lowest score, and -5 is the fifth from the top, so it removes everyone below the top four. Only quinn goes.",
            },
            calc: { reply: "5 - 4" },
          },
          {
            prompt: "`ZCARD board:wk31`",
            cells: { reply: "4", why: "Five members, less the one removed." },
            calc: { reply: "5 - 1" },
          },
        ],
      },
    },
    {
      id: "which-structure",
      type: "predict",
      title: "A structure for each need",
      subskills: ["structures"],
      prompt: ["For each need, choose the Redis structure that fits best and say why."],
      table: {
        promptLabel: "Need",
        columns: [
          {
            id: "structure",
            label: "Structure",
            marking: "choice",
            options: ["String", "Hash", "Sorted set", "Stream"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A count of views per article, raised on every view.",
            cells: {
              structure: "String",
              why: "A string holding a number is a counter, and INCR raises it atomically.",
            },
          },
          {
            prompt: "A user's profile, where one field such as the city changes at a time.",
            cells: {
              structure: "Hash",
              why: "Each field is read and written on its own, without rewriting a whole blob.",
            },
          },
          {
            prompt: "The 50 best-rated recipes, re-ranked after every vote.",
            cells: {
              structure: "Sorted set",
              why: "Members stay ordered by score, so a vote is one update in about log n and the top 50 is one range read.",
            },
          },
          {
            prompt:
              "Order events that billing, email and analytics each read at their own pace, where a new reader can start from an hour ago.",
            cells: {
              structure: "Stream",
              why: "Entries stay after they are read, each consumer group keeps its own position, and a reader can start from any ID.",
            },
          },
          {
            prompt:
              "The times of one client's requests in the last minute, for a sliding-window limiter.",
            cells: {
              structure: "Sorted set",
              why: "Score each request by its time; removing scores older than a minute and counting the rest are both range operations.",
            },
          },
          {
            prompt:
              "A login session read and written whole as one small blob, gone after 30 minutes idle.",
            cells: {
              structure: "String",
              why: "Read and written whole, so a string, with an expiry reset on each read.",
            },
            accept: { structure: ["Hash"] },
          },
          {
            prompt:
              "A token bucket's two numbers per API key: tokens left and the last refill time.",
            cells: {
              structure: "Hash",
              why: "Two named fields of one key, read and written together in one script.",
            },
          },
        ],
      },
    },
    {
      id: "one-thread",
      type: "predict",
      title: "Two servers on one thread",
      subskills: ["single-thread"],
      prompt: [
        "One Redis node runs every command, and every script, to the end before it starts the next. The key `seats:f1` holds 5 at the start of a row unless the row says otherwise, and app servers S1 and S2 each want to take one seat at the same moment.",
        "Answer each row's question, and say why.",
      ],
      table: {
        promptLabel: "Case",
        columns: [
          { id: "result", label: "Answer", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Each sends `DECR seats:f1`. What does the key hold afterwards?",
            cells: {
              result: "3",
              why: "Each DECR reads, subtracts and writes as one step, so neither can see the other half done.",
            },
            calc: { result: "5 - 1 - 1" },
          },
          {
            prompt:
              "Each sends `GET seats:f1`, then `SET seats:f1` to the value minus one. Both GETs run before either SET. What does the key hold afterwards?",
            cells: {
              result: "4",
              why: "Each command is atomic, but the pair is not. Both read 5 and both write 4, so one sale is lost.",
            },
            calc: { result: "5 - 1" },
          },
          {
            prompt:
              "The key holds 1. Each sends one script that reads the value and decrements it only if it is above 0. What does each server find out?",
            cells: {
              result: "One gets the seat, and the other is told there are none left.",
              why: "A script runs as one unit, so the check and the change cannot be split. The second script to run finds 0.",
            },
            calc: { why: "1 - 1" },
          },
          {
            prompt:
              "Requests arrive at 25,000 a second when an admin runs `KEYS *` over 30 million keys, which takes 4 s. How many requests arrive in that time, and what happens to them?",
            cells: {
              result: "100,000, and each waits up to 4 s.",
              why: "Nothing else runs until KEYS finishes.",
            },
            calc: { result: ["25_000 * 4", "4"] },
          },
          {
            prompt:
              "The node's one busy core is at 100 percent, and the node is moved to a machine with 16 cores of the same speed. How much more can it serve?",
            cells: {
              result: "Little more.",
              why: "Commands still run on one thread, so the other cores cannot run them.",
            },
          },
        ],
      },
      markingNotes: [
        "`SCAN` lists the same keys as `KEYS` in small batches, and other commands run between the batches.",
        "Recent versions can use extra threads to read from and write to the network, which gains a little. To grow further, split the keys over more nodes.",
      ],
    },
    {
      id: "crash-loses",
      type: "predict",
      title: "What a crash costs",
      subskills: ["single-thread"],
      prompt: [
        "A Redis node holds three kinds of key: rate-limit counters for the current minute, login sessions, and a weekly leaderboard whose scores are also stored in the main database. Writes arrive at 2,000 a second.",
        "The node crashes 47 s after its last snapshot, and restarts from what is on its own disk unless a row says otherwise.",
        "For each setup, give the writes lost and what users notice.",
      ],
      table: {
        promptLabel: "Setup",
        columns: [
          { id: "lost", label: "Writes lost", marking: "judged" },
          { id: "notice", label: "What users notice", marking: "judged" },
        ],
        rows: [
          {
            prompt: "No persistence and no replica",
            cells: {
              lost: "All of them: every key is gone.",
              notice:
                "Every client gets a fresh rate-limit allowance, every user is logged out, and the leaderboard is empty until it is rebuilt from the database.",
            },
          },
          {
            prompt: "A snapshot to disk every 5 minutes",
            cells: {
              lost: "About 94,000: everything in the last 47 s.",
              notice:
                "Sessions started in the last 47 s are gone, and recent scores are missing from the board until they are replayed from the database.",
            },
            calc: { lost: ["47 * 2_000", "47"] },
          },
          {
            prompt: "An append-only file, flushed to disk once a second",
            cells: {
              lost: "About 2,000: roughly the last second.",
              notice: "Almost nothing. A handful of users may need to log in again.",
            },
            calc: { lost: "1 * 2_000" },
          },
          {
            prompt:
              "An append-only file, flushed to disk before each write is acknowledged. Say what users notice on an ordinary day too.",
            cells: {
              lost: "None that were acknowledged.",
              notice:
                "Nothing from the crash. On an ordinary day every write waits for the disk, so writes are slower.",
            },
          },
          {
            prompt:
              "No persistence, and a replica 150 ms behind the primary is promoted when it crashes",
            cells: {
              lost: "About 300: the last 150 ms.",
              notice: "Little. A few people who had only just logged in must do it again.",
            },
            calc: { lost: "0.15 * 2_000" },
          },
        ],
      },
      markingNotes: [
        "A replica receives writes after the client has been told they succeeded, so those last writes were reported as done and are lost all the same.",
      ],
    },
    {
      id: "lock-commands",
      type: "trace",
      title: "Two workers and one statement lock",
      subskills: ["lock-expiry"],
      prompt: [
        "Workers W1 and W2 build the monthly statement for account 5512. Before starting, a worker runs `SET lock:stmt:5512 <token> NX PX 8000`, which sets the key only if it is absent, with an expiry of 8 s, and replies `OK` or `nil`. Each attempt uses a fresh random token.",
        "To release, a worker runs a script that deletes the key only if it still holds that worker's token, replying 1 if it deleted and 0 if not. A plain `DEL` replies with the number of keys it deleted. Times are in seconds.",
        "For each command, give the reply, and then which token holds the lock and until when.",
      ],
      table: {
        promptLabel: "Command",
        columns: [
          { id: "reply", label: "Reply", marking: "exact" },
          { id: "lock", label: "Lock afterwards: which token, until when", marking: "judged" },
        ],
        rows: [
          {
            prompt: "t = 0: W1 sets with token a1",
            cells: { reply: "OK", lock: "a1, until t = 8." },
            calc: { lock: "0 + 8" },
          },
          {
            prompt: "t = 1: W2 sets with token b1",
            cells: { reply: "nil", lock: "Still a1, until t = 8." },
            accept: { reply: ["(nil)", "null"] },
            calc: { lock: "0 + 8" },
          },
          {
            prompt: "t = 3: W1 finishes and releases with a1",
            cells: { reply: "1", lock: "None: the lock is free." },
            calc: { reply: "1" },
          },
          {
            prompt: "t = 3.5: W2 sets with token b2",
            cells: { reply: "OK", lock: "b2, until t = 11.5." },
            calc: { lock: "3.5 + 8" },
          },
          {
            prompt: "t = 12: W2 is stuck in a slow call, and W1 sets with token a2",
            cells: {
              reply: "OK",
              lock: "a2, until t = 20. b2 expired at 11.5.",
            },
            calc: { lock: ["12 + 8", "3.5 + 8"] },
          },
          {
            prompt: "t = 13: W2 finishes and releases with b2",
            cells: {
              reply: "0",
              lock: "Still a2, until t = 20.",
            },
            calc: { reply: "0", lock: "12 + 8" },
          },
          {
            prompt:
              "t = 13, if W2 had released with a plain `DEL` instead. Say too what could go wrong next.",
            cells: {
              reply: "1",
              lock: "None, although W1 is still working, so a third worker could take the lock and work at the same time.",
            },
            calc: { reply: "1" },
          },
          {
            prompt:
              "t = 15, after W2's release with b2: W1 asks `PTTL lock:stmt:5512`, the milliseconds left",
            cells: { reply: "5000", lock: "Still a2, until t = 20." },
            calc: { reply: "(12 + 8 - 15) * 1_000", lock: "12 + 8" },
          },
        ],
      },
    },
    {
      id: "paused-holder",
      type: "predict",
      title: "A refund job on two machines",
      subskills: ["lock-expiry"],
      prompt: [
        "A ferry operator's job sends today's pending refunds and marks each one sent. It runs on two machines, M1 and M2, and must not run on both at once; a run that starts after another has finished finds nothing left. A run takes 4 s of work.",
        "Before running, a machine takes a Redis lock with an expiry of 10 s, and gets a fencing token from INCR on a counter. M1 takes the lock at t = 0 s with token 77. M2 tries at t = 0.5, 1.5, 2.5 s and so on, and would get token 78.",
        "Nothing checks tokens unless a row says so. For each case, give the outcome for the refunds, and say what happens.",
      ],
      table: {
        promptLabel: "Case",
        columns: [
          {
            id: "outcome",
            label: "Outcome",
            marking: "choice",
            options: ["Each sent once", "Some sent twice", "Some left unsent"],
          },
          { id: "what", label: "What happens", marking: "judged" },
        ],
        rows: [
          {
            prompt: "M1 pauses for 5 s at t = 1, then finishes.",
            cells: {
              outcome: "Each sent once",
              what: "M1 finishes at t = 9, before the lock expires at 10, and releases it. M2 gets the lock at 9.5 and finds nothing left.",
            },
            calc: { what: ["4 + 5", "0 + 10", "9 + 0.5"] },
          },
          {
            prompt: "M1 pauses for 14 s at t = 1.",
            cells: {
              outcome: "Some sent twice",
              what: "The lock expires at t = 10, and M2 takes it at 10.5 and sends the refunds. M1 wakes at t = 15, still sure it holds the lock, and sends the refunds it read before the pause a second time.",
            },
            calc: { what: ["0 + 10", "10 + 0.5", "1 + 14"] },
          },
          {
            prompt:
              "The same 14 s pause, and the payments service refuses a token lower than the highest it has accepted.",
            cells: {
              outcome: "Each sent once",
              what: "M2's refunds carry 78. M1's, sent at t = 15 with 77, are refused.",
            },
            calc: { what: "1 + 14" },
          },
          {
            prompt:
              "The same pause, but M1 checks with GET that the lock still holds its token just before sending, and the pause falls between the check and the send.",
            cells: {
              outcome: "Some sent twice",
              what: "The check passed before the pause. By the time M1 sends, the lock has expired and M2 has sent the same refunds.",
            },
          },
          {
            prompt: "M1 renews the expiry every 3 s while it works, and pauses for 14 s at t = 1.",
            cells: {
              outcome: "Some sent twice",
              what: "The renewal runs in the paused process, so the first one, due at t = 3, never happens, and the lock still expires at 10.",
            },
            calc: { what: ["0 + 3", "0 + 10"] },
          },
          {
            prompt:
              "The lock has no expiry, and M1's machine loses power at t = 2, half way through the refunds. It does not come back.",
            cells: {
              outcome: "Some left unsent",
              what: "The key stays for ever, so M2 never gets the lock, and the rest of the refunds wait until someone deletes the key by hand.",
            },
          },
          {
            prompt:
              "The Redis primary fails at t = 2, and the replica promoted in its place had not received M1's lock.",
            cells: {
              outcome: "Some sent twice",
              what: "M2 takes the lock at t = 2.5 while M1 works until t = 4, so both send refunds at once.",
            },
            calc: { what: ["2 + 0.5", "0 + 4"] },
          },
        ],
      },
    },
    {
      id: "window-boundary",
      type: "predict",
      title: "Two bursts either side of a minute",
      subskills: ["limiter-algorithms"],
      prompt: [
        "The limit is 100 requests a minute per API key, and fixed windows start on the minute. A client that sent nothing earlier sends 100 requests at 12:00:59.6, then 100 more at 12:01:00.3. Each burst counts as one instant.",
        "For each limiter, give how many of the 200 requests are allowed, and how you get that number.",
      ],
      table: {
        promptLabel: "Limiter",
        columns: [
          { id: "allowed", label: "Allowed", marking: "exact" },
          { id: "why", label: "How you get it", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Fixed window: one counter per calendar minute",
            cells: {
              allowed: "200",
              why: "Each minute has its own counter. The first burst fills the one for 12:00, and the second finds the one for 12:01 at zero.",
            },
            calc: { allowed: "100 + 100" },
          },
          {
            prompt: "Sliding log: the time of every allowed request in the last 60 s",
            cells: {
              allowed: "100",
              why: "At 12:01:00.3 the last 60 s still hold all 100 from the first burst, so the whole second burst is refused.",
            },
            calc: { allowed: "100 + 0", why: "100" },
          },
          {
            prompt:
              "Sliding window counter: allow while the previous minute's count, times the share of the last 60 s that lies in the previous minute, plus this minute's count, is below 100",
            cells: {
              allowed: "101",
              why: "59.7 of the last 60 s lie in the previous minute, so the estimate starts at 99.5. That is below 100, so one request is allowed, and then 100.5 is not.",
            },
            calc: {
              allowed: "100 + 1",
              why: [
                "round(60 - 0.3, 1)",
                "round(100 * (60 - 0.3) / 60, 1)",
                "round(100 * (60 - 0.3) / 60 + 1, 1)",
              ],
            },
          },
          {
            prompt: "Token bucket: capacity 100, 100 tokens a minute, full before the first burst",
            cells: {
              allowed: "101",
              why: "The first burst empties it. In 0.7 s it earns 1.17 tokens, enough for one more request.",
            },
            calc: {
              allowed: "100 + 1",
              why: ["round(60.3 - 59.6, 1)", "round(0.7 * 100 / 60, 2)"],
            },
          },
          {
            prompt: "Token bucket: capacity 20, the same rate, full before the first burst",
            cells: {
              allowed: "21",
              why: "20 of the first burst pass and empty it, then the 1.17 tokens earned allow one of the second.",
            },
            calc: {
              allowed: "20 + 1",
              why: ["20", "round(0.7 * 100 / 60, 2)"],
            },
          },
        ],
      },
    },
    {
      id: "token-bucket",
      type: "trace",
      title: "Twelve requests through a token bucket",
      subskills: ["limiter-algorithms"],
      prompt: [
        "A token bucket holds at most 4 tokens and earns 2 tokens a second, added continuously. It is full at t = 0 s.",
        "On each request it first adds the tokens earned since the last request, up to the cap, then allows the request if at least 1 token is there and spends it. A refused request spends nothing.",
        "For each request, give the verdict and the tokens left after it.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          {
            id: "verdict",
            label: "Verdict",
            marking: "choice",
            options: ["Allowed", "Refused"],
          },
          { id: "after", label: "Tokens after", marking: "exact" },
        ],
        rows: [
          {
            prompt: "1 at t = 0 s",
            cells: { verdict: "Allowed", after: "3" },
            calc: { after: "4 - 1" },
          },
          {
            prompt: "2 at t = 0.1 s",
            cells: { verdict: "Allowed", after: "2.2" },
            calc: { after: "round(min(4, 3 + 0.1 * 2) - 1, 2)" },
          },
          {
            prompt: "3 at t = 0.2 s",
            cells: { verdict: "Allowed", after: "1.4" },
            calc: { after: "round(min(4, 2.2 + 0.1 * 2) - 1, 2)" },
          },
          {
            prompt: "4 at t = 0.3 s",
            cells: { verdict: "Allowed", after: "0.6" },
            calc: { after: "round(min(4, 1.4 + 0.1 * 2) - 1, 2)" },
          },
          {
            prompt: "5 at t = 0.4 s",
            cells: { verdict: "Refused", after: "0.8" },
            calc: { after: "round(min(4, 0.6 + 0.1 * 2), 2)" },
          },
          {
            prompt: "6 at t = 0.6 s",
            cells: { verdict: "Allowed", after: "0.2" },
            calc: { after: "round(min(4, 0.8 + 0.2 * 2) - 1, 2)" },
          },
          {
            prompt: "7 at t = 1.0 s",
            cells: { verdict: "Allowed", after: "0" },
            calc: { after: "round(min(4, 0.2 + 0.4 * 2) - 1, 2)" },
          },
          {
            prompt: "8 at t = 1.1 s",
            cells: { verdict: "Refused", after: "0.2" },
            calc: { after: "round(min(4, 0 + 0.1 * 2), 2)" },
          },
          {
            prompt: "9 at t = 1.2 s",
            cells: { verdict: "Refused", after: "0.4" },
            calc: { after: "round(min(4, 0.2 + 0.1 * 2), 2)" },
          },
          {
            prompt: "10 at t = 2.9 s",
            cells: { verdict: "Allowed", after: "2.8" },
            calc: { after: "round(min(4, 0.4 + 1.7 * 2) - 1, 2)" },
          },
          {
            prompt: "11 at t = 3.0 s",
            cells: { verdict: "Allowed", after: "2" },
            calc: { after: "round(min(4, 2.8 + 0.1 * 2) - 1, 2)" },
          },
          {
            prompt: "12 at t = 3.05 s",
            cells: { verdict: "Allowed", after: "1.1" },
            calc: { after: "round(min(4, 2 + 0.05 * 2) - 1, 2)" },
          },
        ],
      },
    },
    {
      id: "refill-rule",
      type: "implement",
      title: "The token refill rule",
      subskills: ["limiter-algorithms"],
      prompt: [
        "A token bucket lives in Redis as a hash per API key, with the fields `tokens` and `ts`, the time of the last refill in seconds. Its capacity is C tokens and it earns r tokens a second. Many app servers check the same key.",
        "Write each part of the rule, then apply it to the last three rows, where C = 6 and r = 0.5. In those rows give the tokens available, the verdict and what is stored.",
      ],
      answer: {
        promptLabel: "Part",
        columns: [{ id: "answer", label: "Answer", marking: "judged" }],
        rows: [
          {
            prompt: "Tokens earned when a request arrives at time `now`",
            cells: { answer: "`(now - ts) * r`" },
          },
          {
            prompt: "Tokens available",
            cells: { answer: "`min(C, tokens + (now - ts) * r)`" },
          },
          {
            prompt: "The decision, and what it does to the tokens",
            cells: {
              answer:
                "If at least 1 token is available, allow and subtract 1; otherwise refuse and keep the amount.",
            },
          },
          {
            prompt: "What is written back, when a request is allowed and when it is refused",
            cells: { answer: "In both cases, the new token count and `ts = now`." },
          },
          {
            prompt: "How it stays correct when two servers check at once",
            cells: {
              answer:
                "Read, decide and write in one script on the store, so two servers cannot both read the last token and both allow.",
            },
          },
          {
            prompt: "Whose clock gives `now`, and why",
            cells: {
              answer:
                "One clock for every server, such as the store's, so a server whose clock runs ahead cannot earn tokens that were never due.",
            },
          },
          {
            prompt:
              "How long the key of a client that stops calling is kept, and what a missing key means",
            cells: {
              answer:
                "An expiry of C / r seconds, the time to refill fully. A missing key is a full bucket.",
            },
          },
          {
            prompt: "Stored 1.5 tokens at ts = 40; a request at 43",
            cells: { answer: "3 available, allowed, and 2 stored with ts = 43." },
            calc: { answer: ["min(6, 1.5 + (43 - 40) * 0.5)", "3 - 1"] },
          },
          {
            prompt: "Stored 0.25 tokens at ts = 50; a request at 51",
            cells: { answer: "0.75 available, refused, and 0.75 stored with ts = 51." },
            calc: { answer: "min(6, 0.25 + (51 - 50) * 0.5)" },
          },
          {
            prompt: "Stored 2 tokens at ts = 10; a request at 100",
            cells: { answer: "6 available, allowed, and 5 stored with ts = 100." },
            calc: { answer: ["min(6, 2 + (100 - 10) * 0.5)", "6 - 1"] },
          },
        ],
      },
      markingNotes: [
        "Adding r tokens per request, instead of per second elapsed, would let a busy client earn tokens by sending more.",
        "Without the cap, an idle client would save up an unlimited burst.",
        "`ts` moves on a refusal too, because the tokens earned up to `now` are already counted in `tokens`.",
        "A GET, a decision in the app and a SET are three round trips that two servers can interleave. A transaction that fails when the value has changed is as good as a script.",
        "Any expiry of at least C / r seconds is right, because the bucket is full by then.",
      ],
    },
    {
      id: "shared-counters",
      type: "trace",
      title: "Twenty-four requests across four servers",
      subskills: ["limiter-algorithms"],
      prompt: [
        "An API runs on 4 servers behind a round-robin balancer, so a client's requests go to the servers in turn unless a row says otherwise. The limit is 10 requests per API key per calendar minute.",
        "One client sends 24 requests within one minute. For each setup, give how many of them are allowed, unless the row asks about another minute, and how you get that number.",
      ],
      table: {
        promptLabel: "Setup",
        columns: [
          { id: "allowed", label: "Allowed", marking: "exact" },
          { id: "why", label: "How you get it", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Each server counts in its own memory and allows up to 10.",
            cells: {
              allowed: "24",
              why: "Each server sees only 6 of the 24, never reaching 10.",
            },
            calc: { allowed: "4 * 6", why: "24 / 4" },
          },
          {
            prompt:
              "Each server counts in its own memory and allows up to 3, a quarter of 10 rounded up.",
            cells: {
              allowed: "12",
              why: "Each of the 4 servers sees 6 and allows 3.",
            },
            calc: { allowed: "3 * 4", why: "24 / 4" },
          },
          {
            prompt: "The same local limit of 3, but the balancer pins each client to one server.",
            cells: {
              allowed: "3",
              why: "All 24 reach one server, which stops at 3.",
            },
            calc: { allowed: "3" },
          },
          {
            prompt: "One shared Redis counter: `INCR`, then allow if the result is at most 10.",
            cells: {
              allowed: "10",
              why: "Each INCR is atomic, so the 24 replies run from 1 to 24 with no gaps or repeats, and the first 10 pass.",
            },
            calc: { allowed: "10" },
          },
          {
            prompt:
              "One shared counter, but each server runs `GET` and then `SET` to the value plus one, allowing if the value read was below 10. Requests arrive in groups of four, one per server, and all four GETs of a group run before any of its SETs.",
            cells: {
              allowed: "24",
              why: "Each group of 4 reads the same value and writes the same value plus one, so the counter rises by 1 per group and only reaches 6.",
            },
            calc: { allowed: "24", why: ["4", "1", "24 / 4"] },
          },
          {
            prompt:
              "`INCR`, and when it replies 1, a separate `EXPIRE` of 60 s on the key `rl:{key}`, which has no minute in its name. The server crashes between the two commands on the client's first request. The client sends 24 more requests in the next minute: how many of those are allowed?",
            cells: {
              allowed: "0",
              why: "No later INCR replies 1, so the key never gets an expiry. It still holds the count from the minute before, already past 10.",
            },
            calc: { allowed: "0" },
          },
        ],
      },
      markingNotes: [
        "Setting the expiry in the same script as the INCR, or putting the minute in the key's name, keeps one crash from locking a client out.",
      ],
    },
    {
      id: "fail-open-closed",
      type: "predict",
      title: "When the limiter's store is down",
      subskills: ["fail-open-closed"],
      prompt: [
        "Each limiter below keeps its counters in one Redis node, and that node is unreachable for 4 minutes. Every app server could keep a counter in its own memory meanwhile, and the balancer spreads requests evenly over the servers.",
        "For each limiter, choose what it does while the store is down. A local limit is one more thing to build and test, so choose it only where open and closed would both do real harm. Say why, with a number where the row lets you work one out.",
      ],
      table: {
        promptLabel: "Limiter",
        columns: [
          {
            id: "choice",
            label: "While the store is down",
            marking: "choice",
            options: ["Open", "Closed", "Local limit per server"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A public product-catalogue API: 600 calls a minute per key, there mainly to slow scrapers.",
            cells: {
              choice: "Open",
              why: "Refusing everyone would be an outage caused by the limiter itself. Four minutes of extra scraping costs little.",
            },
          },
          {
            prompt:
              "Login: 5 attempts per account per 15 minutes, against password guessing. An attacker can send 50 attempts a second. People who are already logged in are not affected.",
            cells: {
              choice: "Closed",
              why: "Open would allow 12,000 guesses at one account in 4 minutes. Closed only makes people who are logging in wait.",
            },
            calc: { why: "50 * 4 * 60" },
          },
          {
            prompt:
              "Sign-in codes sent by SMS at £0.04 each, where a fraud ring can trigger 300 messages a second. Users can have the code by email instead.",
            cells: {
              choice: "Closed",
              why: "Open could send 72,000 messages in 4 minutes, costing £2,880. Closed sends users to their email.",
            },
            calc: { why: ["300 * 4 * 60", "round(300 * 4 * 60 * 0.04)"] },
          },
          {
            prompt:
              "A free plan's 1,000 calls a day, there only to push heavy users towards a paid plan.",
            cells: {
              choice: "Open",
              why: "A few minutes of free extra calls loses almost nothing, and refusing every user would cost more.",
            },
          },
          {
            prompt:
              "Calls from 8 servers to a card network that fines the company for going over 200 calls a second in total. Every payment makes one call.",
            cells: {
              choice: "Local limit per server",
              why: "25 a second on each server keeps the total at 200 without the store. Open risks fines, and closed stops every payment.",
            },
            calc: { why: ["200 / 8", "200"] },
          },
        ],
      },
    },
    {
      id: "lru-trace",
      type: "trace",
      title: "A hash map and a recency list",
      subskills: ["lru-ring"],
      prompt: [
        "A cache node keeps a hash map from each key to its node in a doubly linked list, ordered by last use, most recent first. It has room for 4 keys.",
        "A hit moves the key to the head. A set of a new key puts it at the head, first removing the tail if the node is full. A set of an existing key updates it and moves it to the head. A miss changes nothing.",
        "The list starts as fig, kiwi, lime. For each operation, give the result, the list afterwards, and the keys that enter or leave the hash map.",
      ],
      table: {
        promptLabel: "Operation",
        columns: [
          {
            id: "result",
            label: "Result",
            marking: "choice",
            options: ["Hit", "Miss", "Stored", "Stored, one evicted"],
          },
          {
            id: "list",
            label: "List afterwards",
            marking: "exact",
            format: "Most recent first, with commas",
          },
          { id: "map", label: "Keys that enter or leave the map", marking: "judged" },
        ],
        rows: [
          {
            prompt: "GET lime",
            cells: { result: "Hit", list: "lime, fig, kiwi", map: "None." },
          },
          {
            prompt: "SET plum",
            cells: { result: "Stored", list: "plum, lime, fig, kiwi", map: "plum enters." },
          },
          {
            prompt: "SET date",
            cells: {
              result: "Stored, one evicted",
              list: "date, plum, lime, fig",
              map: "date enters, and kiwi leaves.",
            },
          },
          {
            prompt: "GET kiwi",
            cells: { result: "Miss", list: "date, plum, lime, fig", map: "None." },
          },
          {
            prompt: "SET fig with a new value",
            cells: { result: "Stored", list: "fig, date, plum, lime", map: "None." },
          },
          {
            prompt: "GET pear",
            cells: { result: "Miss", list: "fig, date, plum, lime", map: "None." },
          },
          {
            prompt: "SET pear",
            cells: {
              result: "Stored, one evicted",
              list: "pear, fig, date, plum",
              map: "pear enters, and lime leaves.",
            },
          },
        ],
      },
      markingNotes: [
        "An evicted key has to leave the map as well as the list. Otherwise the map would grow for ever and lead to an entry that no longer exists.",
      ],
    },
    {
      id: "ring-for-cache",
      type: "predict",
      title: "What a node change does to a cache",
      subskills: ["lru-ring"],
      prompt: [
        "A cache tier of 4 nodes holds 2 million keys, spread evenly. It serves 50,000 reads a second, spread evenly over the keys, with a 95 percent hit rate; every miss reads the database. A key that changes node misses until it is cached again.",
        "For each change, give the keys that change node and the database reads a second just after the change, before anything is cached again. Then say how you get the two numbers.",
      ],
      table: {
        promptLabel: "Change",
        columns: [
          { id: "moved", label: "Keys that change node", marking: "exact" },
          { id: "db", label: "Database reads a second", marking: "exact" },
          { id: "why", label: "How you get them", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Before any change",
            cells: { moved: "0", db: "2,500", why: "5 percent of 50,000 reads miss." },
            calc: { moved: "0", db: "round(50_000 * (1 - 0.95))", why: "round(100 * (1 - 0.95))" },
          },
          {
            prompt: "Keys placed by hash mod N, and a fifth node is added",
            cells: {
              moved: "1,600,000",
              db: "40,500",
              why: "Four keys in 5 move and miss, so only a fifth of the 47,500 hits are left.",
            },
            calc: {
              moved: "2_000_000 * 4 // 5",
              db: "round(50_000 * (1 - 0.95 / 5))",
              why: ["5", "round(50_000 * 0.95)"],
            },
          },
          {
            prompt: "A ring with many virtual points per node, and a fifth node is added",
            cells: {
              moved: "400,000",
              db: "12,000",
              why: "The new node takes a fifth of the ring, and only the keys there move and miss.",
            },
            calc: { moved: "2_000_000 // 5", db: "round(50_000 * (1 - 0.95 * 4 / 5))" },
          },
          {
            prompt: "The same ring, and one of the 4 nodes fails",
            cells: {
              moved: "500,000",
              db: "14,375",
              why: "Only the failed node's quarter of the keys moves and misses.",
            },
            calc: { moved: "2_000_000 // 4", db: "round(50_000 * (1 - 0.95 * 3 / 4))" },
          },
          {
            prompt: "Keys placed by hash mod N, and one of the 4 nodes fails",
            cells: {
              moved: "1,500,000",
              db: "38,125",
              why: "Three keys in 4 move and miss, so only a quarter of the 47,500 hits are left.",
            },
            calc: {
              moved: "2_000_000 * 3 // 4",
              db: "round(50_000 * (1 - 0.95 / 4))",
              why: ["4", "round(50_000 * 0.95)"],
            },
          },
        ],
      },
      markingNotes: [
        "Under hash mod N a key stays only when both remainders agree: 1 hash in 5 going from 4 nodes to 5, and 1 in 4 going from 4 nodes to 3. Every other key moves.",
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "values", type: "mapping" },
      { id: "keys", type: "keyspace" },
    ],
    presets: [
      {
        id: "A",
        label: "Commands on three keys of a three-node cluster",
        steps: [
          {
            caption:
              "Three nodes sit at 0, 120 and 240 on a ring of 360. Each key goes to the first node at or after its position, clockwise. user:204 and views:home exist; the board does not yet.",
            views: [values([], ines, 41), ring(threeNodes, [userKey, viewsKey])],
          },
          {
            caption:
              "ZADD board:spring 120 ash 95 bea creates the board at position 150, on r3, and replies 2.",
            views: [
              values(
                [
                  ["ash", 120],
                  ["bea", 95],
                ],
                ines,
                41,
                { board: [0, 1] },
              ),
              ring(threeNodes, [userKey, boardKey, viewsKey]),
            ],
          },
          {
            caption: "ZINCRBY board:spring 40 bea raises bea to 135 and replies 135.",
            ask: {
              kind: "choice",
              prompt: "Who is first now?",
              options: ["ash", "bea"],
              answer: "bea",
            },
            views: [
              values(
                [
                  ["bea", 135],
                  ["ash", 120],
                ],
                ines,
                41,
                { board: [0] },
              ),
              ring(threeNodes, [userKey, boardKey, viewsKey]),
            ],
          },
          {
            caption:
              "ZADD board:spring 135 cal ties with bea. Reading from the top, cal comes first, because equal scores are ordered by name and reversed with the scores.",
            ask: {
              kind: "choice",
              prompt: "cal and bea both have 135. Which does ZREVRANGE list first?",
              options: ["bea", "cal"],
              answer: "cal",
            },
            views: [
              values(
                [
                  ["cal", 135],
                  ["bea", 135],
                  ["ash", 120],
                ],
                ines,
                41,
                { board: [0] },
              ),
              ring(threeNodes, [userKey, boardKey, viewsKey]),
            ],
          },
          {
            caption: "ZREVRANK board:spring ash replies 2: two members are above ash.",
            ask: {
              kind: "value",
              prompt: "What does ZREVRANK board:spring ash reply?",
              answer: "2",
            },
            views: [
              values(
                [
                  ["cal", 135],
                  ["bea", 135],
                  ["ash", 120],
                ],
                ines,
                41,
                { board: [2] },
              ),
              ring(threeNodes, [userKey, boardKey, viewsKey]),
            ],
          },
          {
            caption:
              "HSET user:204 city Leeds adds one field on r2 and leaves name alone, replying 1.",
            views: [
              values(
                [
                  ["cal", 135],
                  ["bea", 135],
                  ["ash", 120],
                ],
                inesLeeds,
                41,
                { user: ["city"] },
              ),
              ring(threeNodes, [userKey, boardKey, viewsKey]),
            ],
          },
          {
            caption: "INCR views:home on r1 replies 42. A string holding a number is a counter.",
            views: [
              values(
                [
                  ["cal", 135],
                  ["bea", 135],
                  ["ash", 120],
                ],
                inesLeeds,
                42,
                { views: true },
              ),
              ring(threeNodes, [userKey, boardKey, viewsKey]),
            ],
          },
        ],
        switches: [
          {
            id: "add-node",
            label: "A fourth node joins at 200",
            steps: [
              {
                caption: "The same three keys on the same three nodes.",
                views: [
                  owners([
                    ["user:204", "r2"],
                    ["board:spring", "r3"],
                    ["views:home", "r1"],
                  ]),
                  ring(threeNodes, [userKey, boardKey, viewsKey]),
                ],
              },
              {
                caption: "r4 joins at 200. It takes over the arc from 120 to 200, which was r3's.",
                ask: {
                  kind: "choice",
                  prompt: "Which keys change node?",
                  options: ["All three", "board:spring only", "None"],
                  answer: "board:spring only",
                },
                views: [
                  owners([
                    ["user:204", "r2"],
                    ["board:spring", "r3"],
                    ["views:home", "r1"],
                  ]),
                  ring(
                    fourNodes.map((n) => (n.id === "r4" ? { ...n, status: "added" as const } : n)),
                    [userKey, boardKey, viewsKey],
                  ),
                ],
              },
              {
                caption:
                  "board:spring, at 150, now belongs to r4. Its next read misses there until the board is copied or rebuilt.",
                views: [
                  owners(
                    [
                      ["user:204", "r2"],
                      ["board:spring", "r4"],
                      ["views:home", "r1"],
                    ],
                    [1],
                  ),
                  ring(fourNodes, [userKey, { ...boardKey, node: "r4", moved: true }, viewsKey]),
                ],
              },
              {
                caption:
                  "user:204 and views:home stay where they were. Under hash mod N, going from 3 nodes to 4 would have moved most keys.",
                views: [
                  owners([
                    ["user:204", "r2"],
                    ["board:spring", "r4"],
                    ["views:home", "r1"],
                  ]),
                  ring(fourNodes, [userKey, { ...boardKey, node: "r4" }, viewsKey]),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Token bucket of 3, earning 1 a second",
        steps: [
          {
            caption:
              "API key k31's bucket holds at most 3 tokens and earns 1 a second. It starts full, in the hash tb:k31 on r2.",
            views: [bucket(3, 0, []), bucketKeys(["tb:k31"])],
          },
          {
            caption: "A request at t = 0 finds 3 tokens and is allowed, leaving 2.",
            views: [bucket(2, 0, [[0, 3, "allowed"]], 0), bucketKeys(["tb:k31"])],
          },
          {
            caption: "At t = 0.2 the script adds 0.2 tokens, finds 2.2, and allows, leaving 1.2.",
            views: [
              bucket(
                1.2,
                0.2,
                [
                  [0, 3, "allowed"],
                  [0.2, 2.2, "allowed"],
                ],
                1,
              ),
              bucketKeys(["tb:k31"]),
            ],
          },
          {
            caption: "At t = 0.4 it finds 1.4 and allows, leaving 0.4.",
            views: [
              bucket(
                0.4,
                0.4,
                [
                  [0, 3, "allowed"],
                  [0.2, 2.2, "allowed"],
                  [0.4, 1.4, "allowed"],
                ],
                2,
              ),
              bucketKeys(["tb:k31"]),
            ],
          },
          {
            caption: "At t = 0.6 it finds 0.6, less than one token, and refuses.",
            ask: {
              kind: "value",
              prompt: "How many tokens are there at t = 0.6?",
              answer: "0.6: the 0.4 left plus 0.2 earned.",
            },
            views: [
              bucket(
                0.6,
                0.6,
                [
                  [0, 3, "allowed"],
                  [0.2, 2.2, "allowed"],
                  [0.4, 1.4, "allowed"],
                  [0.6, 0.6, "refused"],
                ],
                3,
              ),
              bucketKeys(["tb:k31"]),
            ],
          },
          {
            caption: "At t = 1.5 it has earned 0.9 more, finds 1.5, and allows, leaving 0.5.",
            views: [
              bucket(
                0.5,
                1.5,
                [
                  [0, 3, "allowed"],
                  [0.2, 2.2, "allowed"],
                  [0.4, 1.4, "allowed"],
                  [0.6, 0.6, "refused"],
                  [1.5, 1.5, "allowed"],
                ],
                4,
              ),
              bucketKeys(["tb:k31"]),
            ],
          },
          {
            caption: "At t = 1.6 it finds 0.6 and refuses.",
            views: [
              bucket(
                0.6,
                1.6,
                [
                  [0, 3, "allowed"],
                  [0.2, 2.2, "allowed"],
                  [0.4, 1.4, "allowed"],
                  [0.6, 0.6, "refused"],
                  [1.5, 1.5, "allowed"],
                  [1.6, 0.6, "refused"],
                ],
                5,
              ),
              bucketKeys(["tb:k31"]),
            ],
          },
          {
            caption:
              "At t = 5 it has earned 3.4 on top of 0.6, but the cap holds it at 3. The request is allowed, leaving 2.",
            ask: {
              kind: "value",
              prompt: "How many tokens does the request at t = 5 find?",
              answer: "3. It earned 3.4 on top of 0.6, but the bucket holds at most 3.",
            },
            views: [
              bucket(
                2,
                5,
                [
                  [0, 3, "allowed"],
                  [0.2, 2.2, "allowed"],
                  [0.4, 1.4, "allowed"],
                  [0.6, 0.6, "refused"],
                  [1.5, 1.5, "allowed"],
                  [1.6, 0.6, "refused"],
                  [5, 3, "allowed"],
                ],
                6,
              ),
              bucketKeys(["tb:k31"]),
            ],
          },
        ],
        switches: [
          {
            id: "fixed-window",
            label: "A fixed window of 3 per second instead",
            steps: [
              {
                caption:
                  "Now each whole second has its own counter key, fw:k31:0, fw:k31:1 and so on, allowing 3 each.",
                views: [windows([], []), bucketKeys([])],
              },
              {
                caption: "A request at t = 0.7 creates fw:k31:0 with INCR and is allowed.",
                views: [
                  windows([["fw:k31:0", 1]], [[0.7, 1, "allowed"]]),
                  bucketKeys(["fw:k31:0"]),
                ],
              },
              {
                caption: "At t = 0.8 the count is 2: allowed.",
                views: [
                  windows(
                    [["fw:k31:0", 2]],
                    [
                      [0.7, 1, "allowed"],
                      [0.8, 2, "allowed"],
                    ],
                  ),
                  bucketKeys(["fw:k31:0"]),
                ],
              },
              {
                caption: "At t = 0.9 the count is 3: allowed, and the window is full.",
                views: [
                  windows(
                    [["fw:k31:0", 3]],
                    [
                      [0.7, 1, "allowed"],
                      [0.8, 2, "allowed"],
                      [0.9, 3, "allowed"],
                    ],
                  ),
                  bucketKeys(["fw:k31:0"]),
                ],
              },
              {
                caption: "At t = 1.0 a new second starts a new key at 1: allowed.",
                ask: {
                  kind: "choice",
                  prompt: "Three requests came 0.1 s ago. Is the request at t = 1.0 allowed?",
                  options: ["Allowed", "Refused"],
                  answer: "Allowed",
                },
                views: [
                  windows(
                    [
                      ["fw:k31:0", 3],
                      ["fw:k31:1", 1],
                    ],
                    [
                      [0.7, 1, "allowed"],
                      [0.8, 2, "allowed"],
                      [0.9, 3, "allowed"],
                      [1.0, 1, "allowed"],
                    ],
                  ),
                  bucketKeys(["fw:k31:0", "fw:k31:1"]),
                ],
              },
              {
                caption: "At t = 1.1 the new count is 2: allowed.",
                views: [
                  windows(
                    [
                      ["fw:k31:0", 3],
                      ["fw:k31:1", 2],
                    ],
                    [
                      [0.7, 1, "allowed"],
                      [0.8, 2, "allowed"],
                      [0.9, 3, "allowed"],
                      [1.0, 1, "allowed"],
                      [1.1, 2, "allowed"],
                    ],
                  ),
                  bucketKeys(["fw:k31:0", "fw:k31:1"]),
                ],
              },
              {
                caption:
                  "At t = 1.2 the count is 3: allowed. Six requests passed in half a second under a limit of 3 a second.",
                views: [
                  windows(
                    [
                      ["fw:k31:0", 3],
                      ["fw:k31:1", 3],
                    ],
                    [
                      [0.7, 1, "allowed"],
                      [0.8, 2, "allowed"],
                      [0.9, 3, "allowed"],
                      [1.0, 1, "allowed"],
                      [1.1, 2, "allowed"],
                      [1.2, 3, "allowed"],
                    ],
                  ),
                  bucketKeys(["fw:k31:0", "fw:k31:1"]),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: "One cache node with room for three keys",
        steps: [
          {
            caption:
              "Three cache nodes share a ring. c2 owns positions 1 to 120 and has room for 3 keys; it holds bee and ant, bee used most recently.",
            views: [lru(["bee", "ant"]), cacheRing(["ant", "bee"])],
          },
          {
            caption: "SET elk: elk hashes to 110, so c2 stores it at the head of its list.",
            views: [lru(["elk", "bee", "ant"], ["elk"]), cacheRing(["ant", "bee", "elk"])],
          },
          {
            caption: "GET ant: the map finds it, and its list node moves to the head.",
            views: [lru(["ant", "elk", "bee"], ["ant"]), cacheRing(["ant", "bee", "elk"])],
          },
          {
            caption:
              "SET fox, at 60, also on c2. The node is full, so the tail, bee, is evicted first.",
            ask: {
              kind: "choice",
              prompt: "Which key leaves c2?",
              options: ["ant", "elk", "bee"],
              answer: "bee",
            },
            views: [lru(["ant", "elk"]), cacheRing(["ant", "elk"])],
          },
          {
            caption: "fox goes in at the head.",
            views: [lru(["fox", "ant", "elk"], ["fox"]), cacheRing(["fox", "ant", "elk"])],
          },
          {
            caption: "GET bee misses on c2. Nothing changes until the caller sets it again.",
            views: [lru(["fox", "ant", "elk"]), cacheRing(["fox", "ant", "elk"])],
          },
          {
            caption: "GET cow: cow hashes to 180, so c3 answers, and c2's list does not change.",
            ask: {
              kind: "value",
              prompt: "Which node answers for cow, at 180?",
              answer: "c3, the first node at or after 180.",
            },
            views: [lru(["fox", "ant", "elk"]), cacheRing(["fox", "ant", "elk"])],
          },
          {
            caption:
              "GET elk: a hit, so elk moves from the tail to the head, and ant is now the tail.",
            views: [lru(["elk", "fox", "ant"], ["elk"]), cacheRing(["fox", "ant", "elk"])],
          },
        ],
      },
    ],
  },

  questions: {
    multipleChoice: [
      {
        id: "rank-among-millions",
        subskill: "structures",
        question:
          "A game shows each player's rank among 3 million players after every match, and no score may be lost in a crash. Which design fits?",
        options: [
          {
            correct: false,
            text: "Save each score in a sorted set whose append-only file is flushed every second, and read ranks there.",
            wrongIdea: "An append-only file flushed every second loses nothing in a crash.",
          },
          {
            correct: false,
            text: "Save each score in a database, and count the higher scores through an index for each rank.",
            wrongIdea: "An index on the score makes it quick to count everyone above a player.",
          },
          {
            correct: true,
            text: "Save each score in a database and in a sorted set, and read each rank from the sorted set.",
          },
          {
            correct: false,
            text: "Save each score in a database and in a Redis hash, and sort the hash in the app for each rank.",
            wrongIdea: "Sorting millions of scores on every read is cheap in memory.",
          },
        ],
      },
      {
        id: "events-for-three-readers",
        subskill: "structures",
        question:
          "Three services must each read every sign-up event at their own pace, and a fourth, added later, must start from last Tuesday. Which design fits?",
        options: [
          {
            correct: false,
            text: "A pub/sub channel, with a subscription that each service keeps open",
            wrongIdea: "A message sent while a subscriber is away waits for it.",
          },
          {
            correct: false,
            text: "A stream kept for two weeks, read by all the services in one consumer group",
            wrongIdea: "Every member of a consumer group receives every entry.",
          },
          {
            correct: false,
            text: "A list for each service, with every event pushed to each list and popped when read",
            wrongIdea: "A list made later already holds what was pushed before it existed.",
          },
          {
            correct: true,
            text: "A stream kept for two weeks, read by each service in its own consumer group",
          },
        ],
      },
      {
        id: "two-incrementers",
        subskill: "single-thread",
        question:
          "Server A raises a counter 700 times with INCR. At the same time, server B raises it 700 times, one after another, by reading it with GET and writing back one more with SET. It starts at 0. What can it hold at the end?",
        options: [
          {
            correct: false,
            text: "1,400, because Redis runs one command at a time",
            wrongIdea: "One thread makes a GET and the SET after it act as one step.",
          },
          {
            correct: true,
            text: "Anything from 700 to 1,400, because B can write over A's increments",
          },
          {
            correct: false,
            text: "700, because each server's writes replace the other's",
            wrongIdea: "Two servers writing one key cancel each other out exactly.",
          },
          {
            correct: false,
            text: "Anything from 1 to 1,400, because either server's increments can be lost",
            wrongIdea: "An INCR can be split in two by another client, like a GET and a SET.",
          },
        ],
      },
      {
        id: "pause-past-expiry",
        subskill: "lock-expiry",
        question:
          "A garbage-collection pause of 33 s outlasted a lock's expiry of 27 s, and two workers wrote at once. The team raises the expiry to 22 minutes and changes nothing else. What is true now?",
        options: [
          {
            correct: false,
            text: "Two workers can no longer overlap, and a crashed holder still frees the lock at once.",
            wrongIdea: "A long expiry is safe and free, because Redis notices when a holder dies.",
          },
          {
            correct: true,
            text: "Two workers can still overlap, and a crashed holder can block the job for 22 minutes.",
          },
          {
            correct: false,
            text: "Two workers can no longer overlap, but a crashed holder can block the job for 22 minutes.",
            wrongIdea: "An expiry longer than the last pause makes a lock safe.",
          },
          {
            correct: false,
            text: "Two workers can still overlap, but a crashed holder still frees the lock at once.",
            wrongIdea: "A lock ends with its holder's connection to Redis.",
          },
        ],
      },
      {
        id: "release-the-lock",
        subskill: "lock-expiry",
        question:
          "To release its Redis lock, a worker sends GET, compares the reply with its own token, and sends DEL if they match. What can go wrong?",
        options: [
          {
            correct: true,
            text: "The lock expires after the GET and another worker takes it, so the DEL removes that worker's lock.",
          },
          {
            correct: false,
            text: "Two workers draw the same random token, so the comparison passes for the wrong one of them.",
            wrongIdea: "Long random tokens are likely to repeat.",
          },
          {
            correct: false,
            text: "The GET restarts the key's expiry, so a worker that stops before the DEL holds the lock for longer.",
            wrongIdea: "Reading a key restarts its expiry.",
          },
          {
            correct: false,
            text: "The DEL fails if the lock has just expired, so the worker must take the lock again to release it.",
            wrongIdea: "Deleting a key that has already gone is an error.",
          },
        ],
      },
      {
        id: "fixed-window-edge",
        subskill: "limiter-algorithms",
        question:
          "A fixed window allows 85 requests per calendar minute. What is the most one client can get through in a stretch of 70 seconds?",
        options: [
          {
            correct: false,
            text: "85",
            wrongIdea: "A fixed window never lets through more than its limit.",
          },
          {
            correct: false,
            text: "99",
            wrongIdea: "A fixed window lets requests through at a steady rate.",
          },
          {
            correct: false,
            text: "170",
            wrongIdea: "A short stretch touches two windows at most.",
          },
          { correct: true, text: "255" },
        ],
      },
      {
        id: "seven-servers",
        subskill: "limiter-algorithms",
        question:
          "Seven API servers sit behind a round-robin balancer, and each enforces 35 requests a minute per user in its own memory. The team adds four more servers. What happens to the most one user can get through in a minute?",
        options: [
          {
            correct: false,
            text: "It stays at 35.",
            wrongIdea: "Each server can count rate limits on its own.",
          },
          {
            correct: false,
            text: "It rises from 35 to 55.",
            wrongIdea: "The servers share one limit, which grows with their number.",
          },
          {
            correct: false,
            text: "It stays at 245.",
            wrongIdea: "A balancer keeps each user on the servers it has used so far.",
          },
          { correct: true, text: "It rises from 245 to 385." },
        ],
      },
      {
        id: "exact-across-servers",
        subskill: "limiter-algorithms",
        question:
          "A sliding-window limiter keeps each user's request times in a Redis sorted set. For each request, an app server sends three commands: remove the old times, count the rest, and add the new time if the count is under the limit. Users get past the limit when many servers check at once. Which change stops that?",
        options: [
          {
            correct: true,
            text: "Run the three commands and the decision in one script on the Redis node.",
          },
          {
            correct: false,
            text: "Send the three commands in one pipeline, so that they arrive together.",
            wrongIdea: "Nothing else can run between the commands of a pipeline.",
          },
          {
            correct: false,
            text: "Count on a replica, so that no check has to wait behind the writes.",
            wrongIdea: "A replica's count is as current as the primary's.",
          },
          {
            correct: false,
            text: "Put the three commands in a transaction, and decide in the app from the count.",
            wrongIdea: "An app can read a reply and choose its next command inside a transaction.",
          },
        ],
      },
      {
        id: "weather-api-down",
        subskill: "fail-open-closed",
        question:
          "A free weather API stays up at peak only because its limiter refuses a third of all calls. At peak, the limiter's store goes down. Which fallback serves the most users?",
        options: [
          {
            correct: false,
            text: "Let every call through, since refusing callers would itself be an outage.",
            wrongIdea: "Failing open is safe whenever no money is at stake.",
          },
          {
            correct: false,
            text: "Refuse every call, since the servers cannot carry the full load.",
            wrongIdea: "Keeping the servers up is worth refusing everyone.",
          },
          {
            correct: true,
            text: "Let each server count in memory and allow its share of the usual total.",
          },
          {
            correct: false,
            text: "Hold the calls in a queue until the store is back, then apply the limit.",
            wrongIdea: "Callers can wait out an outage of unknown length.",
          },
        ],
      },
      {
        id: "sms-limiter-down",
        subskill: "fail-open-closed",
        question:
          "Two limiters share one store. One covers sign-in texts, which fraudsters keep requesting in bulk at the company's expense; the other covers product searches, which cost it almost nothing. People can also sign in with a password. The store goes down for an hour. Which choice does the least harm?",
        options: [
          {
            correct: false,
            text: "Both limiters fail open.",
            wrongIdea: "A limiter should never stand in a real user's way.",
          },
          {
            correct: false,
            text: "Texts fail open, and searches fail closed.",
            wrongIdea: "The limiter that sees the most traffic is the one to close.",
          },
          { correct: true, text: "Texts fail closed, and searches fail open." },
          {
            correct: false,
            text: "Both limiters fail closed.",
            wrongIdea: "A limiter should refuse whatever it cannot count.",
          },
        ],
      },
      {
        id: "why-map-and-list",
        subskill: "lru-ring",
        question:
          "In an LRU cache, a hash map finds an entry and a list keeps the entries in order of use. Why is the list doubly linked?",
        options: [
          {
            correct: false,
            text: "So that a search for a key can start from whichever end of the list is nearer",
            wrongIdea: "The list is what finds a key.",
          },
          {
            correct: true,
            text: "So that an entry can be cut out of the middle without a walk to the one before it",
          },
          {
            correct: false,
            text: "So that the least recently used entry can be read without a walk from the head",
            wrongIdea: "Reading the tail takes links both ways, not a pointer to the tail.",
          },
          {
            correct: false,
            text: "So that the entries can be listed oldest first as well as most recent first",
            wrongIdea: "An LRU cache has to list its entries in both directions.",
          },
        ],
      },
      {
        id: "mod-fifty-three",
        subskill: "lru-ring",
        question:
          "A cache tier places each key by its hash mod the number of nodes. It grows from 52 nodes to 53, and a year later from 53 to 106. About what share of the keys changes node each time?",
        options: [
          {
            correct: false,
            text: "1 in 53, then half",
            wrongIdea: "A new node takes only its own share of the keys under hash mod N.",
          },
          { correct: true, text: "52 in 53, then half" },
          {
            correct: false,
            text: "52 in 53, then 105 in 106",
            wrongIdea: "Any change of N moves nearly every key.",
          },
          {
            correct: false,
            text: "1 in 53, then 1 in 106",
            wrongIdea: "Hash mod N moves as few keys as a ring, however many nodes join.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "leaderboard",
        fields: [
          {
            id: "structure",
            label: "Structure",
            asks: "The structure that holds each board, and why it beats the next best one.",
            subskills: ["structures"],
          },
          {
            id: "operations",
            label: "Operations",
            asks: "The commands for a new score, the top 100 and one player's rank, with their cost, and how equal scores are ordered.",
            subskills: ["structures"],
          },
          {
            id: "periods",
            label: "Periods and load",
            asks: "How boards are split by period, and what you do when one board gets very hot.",
            subskills: ["structures"],
          },
          {
            id: "failure",
            label: "Failure",
            asks: "What a node failure loses, and how the board is rebuilt.",
            subskills: ["single-thread"],
          },
        ],
      },
      {
        id: "cache",
        fields: [
          {
            id: "node",
            label: "Each node",
            asks: "The structures on one node, and the cost of a get, a set and an eviction.",
            subskills: ["lru-ring"],
          },
          {
            id: "expiry",
            label: "Time to live",
            asks: "How an entry's time to live is enforced, for entries that are read again and for those that are not.",
            subskills: ["lru-ring"],
          },
          {
            id: "distribution",
            label: "Distribution",
            asks: "How keys spread over nodes, how a client finds the right node, and what happens to hot keys and to a node joining or leaving.",
            subskills: ["lru-ring"],
          },
          {
            id: "failure",
            label: "Failure",
            asks: "What a node failure loses, and what the rest of the system must absorb.",
            subskills: ["single-thread"],
          },
        ],
      },
      {
        id: "verdicts",
        fields: [
          {
            id: "rule",
            label: "Rule",
            asks: "The refill and decision rule you apply.",
            subskills: ["limiter-algorithms"],
          },
          {
            id: "verdicts",
            label: "Verdicts",
            asks: "For each request, the tokens found and the verdict.",
            subskills: ["limiter-algorithms"],
          },
          {
            id: "after",
            label: "Afterwards",
            asks: "The state left in the store, and when the next request would be allowed.",
            subskills: ["limiter-algorithms"],
          },
        ],
      },
      {
        id: "store-down",
        fields: [
          {
            id: "protects",
            label: "What the limit protects",
            asks: "Capacity, money or security, and what one extra request costs.",
            subskills: ["fail-open-closed"],
          },
          {
            id: "choice",
            label: "Choice",
            asks: "Open or closed, and why, and a middle way between the two.",
            subskills: ["fail-open-closed"],
          },
          {
            id: "detection",
            label: "Detection",
            asks: "How the limiter notices that the store is down or slow, how fast, and what it does about the calls that follow.",
            subskills: ["fail-open-closed", "single-thread"],
          },
          {
            id: "recovery",
            label: "Recovery",
            asks: "What happens to the counters and to traffic when the store returns.",
            subskills: ["fail-open-closed", "limiter-algorithms"],
          },
        ],
      },
      {
        id: "design",
        fields: [
          {
            id: "requirements",
            label: "Requirements",
            asks: 'The top functional requirements as "users can" statements, and non-functional requirements with numbers.',
            subskills: ["limiter-algorithms"],
          },
          {
            id: "entities",
            label: "Core entities",
            asks: "The things the system stores, including what it keeps for each caller.",
            subskills: ["structures"],
          },
          {
            id: "api",
            label: "API",
            asks: "The calls clients or services make, and what a refused request receives.",
            subskills: ["limiter-algorithms"],
          },
          {
            id: "components",
            label: "Components",
            asks: "The components and the calls between them: where the check runs, where counters live, and which algorithm decides, with how it treats a burst.",
            subskills: ["limiter-algorithms", "structures"],
          },
          {
            id: "data-flow",
            label: "Data flow",
            asks: "Numbered steps for one request, from arrival to verdict.",
            subskills: ["limiter-algorithms", "single-thread"],
          },
          {
            id: "deep-dives",
            label: "Deep dives",
            asks: "The hard parts: atomic updates, scaling the store, one very busy caller, and what happens, and why, when the store is slow or down.",
            subskills: ["single-thread", "fail-open-closed", "lru-ring"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "top-100",
        form: "leaderboard",
        prompt: "Build a top-100 leaderboard.",
        judgeLooksFor: [
          "A sorted set per board, with a reason it beats the next best, such as a hash that must be sorted on every read.",
          "ZADD or ZINCRBY for each score, ZREVRANGE 0 99 WITHSCORES for the top 100, and ZREVRANK for one player's rank.",
          "Costs of about log n per update and log n plus 100 per read.",
          "Ties handled: equal scores order by member name, or a tiebreaker is folded into the score.",
          "What a failed node loses, such as the whole board or its last writes, and the board rebuilt from scores kept in a durable database.",
          "A separate key per period, such as per week, and a plan for a very hot board, such as caching the top 100 for a second.",
        ],
      },
      {
        id: "five-a-second",
        form: "verdicts",
        prompt:
          "Run a token bucket of 5 requests a second with a burst of 10 through 12 requests, and give the verdict for each. The bucket starts full, and all 12 requests arrive together at t = 0.",
        judgeLooksFor: [
          "A burst of 10 means a capacity of 10 tokens, and 5 a second is the refill rate.",
          "Requests 1 to 10 are allowed and leave 0 tokens; requests 11 and 12 are refused.",
          "The next token is earned 0.2 s later, so a request at t = 0.2 would be allowed.",
          "The state written back: 0 tokens and the time of the last refill.",
        ],
      },
      {
        id: "store-is-down",
        form: "store-down",
        prompt: "The limiter's store is down. Decide whether to fail open or closed.",
        judgeLooksFor: [
          "What the limit protects and what one extra request costs, and a choice that follows from it, such as open for capacity or closed for money or security.",
          "A middle way named, such as a rough limit kept in each server's memory.",
          "A short timeout on the store call and a circuit breaker, so a slow store does not stall every request.",
          "What happens on recovery: counters lost or stale, and a brief burst of traffic.",
        ],
      },
      {
        id: "distributed-cache",
        form: "cache",
        prompt:
          "Design a distributed cache with eviction and a time to live, spread over several nodes.",
        judgeLooksFor: [
          "Each node: a hash map to the nodes of a doubly linked recency list, so get, set and eviction are constant time.",
          "A time to live per entry, checked on read and swept in the background.",
          "Keys spread by consistent hashing with virtual nodes, so a node change moves only one share of the keys.",
          "Hot keys handled by copying them to several nodes or caching them in the app for a moment.",
          "A node failure costs misses, not data, because the source of truth is elsewhere, and the database must survive the extra reads.",
          "How clients find nodes: a client library with the ring, or a proxy.",
        ],
      },
    ],
    design: [
      {
        id: "distributed-rate-limiter",
        form: "design",
        prompt:
          "Design a rate limiter that every service of a large API uses, with limits per user and per API key, enforced the same on every server.",
        judgeLooksFor: [
          "Requirements: limits per user and per API key that hold across all servers, with numbers such as requests a second and the delay the check may add.",
          "Entities and API: rules and counters, a check call that takes the caller's identity, and a refused request that receives a 429 with when to retry.",
          "Where the check runs, such as a gateway or a library in each service, and counters in a store all servers share.",
          "A named algorithm, such as a token bucket or sliding window, with what it stores per caller and how it treats a burst.",
          "One request as numbered steps from arrival to verdict, with the read and update of the counter done as one atomic step, such as a script in the store.",
          "The store scaled by spreading callers' counters over shards, with an answer for one very busy caller.",
          "What happens when the store is slow or down: a short timeout and a stated choice to let requests through or refuse them, with the reason.",
        ],
        link: {
          title: "Design a Distributed Rate Limiter",
          url: "https://www.hellointerview.com/learn/system-design/problem-breakdowns/distributed-rate-limiter",
        },
      },
    ],
  },

  defence: [
    '"Which Redis structure did you pick for each key, and what would the next best one cost?"',
    '"Your Redis node dies right now. What is lost, and what does a user notice?"',
    '"Two requests from one user hit your limiter at the same moment on different servers. Walk me through both."',
    '"When can your lock let two holders through, and what catches it?"',
  ],
} satisfies SubconceptInput;
