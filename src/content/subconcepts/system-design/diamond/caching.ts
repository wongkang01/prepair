// SD-D2.1 Caching, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Hop = { from: string; to: string; text: string; lost?: boolean };
type Named = { name: string; value: string | number };
type Row = (string | number)[];

const cacheColumns = ["key", "value", "TTL left (s)"];

function cacheBox(rows: Row[], counters: Named[], highlight: number[] = []) {
  return {
    id: "cache",
    label: "Cache",
    kind: "cache" as const,
    data: [{ kind: "table" as const, name: "keys", columns: cacheColumns, rows, highlight }],
    counters,
  };
}

const hitsMisses = (hits: number, misses: number): Named[] => [
  { name: "hits", value: hits },
  { name: "misses", value: misses },
];

// Preset A: one forecast key through a miss, a hit, an update and an expiry. Time to live 180 s.

function forecast(
  time: number,
  cached: Row | null,
  stored: string,
  hits: number,
  misses: number,
  request: Hop | null,
) {
  return {
    type: "system" as const,
    components: [
      { id: "reader", label: "Reader", kind: "client" as const },
      { id: "forecaster", label: "Forecaster", kind: "client" as const },
      {
        id: "service",
        label: "Forecast service",
        kind: "service" as const,
        counters: [{ name: "time", value: `${time} s` }],
      },
      cacheBox(cached ? [cached] : [], hitsMisses(hits, misses)),
      {
        id: "db",
        label: "Database",
        kind: "store" as const,
        data: [
          {
            kind: "table" as const,
            name: "forecasts",
            columns: ["town", "forecast"],
            rows: [["york", stored]],
          },
        ],
      },
    ],
    links: [
      { from: "reader", to: "service" },
      { from: "forecaster", to: "service" },
      { from: "service", to: "cache" },
      { from: "service", to: "db" },
    ],
    request,
  };
}

const york = (value: string, left: number): Row => ["forecast:york", value, left];

// Preset B: a popular key expires under load. The database answers about 400 queries a second.

function deals(
  cached: Row | null,
  misses: number,
  inFlight: number,
  dbStatus: "up" | "unhealthy",
  request: Hop | null,
) {
  return {
    type: "system" as const,
    components: [
      { id: "readers", label: "Readers", kind: "client" as const },
      { id: "service", label: "Shop service", kind: "service" as const },
      cacheBox(cached ? [cached] : [], [{ name: "misses", value: misses }]),
      {
        id: "db",
        label: "Database",
        kind: "store" as const,
        status: dbStatus,
        counters: [
          { name: "queries in flight", value: inFlight },
          { name: "capacity", value: "400 a second" },
        ],
      },
    ],
    links: [
      { from: "readers", to: "service" },
      { from: "service", to: "cache" },
      { from: "service", to: "db" },
    ],
    request,
  };
}

const dealsKey: Row = ["deals:today", "12 deals", 60];
const lockKey: Row = ["lock:deals:today", "held", 5];

// Preset C: a price update races a read. Time to live 240 s.

function priceRace(
  cached: Row | null,
  stored: string,
  request: Hop | null,
  highlight: number[] = [],
) {
  return {
    type: "system" as const,
    components: [
      { id: "writer", label: "Price editor", kind: "client" as const },
      { id: "reader", label: "Shopper", kind: "client" as const },
      { id: "service", label: "Shop service", kind: "service" as const },
      cacheBox(cached ? [cached] : [], [], highlight),
      {
        id: "db",
        label: "Database",
        kind: "store" as const,
        data: [
          {
            kind: "table" as const,
            name: "prices",
            columns: ["item", "price"],
            rows: [[17, stored]],
          },
        ],
      },
    ],
    links: [
      { from: "writer", to: "service" },
      { from: "reader", to: "service" },
      { from: "service", to: "cache" },
      { from: "service", to: "db" },
    ],
    request,
  };
}

const price17 = (value: string, left: number): Row => ["price:17", value, left];

export default {
  id: "system-design.core-concepts.caching",
  code: "SD-D2.1",
  track: "system-design",
  tier: "diamond",
  subtier: 1,
  pattern: "Core Concepts",
  name: "Caching",
  summary:
    "Serve repeated reads from a copy that is faster to reach than the database: choose where the copy lives, keep it in step with cache-aside and invalidation, bound its age with a time to live, and know the failures and the data that should never be cached.",
  buildsOn: [
    "system-design.storage-fundamentals.database-indexing",
    "system-design.networking-fundamentals.http-semantics",
    "system-design.delivery-framework.requirements-and-estimation",
  ],
  followedBy: [
    "system-design.building-blocks.blob-storage-and-cdn",
    "system-design.scaling-patterns.scaling-reads",
    "system-design.infrastructure-components.rate-limiter-and-distributed-cache",
    "system-design.core-concepts.replication-and-cap",
    "system-design.small-designs.small-designs",
  ],

  triggers: [
    "read-heavy",
    "the same data is requested again and again",
    "reduce load on the database",
    "slightly stale is fine",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A cache keeps a copy of data somewhere faster to reach than its source. It pays off when the same data is read many times between changes, and it costs freshness: the copy can lag behind. A football club's fixture list is a good fit.",
      },
      {
        kind: "text",
        text: "A copy can live on the user's device, in a CDN near the user, in the memory of each service instance, or in an external cache such as Redis that every instance shares. The nearer the user, the faster a hit, and the harder it is to take a copy back.",
      },
      {
        kind: "text",
        text: "Cache-aside is the usual read path. The service asks the cache first and returns the copy on a hit. On a miss it reads the database, stores the result with a time to live, and returns it. On a write it changes the database and removes the key; which of the two comes first is yours to work out.",
      },
      {
        kind: "text",
        text: "A full cache evicts something, most often the least recently used key. A time to live caps a copy's age: a song's play count cached for 15 minutes is never more than 15 minutes behind.",
      },
      {
        kind: "text",
        text: "Three failures recur: many requests missing one key at once, copies that outlive a change, and one key too popular for its node. Some data should never be cached.",
      },
    ],
    links: [
      {
        title: "Caching for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/caching",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "where",
        title: "Where to cache",
        statement: "Choose where to cache: client, CDN, in-process or an external cache.",
        opening:
          '"A ski resort\'s app shows lift status, which changes a few times an hour, to 80,000 skiers on the mountain. Where would you cache it?"',
        level4:
          '"Lift status is the same for every skier and tiny, so I keep a copy in each service instance\'s memory with a short time to live, say 30 seconds: every instance can afford it, and it saves a network hop on every read. A Cache-Control max-age of the same length lets phones and a CDN reuse the response too. I would not add an external cache just for this, because one shared copy of a small value only adds a hop. The edge case is a lift closing for safety. A copy on a phone cannot be deleted from the server, so if closures must show at once I keep the max-age short or push the change. The cost is one database read per instance each time the copy expires, which is nothing."',
        belowLevel4:
          "The player puts everything in Redis, or cannot say how a copy on the client or in a CDN is taken back.",
      },
      {
        id: "cache-aside",
        title: "Cache-aside",
        statement: "Write the cache-aside read path and the invalidation on write.",
        opening:
          '"Write the read path for a hotel\'s room-rates endpoint with a cache, and say what happens when a manager changes a rate."',
        level4:
          '"The key is built from the hotel and the date. The service asks the cache; on a hit it returns the copy. On a miss it reads the database, stores the result with a time to live and returns it. When a manager changes a rate, the service updates the database first and then deletes the key, so the next read rebuilds it from the new row. I delete rather than overwrite, because two writers racing to set the key can leave the older value there. If I deleted first, a reader could slip in between, read the old row and put it back for a whole time to live. A read costs one cache round trip, plus one database read on a miss. If the cache is down, reads fall back to the database with a cap, so the database is not flooded."',
        belowLevel4:
          "The player updates the cache and the database in either order without seeing the race, forgets the time to live, or makes the cache the only copy.",
        followUps: [
          {
            when: "The player deletes the key before updating the database.",
            ask: '"A reader arrives between your delete and your update. What does it put in the cache, and for how long?"',
          },
        ],
      },
      {
        id: "eviction-ttl",
        title: "Eviction and time to live",
        statement: "Choose an eviction policy and a time to live.",
        opening:
          '"Your cache holds 2 GB and the data read in a day is 9 GB. What do you evict, and what time to live do you give exchange rates that the provider updates every 20 minutes?"',
        level4:
          '"With less than a quarter of the day\'s data fitting, I evict the least recently used keys, because what was read recently is the best guess at what is read next. If a nightly job reads every key once, LRU would throw out the popular keys for one-off reads, so I would keep that job off the cache or use LFU, which counts reads. For rates that change every 20 minutes, a time to live of a few minutes caps how old a quote can be; if a stale rate costs money, I delete the key on each update and keep the time to live as a backstop. A longer time to live gives more hits and older data, so I pick it from the staleness the business accepts, not from the hit rate. Edge case: many keys set at once with one time to live expire together, so I add a few random seconds."',
        belowLevel4:
          "The player gives one time to live to everything, says a longer one is always better, or cannot say what LRU drops first.",
      },
      {
        id: "failure-modes",
        title: "Failure modes",
        statement:
          "Name the failure modes: stampede, stale data and hot keys, with one fix for each.",
        opening:
          '"A news site\'s front-page key expires during a breaking story and the database falls over. What happened, and what else can go wrong with this cache?"',
        level4:
          '"That is a stampede: every request that missed went to the database at the same moment. The fix is to let one request rebuild the key while the others wait briefly or get the old copy, or to refresh a hot key a little before it expires. The second failure is stale data: a copy that outlives a change because the write never deleted it. Fix it by deleting on write, with the time to live as a backstop. The third is a hot key: one key so popular that the single cache node holding it is overloaded while the rest idle. Fix it with copies of the key under several names on different nodes, or a short-lived copy in each instance. One edge case in the first fix: the rebuild lock needs its own expiry, or a rebuilder that crashes blocks everyone."',
        belowLevel4:
          'The player names the failures without fixes, or answers "add more cache servers" for a hot key, which leaves the key on one node.',
      },
      {
        id: "what-not",
        title: "What not to cache",
        statement: "Say what should not be cached.",
        opening: '"What in a ticket marketplace would you refuse to cache?"',
        level4:
          "\"The seats left at the moment of purchase. That number decides whether a sale goes through, and a stale copy oversells, so the purchase reads the database inside its transaction. The browsing page may show a cached count with a short time to live, as long as checkout checks again. Anything private, such as a buyer's order history, never goes in a shared CDN cache, where another user could be served it. One-off reads, such as an admin's search across last year's sales, only push useful keys out. And data written more often than it is read, such as a seller's price that a bot changes every few seconds, costs a delete per write for almost no hits. My rule: cache when reads repeat and a stale copy is harmless, and say the staleness out loud.\"",
        belowLevel4:
          "The player caches every slow read, including balances or stock counts that decide something.",
      },
    ],
  },

  drills: [
    {
      id: "one-key",
      type: "trace",
      title: "One key through a miss, a hit, an update and an expiry",
      subskills: ["cache-aside", "eviction-ttl"],
      prompt: [
        "A bus company's service reads stop timetables with cache-aside. The key is `stop:4417`, the time to live is 120 s, and a write updates the database and then deletes the key. A copy stored at time t expires at t + 120. The cache starts empty, and the database says the next bus leaves at 08:05. Ignore network time, and count database reads only, not writes.",
        "For each event, give the cache's answer, the database reads so far, the time to live left on the key afterwards, and what the rider gets.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          {
            id: "result",
            label: "Cache answer",
            marking: "choice",
            options: ["Hit", "Miss", "No read"],
          },
          { id: "reads", label: "Database reads so far", marking: "exact" },
          { id: "ttl", label: "TTL left afterwards (s)", marking: "exact" },
          { id: "returns", label: "The rider gets", marking: "judged" },
        ],
        rows: [
          {
            prompt: "t = 0 s: a rider reads the timetable.",
            cells: {
              result: "Miss",
              reads: "1",
              ttl: "120",
              returns: "08:05, from the database, which is now also in the cache.",
            },
            calc: { reads: "0 + 1", ttl: "0 + 120" },
          },
          {
            prompt: "t = 45 s: a rider reads it.",
            cells: { result: "Hit", reads: "1", ttl: "75", returns: "08:05, from the cache." },
            calc: { reads: "0 + 1", ttl: "120 - 45" },
          },
          {
            prompt: "t = 50 s: the 08:05 bus moves to 08:10, and the write path runs.",
            cells: {
              result: "No read",
              reads: "1",
              ttl: "none",
              returns: "Nothing is read. The database says 08:10 and the key is gone.",
            },
            accept: { ttl: ["0", "deleted", "key deleted"] },
            calc: { reads: "0 + 1" },
          },
          {
            prompt: "t = 52 s: a rider reads it.",
            cells: {
              result: "Miss",
              reads: "2",
              ttl: "120",
              returns: "08:10, from the database, stored again.",
            },
            calc: { reads: "1 + 1", ttl: "0 + 120" },
          },
          {
            prompt: "t = 160 s: a rider reads it.",
            cells: { result: "Hit", reads: "2", ttl: "12", returns: "08:10, from the cache." },
            calc: { reads: "1 + 1", ttl: "52 + 120 - 160" },
          },
          {
            prompt: "t = 200 s: a rider reads it.",
            cells: {
              result: "Miss",
              reads: "3",
              ttl: "120",
              returns: "08:10, from the database. The copy expired at 172 s.",
            },
            calc: { reads: "2 + 1", ttl: "0 + 120", returns: "52 + 120" },
          },
          {
            prompt: "t = 230 s: a rider reads it.",
            cells: { result: "Hit", reads: "3", ttl: "90", returns: "08:10, from the cache." },
            calc: { reads: "2 + 1", ttl: "200 + 120 - 230" },
          },
        ],
      },
    },
    {
      id: "during-the-write",
      type: "predict",
      title: "What a reader sees during a price change",
      subskills: ["cache-aside", "failure-modes"],
      prompt: [
        "A shop caches each item's price with cache-aside and a time to live of 300 s. A reader that misses reads the database at once and stores what it read, with a fresh 300 s. Item 52's price is changing from £8 to £6.",
        "Each row is a separate run from the same start: the cache holds £8 for item 52, stored 100 s before the change begins.",
        "Say what the reader sees, or what the cache ends up holding, and how long stale reads can go on.",
      ],
      table: {
        promptLabel: "Order of events",
        columns: [
          { id: "sees", label: "Sees or holds", marking: "judged" },
          { id: "lasts", label: "Stale reads go on for", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "The writer updates the database, then deletes the key 40 ms later. A reader reads 10 ms after the update.",
            cells: {
              sees: "£8, from the cache.",
              lasts: "At most 40 ms, until the delete. Then the next reader misses and gets £6.",
            },
          },
          {
            prompt:
              "The writer updates the database, then deletes the key 40 ms later. A reader reads 50 ms after the update.",
            cells: {
              sees: "£6: the key is gone, so the reader misses and reads the database.",
              lasts: "No stale read for this reader.",
            },
          },
          {
            prompt:
              "The writer deletes the key, then updates the database 40 ms later. A reader reads 10 ms after the delete.",
            cells: {
              sees: "£8. It misses, reads the old row before the update, and stores £8 again.",
              lasts:
                "About 300 s: every reader until the copy it stored expires sees £8, though the database says £6.",
            },
          },
          {
            prompt:
              "The writer updates the database, but the delete fails because the cache is briefly unreachable, and nothing retries it.",
            cells: {
              sees: "£8, from the cache.",
              lasts: "200 s more, until the copy stored 100 s ago expires.",
            },
            calc: { lasts: ["300 - 100", "0 + 100"] },
          },
          {
            prompt: "As the row above, but the shop's keys have no time to live.",
            cells: {
              sees: "£8, from the cache.",
              lasts: "No limit: until the key is evicted or the cache restarts.",
            },
          },
          {
            prompt:
              "No delete: each writer updates the database and then sets the cache to its own value. Writer A sets the database to £6, then writer B sets it to £7. B sets the cache to £7, then A, delayed, sets the cache to £6.",
            cells: {
              sees: "The cache holds £6 while the database holds £7.",
              lasts:
                "Up to 300 s, until that copy expires. A delete cannot go wrong this way, because whoever rebuilds reads the latest row.",
            },
          },
        ],
      },
    },
    {
      id: "three-instances",
      type: "predict",
      title: "In-process copies on three instances",
      subskills: ["where", "cache-aside"],
      prompt: [
        "Three instances, A, B and C, each keep their own in-process cache of a shop's opening hours, with a time to live of 600 s. At t = 0 s each of them stored the old hours. At t = 100 s a manager's update reaches A, which writes the database and deletes the key from its own cache only.",
        "Customer requests then arrive in turn: A at 110 s, B at 120 s, C at 130 s, A at 140 s.",
        "For each row, say which hours the customer sees and why.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          {
            id: "sees",
            label: "Sees",
            marking: "choice",
            options: ["Old hours", "New hours"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "To A at 110 s",
            cells: {
              sees: "New hours",
              why: "A deleted its copy, so it misses, reads the database and stores the new hours.",
            },
          },
          {
            prompt: "To B at 120 s",
            cells: {
              sees: "Old hours",
              why: "B's copy lives until 600 s, 480 s from now, and nothing told B about the update.",
            },
            calc: { why: ["0 + 600", "0 + 600 - 120"] },
          },
          {
            prompt: "To C at 130 s",
            cells: { sees: "Old hours", why: "The same as B: C's copy lives until 600 s." },
            calc: { why: "0 + 600" },
          },
          {
            prompt: "To A at 140 s",
            cells: { sees: "New hours", why: "A hit on the copy A stored at 110 s." },
          },
          {
            prompt:
              "To B just before 600 s. In Why, also give how long after the update some customer can still see the old hours.",
            cells: {
              sees: "Old hours",
              why: "500 s, until B's and C's copies expire at 600 s. A customer who refreshes can see both answers.",
            },
            calc: { why: ["600 - 100", "0 + 600"] },
          },
          {
            prompt:
              "The same, but A, B and C share one external cache, and A deletes the shared key at 100 s. To B at 120 s",
            cells: {
              sees: "New hours",
              why: "There is one copy, and A deleted it, so B misses and reads the database.",
            },
          },
        ],
      },
    },
    {
      id: "choose-the-layer",
      type: "predict",
      title: "Where each copy should live",
      subskills: ["where", "what-not"],
      prompt: ["For each item, choose where to cache it, if anywhere, and say why."],
      table: {
        promptLabel: "Item",
        columns: [
          {
            id: "layer",
            label: "Layer",
            marking: "choice",
            options: ["Client", "CDN", "In-process", "External cache", "Do not cache"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A magazine's article photos, read by visitors on three continents and never edited after publishing",
            cells: {
              layer: "CDN",
              why: "Many readers far away want the same bytes, and there is nothing to take back.",
            },
          },
          {
            prompt: "A user's own avatar and settings, fetched by their browser on every page",
            cells: {
              layer: "Client",
              why: "Only that user reads them, and a max-age or an ETag check lets the browser reuse its copy.",
            },
          },
          {
            prompt:
              "Feature flags: a few hundred bytes that every request checks, changed a few times a week, where 30 s of delay is fine",
            cells: {
              layer: "In-process",
              why: "Tiny and read all the time, so every instance can hold its own copy, and the time to live bounds the delay.",
            },
          },
          {
            prompt:
              "Product details served by 40 instances: 30 GB in all, read 20,000 times a second, and an edit must show everywhere within a second",
            cells: {
              layer: "External cache",
              why: "Too big for each instance to hold, and one shared copy can be deleted once on a write.",
            },
          },
          {
            prompt: "The balance that decides whether a card payment is approved",
            cells: {
              layer: "Do not cache",
              why: "It decides something, so it must be the current value from the database.",
            },
          },
        ],
      },
    },
    {
      id: "lru-trace",
      type: "trace",
      title: "LRU with room for three keys",
      subskills: ["eviction-ttl"],
      prompt: [
        "A cache has room for three keys and evicts the least recently used one. A read of a key that is not in the cache is a miss: the key is loaded, and if the cache is full one key is evicted first. A hit makes the key the most recently used. The cache starts empty.",
        "The requests, in order, are P, Q, P, R, S, P, Q, T, P, then a nightly job reads U, V and W once each, then P again.",
        "For each request give the cache's answer, the key evicted, and the keys held afterwards from least to most recently used.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          { id: "result", label: "Answer", marking: "choice", options: ["Hit", "Miss"] },
          { id: "evicted", label: "Evicted, in order", marking: "exact" },
          { id: "held", label: "Held afterwards", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Requests 1 and 2: P, then Q",
            cells: { result: "Miss", evicted: "none", held: "P, Q" },
          },
          { prompt: "Request 3: P", cells: { result: "Hit", evicted: "none", held: "Q, P" } },
          { prompt: "Request 4: R", cells: { result: "Miss", evicted: "none", held: "Q, P, R" } },
          { prompt: "Request 5: S", cells: { result: "Miss", evicted: "Q", held: "P, R, S" } },
          { prompt: "Request 6: P", cells: { result: "Hit", evicted: "none", held: "R, S, P" } },
          { prompt: "Request 7: Q", cells: { result: "Miss", evicted: "R", held: "S, P, Q" } },
          { prompt: "Request 8: T", cells: { result: "Miss", evicted: "S", held: "P, Q, T" } },
          { prompt: "Request 9: P", cells: { result: "Hit", evicted: "none", held: "Q, T, P" } },
          {
            prompt: "Requests 10 to 12: the nightly job reads U, then V, then W",
            cells: {
              result: "Miss",
              evicted: "Q, T, P",
              held: "U, V, W. The job's one-off reads pushed out P, the most popular key.",
            },
          },
          {
            prompt: "Request 13: P",
            cells: { result: "Miss", evicted: "U", held: "V, W, P" },
          },
        ],
      },
    },
    {
      id: "policy-hits",
      type: "predict",
      title: "Hits under four policies",
      subskills: ["eviction-ttl"],
      prompt: [
        "A cache starts empty and serves 13 requests in order: P, Q, P, R, S, P, Q, T, P, U, V, W, P.",
        "FIFO evicts the key that was loaded earliest, whatever has been read since. LFU evicts the key with the fewest reads since it was last loaded, and breaks a tie by evicting the least recently used of them.",
        "For each policy and size, give the number of hits and which requests they are.",
      ],
      table: {
        promptLabel: "Policy",
        columns: [
          { id: "hits", label: "Hits", marking: "exact" },
          { id: "which", label: "Which requests, and why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "LRU, room for 3 keys",
            cells: {
              hits: "3",
              which: "Requests 3, 6 and 9. The nightly job pushes P out, so request 13 misses.",
            },
            calc: { hits: "1 + 1 + 1" },
          },
          {
            prompt: "FIFO, room for 3 keys",
            cells: {
              hits: "2",
              which:
                "Requests 3 and 9. S evicts P at request 5 because P was loaded first, though it was just read.",
            },
            calc: { hits: "1 + 1" },
          },
          {
            prompt: "LFU, room for 3 keys",
            cells: {
              hits: "4",
              which:
                "Requests 3, 6, 9 and 13. P has the most reads, so the nightly job evicts the keys read once.",
            },
            calc: { hits: "1 + 1 + 1 + 1" },
          },
          {
            prompt: "LRU, room for 4 keys",
            cells: {
              hits: "5",
              which:
                "Requests 3, 6, 7, 9 and 13. One more slot keeps Q at request 7 and P through the job.",
            },
            calc: { hits: "1 + 1 + 1 + 1 + 1" },
          },
        ],
      },
    },
    {
      id: "ttl-cost",
      type: "predict",
      title: "What a time to live costs",
      subskills: ["eviction-ttl"],
      prompt: [
        "A key is read 50 times a second, evenly, all hour. With cache-aside, each miss reads the database once and stores the result; ignore misses that overlap.",
        "For each setting, give the database reads in one hour for this key, and the oldest copy a reader can be given.",
      ],
      table: {
        promptLabel: "Setting",
        columns: [
          { id: "reads", label: "Database reads an hour", marking: "exact" },
          { id: "oldest", label: "Oldest copy", marking: "judged" },
        ],
        rows: [
          {
            prompt: "No cache",
            cells: { reads: "180,000", oldest: "None: every read is current." },
            calc: { reads: "50 * 3_600" },
          },
          {
            prompt: "Time to live 1 s",
            cells: { reads: "3,600", oldest: "1 s." },
            calc: { reads: "3_600 / 1" },
          },
          {
            prompt: "Time to live 60 s",
            cells: { reads: "60", oldest: "60 s." },
            calc: { reads: "3_600 / 60" },
          },
          {
            prompt: "Time to live 3,600 s",
            cells: {
              reads: "1",
              oldest: "An hour, unless the write path deletes the key when the value changes.",
            },
            calc: { reads: "3_600 / 3_600" },
          },
          {
            prompt: "Time to live 60 s, and the key is read 5 times a second instead of 50",
            cells: {
              reads: "60",
              oldest:
                "60 s. Reads an hour depend on the time to live, not on how often the key is read.",
            },
            calc: { reads: "3_600 / 60" },
          },
        ],
      },
    },
    {
      id: "failure-week",
      type: "predict",
      title: "Four bad days for one cache",
      subskills: ["failure-modes"],
      prompt: [
        "A shop's cache is spread over eight nodes, and each key lives on exactly one node. Each row is one incident.",
        "Name the failure mode, say what happens with the numbers worked out, and give one fix.",
      ],
      table: {
        promptLabel: "Incident",
        columns: [
          {
            id: "mode",
            label: "Failure mode",
            marking: "choice",
            options: ["Stampede", "Stale data", "Hot key"],
          },
          { id: "happens", label: "What happens", marking: "judged" },
          { id: "fix", label: "One fix", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Monday 08:00: the key for today's deals expires. In the next 200 ms, 2,400 requests miss and each queries the database, which takes 600 queries a second.",
            cells: {
              mode: "Stampede",
              happens: "12,000 queries a second arrive, 20 times what the database takes.",
              fix: "Let one request rebuild the key while the others wait briefly or get the old copy, or refresh the key a little before it expires.",
            },
            calc: { happens: ["2_400 / 0.2", "2_400 / 0.2 / 600"] },
          },
          {
            prompt:
              "Tuesday: a seller renames a product. An hour later shoppers still see the old name. The key's time to live is 24 hours, and the write path never touches the cache.",
            cells: {
              mode: "Stale data",
              happens:
                "Every reader gets the old name until the copy expires, up to a day after it was stored.",
              fix: "Delete the key on every write, and keep the time to live as a backstop.",
            },
          },
          {
            prompt:
              "Wednesday: a pop star's profile key gets 150,000 reads a second. One node can serve about 100,000 a second; the node holding the key is overloaded while the other seven are nearly idle.",
            cells: {
              mode: "Hot key",
              happens:
                "The key needs 1.5 times one node's capacity, and adding nodes does not help, because the key still lives on one. Spread over 8 copies it is 18,750 reads a second each.",
              fix: "Store copies under several names on different nodes and read a random one, or keep a copy for a few seconds in each instance.",
            },
            calc: { happens: ["150_000 / 100_000", "150_000 / 8"] },
          },
          {
            prompt:
              "Thursday: the cache restarts empty at peak. The service sends 40,000 reads a second, and 95 percent of them normally hit.",
            cells: {
              mode: "Stampede",
              happens:
                "Database reads jump from 2,000 to 40,000 a second, 20 times as many, every key at once.",
              fix: "Warm the cache with the most-read keys before it takes traffic, and cap database reads so that misses wait instead of piling on.",
            },
            calc: {
              happens: ["40_000 * (100 - 95) / 100", "40_000 / (40_000 * (100 - 95) / 100)"],
            },
          },
        ],
      },
    },
    {
      id: "cache-or-not",
      type: "predict",
      title: "Cache it or not",
      subskills: ["what-not"],
      prompt: [
        "For each item in an online shop's system, say whether to cache it and why. When you would cache it, say with what time to live.",
      ],
      table: {
        promptLabel: "Item",
        columns: [
          {
            id: "verdict",
            label: "Verdict",
            marking: "choice",
            options: ["Cache", "Do not cache"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The stock count checked when an order is placed, to refuse the order at zero",
            cells: {
              verdict: "Do not cache",
              why: "It decides whether a sale happens. A stale copy sells stock that is gone.",
            },
          },
          {
            prompt: 'The same stock count, shown on the product page as "only a few left"',
            cells: {
              verdict: "Cache",
              why: "A short time to live, such as 30 s, is fine for display, because checkout checks the database again.",
            },
          },
          {
            prompt: "A customer's order history page, served through a CDN that every user shares",
            cells: {
              verdict: "Do not cache",
              why: "Private data in a shared cache can be served to someone else. Mark the response private.",
            },
          },
          {
            prompt: "An admin's one-off search across three years of invoices",
            cells: {
              verdict: "Do not cache",
              why: "Nobody reads it again, so it only pushes useful keys out.",
            },
          },
          {
            prompt:
              "A delivery van's position, written every 2 s and read by the dispatcher once a minute",
            cells: {
              verdict: "Do not cache",
              why: "Each copy is replaced 30 times before anyone reads it, so it would cost a delete per write for almost no hits.",
            },
            calc: { why: "60 / 2" },
          },
          {
            prompt: "The country's list of public holidays, read on every delivery booking",
            cells: {
              verdict: "Cache",
              why: "Read constantly and changed once a year: a long time to live, such as a day.",
            },
          },
          {
            prompt: "A seller's display name, shown beside each of their listings",
            cells: {
              verdict: "Cache",
              why: "Read far more than it changes. Delete the key on a rename, with a time to live of minutes to hours as a backstop.",
            },
          },
        ],
      },
    },
    {
      id: "read-path",
      type: "implement",
      title: "The read path for museum exhibit pages",
      subskills: ["cache-aside", "eviction-ttl"],
      prompt: [
        "A museum's site serves `GET /exhibits/{exhibitId}`. Each page is read about 2,000 times for every edit, curators edit through `PATCH /exhibits/{exhibitId}`, and a page may be up to ten minutes stale. The service instances share one external cache.",
        "Write the read path with cache-aside, the write path, and what happens when the cache is down, as numbered steps with a reason for each.",
      ],
      answer: {
        promptLabel: "Part",
        columns: [
          { id: "step", label: "Step", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Key",
            cells: {
              step: "`exhibit:{exhibitId}`",
              why: "One key per thing read, built the same way on the read path and the write path.",
            },
          },
          {
            prompt: "Read 1",
            cells: {
              step: "Get the key from the cache with a short timeout, such as 50 ms.",
              why: "A slow cache must not make the page slower than the database would.",
            },
          },
          {
            prompt: "Read 2, on a hit",
            cells: {
              step: "Return the cached exhibit with 200.",
              why: "The common case: no database work.",
            },
          },
          {
            prompt: "Read 3, on a miss",
            cells: {
              step: "Read the exhibit from the database.",
              why: "The database is the source of truth.",
            },
          },
          {
            prompt: "Read 4, if there is no such exhibit",
            cells: {
              step: "Return 404, and store nothing or a not-found marker with a short time to live.",
              why: "Otherwise every request for a missing ID reaches the database.",
            },
          },
          {
            prompt: "Read 5",
            cells: {
              step: "Store the exhibit with a time to live of ten minutes, then return 200.",
              why: "The time to live caps staleness at the ten minutes allowed, even if a delete is lost.",
            },
          },
          {
            prompt: "Write",
            cells: {
              step: "Update the database row, then delete the key.",
              why: "After the update, any reader that rebuilds the key can only read the new row.",
            },
          },
          {
            prompt: "Cache down",
            cells: {
              step: "Skip the cache and read the database, with a cap on database reads in flight.",
              why: "Pages keep working, and the cap stops the database from taking all the cache's load at once.",
            },
          },
        ],
      },
      markingNotes: [
        "Any time to live up to ten minutes is accepted. One with no reason, or longer than ten minutes, is marked down for subskill 3.",
        "Deleting the key before the update, or setting the new value into the cache instead of deleting, is marked down for subskill 2 unless the player names the race and how it is closed.",
        "A read path with no time to live does not pass subskill 3.",
        "A write path that only waits for the time to live is accepted for a ten-minute limit if the player says so explicitly; it is marked down if the player claims edits show at once.",
      ],
    },
    {
      id: "cache-or-index",
      type: "trigger",
      title: "Eight slow reads",
      subskills: ["where", "what-not"],
      prompt: [
        "Each symptom is shown without a label.",
        "Name what it calls for, a cache, an index or something else, and the words that decided it.",
      ],
      statements: [
        {
          text: "The product page is read-heavy: 300 views for every edit, and the database's CPU sits at 85 percent at lunchtime.",
          answer: "A cache with a time to live",
          subconcept: "system-design.core-concepts.caching",
          why: '"Read-heavy" with few edits: most reads can be served from a copy.',
        },
        {
          text: "The home page shows the same top-20 list to every visitor, so the same data is requested again and again, about 2,000 times a second.",
          answer: "A cache with a time to live",
          subconcept: "system-design.core-concepts.caching",
          why: '"The same data is requested again and again": one copy serves every visitor.',
        },
        {
          text: "We need to reduce load on the database at the evening peak, and slightly stale is fine for follower counts.",
          answer: "A cache with a time to live",
          subconcept: "system-design.core-concepts.caching",
          why: '"Reduce load on the database" and "slightly stale is fine" together are the case for a cache, here with a time to live of a few seconds to a minute.',
        },
        {
          text: "Each customer's balance is shown on every page, so the same data is requested again and again, and it must be exact when a transfer is approved.",
          answer: "Cache it for display at most; the approval reads the database",
          subconcept: "system-design.core-concepts.caching",
          why: '"Must be exact" when it decides something rules the cache out for that read.',
        },
        {
          text: "Looking up one customer's orders takes 3 s, and the query plan shows a full table scan.",
          answer: "An index on the customer column",
          subconcept: "system-design.storage-fundamentals.database-indexing",
          why: '"Full table scan" is a missing index, which SD-P4.1 covers. A cache would only hide it.',
        },
        {
          text: "The report of orders placed between two dates is slow even at 3 a.m., when nothing else is running.",
          answer: "An index on the order date",
          subconcept: "system-design.storage-fundamentals.database-indexing",
          why: '"Between two dates" and slow with no load: the query itself is the problem, which SD-P4.1 covers.',
        },
        {
          text: "The query is slow: each user's yearly summary takes 6 s, and each user opens it once a year.",
          answer: "An index or a precomputed summary; a cache would never hit",
          subconcept: "system-design.storage-fundamentals.database-indexing",
          why: '"The query is slow" with no repeat reads: nothing would be read twice from a cache.',
        },
        {
          text: "Users around the world wait 900 ms for the same logo and scripts.",
          answer: "A CDN",
          subconcept: "system-design.building-blocks.blob-storage-and-cdn",
          why: '"Users around the world" fetching the same files calls for copies near them, which SD-D3.1 covers.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "system", type: "system" }],
    presets: [
      {
        id: "A",
        label: "One forecast key: miss, hit, update, expiry",
        steps: [
          {
            caption: "The cache is empty. Copies live for 180 s.",
            views: [forecast(0, null, "rain", 0, 0, null)],
          },
          {
            caption: "A reader asks for York's forecast.",
            views: [
              forecast(0, null, "rain", 0, 0, {
                from: "reader",
                to: "service",
                text: "GET /forecast/york",
              }),
            ],
          },
          {
            caption: "The service asks the cache, and misses.",
            views: [
              forecast(0, null, "rain", 0, 1, {
                from: "service",
                to: "cache",
                text: "GET forecast:york, miss",
              }),
            ],
          },
          {
            caption: "The service reads the database.",
            views: [
              forecast(0, null, "rain", 0, 1, { from: "service", to: "db", text: "read york" }),
            ],
          },
          {
            caption: "The service stores the copy with 180 s to live.",
            views: [
              forecast(0, york("rain", 180), "rain", 0, 1, {
                from: "service",
                to: "cache",
                text: "SET forecast:york, TTL 180 s",
              }),
            ],
          },
          {
            caption: "The reader gets rain.",
            views: [
              forecast(0, york("rain", 180), "rain", 0, 1, {
                from: "service",
                to: "reader",
                text: "200, rain",
              }),
            ],
          },
          {
            caption: "At 100 s another reader asks.",
            ask: {
              kind: "value",
              prompt: "What will the cache answer, and how long will the copy have left?",
              answer: "A hit, with 80 s left.",
            },
            views: [
              forecast(100, york("rain", 80), "rain", 0, 1, {
                from: "reader",
                to: "service",
                text: "GET /forecast/york",
              }),
            ],
          },
          {
            caption: "The cache answers with its copy: a hit.",
            views: [
              forecast(100, york("rain", 80), "rain", 1, 1, {
                from: "cache",
                to: "service",
                text: "hit, rain",
              }),
            ],
          },
          {
            caption: "The reader gets rain without the database being touched.",
            views: [
              forecast(100, york("rain", 80), "rain", 1, 1, {
                from: "service",
                to: "reader",
                text: "200, rain",
              }),
            ],
          },
          {
            caption: "At 130 s the forecaster changes York to sun.",
            views: [
              forecast(130, york("rain", 50), "rain", 1, 1, {
                from: "forecaster",
                to: "service",
                text: "PUT /forecast/york, sun",
              }),
            ],
          },
          {
            caption: "The service updates the database first.",
            ask: {
              kind: "value",
              prompt: "A reader asks right now. What do they get?",
              answer: "Rain, from the cache: the key has not been deleted yet.",
            },
            views: [
              forecast(130, york("rain", 50), "sun", 1, 1, {
                from: "service",
                to: "db",
                text: "update york = sun",
              }),
            ],
          },
          {
            caption: "Then it deletes the key.",
            views: [
              forecast(130, null, "sun", 1, 1, {
                from: "service",
                to: "cache",
                text: "DEL forecast:york",
              }),
            ],
          },
          {
            caption: "The forecaster's update is confirmed.",
            views: [
              forecast(130, null, "sun", 1, 1, { from: "service", to: "forecaster", text: "200" }),
            ],
          },
          {
            caption: "At 140 s a reader asks again.",
            views: [
              forecast(140, null, "sun", 1, 1, {
                from: "reader",
                to: "service",
                text: "GET /forecast/york",
              }),
            ],
          },
          {
            caption: "The key is gone, so the cache misses.",
            views: [
              forecast(140, null, "sun", 1, 2, {
                from: "service",
                to: "cache",
                text: "GET forecast:york, miss",
              }),
            ],
          },
          {
            caption: "The service reads the new forecast.",
            views: [
              forecast(140, null, "sun", 1, 2, { from: "service", to: "db", text: "read york" }),
            ],
          },
          {
            caption: "The new copy is stored with a fresh 180 s.",
            ask: {
              kind: "value",
              prompt: "At what time will this copy expire?",
              answer: "At 320 s.",
            },
            views: [
              forecast(140, york("sun", 180), "sun", 1, 2, {
                from: "service",
                to: "cache",
                text: "SET forecast:york, TTL 180 s",
              }),
            ],
          },
          {
            caption: "The reader gets sun.",
            views: [
              forecast(140, york("sun", 180), "sun", 1, 2, {
                from: "service",
                to: "reader",
                text: "200, sun",
              }),
            ],
          },
          {
            caption: "At 320 s the copy's time runs out and the cache drops it.",
            views: [forecast(320, null, "sun", 1, 2, null)],
          },
          {
            caption: "At 330 s a reader asks.",
            views: [
              forecast(330, null, "sun", 1, 2, {
                from: "reader",
                to: "service",
                text: "GET /forecast/york",
              }),
            ],
          },
          {
            caption: "A miss again: each expiry costs one database read.",
            views: [
              forecast(330, null, "sun", 1, 3, {
                from: "service",
                to: "cache",
                text: "GET forecast:york, miss",
              }),
            ],
          },
        ],
      },
      {
        id: "B",
        label: "A popular key expires under load",
        steps: [
          {
            caption: "Today's deals are cached and read hundreds of times a second.",
            views: [deals(dealsKey, 0, 0, "up", null)],
          },
          {
            caption: "The key's time runs out and the cache drops it.",
            views: [deals(null, 0, 0, "up", null)],
          },
          {
            caption: "In the next 300 ms, 900 requests for the deals arrive.",
            views: [
              deals(null, 0, 0, "up", {
                from: "readers",
                to: "service",
                text: "900 x GET /deals",
              }),
            ],
          },
          {
            caption: "All 900 miss.",
            views: [
              deals(null, 900, 0, "up", {
                from: "service",
                to: "cache",
                text: "900 x GET deals:today, miss",
              }),
            ],
          },
          {
            caption: "All 900 send the same query to the database.",
            ask: {
              kind: "value",
              prompt:
                "The database answers about 400 queries a second. How long would it need for these 900, if nothing else arrived?",
              answer: "About 2.25 s, while more misses keep arriving.",
            },
            views: [
              deals(null, 900, 900, "unhealthy", {
                from: "service",
                to: "db",
                text: "900 x the same query",
              }),
            ],
          },
          {
            caption:
              "Queries time out, so nobody stores the key and the next requests miss as well.",
            views: [
              deals(null, 900, 900, "unhealthy", {
                from: "db",
                to: "service",
                text: "timeouts",
                lost: true,
              }),
            ],
          },
        ],
        switches: [
          {
            id: "one-rebuilder",
            label: "Let one request rebuild the key",
            steps: [
              {
                caption: "Today's deals are cached and read hundreds of times a second.",
                views: [deals(dealsKey, 0, 0, "up", null)],
              },
              {
                caption: "The key's time runs out and the cache drops it.",
                views: [deals(null, 0, 0, "up", null)],
              },
              {
                caption: "In the next 300 ms, 900 requests for the deals arrive.",
                views: [
                  deals(null, 0, 0, "up", {
                    from: "readers",
                    to: "service",
                    text: "900 x GET /deals",
                  }),
                ],
              },
              {
                caption: "All 900 miss.",
                views: [
                  deals(null, 900, 0, "up", {
                    from: "service",
                    to: "cache",
                    text: "900 x GET deals:today, miss",
                  }),
                ],
              },
              {
                caption: "The first miss takes a rebuild lock that expires by itself after 5 s.",
                ask: {
                  kind: "value",
                  prompt: "Why does the lock need its own expiry?",
                  answer: "If the request holding it crashes, nobody could ever rebuild the key.",
                },
                views: [
                  deals(lockKey, 900, 0, "up", {
                    from: "service",
                    to: "cache",
                    text: "SET lock:deals:today if absent, 5 s",
                  }),
                ],
              },
              {
                caption:
                  "The other 899 find the lock taken, and wait a moment before reading again.",
                views: [
                  deals(lockKey, 900, 0, "up", {
                    from: "cache",
                    to: "service",
                    text: "899 x lock taken",
                  }),
                ],
              },
              {
                caption: "One query reaches the database.",
                views: [
                  deals(lockKey, 900, 1, "up", {
                    from: "service",
                    to: "db",
                    text: "1 x the deals query",
                  }),
                ],
              },
              {
                caption: "The rebuilt key is stored, and the lock is released.",
                views: [
                  deals(dealsKey, 900, 0, "up", {
                    from: "service",
                    to: "cache",
                    text: "SET deals:today, TTL 60 s; DEL lock",
                  }),
                ],
              },
              {
                caption: "The waiting requests read again and hit.",
                views: [
                  deals(dealsKey, 900, 0, "up", {
                    from: "cache",
                    to: "service",
                    text: "899 x hit",
                  }),
                ],
              },
              {
                caption: "All 900 readers get the deals, after one database query instead of 900.",
                views: [
                  deals(dealsKey, 900, 0, "up", {
                    from: "service",
                    to: "readers",
                    text: "900 x 200",
                  }),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: "Delete the key before the update",
        steps: [
          {
            caption: "Item 17 costs £12, and its copy has 200 s left.",
            views: [priceRace(price17("£12", 200), "£12", null)],
          },
          {
            caption: "The editor lowers item 17 to £10.",
            views: [
              priceRace(price17("£12", 200), "£12", {
                from: "writer",
                to: "service",
                text: "PATCH /items/17, £10",
              }),
            ],
          },
          {
            caption: "The service deletes the key first.",
            views: [priceRace(null, "£12", { from: "service", to: "cache", text: "DEL price:17" })],
          },
          {
            caption: "Before the update runs, a shopper asks for item 17.",
            views: [
              priceRace(null, "£12", { from: "reader", to: "service", text: "GET /items/17" }),
            ],
          },
          {
            caption: "The shopper's read misses.",
            views: [
              priceRace(null, "£12", { from: "service", to: "cache", text: "GET price:17, miss" }),
            ],
          },
          {
            caption: "The shopper's read gets the old row from the database.",
            views: [priceRace(null, "£12", { from: "db", to: "service", text: "£12" })],
          },
          {
            caption: "Now the editor's update reaches the database.",
            views: [
              priceRace(null, "£10", { from: "service", to: "db", text: "update item 17 = £10" }),
            ],
          },
          {
            caption: "The shopper's read stores what it read: the old price.",
            ask: {
              kind: "value",
              prompt: "What will shoppers see for item 17 over the next 240 s?",
              answer: "£12, though the database says £10.",
            },
            views: [
              priceRace(
                price17("£12", 240),
                "£10",
                { from: "service", to: "cache", text: "SET price:17 = £12, TTL 240 s" },
                [0],
              ),
            ],
          },
          {
            caption:
              "The shopper is shown £12, and so is everyone after them until the copy expires.",
            views: [
              priceRace(price17("£12", 240), "£10", {
                from: "service",
                to: "reader",
                text: "200, £12",
              }),
            ],
          },
        ],
        switches: [
          {
            id: "update-then-delete",
            label: "Update first, then delete",
            steps: [
              {
                caption: "Item 17 costs £12, and its copy has 200 s left.",
                views: [priceRace(price17("£12", 200), "£12", null)],
              },
              {
                caption: "The editor lowers item 17 to £10.",
                views: [
                  priceRace(price17("£12", 200), "£12", {
                    from: "writer",
                    to: "service",
                    text: "PATCH /items/17, £10",
                  }),
                ],
              },
              {
                caption: "The service updates the database first.",
                views: [
                  priceRace(price17("£12", 200), "£10", {
                    from: "service",
                    to: "db",
                    text: "update item 17 = £10",
                  }),
                ],
              },
              {
                caption: "Before the delete, a shopper asks for item 17.",
                views: [
                  priceRace(price17("£12", 200), "£10", {
                    from: "reader",
                    to: "service",
                    text: "GET /items/17",
                  }),
                ],
              },
              {
                caption: "In that gap the cache still answers £12.",
                views: [
                  priceRace(
                    price17("£12", 200),
                    "£10",
                    { from: "cache", to: "service", text: "hit, £12" },
                    [0],
                  ),
                ],
              },
              {
                caption: "The service deletes the key.",
                views: [
                  priceRace(null, "£10", { from: "service", to: "cache", text: "DEL price:17" }),
                ],
              },
              {
                caption: "The next shopper's read misses.",
                views: [
                  priceRace(null, "£10", {
                    from: "service",
                    to: "cache",
                    text: "GET price:17, miss",
                  }),
                ],
              },
              {
                caption: "The only row left to read is the new one.",
                views: [priceRace(null, "£10", { from: "db", to: "service", text: "£10" })],
              },
              {
                caption:
                  "The new price is stored, and the stale window lasted only until the delete.",
                views: [
                  priceRace(price17("£10", 240), "£10", {
                    from: "service",
                    to: "cache",
                    text: "SET price:17 = £10, TTL 240 s",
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
        id: "big-catalogue",
        subskill: "where",
        question:
          "A catalogue of 80 GB is read 45,000 times a second by 14 service instances, and an edit must show everywhere within a second. Where should the cache live?",
        options: [
          {
            correct: false,
            text: "In every layer at once: browsers, a CDN, each instance and a shared cache.",
            wrongIdea: "Every read should be cached.",
          },
          { correct: true, text: "In one external cache that all fourteen instances share." },
          {
            correct: false,
            text: "In each instance's memory, since fourteen copies keep the data more consistent.",
            wrongIdea: "A cache makes data more consistent.",
          },
          {
            correct: false,
            text: "In each user's browser, with a max-age of a day.",
            wrongIdea: "A longer time to live is always better.",
          },
        ],
      },
      {
        id: "browser-copies",
        subskill: "where",
        question:
          "A page sits in users' browsers with a max-age of one day, and the page changes. What can the server do about those copies?",
        options: [
          {
            correct: false,
            text: "Delete them with an invalidation call, as it would a key in its own cache.",
            wrongIdea: "A copy on the client can be deleted from the server.",
          },
          {
            correct: true,
            text: "Nothing until each copy expires or the browser checks again.",
          },
          {
            correct: false,
            text: "Nothing is needed: a cache keeps every copy in step with the source.",
            wrongIdea: "A cache makes data more consistent.",
          },
          {
            correct: false,
            text: "Raise the max-age to a week so that browsers ask less often.",
            wrongIdea: "A longer time to live is always better.",
          },
        ],
      },
      {
        id: "on-a-miss",
        subskill: "cache-aside",
        question: "In cache-aside, what does the service do on a miss?",
        options: [
          {
            correct: false,
            text: "Returns 404 until a background job fills the cache.",
            wrongIdea: "The cache is the source of truth.",
          },
          {
            correct: false,
            text: "Reads the database and returns the result without storing it.",
            wrongIdea: "Every later read of the key misses too.",
          },
          {
            correct: true,
            text: "Reads the database, stores the result with a time to live, and returns it.",
          },
          {
            correct: false,
            text: "Reads the database and stores the result with no expiry, since a copy that never expires is best.",
            wrongIdea: "A longer time to live is always better.",
          },
        ],
      },
      {
        id: "write-order",
        subskill: "cache-aside",
        question: "When a value changes, which write path is safest with cache-aside?",
        options: [
          { correct: true, text: "Update the database, then delete the key." },
          {
            correct: false,
            text: "Delete the key, then update the database.",
            wrongIdea: "A reader between the two steps puts the old value back.",
          },
          {
            correct: false,
            text: "Update the database and leave the key, since the cache keeps itself consistent.",
            wrongIdea: "A cache makes data more consistent.",
          },
          {
            correct: false,
            text: "Write the new value to the cache only, and let the database catch up later.",
            wrongIdea: "The cache can be the only copy.",
          },
        ],
      },
      {
        id: "reads-an-hour",
        subskill: "eviction-ttl",
        question:
          "A key is read 35 times a second. With a time to live of 16 s and one database read per expiry, how many database reads does it cause in an hour?",
        options: [
          { correct: true, text: "225" },
          {
            correct: false,
            text: "126,000",
            wrongIdea: "Counts every read, as if there were no cache.",
          },
          {
            correct: false,
            text: "560",
            wrongIdea: "Multiplies the read rate by the time to live.",
          },
          {
            correct: false,
            text: "35",
            wrongIdea: "The read rate sets the number of misses.",
          },
        ],
      },
      {
        id: "day-long-ttl",
        subskill: "eviction-ttl",
        question:
          "A team raises every time to live from one minute to one day to lift the hit rate. What gets worse?",
        options: [
          {
            correct: false,
            text: "Nothing: a longer time to live is always better.",
            wrongIdea: "A longer time to live is always better.",
          },
          {
            correct: true,
            text: "A copy whose delete is missed can now be a day old, instead of a minute.",
          },
          {
            correct: false,
            text: "The cache drifts less from the database, so nothing gets worse.",
            wrongIdea: "A cache makes data more consistent.",
          },
          {
            correct: false,
            text: "Database load goes up.",
            wrongIdea: "Gets the direction of the trade wrong.",
          },
        ],
      },
      {
        id: "lru-definition",
        subskill: "eviction-ttl",
        question: "Which eviction policy drops the key that has gone longest without a read?",
        options: [
          { correct: false, text: "LFU", wrongIdea: "Confuses recency with frequency." },
          { correct: true, text: "LRU" },
          {
            correct: false,
            text: "FIFO",
            wrongIdea: "FIFO goes by when a key was loaded, not by when it was read.",
          },
          {
            correct: false,
            text: "A long time to live",
            wrongIdea: "A time to live expires keys by age, not to make room.",
          },
        ],
      },
      {
        id: "hot-key-fix",
        subskill: "failure-modes",
        question:
          "One cache node is at full CPU serving a single very popular key while the other nodes idle. Which fix helps?",
        options: [
          {
            correct: false,
            text: "Add more cache nodes.",
            wrongIdea: "The key still lives on one node.",
          },
          {
            correct: true,
            text: "Keep copies of the key under several names on different nodes, or a short-lived copy in each instance.",
          },
          {
            correct: false,
            text: "Give the key a much longer time to live.",
            wrongIdea: "A longer time to live is always better.",
          },
          {
            correct: false,
            text: "Cache every other key too, so the load evens out.",
            wrongIdea: "Every read should be cached.",
          },
        ],
      },
      {
        id: "stampede-name",
        subskill: "failure-modes",
        question:
          "A popular key expires and hundreds of requests query the database at the same moment. What is this, and what is one fix?",
        options: [
          {
            correct: true,
            text: "A stampede. Let one request rebuild the key while the others wait or get the old copy.",
          },
          {
            correct: false,
            text: "Stale data. Shorten the time to live.",
            wrongIdea:
              "Mistakes many requests missing one key at once for a copy that outlived a change.",
          },
          {
            correct: false,
            text: "A hot key. Add a cache node.",
            wrongIdea: "Confuses one key's load with many requests missing at once.",
          },
          {
            correct: false,
            text: "Nothing to fix: the cache keeps all readers consistent while it refills.",
            wrongIdea: "A cache makes data more consistent.",
          },
        ],
      },
      {
        id: "cache-everything",
        subskill: "what-not",
        question:
          "A team proposes caching every database read to cut load. What is the main problem?",
        options: [
          {
            correct: false,
            text: "None: every read should be cached.",
            wrongIdea: "Every read should be cached.",
          },
          {
            correct: true,
            text: "Reads that decide something need the current value, and one-off reads only push useful keys out.",
          },
          {
            correct: false,
            text: "Only that it makes the data more consistent than the business needs.",
            wrongIdea: "A cache makes data more consistent.",
          },
          {
            correct: false,
            text: "Only that each key needs a time to live of at least a day.",
            wrongIdea: "A longer time to live is always better.",
          },
        ],
      },
      {
        id: "best-candidate",
        subskill: "what-not",
        question: "Which item is the best one to cache?",
        options: [
          {
            correct: false,
            text: "Every read, including each user's one-off searches",
            wrongIdea: "Every read should be cached.",
          },
          { correct: true, text: "A recipe's text, read thousands of times for each edit" },
          {
            correct: false,
            text: "An account balance used to approve transfers, with a long time to live so it stays consistent",
            wrongIdea: "A cache makes data more consistent.",
          },
          {
            correct: false,
            text: "A parking sensor's free-or-taken flag, written every few seconds and read by one report each night",
            wrongIdea: "Every read should be cached.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "cache-design",
        fields: [
          {
            id: "where",
            label: "Where",
            asks: "Which layer holds the copy, and why that one.",
            subskills: ["where"],
          },
          {
            id: "key",
            label: "Key and value",
            asks: "How the key is built and what the value holds.",
            subskills: ["cache-aside"],
          },
          {
            id: "read",
            label: "Read path",
            asks: "The miss and the hit, as numbered steps.",
            subskills: ["cache-aside"],
          },
          {
            id: "write",
            label: "Write path",
            asks: "What happens to the copy when the data changes, in order.",
            subskills: ["cache-aside"],
          },
          {
            id: "ttl",
            label: "Time to live and eviction",
            asks: "The time to live, the eviction policy, and the staleness they allow.",
            subskills: ["eviction-ttl"],
          },
          {
            id: "risks",
            label: "Risks",
            asks: "The failure modes this cache is open to, with one fix each, and anything kept out of it.",
            subskills: ["failure-modes", "what-not"],
          },
        ],
      },
      {
        id: "ttl-choice",
        fields: [
          {
            id: "items",
            label: "Times to live",
            asks: "A time to live, or no caching, for each item.",
            subskills: ["eviction-ttl", "what-not"],
          },
          {
            id: "invalidation",
            label: "Invalidation",
            asks: "Which items are also deleted on write.",
            subskills: ["cache-aside"],
          },
          {
            id: "reasons",
            label: "Reasons",
            asks: "For each, how stale it may be and what a stale copy would cost.",
            subskills: ["eviction-ttl", "what-not"],
          },
        ],
      },
      {
        id: "stampede",
        fields: [
          {
            id: "what-happens",
            label: "What happens",
            asks: "What the database sees, with numbers if given.",
            subskills: ["failure-modes"],
          },
          {
            id: "fix-one",
            label: "Fix one",
            asks: "The first fix and how it works.",
            subskills: ["failure-modes"],
          },
          {
            id: "fix-two",
            label: "Fix two",
            asks: "A second, different fix and how it works.",
            subskills: ["failure-modes", "eviction-ttl"],
          },
          {
            id: "trade-off",
            label: "Trade-off",
            asks: "What each fix costs.",
            subskills: ["failure-modes"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "product-page",
        form: "cache-design",
        prompt: "Add a cache to a product page and write out the miss, hit and update flows.",
        judgeLooksFor: [
          "An external cache shared by the instances, or a CDN for the parts that are the same for everyone, with a reason.",
          "A key per product, such as product:{id}.",
          "Miss: read the database, store with a time to live, return. Hit: return the copy.",
          "Update: write the database, then delete the key.",
          "A time to live chosen from the staleness allowed, and an eviction policy such as LRU.",
          "Stock and price at checkout read from the database, not the cache.",
        ],
      },
      {
        id: "three-ttls",
        form: "ttl-choice",
        prompt: "Choose a time to live for a user profile, a stock price and a list of countries.",
        judgeLooksFor: [
          "A profile: minutes to hours, with a delete when the user edits it.",
          "A stock price: seconds, or not cached at all when it is used to trade.",
          "A list of countries: a day or longer, or held in each instance's memory.",
          "Each choice argued from how stale the data may be, not from the hit rate.",
        ],
      },
      {
        id: "five-thousand-misses",
        form: "stampede",
        prompt: "A popular key expires and 5,000 requests miss together. Give two fixes.",
        judgeLooksFor: [
          "5,000 identical queries reach the database at once, which can overload it so that the key is never rebuilt.",
          "A first fix that works, explained, such as a rebuild lock, early refresh, spread expiry or serving the old copy.",
          "A second, different fix that works, explained.",
          "The cost of each fix given, such as waiting readers, a briefly stale value or extra refresh work.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Where does your copy live, and why not one layer nearer the database?"',
    '"Walk me through your write path. What does a reader see in the gap?"',
    '"How old can a copy in your design be, and who decided that was acceptable?"',
    '"What did you leave out of the cache, and why?"',
  ],
} satisfies SubconceptInput;
