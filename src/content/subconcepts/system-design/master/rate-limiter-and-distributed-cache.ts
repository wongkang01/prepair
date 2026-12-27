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
          '"A quiz app needs each player\'s profile, a count of answers given today, the 18 fastest finishers this hour, and a log of every answer that two services read at their own pace. Which Redis structure for each, and why?"',
        level4:
          '"The profile is a hash, one field per attribute, so I can change the city without rewriting the rest. The daily count is a string used as a counter: INCR is atomic, and I put the date in the key and give it an expiry of a couple of days so old counts clean themselves up. The fastest finishers are a sorted set with the finishing time as the score; ZRANGE from 0 to 17 in ascending order reads them in about log n plus the 18 returned, and ZADD with LT keeps only a player\'s best time. The answer log is a stream: each service reads it through its own consumer group and acknowledges what it has handled, so neither takes entries from the other, and I cap its length. A list would not do for the log, because popping an entry removes it for every reader. The edge case is ties on the board: equal scores are ordered by member name, so I fold a tiebreaker into the score if the order matters. Anything I cannot lose, such as the answers themselves, also goes to the database."',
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
          '"Build a cache that holds at most 7,000 entries on each of 17 nodes. What does one node use inside, and how does a key find its node?"',
        level4:
          '"Inside a node, a hash map from each key to a node of a doubly linked list kept in order of use. A get finds the key in the map, unlinks its list node and puts it at the head, all in constant time; a set adds at the head, and when the map already holds 7,000 it removes the tail, the least recently used, and deletes it from the map. The map alone would need a scan of all 7,000 to find the oldest, and the list alone a walk to find a key. Each entry also keeps its expiry time, checked on read. Across nodes, clients hash each key onto a ring where every node owns many virtual points, and the key goes to the next point clockwise. An eighteenth node then takes about an eighteenth of the keys, each of which misses once, where moving from hash mod 17 to mod 18 would move about seventeen keys in eighteen and send most reads to the database at once. Virtual points also even out the load. The edge case is a hot key, which one node serves whatever the ring does, so I would copy it to several nodes or cache it in each app server for a few seconds."',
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
            cells: { reply: "1", why: "One new member, tied with omar for now." },
            calc: { reply: "1" },
          },
          {
            prompt: "`ZINCRBY board:wk31 75 omar`",
            cells: {
              reply: "365",
              why: "It adds 75 to omar's 290 and replies with the new score. A member that did not exist would start from 0.",
            },
            calc: { reply: "290 + 75" },
          },
          {
            prompt: "`ZADD board:wk31 380 nadia`",
            cells: {
              reply: "0",
              why: "nadia exists, so her score becomes 380 and nothing is added. ZADD sets a score; it does not add to it.",
            },
            calc: { reply: "0" },
          },
          {
            prompt:
              "`ZREVRANGE board:wk31 0 2 WITHSCORES` (write each entry as `name score`, separated by commas)",
            cells: {
              reply: "pia 410, nadia 380, omar 365",
              why: "Highest score first, ranks 0 to 2 inclusive: the top three. It reads the start of an ordered structure, so it costs about log n plus the three returned.",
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
              why: "GT only ever raises a score, so pia keeps 410. It suits a best-score board.",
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
              why: "This command counts ranks from the lowest score, and -5 is the fifth from the top, so it removes everyone below the top four. Only quinn goes: at 290 he sorts before rosa by name.",
            },
            calc: { reply: "5 - 4" },
          },
          {
            prompt: "`ZCARD board:wk31`",
            cells: { reply: "4", why: "Five members, less the one trimmed." },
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
        "One Redis node runs every command, and every script, to the end before it starts the next. The key `seats:f1` holds 5, and app servers S1 and S2 each want to take one seat at the same moment.",
        "For each case, give the result and why.",
      ],
      table: {
        promptLabel: "Case",
        columns: [
          { id: "result", label: "Result", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Each sends `DECR seats:f1`.",
            cells: {
              result: "3",
              why: "Each DECR reads, subtracts and writes as one step, so neither can see the other half done.",
            },
            calc: { result: "5 - 1 - 1" },
          },
          {
            prompt:
              "Each sends `GET seats:f1`, then `SET seats:f1` to the value minus one. Both GETs run before either SET.",
            cells: {
              result: "4, with 2 seats sold",
              why: "Each command is atomic, but the pair is not. Both read 5 and both write 4, so one sale is lost.",
            },
            calc: { result: ["5 - 1", "1 + 1"] },
          },
          {
            prompt:
              "Each sends one script that reads the value and decrements it only if it is above 0.",
            cells: {
              result: "3",
              why: "A script runs as one unit, so the check and the change cannot be split.",
            },
            calc: { result: "5 - 1 - 1" },
          },
          {
            prompt: "`seats:f1` holds 1, and each sends that script.",
            cells: {
              result: "0, and one server is told the seats are gone",
              why: "Whichever script runs first takes the last seat; the second finds 0 and changes nothing.",
            },
            calc: { result: "1 - 1" },
          },
          {
            prompt:
              "Meanwhile an admin runs `KEYS *` over 30 million keys, which takes 4 s, while requests arrive at 25,000 a second.",
            cells: {
              result: "About 100,000 requests wait up to 4 s",
              why: "Nothing else runs until KEYS finishes. SCAN walks the keys in small batches and lets other commands run between them.",
            },
            calc: { result: ["25_000 * 4", "4"] },
          },
          {
            prompt:
              "The node's one busy core is at 100 percent, and the node is moved to a machine with 16 cores.",
            cells: {
              result: "Little gain",
              why: "Commands still run on one thread. Recent versions can use extra threads for network reads and writes, which helps a little; to grow, split the keys across more nodes.",
            },
          },
        ],
      },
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
              lost: "Every key.",
              notice:
                "Every client gets a fresh rate-limit allowance, every user is logged out, and the leaderboard is empty until it is rebuilt from the database.",
            },
          },
          {
            prompt: "A snapshot to disk every 5 minutes",
            cells: {
              lost: "About 94,000: everything in the last 47 s.",
              notice:
                "Sessions started in the last 47 s are gone, and recent scores vanish from the board until they are replayed from the database.",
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
            prompt: "An append-only file, flushed to disk before each write is acknowledged",
            cells: {
              lost: "None that were acknowledged.",
              notice: "Nothing lost, but every write now waits for the disk, so writes are slower.",
            },
          },
          {
            prompt:
              "No persistence, and a replica 150 ms behind the primary is promoted when it crashes",
            cells: {
              lost: "About 300, each already reported to the client as done.",
              notice:
                "Little. Replication is asynchronous, so a write can succeed and still be lost; for counters and sessions that is acceptable.",
            },
            calc: { lost: "0.15 * 2_000" },
          },
        ],
      },
    },
    {
      id: "lock-commands",
      type: "trace",
      title: "Two workers and one statement lock",
      subskills: ["lock-expiry"],
      prompt: [
        "Workers W1 and W2 build the monthly statement for account 5512. Before starting, a worker runs `SET lock:stmt:5512 <token> NX PX 8000`, which sets the key only if it is absent, with an expiry of 8 s, and replies `OK` or `nil`. Each attempt uses a fresh random token.",
        "To release, a worker runs a script that deletes the key only if it still holds that worker's token, replying 1 if it deleted and 0 if not. A plain `DEL` replies with the number of keys it deleted. Times are in seconds.",
        "For each command, give the reply and who holds the lock afterwards.",
      ],
      table: {
        promptLabel: "Command",
        columns: [
          { id: "reply", label: "Reply", marking: "exact" },
          { id: "lock", label: "Lock afterwards", marking: "judged" },
        ],
        rows: [
          {
            prompt: "t = 0: W1 sets with token a1",
            cells: { reply: "OK", lock: "Held by a1 until t = 8." },
            calc: { lock: "0 + 8" },
          },
          {
            prompt: "t = 1: W2 sets with token b1",
            cells: { reply: "nil", lock: "Still a1. W2 must wait and try again." },
            accept: { reply: ["(nil)", "null"] },
          },
          {
            prompt: "t = 3: W1 finishes and releases with a1",
            cells: { reply: "1", lock: "Free." },
            calc: { reply: "1" },
          },
          {
            prompt: "t = 3.5: W2 sets with token b2",
            cells: { reply: "OK", lock: "Held by b2 until t = 11.5." },
            calc: { lock: "3.5 + 8" },
          },
          {
            prompt: "t = 12: W2 is stuck in a slow call, and W1 sets with token a2",
            cells: {
              reply: "OK",
              lock: "b2 expired at 11.5, so a2 holds it until t = 20, while W2 still thinks it holds it.",
            },
            calc: { lock: ["3.5 + 8", "12 + 8"] },
          },
          {
            prompt: "t = 13: W2 finishes and releases with b2",
            cells: {
              reply: "0",
              lock: "Still a2. The key holds a2, not b2, so the script leaves it.",
            },
            calc: { reply: "0" },
          },
          {
            prompt: "t = 13, if W2 had released with a plain `DEL` instead",
            cells: {
              reply: "1",
              lock: "Free, while W1 is still working. A third worker could now take it.",
            },
            calc: { reply: "1" },
          },
          {
            prompt: "t = 15: W1 asks `PTTL lock:stmt:5512`, the milliseconds left",
            cells: { reply: "5000", lock: "Still a2, for 5 s more." },
            calc: { reply: "(12 + 8 - 15) * 1_000", lock: "12 + 8 - 15" },
          },
        ],
      },
    },
    {
      id: "paused-holder",
      type: "predict",
      title: "A refund job whose holder pauses",
      subskills: ["lock-expiry"],
      prompt: [
        "A ferry operator's job sends today's pending refunds and marks each one sent. It runs on two machines, M1 and M2, and must not run on both at once; a run that starts after another has finished finds nothing left. A run takes 4 s of work.",
        "Before running, a machine takes a Redis lock with an expiry of 10 s, and gets a fencing token from INCR on a counter. M1 takes the lock at t = 0 s with token 77. M2 tries at t = 0.5, 1.5, 2.5 s and so on, and would get token 78.",
        "Nothing checks tokens unless a row says so. For each case, say whether it stays safe, and what happens.",
      ],
      table: {
        promptLabel: "Case",
        columns: [
          {
            id: "outcome",
            label: "Outcome",
            marking: "choice",
            options: ["Safe", "Refunds sent twice", "No refunds sent"],
          },
          { id: "what", label: "What happens", marking: "judged" },
        ],
        rows: [
          {
            prompt: "M1 pauses for 5 s at t = 1, then finishes.",
            cells: {
              outcome: "Safe",
              what: "M1 finishes at t = 9, before the lock expires at 10, and releases it. M2 gets the lock at 9.5 and finds nothing left.",
            },
            calc: { what: ["4 + 5", "0 + 10", "9 + 0.5"] },
          },
          {
            prompt: "M1 pauses for 14 s at t = 1.",
            cells: {
              outcome: "Refunds sent twice",
              what: "The lock expires at t = 10, and M2 takes it at 10.5 and sends the refunds. M1 wakes at t = 15, still sure it holds the lock, and sends the refunds it read before the pause a second time.",
            },
            calc: { what: ["0 + 10", "10 + 0.5", "1 + 14"] },
          },
          {
            prompt:
              "The same 14 s pause, and the payments service refuses a token lower than the highest it has accepted.",
            cells: {
              outcome: "Safe",
              what: "M2's refunds carry 78. M1's, sent at t = 15 with 77, are refused, so each refund goes out once.",
            },
            calc: { what: "1 + 14" },
          },
          {
            prompt:
              "The same pause, but M1 checks with GET that the lock still holds its token just before sending, and the pause falls between the check and the send.",
            cells: {
              outcome: "Refunds sent twice",
              what: "The check passed before the pause, so it proves nothing about the moment of the send. Only a check at the resource itself closes the gap.",
            },
          },
          {
            prompt: "M1 renews the expiry every 3 s while it works, and pauses for 14 s at t = 1.",
            cells: {
              outcome: "Refunds sent twice",
              what: "The renewal runs in the paused process, so the first one, due at t = 3, never happens and the lock still expires at 10.",
            },
            calc: { what: ["0 + 3", "0 + 10"] },
          },
          {
            prompt: "The lock has no expiry, and M1's machine loses power at t = 2.",
            cells: {
              outcome: "No refunds sent",
              what: "The key stays for ever, so M2 never gets it and no refunds go out until someone deletes the key by hand.",
            },
          },
          {
            prompt:
              "The Redis primary fails at t = 2, and the replica promoted in its place had not received M1's lock.",
            cells: {
              outcome: "Refunds sent twice",
              what: "M2 takes the lock at t = 2.5 while M1 works until t = 4. Asynchronous replication loses the lock just as it loses any other write.",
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
        "For each limiter, give how many of the 200 requests are allowed, and why.",
      ],
      table: {
        promptLabel: "Limiter",
        columns: [
          { id: "allowed", label: "Allowed", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Fixed window: one counter per calendar minute",
            cells: {
              allowed: "200",
              why: "The first burst fills the 12:00 counter, and the second starts the 12:01 counter at zero: 200 in 0.7 s, twice the limit.",
            },
            calc: { allowed: "100 + 100", why: ["100 + 100", "round(60.3 - 59.6, 1)"] },
          },
          {
            prompt: "Sliding log: the time of every allowed request in the last 60 s",
            cells: {
              allowed: "100",
              why: "At 12:01:00.3 the last 60 s still hold all 100 from the first burst, so every request of the second is refused.",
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
              why: "The cap, not the rate, sets the burst: 20 pass at once and 80 are refused, then the 1.17 tokens earned allow one more.",
            },
            calc: {
              allowed: "20 + 1",
              why: ["20", "100 - 20", "round(0.7 * 100 / 60, 2)"],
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
        "For each request, give the tokens before the decision, the verdict, and the tokens after.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          { id: "before", label: "Tokens before", marking: "exact" },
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
            cells: { before: "4", verdict: "Allowed", after: "3" },
            calc: { before: "4", after: "4 - 1" },
          },
          {
            prompt: "2 at t = 0.1 s",
            cells: { before: "3.2", verdict: "Allowed", after: "2.2" },
            calc: { before: "min(4, round(3 + 0.1 * 2, 2))", after: "round(3.2 - 1, 2)" },
          },
          {
            prompt: "3 at t = 0.2 s",
            cells: { before: "2.4", verdict: "Allowed", after: "1.4" },
            calc: { before: "min(4, round(2.2 + 0.1 * 2, 2))", after: "round(2.4 - 1, 2)" },
          },
          {
            prompt: "4 at t = 0.3 s",
            cells: { before: "1.6", verdict: "Allowed", after: "0.6" },
            calc: { before: "min(4, round(1.4 + 0.1 * 2, 2))", after: "round(1.6 - 1, 2)" },
          },
          {
            prompt: "5 at t = 0.4 s",
            cells: { before: "0.8", verdict: "Refused", after: "0.8" },
            calc: { before: "min(4, round(0.6 + 0.1 * 2, 2))", after: "0.8" },
          },
          {
            prompt: "6 at t = 0.6 s",
            cells: { before: "1.2", verdict: "Allowed", after: "0.2" },
            calc: { before: "min(4, round(0.8 + 0.2 * 2, 2))", after: "round(1.2 - 1, 2)" },
          },
          {
            prompt: "7 at t = 1.0 s",
            cells: { before: "1", verdict: "Allowed", after: "0" },
            calc: { before: "min(4, round(0.2 + 0.4 * 2, 2))", after: "1 - 1" },
          },
          {
            prompt: "8 at t = 1.1 s",
            cells: { before: "0.2", verdict: "Refused", after: "0.2" },
            calc: { before: "min(4, round(0 + 0.1 * 2, 2))", after: "0.2" },
          },
          {
            prompt: "9 at t = 1.2 s",
            cells: { before: "0.4", verdict: "Refused", after: "0.4" },
            calc: { before: "min(4, round(0.2 + 0.1 * 2, 2))", after: "0.4" },
          },
          {
            prompt: "10 at t = 2.9 s",
            cells: { before: "3.8", verdict: "Allowed", after: "2.8" },
            calc: { before: "min(4, round(0.4 + 1.7 * 2, 2))", after: "round(3.8 - 1, 2)" },
          },
          {
            prompt: "11 at t = 3.0 s",
            cells: { before: "3", verdict: "Allowed", after: "2" },
            calc: { before: "min(4, round(2.8 + 0.1 * 2, 2))", after: "3 - 1" },
          },
          {
            prompt: "12 at t = 3.05 s",
            cells: { before: "2.1", verdict: "Allowed", after: "1.1" },
            calc: { before: "min(4, round(2 + 0.05 * 2, 2))", after: "round(2.1 - 1, 2)" },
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
        "Write each part of the rule, then apply it to the last three rows, where C = 6 and r = 0.5.",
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
            cells: {
              answer:
                "`min(C, tokens + (now - ts) * r)`: earned tokens never take the bucket past its capacity.",
            },
          },
          {
            prompt: "The decision",
            cells: {
              answer:
                "If at least 1 token is available, allow and subtract 1; otherwise refuse and keep the amount.",
            },
          },
          {
            prompt: "What is written back",
            cells: {
              answer:
                "The new token count and `ts = now`, on a refusal as well, because the earned tokens are now counted in `tokens`.",
            },
          },
          {
            prompt: "Keeping it correct when two servers check at once",
            cells: {
              answer:
                "Read, decide and write in one script on the store, so two servers cannot both read the last token and both allow.",
            },
          },
          {
            prompt: "Whose clock gives `now`",
            cells: {
              answer:
                "One clock for every server, such as the store's, so a server whose clock runs ahead cannot earn tokens that were never due.",
            },
          },
          {
            prompt: "Idle keys",
            cells: {
              answer:
                "Give the key an expiry of C / r seconds, the time to refill fully, and treat a missing key as a full bucket.",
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
            cells: {
              answer: "6 available, not 47, allowed, and 5 stored with ts = 100.",
            },
            calc: { answer: ["min(6, 2 + (100 - 10) * 0.5)", "2 + (100 - 10) * 0.5", "6 - 1"] },
          },
        ],
      },
      markingNotes: [
        "Adding r tokens per request, instead of per second elapsed, fails the first row: a busy client would earn tokens by sending more.",
        "Leaving out the cap fails the second row and the last numeric row: an idle client would bank an unlimited burst.",
        "A GET, a decision in the app and a SET, as three round trips, fails the atomic row unless the player wraps them in a script or a transaction that checks the value did not change.",
        "Storing a count of refills instead of `ts` is accepted if the player can still compute the tokens earned since the last request.",
      ],
    },
    {
      id: "shared-counters",
      type: "trace",
      title: "Twenty-four requests across four servers",
      subskills: ["limiter-algorithms"],
      prompt: [
        "An API runs on 4 servers behind a round-robin balancer, so a client's requests go to the servers in turn unless a row says otherwise. The limit is 10 requests per API key per calendar minute.",
        "One client sends 24 requests within one minute. For each setup, give how many are allowed, and why.",
      ],
      table: {
        promptLabel: "Setup",
        columns: [
          { id: "allowed", label: "Allowed", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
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
              why: "3 on each of 4 servers. It comes close to 10 only because round robin spreads the client evenly.",
            },
            calc: { allowed: "3 * 4" },
          },
          {
            prompt: "The same local limit of 3, but the balancer pins each client to one server.",
            cells: {
              allowed: "3",
              why: "All 24 reach one server, which stops at 3: the limit is now far too strict.",
            },
            calc: { allowed: "3" },
          },
          {
            prompt: "One shared Redis counter: `INCR`, then allow if the result is at most 10.",
            cells: {
              allowed: "10",
              why: "Each INCR is atomic, so the counts run 1 to 24 with no gaps or repeats, and 14 are refused.",
            },
            calc: { allowed: "10", why: "24 - 10" },
          },
          {
            prompt:
              "One shared counter, but each server runs `GET` and then `SET` to the value plus one, allowing if the value read was below 10. Requests arrive in groups of four, one per server, and all four GETs of a group run before any of its SETs.",
            cells: {
              allowed: "24",
              why: "Each group of 4 reads the same value and writes the same value plus one, so the counter rises by 1 per group and ends at 6.",
            },
            calc: { allowed: "24", why: ["4", "1", "24 / 4"] },
          },
          {
            prompt:
              "`INCR`, then a separate `EXPIRE` of 60 s on the key `rl:{key}`, which has no minute in its name. The server crashes between the two commands on the client's first request.",
            cells: {
              allowed: "10",
              why: "This minute is limited correctly, but the key never expires, so from the next minute on every request is refused. Set the expiry in the same script, or put the minute in the key.",
            },
            calc: { allowed: "10" },
          },
        ],
      },
    },
    {
      id: "fail-open-closed",
      type: "predict",
      title: "When the limiter's store is down",
      subskills: ["fail-open-closed"],
      prompt: [
        "Each limiter below keeps its counters in one Redis node, and that node is unreachable for 4 minutes. Every app server can still keep a counter in its own memory, and the balancer spreads requests evenly over the servers.",
        "For each limiter, choose what it does while the store is down, and say why.",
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
            accept: { choice: ["Local limit per server"] },
          },
          {
            prompt:
              "Login: 5 attempts per account per 15 minutes, against password guessing. An attacker can send 50 attempts a second.",
            cells: {
              choice: "Closed",
              why: "Open would allow 12,000 guesses at one account in 4 minutes. Legitimate users can wait.",
            },
            calc: { why: "50 * 4 * 60" },
            accept: { choice: ["Local limit per server"] },
          },
          {
            prompt:
              "Sign-in codes sent by SMS at £0.04 each, where a fraud ring can trigger 300 messages a second.",
            cells: {
              choice: "Closed",
              why: "Open could send 72,000 messages in 4 minutes, costing £2,880. A local limit on each server caps the cost too.",
            },
            accept: { choice: ["Local limit per server"] },
            calc: { why: ["300 * 4 * 60", "round(300 * 4 * 60 * 0.04)"] },
          },
          {
            prompt:
              "A free plan's 1,000 calls a day, there only to push heavy users towards a paid plan.",
            cells: {
              choice: "Open",
              why: "A few minutes of free extra calls loses almost nothing, and refusing paying and free users alike would.",
            },
            accept: { choice: ["Local limit per server"] },
          },
          {
            prompt:
              "Calls from 8 servers to a card network that fines the company for going over 200 calls a second in total.",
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
        "A hit moves the key to the head. A set of a new key puts it at the head, first removing the tail from the list and the map if the node is full. A set of an existing key updates it and moves it to the head. A miss changes nothing.",
        "The list starts as fig, kiwi, lime. For each operation, give the result and the list afterwards, most recent first.",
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
          { id: "list", label: "List afterwards", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "GET lime",
            cells: {
              result: "Hit",
              list: "lime, fig, kiwi",
              why: "The map finds lime's node at once; unlinking it and linking it at the head changes a few pointers, whatever the size.",
            },
          },
          {
            prompt: "SET plum",
            cells: { result: "Stored", list: "plum, lime, fig, kiwi", why: "A fourth key fits." },
          },
          {
            prompt: "SET date",
            cells: {
              result: "Stored, one evicted",
              list: "date, plum, lime, fig",
              why: "The node is full, so the tail, kiwi, leaves the list and the map. The tail pointer finds it with no search.",
            },
          },
          {
            prompt: "GET kiwi",
            cells: {
              result: "Miss",
              list: "date, plum, lime, fig",
              why: "kiwi was evicted. The caller reads the source, and would usually SET it next.",
            },
          },
          {
            prompt: "SET fig with a new value",
            cells: {
              result: "Stored",
              list: "fig, date, plum, lime",
              why: "fig exists, so nothing is evicted: its value changes and it moves from the tail to the head.",
            },
          },
          {
            prompt: "GET pear",
            cells: {
              result: "Miss",
              list: "fig, date, plum, lime",
              why: "Never stored.",
            },
          },
          {
            prompt: "SET pear",
            cells: {
              result: "Stored, one evicted",
              list: "pear, fig, date, plum",
              why: "lime is the least recently used now, so it goes.",
            },
          },
        ],
      },
    },
    {
      id: "ring-for-cache",
      type: "predict",
      title: "What a node change does to a cache",
      subskills: ["lru-ring"],
      prompt: [
        "A cache tier of 4 nodes holds 2 million keys, spread evenly. It serves 50,000 reads a second, spread evenly over the keys, with a 95 percent hit rate; every miss reads the database. A key that changes node misses until it is cached again.",
        "For each change, give the keys that change node and the database reads a second just after the change, before anything is cached again.",
      ],
      table: {
        promptLabel: "Change",
        columns: [
          { id: "moved", label: "Keys that change node", marking: "exact" },
          { id: "db", label: "Database reads a second", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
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
              why: "A key stays only if its hash gives the same remainder mod 4 and mod 5, which is 1 hash in 5. Four in five keys move, and only a fifth of the hits survive.",
            },
            calc: {
              moved: "2_000_000 * 4 // 5",
              db: "round(50_000 * (1 - 0.95 / 5))",
              why: ["1", "5", "4"],
            },
          },
          {
            prompt: "A ring with many virtual points per node, and a fifth node is added",
            cells: {
              moved: "400,000",
              db: "12,000",
              why: "The new node takes a fifth of the ring, and only those keys move.",
            },
            calc: { moved: "2_000_000 // 5", db: "round(50_000 * (1 - 0.95 * 4 / 5))" },
          },
          {
            prompt: "The same ring, and one of the 4 nodes fails",
            cells: {
              moved: "500,000",
              db: "14,375",
              why: "Only the failed node's quarter moves, spread over the other three by their virtual points.",
            },
            calc: { moved: "2_000_000 // 4", db: "round(50_000 * (1 - 0.95 * 3 / 4))" },
          },
          {
            prompt: "Keys placed by hash mod N, and one of the 4 nodes fails",
            cells: {
              moved: "1,500,000",
              db: "38,125",
              why: "A key stays only if mod 4 and mod 3 agree, 1 hash in 4, so three quarters move, and the database sees about 15 times its usual misses.",
            },
            calc: {
              moved: "2_000_000 * 3 // 4",
              db: "round(50_000 * (1 - 0.95 / 4))",
              why: ["1", "4", "round(50_000 * (1 - 0.95 / 4) / 2_500)"],
            },
          },
        ],
      },
    },
    {
      id: "memory-or-durable",
      type: "trigger",
      title: "Nine unlabelled needs",
      subskills: ["structures", "single-thread", "lock-expiry"],
      prompt: [
        "Each requirement is shown without a label.",
        "Say whether an in-memory store meets it or it needs a durable one, name the building block, and give the words that decided it.",
      ],
      statements: [
        {
          text: "Design a rate limiter for a public API: 300 calls a minute per key, the same on all 12 servers.",
          answer: "In memory: a shared counter or token bucket in Redis",
          subconcept: "system-design.infrastructure-components.rate-limiter-and-distributed-cache",
          why: '"Design a rate limiter": counters every server shares, updated atomically. Losing them only resets an allowance.',
        },
        {
          text: "Players want a leaderboard of the top 100 this week, updated after every match.",
          answer: "In memory: a sorted set, rebuilt from match results kept in the database",
          subconcept: "system-design.infrastructure-components.rate-limiter-and-distributed-cache",
          why: '"Leaderboard": ordered by score, updated often, read from the top.',
        },
        {
          text: "Limit per user: each account may export its data 20 times an hour, wherever the request lands.",
          answer: "In memory: a shared counter or token bucket in Redis",
          subconcept: "system-design.infrastructure-components.rate-limiter-and-distributed-cache",
          why: '"Limit per user" across servers is a shared counter; a lost count costs little.',
        },
        {
          text: "Design a cache in front of the pricing service so that it sees a tenth of today's reads.",
          answer:
            "In memory: an LRU cache spread over nodes, with the pricing service as the source",
          subconcept: "system-design.infrastructure-components.rate-limiter-and-distributed-cache",
          why: '"Design a cache": the copy can be lost, because the source still has the data.',
        },
        {
          text: "A lock must stop two transfers from the same account being applied together, and a mistake moves real money.",
          answer:
            "Durable: a conditional write or a fencing check in the ledger's database, with any Redis lock only as a first gate",
          subconcept: "system-design.infrastructure-components.rate-limiter-and-distributed-cache",
          why: '"Lock", where a second holder is never acceptable: an expiring in-memory lock alone can let two through.',
        },
        {
          text: "Only one person can book it: each consultation slot goes to one patient, and a booking must survive any server failure.",
          answer: "Not this subconcept: a conditional write in the database (SD-M3.1)",
          subconcept: "system-design.correctness-patterns.dealing-with-contention",
          why: '"Only one person can book it" is contention over one row, SD-M3.1, and the booking must be durable.',
        },
        {
          text: "Uploads are slow to transcode, so we want to process in the background, and no job may be lost if a worker dies.",
          answer: "Not this subconcept: a durable queue (SD-D3.2)",
          subconcept: "system-design.building-blocks.queues-and-streams",
          why: '"Process in the background" without losing work is a queue with acknowledgements, SD-D3.2.',
        },
        {
          text: "Users want full-text search over their saved notes.",
          answer: "Not this subconcept: a search store fed from the database (SD-M5.3)",
          subconcept: "system-design.technology-deep-dives.core-databases-in-depth",
          why: '"Full-text search" needs an inverted index, SD-M5.3.',
        },
        {
          text: "A tow-truck firm must offer each breakdown to the closest drivers, whose trucks are on the move all day.",
          answer: "Not this subconcept: an in-memory geospatial index (SD-M4.2)",
          subconcept: "system-design.data-shape-patterns.proximity-based-services",
          why: '"Closest drivers" is a proximity query, SD-M4.2, even though the index lives in memory.',
        },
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
            text: "A hash of player to score, sorted by the app on every read.",
            wrongIdea: "Sorting on every read is cheap at any size.",
          },
          {
            correct: true,
            text: "A sorted set for ranks, one ZADD per match and one ZREVRANK per read, with each score also saved in a database.",
          },
          {
            correct: false,
            text: "A list kept in score order by inserting each score in its place.",
            wrongIdea: "A list finds a position quickly.",
          },
          {
            correct: false,
            text: "A sorted set as the only record of every score, with no copy elsewhere.",
            wrongIdea: "An in-memory store keeps its data through a crash.",
          },
        ],
      },
      {
        id: "events-for-three-readers",
        subskill: "structures",
        question:
          "Three services must each read every signup event at their own pace, and a fourth, added later, must start from last Tuesday. Which structure fits?",
        options: [
          {
            correct: false,
            text: "A pub/sub channel that every service subscribes to.",
            wrongIdea: "A message sent to an absent subscriber waits for it.",
          },
          {
            correct: false,
            text: "One list that every service pops from.",
            wrongIdea: "Popping lets several readers each see every item.",
          },
          {
            correct: true,
            text: "A stream that keeps two weeks of events and trims older ones, with a consumer group per service.",
          },
          {
            correct: false,
            text: "One sorted set of events, from which each service deletes what it has read.",
            wrongIdea: "Deleting on read lets several readers each see every item.",
          },
        ],
      },
      {
        id: "after-power-cut",
        subskill: "single-thread",
        question:
          "A Redis node with persistence switched off and no replica restarts after a power cut. What does it hold?",
        options: [
          {
            correct: false,
            text: "Every key, because Redis writes each change to disk.",
            wrongIdea: "An in-memory store keeps its data through a crash.",
          },
          { correct: true, text: "Nothing: every key is gone." },
          {
            correct: false,
            text: "Every key except those written in the last second.",
            wrongIdea: "An in-memory store keeps its data through a crash.",
          },
          {
            correct: false,
            text: "Only the keys that had no expiry.",
            wrongIdea: "Keys without an expiry are kept on disk.",
          },
        ],
      },
      {
        id: "two-incrementers",
        subskill: "single-thread",
        question:
          "Two app servers each send INCR to the same counter 700 times, at the same time, starting from 0. What is the final value?",
        options: [
          {
            correct: false,
            text: "Somewhere between 700 and 1,400, depending on timing.",
            wrongIdea: "Two clients' commands can interleave inside one command.",
          },
          { correct: true, text: "1,400" },
          {
            correct: false,
            text: "700, because the two servers overwrite each other.",
            wrongIdea: "Two clients' commands can interleave inside one command.",
          },
          {
            correct: false,
            text: "1,400 only if every INCR is wrapped in a transaction.",
            wrongIdea: "A single command needs a transaction to be atomic.",
          },
        ],
      },
      {
        id: "pause-past-expiry",
        subskill: "lock-expiry",
        question:
          "A lock is taken with SET NX and an expiry of 27 s. The holder stalls for 33 s in a garbage-collection pause, then writes. What can happen?",
        options: [
          {
            correct: false,
            text: "Nothing bad: the expiry makes the lock safe.",
            wrongIdea: "A lock with an expiry is always safe.",
          },
          {
            correct: false,
            text: "Redis refuses the holder's write, because its lock has expired.",
            wrongIdea: "A lock with an expiry is always safe.",
          },
          {
            correct: true,
            text: "Another worker took the lock after 27 s, and both write, unless the resource checks a fencing token.",
          },
          {
            correct: false,
            text: "Nothing: a lock does not expire while its holder's process is alive.",
            wrongIdea: "Redis knows whether the holder is still alive.",
          },
        ],
      },
      {
        id: "release-the-lock",
        subskill: "lock-expiry",
        question: "How should a worker release a Redis lock it took with SET NX and an expiry?",
        options: [
          {
            correct: false,
            text: "DEL the key.",
            wrongIdea: "The key can only hold the caller's own lock.",
          },
          {
            correct: false,
            text: "GET the key, compare it with its token, then DEL, as two commands.",
            wrongIdea: "Two separate commands run as one step.",
          },
          {
            correct: true,
            text: "Run one script that deletes the key only if it still holds the worker's token.",
          },
          {
            correct: false,
            text: "Take the lock with no expiry next time, so that releasing is never needed early.",
            wrongIdea: "A lock with no expiry is safe if the holder always releases it.",
          },
        ],
      },
      {
        id: "fixed-window-edge",
        subskill: "limiter-algorithms",
        question:
          "A fixed window allows 85 requests per calendar minute. What is the most one client can get through within 2 seconds?",
        options: [
          {
            correct: false,
            text: "85",
            wrongIdea: "A fixed window never lets through more than its limit.",
          },
          { correct: true, text: "170" },
          {
            correct: false,
            text: "86",
            wrongIdea: "A fixed window never lets through more than its limit.",
          },
          {
            correct: false,
            text: "3",
            wrongIdea: "The limit is spread evenly over the minute.",
          },
        ],
      },
      {
        id: "seven-servers",
        subskill: "limiter-algorithms",
        question:
          "Seven API servers each enforce 35 requests a minute per user in their own memory, behind a round-robin balancer. How many requests can one user get through in a minute?",
        options: [
          {
            correct: false,
            text: "35",
            wrongIdea: "Each server can count rate limits on its own.",
          },
          { correct: true, text: "245" },
          {
            correct: false,
            text: "35, because a balancer sends each user to one server.",
            wrongIdea: "Each server can count rate limits on its own.",
          },
          {
            correct: false,
            text: "5, the limit divided by the servers.",
            wrongIdea: "Each server enforces its share of the limit automatically.",
          },
        ],
      },
      {
        id: "exact-across-servers",
        subskill: "limiter-algorithms",
        question: "Which design keeps a per-user limit exact across many servers?",
        options: [
          {
            correct: false,
            text: "Each server counts locally and sends its counts to the others every minute.",
            wrongIdea: "Each server can count rate limits on its own.",
          },
          {
            correct: false,
            text: "A shared counter read with GET and written back with SET.",
            wrongIdea: "Reading a value and then writing it back is atomic.",
          },
          {
            correct: true,
            text: "A shared store updated by one atomic increment or script, with the expiry set in the same step.",
          },
          {
            correct: false,
            text: "A fixed window per server, since windows reset together.",
            wrongIdea: "A fixed window never lets through more than its limit.",
          },
        ],
      },
      {
        id: "weather-api-down",
        subskill: "fail-open-closed",
        question:
          "The limiter for a free public weather API cannot reach its store. What is the best default?",
        options: [
          {
            correct: false,
            text: "Fail closed and refuse every request until the store is back.",
            wrongIdea: "A protective component should take the service down with it.",
          },
          {
            correct: true,
            text: "Fail open, with a rough limit in each server's memory, and alert.",
          },
          {
            correct: false,
            text: "Fail open with no limit at all and tell nobody, since the store will be back.",
            wrongIdea: "A missing limiter needs no fallback and no alert.",
          },
          {
            correct: false,
            text: "Hold each request until the store answers, however long that takes.",
            wrongIdea: "Waiting on a dead dependency costs nothing.",
          },
        ],
      },
      {
        id: "sms-limiter-down",
        subskill: "fail-open-closed",
        question:
          "A limiter guards an endpoint that sends paid SMS codes, and its store goes down. What should it do?",
        options: [
          {
            correct: false,
            text: "Fail open, because the store will return with every counter intact.",
            wrongIdea: "An in-memory store keeps its data through a crash.",
          },
          {
            correct: false,
            text: "Fail open, because each server's own counter enforces the same limit.",
            wrongIdea: "Each server can count rate limits on its own.",
          },
          {
            correct: true,
            text: "Fail closed, or allow only a strict local limit, because every extra message costs money.",
          },
          {
            correct: false,
            text: "Fail open, because a limiter must never refuse a real user.",
            wrongIdea: "The same choice suits every limiter.",
          },
        ],
      },
      {
        id: "why-map-and-list",
        subskill: "lru-ring",
        question: "Why does an LRU cache pair a hash map with a doubly linked list?",
        options: [
          {
            correct: false,
            text: "The list alone is enough, scanning it to find each key.",
            wrongIdea: "A list finds a key quickly.",
          },
          {
            correct: false,
            text: "The map alone is enough, scanning its entries for the oldest when full.",
            wrongIdea: "Finding the oldest entry in a map is quick.",
          },
          {
            correct: true,
            text: "The map finds a key at once, and the list gives the least recently used at its tail, so get and set both take constant time.",
          },
          {
            correct: false,
            text: "The list keeps keys in sorted order, so range reads are fast.",
            wrongIdea: "The recency list is ordered by key.",
          },
        ],
      },
      {
        id: "mod-fifty-three",
        subskill: "lru-ring",
        question:
          "A cache tier places keys by hash mod 52. A fifty-third node is added. About what share of keys change node?",
        options: [
          {
            correct: false,
            text: "About 1 in 53",
            wrongIdea: "Modulo hashing moves few keys when a node is added.",
          },
          { correct: true, text: "About 52 in 53" },
          {
            correct: false,
            text: "None: the old nodes keep their keys and the new one starts empty.",
            wrongIdea: "Modulo hashing moves few keys when a node is added.",
          },
          {
            correct: false,
            text: "Exactly half",
            wrongIdea: "A node change always splits the keys in two.",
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
            asks: "The structure that holds each board, and why it beats the next best.",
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
            asks: "How an entry's time to live is enforced.",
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
            asks: "Open, closed or a local limit, and why.",
            subskills: ["fail-open-closed"],
          },
          {
            id: "detection",
            label: "Detection",
            asks: "How the limiter notices the store is down or slow, and how fast.",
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
            asks: "The things the system stores.",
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
            asks: "The components and the calls between them, including where counters live.",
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
            asks: "The hard parts: atomic updates, scaling the store, failure, and hot keys.",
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
          "A sorted set per board, with ZADD or ZINCRBY on each score and ZREVRANGE 0 99 WITHSCORES for the top 100.",
          "A player's own rank from ZREVRANK, so the board need not be trimmed to 100 if ranks are shown to everyone.",
          "Costs of about log n per update and log n plus 100 per read.",
          "Ties handled: equal scores order by member name, or a tiebreaker is folded into the score.",
          "Scores kept in a durable database as well, and the board rebuilt from them after a loss.",
          "A separate key per period, such as per week, with an expiry, and a plan for a very hot board, such as caching the top 100 for a second.",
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
          "The choice follows from what the limit protects: capacity favours open, money or security favours closed.",
          "A middle path named: a rough limit kept in each server's memory.",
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
