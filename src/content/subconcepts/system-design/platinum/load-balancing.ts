// SD-P2.2 Scaling Out and Load Balancing, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Hop = { from: string; to: string; text: string; lost?: boolean };
type Status = "up" | "down" | "unhealthy";

const client = { id: "client", label: "Client", kind: "client" as const };
const balancer = { id: "lb", label: "Load balancer", kind: "balancer" as const };

function instance(id: string, label: string, requests: number, status: Status = "up") {
  return {
    id,
    label,
    kind: "service" as const,
    status,
    counters: [{ name: "requests", value: requests }],
  };
}

/** Preset A: two instances that keep sessions in their own memory. */
function memorySessions(
  a: [string, string][],
  counts: [number, number],
  request: Hop | null,
  highlight: string[] = [],
) {
  const sessions = (id: string, label: string, n: number, rows: [string, string][]) => ({
    ...instance(id, label, n),
    data: [
      {
        kind: "dict" as const,
        name: "sessions in memory",
        entries: rows,
        highlight: id === "a" ? highlight : [],
      },
    ],
  });
  return {
    type: "system" as const,
    components: [
      client,
      balancer,
      sessions("a", "Instance A", counts[0], a),
      sessions("b", "Instance B", counts[1], []),
    ],
    links: [
      { from: "client", to: "lb" },
      { from: "lb", to: "a" },
      { from: "lb", to: "b" },
    ],
    request,
  };
}

/** The switch of preset A: the same two instances with a shared session store. */
function sharedSessions(
  store: [string, string][],
  counts: [number, number],
  request: Hop | null,
  highlight: string[] = [],
) {
  return {
    type: "system" as const,
    components: [
      client,
      balancer,
      instance("a", "Instance A", counts[0]),
      instance("b", "Instance B", counts[1]),
      {
        id: "store",
        label: "Session store",
        kind: "store" as const,
        data: [{ kind: "dict" as const, name: "sessions", entries: store, highlight }],
      },
    ],
    links: [
      { from: "client", to: "lb" },
      { from: "lb", to: "a" },
      { from: "lb", to: "b" },
      { from: "a", to: "store" },
      { from: "b", to: "store" },
    ],
    request,
  };
}

/** Requests drawn as keys in one bucket per instance, so the load bars count them. */
function requests(
  nodes: { id: string; label: string; status?: Status }[],
  placed: [string, string][],
) {
  return {
    type: "keyspace" as const,
    layout: "buckets" as const,
    nodes,
    keys: placed.map(([key, node]) => ({ key, node })),
  };
}

const twoNodes = [
  { id: "a", label: "A" },
  { id: "b", label: "B" },
];
const kim: [string, string][] = [["s1", "kim"]];

/** Preset B: three instances behind a round-robin balancer; C crashes after request 2. */
function threeInstances(
  counts: [number, number, number],
  c: Status,
  pool: string,
  request: Hop | null,
) {
  return {
    type: "system" as const,
    components: [
      client,
      { ...balancer, counters: [{ name: "pool", value: pool }] },
      instance("a", "Instance A", counts[0]),
      instance("b", "Instance B", counts[1]),
      instance("c", "Instance C", counts[2], c),
    ],
    links: [
      { from: "client", to: "lb" },
      { from: "lb", to: "a" },
      { from: "lb", to: "b" },
      { from: "lb", to: "c" },
    ],
    request,
  };
}

function threeNodes(c: Status) {
  return [
    { id: "a", label: "A" },
    { id: "b", label: "B" },
    { id: "c", label: "C", status: c },
  ];
}

/** Preset C: a cache tier behind a balancer that hashes the user ID. */
function cacheTier(counts: [number, number, number], c: Status, request: Hop | null) {
  const cache = (id: string, label: string, n: number, status: Status = "up") => ({
    id,
    label,
    kind: "cache" as const,
    status,
    counters: [{ name: "users", value: n }],
  });
  return {
    type: "system" as const,
    components: [
      { id: "app", label: "App server", kind: "client" as const },
      {
        ...balancer,
        label: "Balancer, hashing user ID",
        counters: [{ name: "rule", value: c === "up" ? "ID mod 3" : "ID mod 2" }],
      },
      cache("a", "Cache A", counts[0]),
      cache("b", "Cache B", counts[1]),
      cache("c", "Cache C", counts[2], c),
    ],
    links: [
      { from: "app", to: "lb" },
      { from: "lb", to: "a" },
      { from: "lb", to: "b" },
      { from: "lb", to: "c" },
    ],
    request,
  };
}

function users(placed: [number, string][], cDown = false, moved: number[] = []) {
  return {
    type: "keyspace" as const,
    layout: "buckets" as const,
    nodes: threeNodes(cDown ? "down" : "up"),
    keys: placed.map(([id, node]) => ({ key: `user ${id}`, node, moved: moved.includes(id) })),
  };
}

// User IDs and their caches under ID mod 3 (A, B, C for 0, 1, 2) and, once C is gone, ID mod 2.
const mod3: [number, string][] = [
  [101, "c"],
  [102, "a"],
  [103, "b"],
  [104, "c"],
  [105, "a"],
  [106, "b"],
];
const mod2: [number, string][] = [
  [101, "b"],
  [102, "a"],
  [103, "b"],
  [104, "a"],
  [105, "b"],
  [106, "a"],
];

export default {
  id: "system-design.scaling-a-service.load-balancing",
  code: "SD-P2.2",
  track: "system-design",
  tier: "platinum",
  subtier: 2,
  pattern: "Scaling a Service",
  name: "Scaling Out and Load Balancing",
  summary:
    "Take one service past the limit of one machine: make the instances stateless, put a load balancer in front that spreads requests and drops unhealthy instances, and add a gateway when many services share one front door.",
  buildsOn: [
    "system-design.networking-fundamentals.request-lifecycle",
    "system-design.networking-fundamentals.http-semantics",
  ],
  followedBy: [
    "system-design.scaling-a-service.timeouts-retries-and-circuit-breakers",
    "system-design.core-concepts.sharding",
    "system-design.building-blocks.blob-storage-and-cdn",
    "system-design.core-concepts.replication-and-cap",
    "system-design.delivery-framework.requirements-and-estimation",
  ],

  triggers: [
    "more traffic than one server can take",
    "logged out after a deploy",
    "spread the traffic",
    "health check",
    "many services behind one entry point",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Scaling up means a bigger machine: no code changes, but there is a largest machine, the price climbs near the top, and it is still one box that can fail. Scaling out means more machines behind a load balancer, with no such ceiling, but it only works for a service that keeps no state of its own.",
      },
      {
        kind: "text",
        text: "A stateless instance keeps nothing between requests that another instance would need. Sessions go to a shared store or a signed token, uploads go to object storage, and a scheduled job runs in one place. Then any instance can serve any request.",
      },
      {
        kind: "text",
        text: "A load balancer spreads requests over the instances and checks their health, so it stops sending to one that fails. Round robin takes turns. Least connections picks the instance with the least work in progress. Hashing a key sends the same key to the same instance. Which suits which workload is yours to work out.",
      },
      {
        kind: "text",
        text: "A layer 4 balancer forwards whole connections and sees only addresses and ports. A layer 7 balancer ends TLS and reads each HTTP request.",
      },
      {
        kind: "text",
        text: "An API gateway is the single front door for many services: it routes each request to its service, checks the token once, and limits each client's rate. A load balancer spreads traffic over copies of one service.",
      },
    ],
    links: [
      {
        title: "Networking Essentials for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials",
        note: "the section on load balancing",
      },
      {
        title: "Key Technologies",
        url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/key-technologies",
        note: "the sections on the API gateway and the load balancer",
      },
      {
        title: "API Gateway Deep Dive for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/deep-dives/api-gateway",
        note: "the core responsibilities and when to propose one",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "up-or-out",
        title: "Up or out",
        statement: "Compare a bigger machine with more machines, and give the limit of each.",
        opening:
          '"Your API runs on one server and peaks at 90 percent CPU. Do you buy a bigger server or add more servers?"',
        level4:
          '"A bigger server is the quickest fix: no code changes and nothing to coordinate. Its limits are the largest machine I can buy, a price that climbs steeply near the top, and the fact that it is still one machine, so one failure takes the service down and a resize usually means a restart. More servers have no ceiling of that kind and survive the loss of one, but only if the service keeps no state of its own, and I now need a load balancer and a deploy that rolls across instances. For a stateless API tier I scale out. For a primary database that takes all the writes I scale up first, because spreading writes is much harder, and I move to replicas or sharding only when one machine is truly not enough."',
        belowLevel4:
          "The player says scaling out is always better, or cannot say what scaling out demands of the service.",
      },
      {
        id: "stateless",
        title: "Stateless instances",
        statement:
          "Define a stateless service, and move sessions, uploads and scheduled jobs out of the instance.",
        opening:
          '"What does it mean for a service to be stateless, and what in a typical web server stops it being so?"',
        level4:
          '"A stateless instance keeps nothing between requests that another instance would need, so the balancer can send any request anywhere and I can add or kill instances freely. The usual offenders are sessions in memory, which go to a shared store such as Redis or into a signed token; uploaded files on local disk, which go to object storage; and scheduled jobs, which would run once per instance, so they move to one scheduler or take a lock first. Counters such as failed logins must move too, or each instance enforces its own limit. An in-process cache may stay if a stale read for its lifetime is acceptable. Sticky sessions hide the session problem, but the user still loses the session when that instance dies, so they are a stopgap."',
        belowLevel4:
          "The player offers sticky sessions as the whole answer, or forgets files on disk and scheduled jobs.",
        followUps: [
          {
            when: "The player proposes sticky sessions.",
            ask: '"The instance that holds a user\'s session is replaced in a deploy. What does that user see?"',
          },
        ],
      },
      {
        id: "balancer-job",
        title: "What a balancer does",
        statement:
          "Say what a load balancer does: spreads requests and stops sending to unhealthy instances.",
        opening:
          '"You have four instances behind a load balancer and one of them stops answering. Walk me through what happens."',
        level4:
          '"The balancer spreads requests across the instances and probes each one, for example with a GET to a health endpoint every few seconds. Until the probes fail enough times in a row it keeps sending the dead instance its share, so with round robin about one request in four fails. Once it is marked unhealthy, every request goes to the other three, and it rejoins the pool when it passes its checks again. Two edge cases: the other three now carry a third more each, so if they were above 75 percent busy they overload; and a health endpoint that only proves the process is alive misses an instance whose own database connections are broken. I would not make the check depend on the shared database alone, though: when the database goes down, every instance fails its check at once and the pool empties, so I keep a shallow liveness check for the balancer or make sure it keeps every instance when all of them fail, as many balancers do. The balancer is itself one box, so I run two of them."',
        belowLevel4:
          "The player describes spreading traffic and never mentions health checks, or assumes a dead instance is removed the instant it dies.",
      },
      {
        id: "algorithms",
        title: "Choosing an algorithm",
        statement:
          "Compare round robin, least connections and hashing, and match each to a workload.",
        opening: '"When would you choose round robin, least connections or hashing?"',
        level4:
          '"Round robin suits short requests that cost about the same, because equal counts then mean equal load, and the balancer keeps no state. When costs differ widely, such as 20 millisecond reads mixed with 40 second exports, round robin can pile the slow ones on one instance, so I use least connections, which sends each request to the instance with the least in progress. Long-lived WebSocket connections are the extreme case of that. Hashing a key such as the user ID sends the same key to the same instance every time, which a cache tier needs. Its cost shows when an instance joins or leaves: plain modulo hashing then moves most keys, which is why a ring is used."',
        belowLevel4:
          "The player says round robin always evens out load, or cannot say what hashing gives that the others do not.",
      },
      {
        id: "layers",
        title: "Layer 4 or 7",
        statement: "Compare layer 4 with layer 7 by what each can see and what each costs.",
        opening:
          '"What is the difference between a layer 4 and a layer 7 load balancer, and which would you put in front of a web app?"',
        level4:
          '"A layer 4 balancer sees addresses, ports and the protocol and forwards connections without reading inside them, so it is fast, cheap and can pass encrypted traffic straight through. A layer 7 balancer ends TLS and reads each HTTP request, so it can route by path, host, header or cookie, retry a failed request on another instance, and add headers. It pays with CPU per request, a little latency, and holding the certificates. For a web app with several services behind one name I use layer 7. For a database protocol, raw TCP or UDP, or WebSockets that only need spreading, layer 4 is enough. One catch: layer 4 spreads connections, not requests, so a client on one long keep-alive connection sends everything to one instance."',
        belowLevel4:
          "The player says a layer 4 balancer can route by URL path, or cannot name a cost of layer 7.",
      },
      {
        id: "gateway",
        title: "Gateway at the edge",
        statement:
          "Say what an API gateway adds at the edge: routing, authentication and rate limiting.",
        opening:
          '"You have eight services behind one public domain. Do you need an API gateway, and what would it do?"',
        level4:
          '"Yes. The gateway is the single entry point. It routes each request to the right service by path, checks the token once so that eight services do not each repeat it, and limits each client\'s rate before the traffic reaches anything expensive. It is also the natural place for TLS, request IDs and access logs. Business logic and the permission check on a specific resource stay in the services, because only the orders service knows who owns order 960. A load balancer is a different job: it spreads traffic over copies of one service, while the gateway decides which service a request is for. I still run several gateway instances behind a balancer. With one service and one client I would skip it, because it is one more hop to run."',
        belowLevel4:
          "The player treats a gateway and a load balancer as the same thing, or puts ownership checks in the gateway.",
      },
    ],
  },

  drills: [
    {
      id: "up-or-out",
      type: "predict",
      title: "A bigger machine or more machines",
      subskills: ["up-or-out"],
      prompt: [
        "Each row describes a service on one machine, and the two kinds of machine on offer.",
        "For each service, choose the next step, and say what will hold the service back next, once that step is taken.",
      ],
      table: {
        promptLabel: "Service",
        columns: [
          {
            id: "step",
            label: "Next step",
            marking: "choice",
            options: ["Bigger machine", "More machines"],
          },
          { id: "limit", label: "What holds it back next", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "An image-resizing API that keeps no state is at 95 percent CPU on 16 cores, and its traffic will be four times as high by the summer. On offer: the largest machine sold, with 32 cores, or more machines with 16.",
            cells: {
              step: "More machines",
              limit:
                "Whatever the machines share, such as the balancer or the store that holds the images.",
            },
          },
          {
            prompt:
              "A ticket exchange must match orders in one strict sequence, so a single thread does all of it and is 92 percent busy. On offer: a machine with faster cores, or a second machine like this one.",
            cells: {
              step: "Bigger machine",
              limit: "The fastest core sold, because one sequence cannot be shared out.",
            },
          },
          {
            prompt:
              "A web app that keeps sessions in memory uses 30 percent of its CPU. A new contract says that it must stay up when any one machine fails. On offer: a machine twice the size, or a second one like this, for the same price.",
            cells: {
              step: "More machines",
              limit:
                "The sessions: until they move to a shared store, a user who lands on the other machine looks logged out.",
            },
          },
          {
            prompt:
              "A weekly batch job needs 200 GB of memory for one join, on a machine with 128 GB. On offer: a machine with 256 GB, or a second one with 128 GB.",
            cells: {
              step: "Bigger machine",
              limit:
                "The most memory sold in one machine, because one process holds the whole join.",
            },
          },
        ],
      },
      markingNotes: [
        "Another limit is right too when the step really meets it first, such as the price of the last and largest machine.",
      ],
    },
    {
      id: "sessions",
      type: "trace",
      title: "Three requests from one user, two instances",
      subskills: ["stateless"],
      prompt: [
        "Two instances, A and B, sit behind a round-robin balancer that sends the first request to A. Priya logs in, views her orders, then views them again.",
        "First the instances keep sessions in their own memory. Then the same three requests run again with a shared session store, and the balancer starts again at A.",
        "For each request, give the instance, where the session is kept or found, and what Priya sees.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          { id: "instance", label: "Instance", marking: "choice", options: ["A", "B"] },
          { id: "session", label: "Session kept or found", marking: "judged" },
          { id: "sees", label: "Priya sees", marking: "judged" },
        ],
        rows: [
          {
            prompt: "In memory: `POST /login`",
            cells: {
              instance: "A",
              session: "A creates session p9 in its own memory.",
              sees: "She is logged in, with a cookie for p9.",
            },
          },
          {
            prompt: "In memory: `GET /orders` with cookie p9",
            cells: {
              instance: "B",
              session: "Nowhere. B has never seen p9.",
              sees: "She is logged out: a 401 or the login page.",
            },
          },
          {
            prompt: "In memory: `GET /orders` with cookie p9 again",
            cells: {
              instance: "A",
              session: "In A's memory.",
              sees: "Her orders. She is logged in again, which looks like a bug.",
            },
          },
          {
            prompt: "Shared store: `POST /login`",
            cells: {
              instance: "A",
              session: "A writes p9 to the session store.",
              sees: "She is logged in.",
            },
          },
          {
            prompt: "Shared store: `GET /orders` with cookie p9",
            cells: { instance: "B", session: "B reads p9 from the store.", sees: "Her orders." },
          },
          {
            prompt: "Shared store: `GET /orders` with cookie p9 again",
            cells: { instance: "A", session: "A reads p9 from the store.", sees: "Her orders." },
          },
        ],
      },
    },
    {
      id: "round-robin-failure",
      type: "trace",
      title: "Six requests, round robin, one instance dies",
      subskills: ["balancer-job", "algorithms"],
      prompt: [
        "Three instances, A, B and C, sit behind a round-robin balancer. It takes turns in the order A, B, C, starting with A, skips any instance marked unhealthy, and does not retry failed requests.",
        "One request arrives a second: request 1 at t = 1 s, request 2 at t = 2 s, and so on. The balancer checks every instance at t = 0.5 s, 2.5 s, 4.5 s and 6.5 s, and marks an instance unhealthy once it has failed two checks in a row. B crashes at t = 1.5 s.",
        "For each request, give the instance it is sent to, the status the client gets, and whether the balancer still counts B as healthy when it sends the request.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          { id: "instance", label: "Instance", marking: "choice", options: ["A", "B", "C"] },
          { id: "status", label: "Status", marking: "exact", format: "HTTP status code" },
          {
            id: "healthy",
            label: "B counted as healthy",
            marking: "choice",
            options: ["Yes", "No"],
          },
        ],
        rows: [
          { prompt: "Request 1", cells: { instance: "A", status: "200", healthy: "Yes" } },
          {
            prompt: "Request 2",
            cells: { instance: "B", status: "502", healthy: "Yes" },
            accept: { status: ["503", "504"] },
          },
          { prompt: "Request 3", cells: { instance: "C", status: "200", healthy: "Yes" } },
          { prompt: "Request 4", cells: { instance: "A", status: "200", healthy: "Yes" } },
          { prompt: "Request 5", cells: { instance: "C", status: "200", healthy: "No" } },
          { prompt: "Request 6", cells: { instance: "A", status: "200", healthy: "No" } },
        ],
      },
      markingNotes: [
        "B fails the checks at t = 2.5 s and t = 4.5 s, so it leaves the turns just before request 5, which would have been its next one.",
      ],
    },
    {
      id: "one-instance-dies",
      type: "predict",
      title: "One of three instances dies",
      subskills: ["balancer-job", "stateless", "up-or-out"],
      prompt: [
        "Three instances serve a shop behind a load balancer, and one of them dies at noon.",
        "For each setup, say who notices at noon and what they see.",
      ],
      table: {
        promptLabel: "Setup",
        columns: [
          {
            id: "who",
            label: "Who notices",
            marking: "choice",
            options: ["No one", "Some users", "Every user"],
          },
          { id: "sees", label: "What they see", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Sessions in a shared store, health checks every 5 seconds, each instance at 40 percent CPU before noon.",
            cells: {
              who: "Some users",
              sees: "Requests in flight on the dead instance fail, and so do the few sent to it before the checks mark it. After that the other two run at about 60 percent and everyone is served.",
            },
            calc: { sees: "40 * 3 / 2" },
          },
          {
            prompt:
              "Sessions in each instance's memory, sticky sessions that pin each user to one instance, the same health checks.",
            cells: {
              who: "Some users",
              sees: "About a third of logged-in users, whose sessions lived on the dead instance, are logged out and must sign in again.",
            },
          },
          {
            prompt:
              "Sessions in a shared store, no health checks, round robin, and each page load makes six API calls.",
            cells: {
              who: "Every user",
              sees: "About one call in three fails until someone removes the instance by hand, so a page load has about 2 broken calls.",
            },
            calc: { sees: "6 / 3" },
          },
          {
            prompt:
              "Sessions in a shared store, health checks on, each instance at 75 percent CPU before noon.",
            cells: {
              who: "Every user",
              sees: "The other two would need 112.5 percent each. They overload, and every user sees slow pages or timeouts.",
            },
            calc: { sees: "75 * 3 / 2" },
          },
          {
            prompt:
              "Each uploaded product photo stays on the disk of the instance that took the upload, and the balancer sends every request for that photo to that instance. Every page of the shop shows photos from all three instances.",
            cells: {
              who: "Every user",
              sees: "About a third of the photos on every page are missing.",
            },
          },
          {
            prompt: "The hourly stock sync runs from cron, only on the instance that died.",
            cells: {
              who: "No one",
              sees: "Nothing at noon. Stock levels quietly go stale, because the next sync never runs.",
            },
          },
        ],
      },
    },
    {
      id: "which-layer",
      type: "predict",
      title: "Layer 4 or layer 7",
      subskills: ["layers"],
      prompt: [
        "For each requirement, choose the lower layer that can meet it, and say what the balancer has to see.",
      ],
      table: {
        promptLabel: "Requirement",
        columns: [
          {
            id: "layer",
            label: "Layer",
            marking: "choice",
            options: ["Layer 4", "Layer 7"],
          },
          { id: "sees", label: "What it must see", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Send `/api/*` to the API servers and everything else to the web servers.",
            cells: { layer: "Layer 7", sees: "The URL path, which is inside the HTTP request." },
          },
          {
            prompt: "Spread connections from the app servers over three database read replicas.",
            cells: {
              layer: "Layer 4",
              sees: "Only addresses and ports. The database protocol is not HTTP.",
            },
          },
          {
            prompt:
              "Keep traffic encrypted all the way to the instance, so the balancer never holds the certificate.",
            cells: {
              layer: "Layer 4",
              sees: "Nothing inside the encrypted stream. Layer 7 would have to decrypt it.",
            },
          },
          {
            prompt: "Send requests carrying the header `X-Beta: 1` to the canary instances.",
            cells: { layer: "Layer 7", sees: "A request header." },
          },
          {
            prompt: "Spread a game's UDP traffic over the game servers.",
            cells: { layer: "Layer 4", sees: "The addresses and ports of each packet." },
          },
          {
            prompt: "Keep each user on one instance with a cookie that the balancer sets.",
            cells: { layer: "Layer 7", sees: "The cookie, which is inside the HTTP request." },
          },
          {
            prompt: "Retry a failed `GET` on another instance before the client notices.",
            cells: {
              layer: "Layer 7",
              sees: "Each request and its response, to know that it was a `GET` and that it failed.",
            },
          },
        ],
      },
    },
    {
      id: "move-state-out",
      type: "implement",
      title: "What must leave the quiz server",
      subskills: ["stateless"],
      prompt: [
        "An online quiz app runs on one server, and the team wants to run four behind a balancer.",
        "For each thing the server does today, say whether it blocks running four instances, and where it should go, or that it may stay.",
      ],
      answer: {
        promptLabel: "What the server does today",
        columns: [
          {
            id: "blocks",
            label: "Blocks four instances",
            marking: "choice",
            options: ["Yes", "No"],
          },
          { id: "home", label: "Where it goes", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Keeps each logged-in student's session in a dictionary.",
            cells: {
              blocks: "Yes",
              home: "A shared session store such as Redis, or a signed token that the client carries.",
            },
          },
          {
            prompt: "Holds a student's answers in memory until they press submit.",
            cells: {
              blocks: "Yes",
              home: "The database or the session store, saved as each answer changes, so a request that lands elsewhere still has them.",
            },
          },
          {
            prompt: "Writes each certificate PDF to `/srv/certs` and serves it from there.",
            cells: {
              blocks: "Yes",
              home: "Object storage, with the object's key stored in the database.",
            },
          },
          {
            prompt: "Runs a job at midnight that closes expired quizzes.",
            cells: {
              blocks: "Yes",
              home: "One scheduler, or a job that takes a lock first, so it runs once and not four times.",
            },
          },
          {
            prompt: "Builds the class leaderboard in memory and updates it on each submission.",
            cells: {
              blocks: "Yes",
              home: "The database, or a sorted set in a shared store, so all four instances show the same ranking.",
            },
          },
          {
            prompt:
              "Caches the question bank in memory for ten minutes. An edit may take that long to appear.",
            cells: {
              blocks: "No",
              home: "It may stay. Each instance keeps its own copy, and an edited question appears within ten minutes.",
            },
          },
          {
            prompt: "Writes its logs to a local file.",
            cells: {
              blocks: "No",
              home: "It may stay for now, but ship the logs to one central store so a single search covers all four instances.",
            },
            accept: { blocks: ["Yes"] },
          },
        ],
      },
      markingNotes: [
        "Sticky sessions do not move a session anywhere: it is still lost when its instance dies.",
        "For the logs, Yes is right too: following one student's requests means searching four machines.",
      ],
    },
    {
      id: "choose-algorithm",
      type: "implement",
      title: "An algorithm for three workloads",
      subskills: ["algorithms"],
      prompt: [
        "Choose the load-balancing algorithm for each workload and give the reason. Where you choose hashing, say what you hash.",
      ],
      answer: {
        promptLabel: "Workload",
        columns: [
          {
            id: "algorithm",
            label: "Algorithm",
            marking: "choice",
            options: ["Round robin", "Weighted round robin", "Least connections", "Hashing"],
          },
          { id: "reason", label: "Reason", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A thumbnail API on five machines. Every request takes about 15 ms of work, and two of the machines have twice as many cores as the rest.",
            cells: {
              algorithm: "Weighted round robin",
              reason:
                "The requests are alike but the machines are not, so the two larger ones should get twice as many turns.",
            },
            accept: { algorithm: ["Least connections"] },
          },
          {
            prompt:
              "An API on four equal machines. Each request waits for a partner's service, which answers in 50 ms at some times and in 20 seconds at others.",
            cells: {
              algorithm: "Least connections",
              reason:
                "Requests stay open for very different times, so each new one should go to the machine with the fewest in progress.",
            },
          },
          {
            prompt:
              "Video uploads, each sent as hundreds of separate requests. The machine that took an upload's first part must take the rest, because it joins them on its own disk.",
            cells: {
              algorithm: "Hashing",
              reason: "Hashing the upload's ID sends every part of one upload to the same machine.",
            },
          },
        ],
      },
      markingNotes: [
        "For the thumbnail API, Least connections is right too: the larger machines finish sooner, so they have fewer requests open and get more of the new ones.",
      ],
    },
    {
      id: "through-the-gateway",
      type: "trace",
      title: "Six requests through a gateway",
      subskills: ["gateway"],
      prompt: [
        "A gateway sits in front of two services. It routes `/orders/*` to the orders service and `/users/*` to the users service, checks each token's signature, and allows each user 100 requests a minute.",
        "Order 88 belongs to user 3.",
        "For each request, say which component answers it, the status, and why.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          {
            id: "answered-by",
            label: "Answered by",
            marking: "choice",
            options: ["Gateway", "Orders service", "Users service"],
          },
          { id: "status", label: "Status", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`GET /orders/88` with a valid token for user 3, the 10th request this minute",
            cells: {
              "answered-by": "Orders service",
              status: "200",
              why: "Every gateway check passes, and user 3 owns order 88.",
            },
          },
          {
            prompt: "`GET /orders/88` with no token",
            cells: {
              "answered-by": "Gateway",
              status: "401",
              why: "The gateway cannot identify the caller, so the request never reaches a service.",
            },
          },
          {
            prompt: "`GET /orders/88` with a valid token for user 5",
            cells: {
              "answered-by": "Orders service",
              status: "403",
              why: "The gateway only knows that the token is valid. The orders service knows who owns order 88.",
            },
            accept: { status: ["404"] },
          },
          {
            prompt: "`GET /users/3` with a valid token for user 3, the 101st request this minute",
            cells: {
              "answered-by": "Gateway",
              status: "429",
              why: "User 3 has gone over the limit of 100 requests a minute.",
            },
          },
          {
            prompt: "`GET /payments/7` with a valid token",
            cells: {
              "answered-by": "Gateway",
              status: "404",
              why: "No route matches `/payments`.",
            },
          },
          {
            prompt:
              "`POST /orders` with a valid token while every orders instance fails its health checks",
            cells: {
              "answered-by": "Gateway",
              status: "503",
              why: "There is nowhere healthy to send it.",
            },
            accept: { status: ["502"] },
          },
        ],
      },
      markingNotes: [
        "The reason need not repeat which component answered.",
        "A service may answer 404 in place of 403, so that a stranger does not learn that the order exists.",
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "system", type: "system" },
      { id: "load", type: "keyspace" },
    ],
    presets: [
      {
        id: "A",
        label: "One user, two instances, sessions in memory",
        steps: [
          {
            caption: "Two instances sit behind a round-robin balancer, and A is next.",
            views: [memorySessions([], [0, 0], null), requests(twoNodes, [])],
          },
          {
            caption: "Kim logs in.",
            views: [
              memorySessions([], [0, 0], { from: "client", to: "lb", text: "POST /login" }),
              requests(twoNodes, []),
            ],
          },
          {
            caption: "The balancer sends request 1 to A.",
            views: [
              memorySessions([], [1, 0], { from: "lb", to: "a", text: "POST /login" }),
              requests(twoNodes, [["request 1", "a"]]),
            ],
          },
          {
            caption: "A stores session s1 in its own memory and answers with a cookie.",
            views: [
              memorySessions(kim, [1, 0], { from: "a", to: "lb", text: "200, cookie session=s1" }, [
                "s1",
              ]),
              requests(twoNodes, [["request 1", "a"]]),
            ],
          },
          {
            caption: "Kim views her cart, and round robin sends request 2 to B.",
            views: [
              memorySessions(kim, [1, 1], { from: "lb", to: "b", text: "GET /cart, cookie s1" }),
              requests(twoNodes, [
                ["request 1", "a"],
                ["request 2", "b"],
              ]),
            ],
          },
          {
            caption: "B does not know s1, so Kim is told she is not logged in.",
            ask: {
              kind: "value",
              prompt:
                "Request 2 reached B. Where will B look for session s1, and what will it find?",
              answer: "In its own memory, where there is nothing. B has never seen s1.",
            },
            views: [
              memorySessions(kim, [1, 1], { from: "b", to: "lb", text: "401 Unauthorized" }),
              requests(twoNodes, [
                ["request 1", "a"],
                ["request 2", "b"],
              ]),
            ],
          },
          {
            caption: "Kim tries again, and request 3 goes back to A.",
            views: [
              memorySessions(kim, [2, 1], { from: "lb", to: "a", text: "GET /cart, cookie s1" }),
              requests(twoNodes, [
                ["request 1", "a"],
                ["request 2", "b"],
                ["request 3", "a"],
              ]),
            ],
          },
          {
            caption:
              "A finds s1, so Kim is logged in again: whether a request works depends on where it lands.",
            ask: {
              kind: "choice",
              prompt: "Request 3 reached A. What does Kim see this time?",
              options: ["Her cart", "The login page"],
              answer: "Her cart",
            },
            views: [
              memorySessions(kim, [2, 1], { from: "a", to: "lb", text: "200 with the cart" }, [
                "s1",
              ]),
              requests(twoNodes, [
                ["request 1", "a"],
                ["request 2", "b"],
                ["request 3", "a"],
              ]),
            ],
          },
        ],
        switches: [
          {
            id: "shared-session-store",
            label: "Move sessions to a shared store",
            steps: [
              {
                caption: "The same two instances now share one session store.",
                views: [sharedSessions([], [0, 0], null), requests(twoNodes, [])],
              },
              {
                caption: "The balancer sends Kim's login to A.",
                views: [
                  sharedSessions([], [1, 0], { from: "lb", to: "a", text: "POST /login" }),
                  requests(twoNodes, [["request 1", "a"]]),
                ],
              },
              {
                caption: "A writes session s1 to the shared store.",
                views: [
                  sharedSessions(kim, [1, 0], { from: "a", to: "store", text: "SET s1 = kim" }, [
                    "s1",
                  ]),
                  requests(twoNodes, [["request 1", "a"]]),
                ],
              },
              {
                caption: "A answers with a cookie for s1.",
                views: [
                  sharedSessions(kim, [1, 0], {
                    from: "a",
                    to: "lb",
                    text: "200, cookie session=s1",
                  }),
                  requests(twoNodes, [["request 1", "a"]]),
                ],
              },
              {
                caption: "Round robin sends request 2 to B.",
                views: [
                  sharedSessions(kim, [1, 1], {
                    from: "lb",
                    to: "b",
                    text: "GET /cart, cookie s1",
                  }),
                  requests(twoNodes, [
                    ["request 1", "a"],
                    ["request 2", "b"],
                  ]),
                ],
              },
              {
                caption: "B reads s1 from the store and finds Kim.",
                ask: {
                  kind: "value",
                  prompt: "Request 2 reached B. Where will B look for session s1 this time?",
                  answer: "In the shared store, where A put it.",
                },
                views: [
                  sharedSessions(kim, [1, 1], { from: "b", to: "store", text: "GET s1" }, ["s1"]),
                  requests(twoNodes, [
                    ["request 1", "a"],
                    ["request 2", "b"],
                  ]),
                ],
              },
              {
                caption: "B returns the cart.",
                views: [
                  sharedSessions(kim, [1, 1], { from: "b", to: "lb", text: "200 with the cart" }),
                  requests(twoNodes, [
                    ["request 1", "a"],
                    ["request 2", "b"],
                  ]),
                ],
              },
              {
                caption: "Request 3 goes to A, which reads the same session.",
                views: [
                  sharedSessions(kim, [2, 1], { from: "a", to: "store", text: "GET s1" }, ["s1"]),
                  requests(twoNodes, [
                    ["request 1", "a"],
                    ["request 2", "b"],
                    ["request 3", "a"],
                  ]),
                ],
              },
              {
                caption: "Every request works, whichever instance it lands on.",
                views: [
                  sharedSessions(kim, [2, 1], { from: "a", to: "lb", text: "200 with the cart" }),
                  requests(twoNodes, [
                    ["request 1", "a"],
                    ["request 2", "b"],
                    ["request 3", "a"],
                  ]),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Six requests, round robin, one instance dies",
        steps: [
          {
            caption: "Three healthy instances, and A is next.",
            views: [
              threeInstances([0, 0, 0], "up", "A, B, C", null),
              requests(threeNodes("up"), []),
            ],
          },
          {
            caption: "Request 1 goes to A.",
            views: [
              threeInstances([1, 0, 0], "up", "A, B, C", {
                from: "lb",
                to: "a",
                text: "request 1",
              }),
              requests(threeNodes("up"), [["request 1", "a"]]),
            ],
          },
          {
            caption: "Request 2 goes to B.",
            views: [
              threeInstances([1, 1, 0], "up", "A, B, C", {
                from: "lb",
                to: "b",
                text: "request 2",
              }),
              requests(threeNodes("up"), [
                ["request 1", "a"],
                ["request 2", "b"],
              ]),
            ],
          },
          {
            caption: "C crashes, and the balancer has not noticed.",
            views: [
              threeInstances([1, 1, 0], "down", "A, B, C", null),
              requests(threeNodes("down"), [
                ["request 1", "a"],
                ["request 2", "b"],
              ]),
            ],
          },
          {
            caption: "Request 3 goes to C, which is dead, so the client gets a 502.",
            ask: {
              kind: "choice",
              prompt: "C has crashed, and the balancer has not noticed. Where will request 3 go?",
              options: ["A", "B", "C"],
              answer: "C",
            },
            views: [
              threeInstances([1, 1, 1], "down", "A, B, C", {
                from: "lb",
                to: "c",
                text: "request 3",
                lost: true,
              }),
              requests(threeNodes("down"), [
                ["request 1", "a"],
                ["request 2", "b"],
                ["request 3", "c"],
              ]),
            ],
          },
          {
            caption: "C fails its health checks, and the balancer takes it out of the pool.",
            views: [
              threeInstances([1, 1, 1], "unhealthy", "A, B", {
                from: "lb",
                to: "c",
                text: "GET /health",
                lost: true,
              }),
              requests(threeNodes("unhealthy"), [
                ["request 1", "a"],
                ["request 2", "b"],
                ["request 3", "c"],
              ]),
            ],
          },
          {
            caption: "Request 4 goes to A.",
            views: [
              threeInstances([2, 1, 1], "unhealthy", "A, B", {
                from: "lb",
                to: "a",
                text: "request 4",
              }),
              requests(threeNodes("unhealthy"), [
                ["request 1", "a"],
                ["request 2", "b"],
                ["request 3", "c"],
                ["request 4", "a"],
              ]),
            ],
          },
          {
            caption: "Request 5 goes to B.",
            ask: {
              kind: "choice",
              prompt: "C is out of the pool, and request 4 went to A. Where will request 5 go?",
              options: ["A", "B", "C"],
              answer: "B",
            },
            views: [
              threeInstances([2, 2, 1], "unhealthy", "A, B", {
                from: "lb",
                to: "b",
                text: "request 5",
              }),
              requests(threeNodes("unhealthy"), [
                ["request 1", "a"],
                ["request 2", "b"],
                ["request 3", "c"],
                ["request 4", "a"],
                ["request 5", "b"],
              ]),
            ],
          },
          {
            caption: "Request 6 skips C and goes to A, so only one request failed.",
            views: [
              threeInstances([3, 2, 1], "unhealthy", "A, B", {
                from: "lb",
                to: "a",
                text: "request 6",
              }),
              requests(threeNodes("unhealthy"), [
                ["request 1", "a"],
                ["request 2", "b"],
                ["request 3", "c"],
                ["request 4", "a"],
                ["request 5", "b"],
                ["request 6", "a"],
              ]),
            ],
          },
        ],
        switches: [
          {
            id: "no-health-checks",
            label: "Turn off health checks",
            steps: [
              {
                caption: "Three healthy instances, and A is next.",
                views: [
                  threeInstances([0, 0, 0], "up", "A, B, C", null),
                  requests(threeNodes("up"), []),
                ],
              },
              {
                caption: "Request 1 goes to A.",
                views: [
                  threeInstances([1, 0, 0], "up", "A, B, C", {
                    from: "lb",
                    to: "a",
                    text: "request 1",
                  }),
                  requests(threeNodes("up"), [["request 1", "a"]]),
                ],
              },
              {
                caption: "Request 2 goes to B.",
                views: [
                  threeInstances([1, 1, 0], "up", "A, B, C", {
                    from: "lb",
                    to: "b",
                    text: "request 2",
                  }),
                  requests(threeNodes("up"), [
                    ["request 1", "a"],
                    ["request 2", "b"],
                  ]),
                ],
              },
              {
                caption: "C crashes. With no health checks, nothing will notice.",
                views: [
                  threeInstances([1, 1, 0], "down", "A, B, C", null),
                  requests(threeNodes("down"), [
                    ["request 1", "a"],
                    ["request 2", "b"],
                  ]),
                ],
              },
              {
                caption: "Request 3 goes to C and fails.",
                views: [
                  threeInstances([1, 1, 1], "down", "A, B, C", {
                    from: "lb",
                    to: "c",
                    text: "request 3",
                    lost: true,
                  }),
                  requests(threeNodes("down"), [
                    ["request 1", "a"],
                    ["request 2", "b"],
                    ["request 3", "c"],
                  ]),
                ],
              },
              {
                caption: "C stays in the pool, and request 4 goes to A.",
                views: [
                  threeInstances([2, 1, 1], "down", "A, B, C", {
                    from: "lb",
                    to: "a",
                    text: "request 4",
                  }),
                  requests(threeNodes("down"), [
                    ["request 1", "a"],
                    ["request 2", "b"],
                    ["request 3", "c"],
                    ["request 4", "a"],
                  ]),
                ],
              },
              {
                caption: "Request 5 goes to B.",
                views: [
                  threeInstances([2, 2, 1], "down", "A, B, C", {
                    from: "lb",
                    to: "b",
                    text: "request 5",
                  }),
                  requests(threeNodes("down"), [
                    ["request 1", "a"],
                    ["request 2", "b"],
                    ["request 3", "c"],
                    ["request 4", "a"],
                    ["request 5", "b"],
                  ]),
                ],
              },
              {
                caption: "Request 6 goes to C and fails too: one request in three keeps failing.",
                ask: {
                  kind: "choice",
                  prompt: "No health check has marked C. Where will request 6 go?",
                  options: ["A", "B", "C"],
                  answer: "C",
                },
                views: [
                  threeInstances([2, 2, 2], "down", "A, B, C", {
                    from: "lb",
                    to: "c",
                    text: "request 6",
                    lost: true,
                  }),
                  requests(threeNodes("down"), [
                    ["request 1", "a"],
                    ["request 2", "b"],
                    ["request 3", "c"],
                    ["request 4", "a"],
                    ["request 5", "b"],
                    ["request 6", "c"],
                  ]),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: "Hash by user ID across a cache tier",
        steps: [
          {
            caption: "Three caches sit behind a balancer that sends user ID mod 3 to A, B or C.",
            views: [cacheTier([0, 0, 0], "up", null), users([])],
          },
          {
            caption: "User 101 goes to C, because 101 mod 3 is 2.",
            views: [
              cacheTier([0, 0, 1], "up", { from: "lb", to: "c", text: "user 101" }),
              users(mod3.slice(0, 1)),
            ],
          },
          {
            caption: "User 102 goes to A, because 102 mod 3 is 0.",
            views: [
              cacheTier([1, 0, 1], "up", { from: "lb", to: "a", text: "user 102" }),
              users(mod3.slice(0, 2)),
            ],
          },
          {
            caption: "User 103 goes to B, because 103 mod 3 is 1.",
            ask: {
              kind: "choice",
              prompt: "Where will user 103 go?",
              options: ["A", "B", "C"],
              answer: "B",
            },
            views: [
              cacheTier([1, 1, 1], "up", { from: "lb", to: "b", text: "user 103" }),
              users(mod3.slice(0, 3)),
            ],
          },
          {
            caption: "User 104 goes to C, because 104 mod 3 is 2.",
            views: [
              cacheTier([1, 1, 2], "up", { from: "lb", to: "c", text: "user 104" }),
              users(mod3.slice(0, 4)),
            ],
          },
          {
            caption: "User 105 goes to A, because 105 mod 3 is 0.",
            views: [
              cacheTier([2, 1, 2], "up", { from: "lb", to: "a", text: "user 105" }),
              users(mod3.slice(0, 5)),
            ],
          },
          {
            caption: "User 106 goes to B, because 106 mod 3 is 1.",
            views: [
              cacheTier([2, 2, 2], "up", { from: "lb", to: "b", text: "user 106" }),
              users(mod3),
            ],
          },
          {
            caption: "User 101 comes back and reaches C again, where its data already is.",
            views: [
              cacheTier([2, 2, 2], "up", { from: "lb", to: "c", text: "user 101" }),
              users(mod3),
            ],
          },
          {
            caption: "Cache C fails, so the balancer now sends user ID mod 2 to A or B.",
            ask: {
              kind: "value",
              prompt: "How many of the six users now map to a different cache?",
              answer:
                "Four: 101 and 104, which were on C, and also 105 and 106, whose caches were healthy.",
            },
            views: [cacheTier([3, 3, 0], "down", null), users(mod2, true, [101, 104, 105, 106])],
          },
          {
            caption:
              "User 105 now misses on B, though A, which holds its data, is still up. A hash ring, covered in Sharding and Consistent Hashing, would move only C's users.",
            views: [
              cacheTier([3, 3, 0], "down", { from: "lb", to: "b", text: "user 105" }),
              users(mod2, true),
            ],
          },
        ],
      },
    ],
  },

  questions: {
    multipleChoice: [
      {
        id: "limit-of-scaling-up",
        subskill: "up-or-out",
        question:
          "A service keeps sessions in memory and uploads on its own disk. It moves from one machine to another twice the size, and its CPU falls to 45 percent. Which problem does it still have?",
        options: [
          {
            correct: false,
            text: "Users look logged out when a request reaches the wrong machine.",
            wrongIdea: "Scaling up splits sessions between machines, as scaling out does.",
          },
          {
            correct: false,
            text: "Half of the new machine stays idle until a balancer feeds it.",
            wrongIdea: "One big machine needs a load balancer to fill it.",
          },
          {
            correct: true,
            text: "Everyone loses the service when that one machine breaks down.",
          },
          {
            correct: false,
            text: "Uploads must move to object storage before it can grow again.",
            wrongIdea: "A service must be stateless to move to a bigger machine.",
          },
        ],
      },
      {
        id: "busy-primary",
        subskill: "up-or-out",
        question:
          "The primary database takes every write and sits at 85 percent CPU, mostly from writes. Which first step fits best?",
        options: [
          {
            correct: false,
            text: "Add a second primary and spread writes over both with round robin.",
            wrongIdea: "Adding a machine needs no change to where state is kept.",
          },
          { correct: true, text: "Move it to a bigger machine." },
          {
            correct: false,
            text: "Put a load balancer in front of the one database.",
            wrongIdea: "A load balancer takes work off a server even when there is only one.",
          },
          {
            correct: false,
            text: "Add more API servers.",
            wrongIdea: "Adding servers to one tier takes load off the next.",
          },
        ],
      },
      {
        id: "second-server",
        subskill: "stateless",
        question:
          "A server keeps sessions in memory. A second server is added behind a round-robin balancer. What happens?",
        options: [
          {
            correct: false,
            text: "Load halves, and each user stays on the server they logged in to.",
            wrongIdea: "Round robin remembers which server each user started on.",
          },
          {
            correct: false,
            text: "Load halves, and the balancer copies each session to both servers.",
            wrongIdea: "Adding a server needs no change to where state is kept.",
          },
          {
            correct: true,
            text: "Load halves, and users look logged out on about half of their requests.",
          },
          {
            correct: false,
            text: "Load stays where it was, because only the first server has sessions.",
            wrongIdea: "A balancer sends each request to where its state is.",
          },
        ],
      },
      {
        id: "nightly-job",
        subskill: "stateless",
        question:
          "A nightly cron job that emails invoices runs on each of five instances. What happens?",
        options: [
          {
            correct: false,
            text: "Only the first instance runs it.",
            wrongIdea: "Instances agree among themselves which of them runs a job.",
          },
          {
            correct: false,
            text: "The load balancer picks one instance to run it.",
            wrongIdea: "A load balancer hands out scheduled jobs as it does requests.",
          },
          { correct: true, text: "Each customer gets five emails." },
          {
            correct: false,
            text: "The emails go out five times faster.",
            wrongIdea: "Instances that run the same job share the work between them.",
          },
        ],
      },
      {
        id: "crash-detection",
        subskill: "balancer-job",
        question: "An instance crashes. When does the load balancer stop sending it requests?",
        options: [
          {
            correct: false,
            text: "At the moment the process dies.",
            wrongIdea: "The balancer learns of a crash the moment it happens.",
          },
          { correct: true, text: "Once it has failed enough health checks in a row." },
          {
            correct: false,
            text: "Never. Each instance keeps an equal share.",
            wrongIdea: "A balancer only takes turns, and does not look at health.",
          },
          {
            correct: false,
            text: "When the instance tells the balancer it is shutting down.",
            wrongIdea: "A process that crashes can still announce it.",
          },
        ],
      },
      {
        id: "health-endpoint",
        subskill: "balancer-job",
        question:
          "One instance is running but has lost its connections to the database. The other instances still have theirs. Which check shows the balancer that this instance should get no requests?",
        options: [
          {
            correct: false,
            text: "A TCP connection from the balancer to the database, every few seconds.",
            wrongIdea: "When the balancer can reach the database, so can every instance.",
          },
          {
            correct: false,
            text: "A `GET /health` on the instance, which answers 200 while it is running.",
            wrongIdea: "An instance that is running is able to do its work.",
          },
          {
            correct: false,
            text: "A count of the database's open connections, compared with an hour ago.",
            wrongIdea: "A total for the whole database says which instance is broken.",
          },
          {
            correct: true,
            text: "A `GET /health` on the instance, which runs a small query before it answers.",
          },
        ],
      },
      {
        id: "mixed-cost",
        subskill: "algorithms",
        question:
          "An API serves 5 ms lookups and 3 minute reports. Which algorithm keeps the instances evenly loaded?",
        options: [
          {
            correct: false,
            text: "Round robin",
            wrongIdea:
              "Equal counts of requests mean equal load, however much they differ in cost.",
          },
          { correct: true, text: "Least connections" },
          {
            correct: false,
            text: "Hashing on the client's IP address",
            wrongIdea: "Every client brings about the same load.",
          },
          {
            correct: false,
            text: "Weighted round robin, with equal weights because the instances are the same size",
            wrongIdea:
              "Weights make up for requests that differ in cost, when they only allow for the size of each instance.",
          },
        ],
      },
      {
        id: "cache-tier",
        subskill: "algorithms",
        question:
          "App servers read each account's home feed from a tier of cache servers, where a feed is kept in the memory of one server. What should decide which cache server a read goes to?",
        options: [
          {
            correct: false,
            text: "A hash of the app server that sends the read",
            wrongIdea: "One app server always asks for the same feeds.",
          },
          {
            correct: true,
            text: "A hash of the account whose feed is wanted",
          },
          {
            correct: false,
            text: "The number of reads each cache server has open",
            wrongIdea: "An even load matters more than reaching the server that has the feed.",
          },
          {
            correct: false,
            text: "A hash of the ID that each request is given",
            wrongIdea: "Any hash sends reads of the same feed to the same server.",
          },
        ],
      },
      {
        id: "route-by-path",
        subskill: "layers",
        question:
          "Requests to `/checkout` must go to the payment servers and requests to `/search` to the search servers. Which balancer can do this?",
        options: [
          {
            correct: false,
            text: "A layer 4 balancer",
            wrongIdea: "A layer 4 balancer can route by URL path.",
          },
          { correct: true, text: "A layer 7 balancer" },
          {
            correct: false,
            text: "Either, because both see the URL",
            wrongIdea: "Both layers read the HTTP request.",
          },
          {
            correct: false,
            text: "Neither. Only DNS can do it.",
            wrongIdea: "DNS sees the whole URL, when it sees only the host name.",
          },
        ],
      },
      {
        id: "layer-7-cost",
        subskill: "layers",
        question: "What does a layer 7 balancer need that a layer 4 balancer does not?",
        options: [
          {
            correct: false,
            text: "Memory for each user's session, since it reads their cookies itself.",
            wrongIdea: "A balancer that can read a cookie also stores the session behind it.",
          },
          {
            correct: true,
            text: "CPU time on each request, since it decrypts and reads what it forwards.",
          },
          {
            correct: false,
            text: "One connection to an instance per client, since it cannot share them.",
            wrongIdea:
              "Layer 7 ties a client to a connection, when it can send many clients' requests over one.",
          },
          {
            correct: false,
            text: "A certificate on every instance, since it passes encrypted data through.",
            wrongIdea:
              "Layer 7 forwards traffic without opening it, when that is what layer 4 does.",
          },
        ],
      },
      {
        id: "gateway-or-balancer",
        subskill: "gateway",
        question:
          "Each of a company's services runs as several copies behind a load balancer. Which new requirement calls for an API gateway in front of them all?",
        options: [
          {
            correct: false,
            text: "The search service must keep answering when one of its copies fails.",
            wrongIdea: "Leaving out a failed copy is a gateway's job, when the balancer does it.",
          },
          {
            correct: false,
            text: "Two partners must never both be sold the last item that is in stock.",
            wrongIdea:
              "A rule about stock can be checked at the edge, when only the service that owns the stock can.",
          },
          {
            correct: false,
            text: "New copies of the orders service must start to receive requests.",
            wrongIdea: "Adding a copy needs a gateway, when the balancer only has to learn of it.",
          },
          {
            correct: true,
            text: "Each partner must be held to the number of calls in its contract.",
          },
        ],
      },
      {
        id: "ownership-check",
        subskill: "gateway",
        question:
          "A gateway checks each caller's token and passes their user ID on. Behind it are several services, each with its own database. A caller asks the shipping service for parcel 412. What should check that the parcel is theirs?",
        options: [
          {
            correct: false,
            text: "The gateway, because it has already worked out who the caller is.",
            wrongIdea: "Knowing who the caller is means knowing what belongs to them.",
          },
          {
            correct: false,
            text: "The login service, because it can list the caller's parcels in the token.",
            wrongIdea: "A token stays right about facts that change after it is issued.",
          },
          {
            correct: true,
            text: "The shipping service, because it can look up who the parcel belongs to.",
          },
          {
            correct: false,
            text: "The caller's app, because it shows people only their own parcels.",
            wrongIdea: "A caller can only send the requests that the app offers.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "state-audit",
        fields: [
          {
            id: "blockers",
            label: "What blocks a second server",
            asks: "Each thing the server keeps in memory or on disk that a second server would need.",
            subskills: ["stateless"],
          },
          {
            id: "homes",
            label: "Where each goes",
            asks: "The shared place each blocker moves to.",
            subskills: ["stateless"],
          },
          {
            id: "may-stay",
            label: "What may stay",
            asks: "Anything that can stay on the instance, and why.",
            subskills: ["stateless"],
          },
          {
            id: "proof",
            label: "Proof",
            asks: "How you would show that any instance can now serve any request.",
            subskills: ["stateless", "balancer-job"],
          },
        ],
      },
      {
        id: "algorithm-choice",
        fields: [
          {
            id: "choices",
            label: "Algorithm",
            asks: "One line per workload: the algorithm you choose.",
            subskills: ["algorithms"],
          },
          {
            id: "reasons",
            label: "Reason",
            asks: "Why each choice beats the alternatives for that workload.",
            subskills: ["algorithms"],
          },
          {
            id: "layer",
            label: "Layer",
            asks: "Layer 4 or layer 7 for each workload, and why.",
            subskills: ["layers"],
          },
          {
            id: "instance-leaves",
            label: "When an instance leaves",
            asks: "What happens to each workload when one instance is removed, and how you would limit the harm to the cache tier.",
            subskills: ["algorithms", "balancer-job"],
          },
        ],
      },
      {
        id: "redundancy",
        fields: [
          {
            id: "weak-point",
            label: "Single point of failure",
            asks: "What fails, and what users see when it does.",
            subskills: ["balancer-job"],
          },
          {
            id: "design",
            label: "Redundant design",
            asks: "The components you add and how traffic reaches them.",
            subskills: ["balancer-job", "up-or-out"],
          },
          {
            id: "failover",
            label: "Failover",
            asks: "How traffic moves when one balancer dies, and how long it takes.",
            subskills: ["balancer-job"],
          },
          {
            id: "cost",
            label: "Cost",
            asks: "What the redundancy costs, and what it still does not protect against.",
            subskills: ["up-or-out"],
          },
        ],
      },
      {
        id: "edge-split",
        fields: [
          {
            id: "gateway",
            label: "Gateway",
            asks: "The concerns that belong in the gateway.",
            subskills: ["gateway"],
          },
          {
            id: "service",
            label: "Service",
            asks: "The concerns that belong in the service.",
            subskills: ["gateway"],
          },
          {
            id: "hardest",
            label: "Hardest call",
            asks: "The concern you were least sure of, and why it goes where you put it.",
            subskills: ["gateway"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "recipe-server",
        form: "state-audit",
        prompt:
          "A recipe site runs on one server. It keeps comments in a SQLite file on its own disk, counts each visitor's requests in memory to hold them to 55 a minute, passes messages between the people in a live cooking class over WebSockets that it holds open, keeps photos waiting to be resized in a queue in memory, and keeps compiled page templates in memory. List everything that blocks adding a second server, and say where each should go.",
        judgeLooksFor: [
          "The comments move from the SQLite file to a database server that both servers use.",
          "The request counts move to a shared store such as Redis.",
          "The class messages go through a shared channel, such as publish and subscribe, because two people in one class can be connected to different servers.",
          "The waiting photos move to a queue outside the servers.",
          "The compiled templates may stay, because each server can build the same ones for itself.",
          "A test that would show it works, such as sending one visitor's requests to both servers in turn, or stopping one server while people use the site.",
        ],
      },
      {
        id: "three-workloads",
        form: "algorithm-choice",
        prompt:
          "Choose a load-balancing algorithm for short identical requests, for WebSocket connections of very different lengths, and for a cache tier.",
        judgeLooksFor: [
          "Round robin for short identical requests, because equal counts then mean equal load.",
          "Least connections for WebSockets, because some stay open far longer than others, so equal counts of new ones do not mean equal load.",
          "Hashing on the cache key for the cache tier, because a read must reach the server that holds the data.",
          "A layer for each with a reason that fits, such as layer 7 for HTTP requests and layer 4 for WebSockets that only need spreading.",
          "Removing an instance: new requests go to the others, WebSocket clients must reconnect, and the cache tier loses that server's data.",
          "Consistent hashing, or another way to keep most keys where they are when a cache server leaves.",
        ],
      },
      {
        id: "balancer-spof",
        form: "redundancy",
        prompt:
          "Your design has one load balancer in front of six instances. Remove it as a single point of failure.",
        judgeLooksFor: [
          "When the one balancer fails, users get no answer at all, though all six instances are healthy.",
          "At least two balancers, with a way for traffic to reach either: a floating address that one of them holds, or DNS that returns both.",
          "Failover: the standby misses the other's heartbeats and takes over the address, or clients turn to the other address in DNS.",
          "A rough time for the failover: seconds for a floating address, longer with DNS where answers are cached.",
          "The cost, such as a second balancer to pay for and to keep configured like the first.",
          "Something it still does not protect against, such as losing the zone that both are in, a bad configuration sent to both, or a failed database.",
        ],
      },
      {
        id: "gateway-or-service",
        form: "edge-split",
        prompt:
          "Sort six concerns into gateway or service: checking the token's signature, checking that the caller owns the order, limiting each API key to 1,000 calls an hour, routing `/v2/*` to the new search service, checking that a discount code exists, and adding a request ID for tracing.",
        judgeLooksFor: [
          "Gateway: the token signature, the rate limit, the routing and the request ID.",
          "Service: the ownership check and the discount code.",
          "A sound reason for the concern they found hardest, such as the ownership check: only the orders service knows who owns each order.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Which of your instances holds anything a second instance would need?"',
    '"One instance dies at peak. What do users see, and for how long?"',
    '"Why this algorithm and not round robin?"',
    '"What does your balancer have to see in each request, and what does that cost?"',
  ],
} satisfies SubconceptInput;
