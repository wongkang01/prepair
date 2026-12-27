// SD-P3.1 Protocol Choice, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Entry =
  | { kind: "action"; lane: string; text: string; time: number }
  | { kind: "message"; from: string; to: string; text: string; time: number };

/** Timeline entries at a time in seconds. */
const act = (time: number, text: string, lane = "server"): Entry => ({
  kind: "action",
  lane,
  text,
  time,
});
const up = (time: number, text: string): Entry => ({
  kind: "message",
  from: "browser",
  to: "server",
  text,
  time,
});
const down = (time: number, text: string): Entry => ({
  kind: "message",
  from: "server",
  to: "browser",
  text,
  time,
});

/**
 * The browser and the server, with everything exchanged so far and running totals. Every preset
 * plays the same three events, at 4 s, 5 s and 23 s, between 0 s and 30 s.
 */
function exchange(timeline: Entry[], requests: number, empty: number, open: number) {
  return {
    type: "lanes" as const,
    lanes: [
      { id: "browser", label: "Browser" },
      { id: "server", label: "Server" },
    ],
    timeUnit: "s" as const,
    timeline,
    shared: [
      { name: "requests", value: requests },
      { name: "empty answers", value: empty },
      { name: "open connections", value: open },
    ],
  };
}

const polling: Entry[] = [
  up(0, "GET /scores"),
  down(0, "200, no new events"),
  act(4, "Event 1"),
  act(5, "Event 2"),
  up(10, "GET /scores"),
  down(10, "200 with events 1 and 2"),
  up(20, "GET /scores"),
  down(20, "200, no new events"),
  act(23, "Event 3"),
  up(30, "GET /scores"),
  down(30, "200 with event 3"),
];

const longPolling: Entry[] = [
  up(0, "GET /scores, held for up to 15 s"),
  act(4, "Event 1"),
  down(4, "200 with event 1"),
  up(4, "GET /scores, held"),
  act(5, "Event 2"),
  down(5, "200 with event 2"),
  up(5, "GET /scores, held"),
  down(20, "200, no new events, after 15 s"),
  up(20, "GET /scores, held"),
  act(23, "Event 3"),
  down(23, "200 with event 3"),
  up(23, "GET /scores, held"),
];

const sse: Entry[] = [
  up(0, "GET /scores/stream, Accept: text/event-stream"),
  down(0, "200, the response stays open"),
  down(4, "Id: 1, data: event 1"),
  down(5, "Id: 2, data: event 2"),
  down(23, "Id: 3, data: event 3"),
];

const sseDrop: Entry[] = [
  ...sse.slice(0, 4),
  act(10, "The connection is lost", "browser"),
  up(13, "GET /scores/stream, Last-Event-ID: 2"),
  down(13, "200, the response stays open"),
  down(23, "Id: 3, data: event 3"),
];

const webSocket: Entry[] = [
  up(0, "GET /scores, Upgrade: websocket"),
  down(0, "101 Switching Protocols"),
  down(4, "Frame, event 1"),
  down(5, "Frame, event 2"),
  up(12, "Frame, follow team B"),
  down(23, "Frame, event 3"),
];

const webSocketDeploy: Entry[] = [
  ...webSocket.slice(0, 4),
  act(10, "A deploy restarts the server, and the connection closes"),
  act(10, "Connection lost, wait a random 0 to 5 s", "browser"),
  up(12, "GET /scores, Upgrade: websocket"),
  down(12, "101 Switching Protocols"),
  up(12, "Frame, send events after 2"),
  down(23, "Frame, event 3"),
];

export default {
  id: "system-design.communication-styles.protocol-choice",
  code: "SD-P3.1",
  track: "system-design",
  tier: "platinum",
  subtier: 2,
  pattern: "Communication Styles",
  name: "Protocol Choice",
  summary:
    "Pick how clients and services talk: REST by default, GraphQL or gRPC when a requirement asks for them, and polling, long polling, server-sent events or WebSockets when the server has to speak first.",
  buildsOn: [
    "system-design.api-design.rest-resource-design",
    "system-design.networking-fundamentals.request-lifecycle",
  ],
  followedBy: ["system-design.realtime-and-asynchronous-patterns.real-time-updates"],

  triggers: [
    "different clients need different fields",
    "service to service",
    "push updates to the browser",
    "both directions",
    "live",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "REST is the default. Every client, proxy and cache understands it, and it fits reading and changing resources. Leave it only when a requirement gives a reason, and be able to name that reason.",
      },
      {
        kind: "text",
        text: "GraphQL lets each client ask one endpoint for exactly the fields it needs. It has costs: a resolver per field can turn one request into many database queries, clients can write expensive queries, and plain HTTP caching stops working.",
      },
      {
        kind: "text",
        text: "gRPC sends compact binary messages over HTTP/2, defined in a shared schema that generates typed code for each language. Browsers cannot call it directly.",
      },
      {
        kind: "text",
        text: "When the server has to speak first there are four options. Polling asks on a timer. Long polling holds each request open until there is news. Server-sent events keep one response open and stream events from server to client. WebSockets turn one connection into a two-way channel. Choose by who sends, how often, and how many open connections you can afford.",
      },
      {
        kind: "text",
        text: "A long-lived connection is placed once, when it opens, so load follows connections rather than requests. What that does to new servers, deploys and messages for one user is yours to work out.",
      },
    ],
    links: [
      {
        title: "Networking Essentials for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials",
        note: "the section on application layer protocols",
      },
      {
        title: "API Design for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/api-design",
        note: "the section on API types",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "rest-default",
        title: "REST by default",
        statement: "Default to REST and say what would make you leave it.",
        opening:
          '"You are designing the API for a new product. Which style do you start from, and what would change your mind?"',
        level4:
          '"REST, because every client, proxy and cache understands it, it fits creating, reading, updating and deleting resources, and HTTP caching and status codes come with it. I leave it only for a reason in the requirements. Clients that need very differently shaped data from the same objects point to GraphQL. High-rate calls between internal services point to gRPC. Anything where the server must speak first, such as a live score, is not request and response at all, so I look at server-sent events or WebSockets. Mixing is normal: a public REST API, gRPC inside, and one event stream for notifications. Choosing a style because it is newer is not a reason."',
        belowLevel4:
          "The player picks GraphQL, gRPC or WebSockets with no requirement that calls for it, or cannot say what would make them leave REST.",
      },
      {
        id: "graphql",
        title: "GraphQL and its costs",
        statement:
          "Choose GraphQL when clients need differently shaped responses, and name its costs.",
        opening:
          '"A recipe app has one client, and its main screen shows a recipe, its nine ingredients and each ingredient\'s supplier. The mobile team wants GraphQL for it. Is it worth it, and what would it cost?"',
        level4:
          '"Not yet. GraphQL pays when several clients need differently shaped responses from the same objects and the shapes keep changing, because each client then names exactly the fields it wants. One client with one known screen is served by a REST endpoint that returns that shape. If they adopted it anyway, the costs are real. Each field has a resolver, so the recipe is one database query, its ingredients one more, and each supplier one more, 11 in all, the N+1 problem; a batching loader brings it down to 3, one per level. Clients can write deep, expensive queries, so I need depth or cost limits. Everything goes to one endpoint, usually as a POST, so plain HTTP caching stops working. And permission has to be checked per field, not per URL. I would change my answer when a second client arrives that needs a different slice, such as a shopping-list watch app."',
        belowLevel4:
          "The player says GraphQL removes the need to think about query cost, or cannot explain the N+1 problem.",
        followUps: [
          {
            when: "The player says GraphQL is simply faster.",
            ask: '"A query asks for 40 posts and each post\'s author. With one resolver per field, how many database queries run?"',
          },
        ],
      },
      {
        id: "grpc",
        title: "gRPC inside",
        statement: "Choose gRPC for typed, efficient calls between internal services.",
        opening:
          '"Two internal services call each other 35,000 times a second. What would you use between them, and would you offer the same thing to the browser?"',
        level4:
          '"gRPC. The contract is a Protocol Buffers schema that generates typed clients and servers in each language, so a wrong field type is caught at build time, the messages are compact binary, and HTTP/2 lets many calls share one connection and stream in both directions. Deadlines travel with each call, which suits timeouts down a chain. I would not offer it to browsers: they cannot speak gRPC directly and need a proxy such as gRPC-Web, and outside developers expect JSON they can read and try by hand. So gRPC inside, and REST or GraphQL at the edge. The cost is a shared schema that must change carefully: a new field gets a new number, and an old number is never reused."',
        belowLevel4:
          "The player offers gRPC for a public browser API, or chooses it with no reason beyond speed.",
      },
      {
        id: "push",
        title: "Push options",
        statement:
          "Compare polling, long polling, server-sent events and WebSockets by direction and by connection cost.",
        opening: '"An auction page must show each new bid as it happens. Compare your options."',
        level4:
          '"Polling asks on a timer: simplest, works everywhere, but most answers are empty and news waits up to one interval. With 4,000 viewers polling every 3 seconds that is 80,000 requests a minute whether or not anything happens. Long polling holds each request until there is news or a timeout, so news arrives at once and cost follows the event rate, but every event costs a new request. Server-sent events keep one HTTP response open and stream from server to client only, and the browser reconnects on its own. WebSockets upgrade one connection to two-way messages, which suits chat or games where the client also sends often. For bids only the server speaks, so I choose server-sent events, with polling as a fallback. One edge case: over HTTP/1.1 a browser allows about six connections per host, and each event stream holds one."',
        belowLevel4:
          "The player says WebSockets are best for every live feature, or cannot say which direction each option carries.",
      },
      {
        id: "long-lived",
        title: "Long-lived connections",
        statement: "Explain why long-lived connections make load balancing and deploys harder.",
        opening:
          '"Your chat servers hold WebSocket connections. What gets harder compared with a plain HTTP service?"',
        level4:
          '"A balancer places a connection once, when it opens, so load follows open connections, not requests. A new server gets nothing until clients reconnect, and a server that collected many long connections early stays hot, so I use least connections. A deploy has to close every connection on the old server, and if all those clients reconnect at once they hit the others as a herd, so I drain slowly and make clients reconnect after a random delay. Each idle connection still holds memory, so capacity is counted in open connections. Proxies cut connections that look idle, so I send heartbeats. And to reach one user I must find the server holding their connection, which needs pub/sub or a registry. Short requests avoid all of this, which is a reason to use polling or server-sent events where they are enough."',
        belowLevel4:
          "The player balances long-lived connections as if they were requests, or has no plan for the connections during a deploy.",
      },
    ],
  },

  drills: [
    {
      id: "three-events",
      type: "trace",
      title: "The same three events under four protocols",
      subskills: ["push"],
      prompt: [
        "A page opens at 0 s and stays open until 30 s. The server has three events, at 3 s, 13 s and 17 s. Ignore network time.",
        "Polling asks every 8 s, starting at 0 s. Long polling holds each request for up to 8 s, and the browser asks again as soon as an answer arrives. Server-sent events and WebSockets open one connection at 0 s.",
        "For each protocol, count the requests the browser starts from 0 s to 30 s inclusive, count the answers that carried no event, give the longest wait in seconds between an event and its arrival, and list the messages in order.",
      ],
      table: {
        promptLabel: "Protocol",
        columns: [
          { id: "requests", label: "Requests", marking: "exact" },
          { id: "empty", label: "Empty answers", marking: "exact" },
          { id: "wait", label: "Longest wait (s)", marking: "exact" },
          { id: "messages", label: "Messages", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Polling",
            cells: {
              requests: "4",
              empty: "1",
              wait: "7",
              messages:
                "Requests at 0, 8, 16 and 24 s. Nothing at 0 s, event 1 at 8 s, event 2 at 16 s, and event 3 at 24 s, 7 s after it happened.",
            },
            calc: {
              requests: "len(range(0, 31, 8))",
              empty: "4 - 3",
              wait: "24 - 17",
              messages: ["8 * 2", "8 * 3", "24 - 17"],
            },
          },
          {
            prompt: "Long polling",
            cells: {
              requests: "6",
              empty: "2",
              wait: "0",
              messages:
                "Requests at 0, 3, 11, 13, 17 and 25 s. Event 1 answers the first at 3 s. The second times out empty at 11 s. Event 2 answers the third at 13 s and event 3 the fourth at 17 s. The fifth times out empty at 25 s, and the sixth is still open at 30 s.",
            },
            accept: { wait: ["None"] },
            calc: { requests: "1 + 3 + 2", empty: "2", wait: "0", messages: ["3 + 8", "17 + 8"] },
          },
          {
            prompt: "Server-sent events",
            cells: {
              requests: "1",
              empty: "0",
              wait: "0",
              messages:
                "One request at 0 s whose response stays open. The server writes events 1, 2 and 3 into it at 3, 13 and 17 s.",
            },
            accept: { empty: ["None"], wait: ["None"] },
            calc: { requests: "1", empty: "0", wait: "0" },
          },
          {
            prompt: "WebSockets",
            cells: {
              requests: "1",
              empty: "0",
              wait: "0",
              messages:
                "One upgrade request at 0 s, answered 101 Switching Protocols. The server sends three frames, and the browser could send frames too.",
            },
            accept: { empty: ["None"], wait: ["None"] },
            calc: { requests: "1", empty: "0", wait: "0" },
          },
        ],
      },
    },
    {
      id: "requests-per-minute",
      type: "predict",
      title: "Requests a minute for 10,000 viewers",
      subskills: ["push"],
      prompt: [
        "10,000 people keep a live match tracker open. Count the HTTP requests the server receives from all of them in the first minute: every page connects at 0 s, and a request counts if it starts before 60 s.",
        "Updates, when there are any, come at 10, 20, 30, 40 and 50 s. A browser asks again the instant an answer arrives.",
      ],
      table: {
        promptLabel: "Setup",
        columns: [
          { id: "requests", label: "Requests in the minute", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Polling every 5 s, and no updates",
            cells: {
              requests: "120,000",
              why: "Twelve polls per person, at 0, 5, and so on up to 55 s.",
            },
            calc: { requests: "10_000 * (60 // 5)", why: "5 * 11" },
          },
          {
            prompt: "Polling every 5 s, and an update every 10 s",
            cells: {
              requests: "120,000",
              why: "The same. Polling costs the same whatever happens.",
            },
            calc: { requests: "10_000 * (60 // 5)" },
          },
          {
            prompt: "Long polling held for up to 30 s, and no updates",
            cells: {
              requests: "20,000",
              why: "Each request times out after 30 s and is replaced: two per person, at 0 and 30 s.",
            },
            calc: { requests: "10_000 * (60 // 30)" },
          },
          {
            prompt: "Long polling held for up to 30 s, and an update every 10 s",
            cells: {
              requests: "60,000",
              why: "Each update ends a request: six per person, at 0, 10, 20, 30, 40 and 50 s. Cost follows the update rate.",
            },
            calc: { requests: "10_000 * (60 // 10)" },
          },
          {
            prompt: "Server-sent events, and an update every 10 s",
            cells: {
              requests: "10,000",
              why: "Only the opening request. After that, updates flow down 10,000 open responses.",
            },
            calc: { requests: "10_000 * 1" },
          },
          {
            prompt: "WebSockets, and an update every 10 s",
            cells: {
              requests: "10,000",
              why: "Only the upgrade request. After that, updates are frames on 10,000 open connections.",
            },
            calc: { requests: "10_000 * 1" },
          },
        ],
      },
    },
    {
      id: "keep-or-leave",
      type: "predict",
      title: "Five proposals to leave REST",
      subskills: ["rest-default"],
      prompt: [
        "Each team proposes moving a feature off its REST API.",
        "Say whether you would keep REST or leave it. If you keep it, name the requirement that would change your mind; if you leave it, name the requirement that justifies it and one cost you accept.",
      ],
      table: {
        promptLabel: "Proposal",
        columns: [
          {
            id: "verdict",
            label: "Verdict",
            marking: "choice",
            options: ["Keep REST", "Leave REST"],
          },
          { id: "reason", label: "Reason", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A hotel group's booking API is called by travel agents' systems. The team wants one GraphQL endpoint because it looks tidier than seven URLs.",
            cells: {
              verdict: "Keep REST",
              reason:
                "Tidiness is not a requirement, and outside systems expect plain URLs, methods and status codes. GraphQL would earn its place if agents needed differently shaped responses from the same bookings.",
            },
          },
          {
            prompt:
              "A city library's search API answers a few requests a second, almost all from browsers. The team wants gRPC so that responses are smaller.",
            cells: {
              verdict: "Keep REST",
              reason:
                "Browsers cannot call gRPC without a proxy, and at a few requests a second the saved bytes do not matter. gRPC would fit high-rate calls between internal services.",
            },
          },
          {
            prompt:
              "A parcel's status changes a handful of times in its life, and customers open the tracking page now and then. The team wants WebSockets for the page.",
            cells: {
              verdict: "Keep REST",
              reason:
                "A GET when the page opens shows the latest status, and it can be cached. If customers had to see each change the moment it happened, server-sent events would do, since only the server speaks.",
            },
          },
          {
            prompt:
              "A weather service sends the same forecast for a postcode to every client, and a CDN answers 95 percent of requests from its cache. The team wants GraphQL to save bandwidth.",
            cells: {
              verdict: "Keep REST",
              reason:
                "Every client wants the same shape, so GraphQL saves nothing, and one endpoint, usually called with POST, would lose the plain HTTP caching behind the CDN that serves 95 percent of traffic. Different clients needing different fields would change that.",
            },
          },
          {
            prompt:
              "A shop's web app, phone app and in-store kiosks each show different fields of the same products, and the REST team keeps adding a near-copy of the product endpoint for each new screen.",
            cells: {
              verdict: "Leave REST",
              reason:
                "Different clients need different fields, and the shapes keep changing, so GraphQL lets each screen ask for its own. The cost: per-field resolvers that need batching, limits on query cost, and no plain HTTP caching.",
            },
          },
        ],
      },
    },
    {
      id: "five-features",
      type: "implement",
      title: "A protocol for five features",
      subskills: ["rest-default", "graphql", "grpc", "push"],
      prompt: ["Choose the protocol for each feature and give the reason."],
      answer: {
        promptLabel: "Feature",
        columns: [
          {
            id: "protocol",
            label: "Protocol",
            marking: "choice",
            options: [
              "REST",
              "GraphQL",
              "gRPC",
              "Polling",
              "Long polling",
              "Server-sent events",
              "WebSockets",
            ],
          },
          { id: "reason", label: "Reason", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Partner clinics book, move and cancel appointments from their own systems.",
            cells: {
              protocol: "REST",
              reason:
                "Plain create, update and delete for outside callers who expect a conventional API.",
            },
          },
          {
            prompt:
              "A phone app and a TV app show different slices of the same film catalogue, and both teams add new screens every month.",
            cells: {
              protocol: "GraphQL",
              reason:
                "Two clients need differently shaped data from the same objects, and the shapes keep changing.",
            },
          },
          {
            prompt:
              "The order service asks the stock service to reserve items 20,000 times a second inside the data centre.",
            cells: {
              protocol: "gRPC",
              reason: "Internal, high rate, and typed on both sides.",
            },
          },
          {
            prompt: "A build page shows each log line of a running job as the job prints it.",
            cells: {
              protocol: "Server-sent events",
              reason: "A stream from server to browser only, for a few minutes, over plain HTTP.",
            },
          },
          {
            prompt:
              "A drawing game sends every player's strokes to all the others, up to 30 times a second each.",
            cells: {
              protocol: "WebSockets",
              reason: "Both directions, often, with low delay.",
            },
          },
        ],
      },
      markingNotes: [
        "The app marks the protocol column, so any protocol other than the cell is wrong there. Partial credit for a weaker choice is given in the reason column.",
        "WebSockets for the build log earns no reason mark: it works, but nothing flows from the browser, so the player pays for a two-way channel with no use for it.",
        "Long polling for the build log earns the reason mark when the player says it costs a request per batch of lines.",
        "GraphQL for the clinics earns the reason mark only if the player names a requirement that REST cannot meet.",
      ],
    },
    {
      id: "n-plus-one",
      type: "predict",
      title: "Database queries behind one GraphQL query",
      subskills: ["graphql"],
      prompt: [
        "A GraphQL API has one resolver per field, and each resolver runs its own database query.",
        "A batching loader, where the row has one, collects all the lookups of one level and runs them as a single query.",
        "Give the number of database queries each request causes, and why.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          { id: "queries", label: "Database queries", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "20 posts with each post's author, no loader",
            cells: { queries: "21", why: "One query for the posts, then one per author." },
            calc: { queries: "1 + 20" },
          },
          {
            prompt: "20 posts with each post's author, with a loader",
            cells: {
              queries: "2",
              why: "One for the posts and one for all 20 authors together.",
            },
            calc: { queries: "1 + 1" },
          },
          {
            prompt: "50 posts, each with its 10 comments and each comment's author, no loader",
            cells: {
              queries: "551",
              why: "1 for the posts, 50 for the comments, and 500 for the authors.",
            },
            calc: { queries: "1 + 50 + 50 * 10", why: "50 * 10" },
          },
          {
            prompt: "50 posts, each with its 10 comments and each comment's author, with a loader",
            cells: { queries: "3", why: "One per level: posts, comments, authors." },
            calc: { queries: "1 + 1 + 1" },
          },
        ],
      },
    },
    {
      id: "grpc-fit",
      type: "predict",
      title: "Where gRPC fits",
      subskills: ["grpc"],
      prompt: ["For each caller, say whether gRPC fits, and why."],
      table: {
        promptLabel: "Caller",
        columns: [
          { id: "fits", label: "gRPC fits", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "The checkout service calls the tax service 5,000 times a second, and both teams share one schema.",
            cells: {
              fits: "Yes",
              why: "Internal and high rate. Typed stubs catch mismatches at build time, and the messages are small.",
            },
          },
          {
            prompt: "A single-page web app calls the API straight from the browser.",
            cells: {
              fits: "No",
              why: "Browsers cannot speak gRPC directly. It would need a proxy such as gRPC-Web, so REST or GraphQL is simpler.",
            },
          },
          {
            prompt:
              "Outside developers will integrate from many languages and want to try calls by hand.",
            cells: {
              fits: "No",
              why: "They expect readable JSON and documented URLs. Binary messages and generated stubs get in their way.",
            },
          },
          {
            prompt: "A collector sends 10,000 sensor readings a second to an internal service.",
            cells: {
              fits: "Yes",
              why: "A client stream over one HTTP/2 connection, with compact messages.",
            },
          },
        ],
      },
    },
    {
      id: "long-lived-trouble",
      type: "predict",
      title: "Trouble with long-lived connections",
      subskills: ["long-lived"],
      prompt: ["For each event, say what happens and how you would fix it."],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "happens", label: "What happens", marking: "judged" },
          { id: "fix", label: "Fix", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A deploy restarts server B, which holds 40,000 WebSocket connections.",
            cells: {
              happens:
                "All 40,000 drop, and if they reconnect at once they hit the other servers as one burst.",
              fix: "Drain B gradually, and make clients reconnect after a random delay.",
            },
          },
          {
            prompt: "A fourth server joins three that each hold 30,000 connections.",
            cells: {
              happens:
                "It gets only new connections, so the first three stay loaded until their clients reconnect.",
              fix: "Accept a slow rebalance, or ask some clients on the busy servers to reconnect.",
            },
          },
          {
            prompt:
              "Round robin placed connections evenly, but some users stay for eight hours and others for one minute.",
            cells: {
              happens:
                "Servers drift apart in load, because load follows open connections, not how many were placed.",
              fix: "Least connections.",
            },
          },
          {
            prompt:
              "A proxy closes any connection that is idle for 60 s, and server-sent events arrive every few minutes.",
            cells: {
              happens: "The stream is cut between events, and the browser keeps reconnecting.",
              fix: "Send a heartbeat comment more often than every 60 s.",
            },
          },
          {
            prompt:
              "A message for user 7 arrives at server A, but user 7 is connected to server C.",
            cells: {
              happens: "A holds no connection for user 7, so it cannot deliver the message.",
              fix: "Publish the message through pub/sub, or route it to the server that holds the user's connection.",
            },
          },
        ],
      },
    },
    {
      id: "rules-rest-out",
      type: "trigger",
      title: "Nine unlabelled requirements",
      subskills: ["rest-default", "graphql", "grpc", "push"],
      prompt: [
        "Each requirement is shown without a label.",
        "Name what it calls for, and the words that decided it.",
      ],
      statements: [
        {
          text: "Outside developers will list, create and cancel their own shipments.",
          answer: "REST",
          subconcept: "system-design.communication-styles.protocol-choice",
          why: "Plain create, read and cancel for outside callers. Nothing rules REST out.",
        },
        {
          text: "The watch app needs two fields of a profile and the web app needs forty: different clients need different fields, and both keep changing.",
          answer: "GraphQL",
          subconcept: "system-design.communication-styles.protocol-choice",
          why: '"Different clients need different fields" from the same data.',
        },
        {
          text: "The payment service calls the fraud service for every transaction, thousands of times a second, service to service, inside the data centre.",
          answer: "gRPC",
          subconcept: "system-design.communication-styles.protocol-choice",
          why: '"Service to service" at a high rate, where typed, compact calls pay off.',
        },
        {
          text: "The sales dashboard must show each new sale live, as it happens.",
          answer: "Server-sent events",
          subconcept: "system-design.communication-styles.protocol-choice",
          why: '"Live", with only the server speaking: push updates to the browser.',
        },
        {
          text: "Two players move pieces on a shared board, so moves travel in both directions, and each must see the other's move at once.",
          answer: "WebSockets",
          subconcept: "system-design.communication-styles.protocol-choice",
          why: "Both directions, often, with low delay.",
        },
        {
          text: "A report page checks once a minute whether last night's export has finished.",
          answer: "Polling",
          subconcept: "system-design.communication-styles.protocol-choice",
          why: "Rare, unhurried checks. Polling is the cheapest thing to build and run here.",
        },
        {
          text: "Members borrow and return books, and the team asks which endpoints a return should use.",
          answer: "Not a protocol choice: naming the resources",
          subconcept: "system-design.api-design.rest-resource-design",
          why: "The style is settled. Naming resources and methods within REST is SD-G2.1.",
        },
        {
          text: "Each new comment must notify everyone watching the same stream, 2 million people at once.",
          answer: "Real-time fan-out through pub/sub",
          subconcept: "system-design.realtime-and-asynchronous-patterns.real-time-updates",
          why: "The protocol is the easy part. Reaching a huge audience across many connection servers is SD-M2.1.",
        },
        {
          text: "One partner's tax API started answering slowly, and a cascading failure took down checkout, search and the account pages with it.",
          answer: "Timeouts and a circuit breaker",
          subconcept: "system-design.scaling-a-service.timeouts-retries-and-circuit-breakers",
          why: '"Cascading failure" from one slow dependency, not a choice of protocol. SD-P2.3 covers it.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "exchange", type: "lanes" }],
    presets: [
      {
        id: "A",
        label: "Polling every 10 s",
        steps: [
          { caption: "The page opens.", views: [exchange([], 0, 0, 0)] },
          {
            caption: "The browser asks for news.",
            views: [exchange(polling.slice(0, 1), 1, 0, 1)],
          },
          {
            caption: "There is none yet, so the answer is empty.",
            views: [exchange(polling.slice(0, 2), 1, 1, 0)],
          },
          {
            caption: "Event 1 happens on the server, and nobody is told.",
            views: [exchange(polling.slice(0, 3), 1, 1, 0)],
          },
          {
            caption: "Event 2 happens.",
            views: [exchange(polling.slice(0, 4), 1, 1, 0)],
          },
          {
            caption: "The browser asks again at 10 s.",
            views: [exchange(polling.slice(0, 5), 2, 1, 1)],
          },
          {
            caption: "The answer carries both events.",
            ask: {
              kind: "value",
              prompt: "The browser asked again at 10 s. What will the answer carry?",
              answer: "Events 1 and 2, six and five seconds late.",
            },
            views: [exchange(polling.slice(0, 6), 2, 1, 0)],
          },
          {
            caption: "The browser asks at 20 s.",
            views: [exchange(polling.slice(0, 7), 3, 1, 1)],
          },
          {
            caption: "Nothing has happened, so the answer is empty again.",
            views: [exchange(polling.slice(0, 8), 3, 2, 0)],
          },
          {
            caption: "Event 3 happens at 23 s.",
            ask: {
              kind: "value",
              prompt: "When will the browser learn of event 3?",
              answer: "At 30 s, the next poll, 7 s late.",
            },
            views: [exchange(polling.slice(0, 9), 3, 2, 0)],
          },
          {
            caption: "The browser asks at 30 s.",
            views: [exchange(polling.slice(0, 10), 4, 2, 1)],
          },
          {
            caption: "Event 3 arrives: four requests, two of them wasted, and up to 7 s of delay.",
            views: [exchange(polling, 4, 2, 0)],
          },
        ],
      },
      {
        id: "B",
        label: "Long polling, held for up to 15 s",
        steps: [
          { caption: "The page opens.", views: [exchange([], 0, 0, 0)] },
          {
            caption: "The browser asks, and the server holds the request open.",
            views: [exchange(longPolling.slice(0, 1), 1, 0, 1)],
          },
          {
            caption: "Event 1 happens at 4 s.",
            views: [exchange(longPolling.slice(0, 2), 1, 0, 1)],
          },
          {
            caption: "The server answers the held request at once.",
            views: [exchange(longPolling.slice(0, 3), 1, 0, 0)],
          },
          {
            caption: "The browser asks again straight away.",
            views: [exchange(longPolling.slice(0, 4), 2, 0, 1)],
          },
          {
            caption: "Event 2 happens at 5 s.",
            views: [exchange(longPolling.slice(0, 5), 2, 0, 1)],
          },
          {
            caption: "It goes back at once on the held request.",
            views: [exchange(longPolling.slice(0, 6), 2, 0, 0)],
          },
          {
            caption: "The browser asks again.",
            views: [exchange(longPolling.slice(0, 7), 3, 0, 1)],
          },
          {
            caption: "The hold runs out at 20 s, so the server answers with nothing.",
            ask: {
              kind: "value",
              prompt:
                "The browser asked again at 5 s, and nothing happens until 23 s. What happens to that request?",
              answer: "It is held for 15 s and answered empty at 20 s.",
            },
            views: [exchange(longPolling.slice(0, 8), 3, 1, 0)],
          },
          {
            caption: "The browser asks again.",
            views: [exchange(longPolling.slice(0, 9), 4, 1, 1)],
          },
          {
            caption: "Event 3 happens at 23 s.",
            views: [exchange(longPolling.slice(0, 10), 4, 1, 1)],
          },
          {
            caption: "It goes back at once on the held request.",
            views: [exchange(longPolling.slice(0, 11), 4, 1, 0)],
          },
          {
            caption: "The browser asks again: five requests, no delay, and one request per event.",
            views: [exchange(longPolling, 5, 1, 1)],
          },
        ],
      },
      {
        id: "C",
        label: "Server-sent events",
        steps: [
          { caption: "The page opens.", views: [exchange([], 0, 0, 0)] },
          {
            caption: "The browser asks for an event stream.",
            views: [exchange(sse.slice(0, 1), 1, 0, 1)],
          },
          {
            caption: "The server answers and keeps the response open.",
            views: [exchange(sse.slice(0, 2), 1, 0, 1)],
          },
          {
            caption: "Event 1 is written into the open response at 4 s.",
            ask: {
              kind: "choice",
              prompt: "Can the browser send a message back on this connection?",
              options: ["Yes", "No"],
              answer: "No",
            },
            views: [exchange(sse.slice(0, 3), 1, 0, 1)],
          },
          {
            caption: "Event 2 follows at 5 s.",
            views: [exchange(sse.slice(0, 4), 1, 0, 1)],
          },
          {
            caption: "Event 3 follows at 23 s: one request and no delay.",
            views: [exchange(sse, 1, 0, 1)],
          },
        ],
        switches: [
          {
            id: "connection-drops",
            label: "The connection drops at 10 s",
            steps: [
              { caption: "The page opens.", views: [exchange([], 0, 0, 0)] },
              {
                caption: "The browser asks for an event stream.",
                views: [exchange(sseDrop.slice(0, 1), 1, 0, 1)],
              },
              {
                caption: "The server answers and keeps the response open.",
                views: [exchange(sseDrop.slice(0, 2), 1, 0, 1)],
              },
              {
                caption: "Event 1 arrives with id 1.",
                views: [exchange(sseDrop.slice(0, 3), 1, 0, 1)],
              },
              {
                caption: "Event 2 arrives with id 2.",
                views: [exchange(sseDrop.slice(0, 4), 1, 0, 1)],
              },
              {
                caption: "The connection is lost at 10 s.",
                views: [exchange(sseDrop.slice(0, 5), 1, 0, 0)],
              },
              {
                caption: "The browser reconnects by itself and names the last event it saw.",
                ask: {
                  kind: "value",
                  prompt:
                    "The connection was lost at 10 s. How will the server know where to resume?",
                  answer: "The browser reconnects on its own and sends Last-Event-ID: 2.",
                },
                views: [exchange(sseDrop.slice(0, 6), 2, 0, 1)],
              },
              {
                caption: "The server opens a new stream.",
                views: [exchange(sseDrop.slice(0, 7), 2, 0, 1)],
              },
              {
                caption: "Event 3 arrives at 23 s, and nothing was missed.",
                views: [exchange(sseDrop, 2, 0, 1)],
              },
            ],
          },
        ],
      },
      {
        id: "D",
        label: "WebSockets",
        steps: [
          { caption: "The page opens.", views: [exchange([], 0, 0, 0)] },
          {
            caption: "The browser asks to upgrade the connection.",
            views: [exchange(webSocket.slice(0, 1), 1, 0, 1)],
          },
          {
            caption: "The server agrees, and the connection now carries frames both ways.",
            views: [exchange(webSocket.slice(0, 2), 1, 0, 1)],
          },
          {
            caption: "Event 1 goes down as a frame at 4 s.",
            views: [exchange(webSocket.slice(0, 3), 1, 0, 1)],
          },
          {
            caption: "Event 2 follows at 5 s.",
            views: [exchange(webSocket.slice(0, 4), 1, 0, 1)],
          },
          {
            caption: "The browser sends a frame of its own on the same connection.",
            views: [exchange(webSocket.slice(0, 5), 1, 0, 1)],
          },
          {
            caption: "Event 3 goes down at 23 s: one request, messages both ways, no delay.",
            views: [exchange(webSocket, 1, 0, 1)],
          },
        ],
        switches: [
          {
            id: "deploy",
            label: "A deploy restarts the server at 10 s",
            steps: [
              { caption: "The page opens.", views: [exchange([], 0, 0, 0)] },
              {
                caption: "The browser asks to upgrade the connection.",
                views: [exchange(webSocketDeploy.slice(0, 1), 1, 0, 1)],
              },
              {
                caption: "The server agrees.",
                views: [exchange(webSocketDeploy.slice(0, 2), 1, 0, 1)],
              },
              {
                caption: "Event 1 arrives as a frame.",
                views: [exchange(webSocketDeploy.slice(0, 3), 1, 0, 1)],
              },
              {
                caption: "Event 2 follows.",
                views: [exchange(webSocketDeploy.slice(0, 4), 1, 0, 1)],
              },
              {
                caption: "A deploy restarts the server, and the connection closes.",
                views: [exchange(webSocketDeploy.slice(0, 5), 1, 0, 0)],
              },
              {
                caption: "The browser notices and waits a random time before reconnecting.",
                ask: {
                  kind: "value",
                  prompt:
                    "40,000 other browsers lost their connection at the same moment. Why wait a random time?",
                  answer:
                    "So that they do not all reconnect at once and swamp the remaining servers.",
                },
                views: [exchange(webSocketDeploy.slice(0, 6), 1, 0, 0)],
              },
              {
                caption: "The browser asks to upgrade a new connection at 12 s.",
                views: [exchange(webSocketDeploy.slice(0, 7), 2, 0, 1)],
              },
              {
                caption: "The new server agrees.",
                views: [exchange(webSocketDeploy.slice(0, 8), 2, 0, 1)],
              },
              {
                caption:
                  "The browser asks for what it missed, because WebSockets do not resume on their own.",
                views: [exchange(webSocketDeploy.slice(0, 9), 2, 0, 1)],
              },
              {
                caption: "Event 3 arrives at 23 s on the new connection.",
                views: [exchange(webSocketDeploy, 2, 0, 1)],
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
        id: "default-style",
        subskill: "rest-default",
        question:
          "A new product's web app must create, read, update and delete projects. Which style do you start from?",
        options: [
          {
            correct: false,
            text: "GraphQL",
            wrongIdea: "Chosen with no requirement that calls for it.",
          },
          { correct: true, text: "REST" },
          {
            correct: false,
            text: "gRPC",
            wrongIdea: "Assumes gRPC suits a public browser client.",
          },
          {
            correct: false,
            text: "WebSockets",
            wrongIdea: "Assumes WebSockets are the best choice wherever there is a browser.",
          },
        ],
      },
      {
        id: "leave-rest",
        subskill: "rest-default",
        question: "Which requirement is a reason to leave REST?",
        options: [
          {
            correct: false,
            text: "The API must be easy for outside developers.",
            wrongIdea: "That favours REST.",
          },
          {
            correct: false,
            text: "The data lives in a relational database.",
            wrongIdea: "Storage does not decide the API style.",
          },
          {
            correct: true,
            text: "Open pages must hear about each new order as it happens.",
          },
          {
            correct: false,
            text: "The team would like to try a newer technology.",
            wrongIdea: "Fashion is not a requirement.",
          },
        ],
      },
      {
        id: "graphql-fit",
        subskill: "graphql",
        question: "When does GraphQL fit best?",
        options: [
          {
            correct: false,
            text: "One client with screens that rarely change",
            wrongIdea: "REST is simpler there.",
          },
          {
            correct: true,
            text: "Several clients need very different fields from the same data, and their needs keep changing",
          },
          {
            correct: false,
            text: "Internal services calling each other thousands of times a second",
            wrongIdea: "That is the case for gRPC.",
          },
          {
            correct: false,
            text: "A page that only receives updates pushed by the server",
            wrongIdea: "Pushing updates is the job of server-sent events or WebSockets.",
          },
        ],
      },
      {
        id: "graphql-cost",
        subskill: "graphql",
        question: "A team moves its API to GraphQL. Which statement about cost is true?",
        options: [
          {
            correct: false,
            text: "Each GraphQL query is answered by one database query.",
            wrongIdea: "Assumes GraphQL removes the need to think about query cost.",
          },
          {
            correct: false,
            text: "HTTP caching works exactly as before.",
            wrongIdea:
              "Queries go to one endpoint, usually as POST, so caching by URL stops working.",
          },
          {
            correct: true,
            text: "Clients can write deep, expensive queries, so the server needs limits on depth or cost.",
          },
          {
            correct: false,
            text: "Clients no longer over-fetch, so the server always does less work.",
            wrongIdea: "Assumes GraphQL removes the need to think about query cost.",
          },
        ],
      },
      {
        id: "grpc-fit",
        subskill: "grpc",
        question: "Where does gRPC fit best?",
        options: [
          {
            correct: false,
            text: "A public API called from browsers",
            wrongIdea: "Assumes gRPC suits a public browser client.",
          },
          { correct: true, text: "Between internal services that call each other at a high rate" },
          {
            correct: false,
            text: "A partner API that outside developers try by hand",
            wrongIdea: "Outside callers expect readable JSON.",
          },
          {
            correct: false,
            text: "Pushing notifications to a web page",
            wrongIdea: "Assumes gRPC suits a public browser client.",
          },
        ],
      },
      {
        id: "grpc-gives",
        subskill: "grpc",
        question: "What does gRPC give that JSON over REST does not?",
        options: [
          {
            correct: false,
            text: "Caching by browsers and CDNs with no extra work",
            wrongIdea: "Binary calls over HTTP/2 are not cached like GET requests.",
          },
          {
            correct: true,
            text: "A shared schema that generates typed clients, and compact binary messages",
          },
          {
            correct: false,
            text: "Messages that people can read and edit by hand",
            wrongIdea: "That is the strength of JSON.",
          },
          {
            correct: false,
            text: "Direct calls from any browser",
            wrongIdea: "Assumes gRPC suits a public browser client.",
          },
        ],
      },
      {
        id: "both-directions",
        subskill: "push",
        question: "Which option carries messages in both directions over one open connection?",
        options: [
          {
            correct: false,
            text: "Server-sent events",
            wrongIdea: "Server-sent events carry messages from server to client only.",
          },
          {
            correct: false,
            text: "Long polling",
            wrongIdea: "Every message needs a new request.",
          },
          { correct: true, text: "WebSockets" },
          { correct: false, text: "Polling", wrongIdea: "The client only asks." },
        ],
      },
      {
        id: "live-scores",
        subskill: "push",
        question:
          "A page shows live scores, and the browser sends nothing after it loads. What fits best?",
        options: [
          {
            correct: false,
            text: "WebSockets",
            wrongIdea: "Assumes WebSockets are the best choice for every live feature.",
          },
          { correct: true, text: "Server-sent events" },
          {
            correct: false,
            text: "Polling every 100 ms",
            wrongIdea: "Mostly empty answers at a huge request rate.",
          },
          {
            correct: false,
            text: "A gRPC stream from the browser",
            wrongIdea: "Assumes gRPC suits a public browser client.",
          },
        ],
      },
      {
        id: "polling-cost",
        subskill: "push",
        question:
          "3,000 open pages each poll every 4 seconds. How many requests a minute does the server get?",
        options: [
          { correct: false, text: "15", wrongIdea: "Counts the polls of one page only." },
          { correct: false, text: "750", wrongIdea: "That is the rate per second." },
          { correct: true, text: "45,000" },
          { correct: false, text: "180,000", wrongIdea: "Assumes a poll every second." },
        ],
      },
      {
        id: "deploy-connections",
        subskill: "long-lived",
        question:
          "A deploy restarts a server that holds 25,000 WebSocket connections. What is the main risk?",
        options: [
          {
            correct: false,
            text: "None. The connections move to another server by themselves.",
            wrongIdea: "Assumes a WebSocket connection survives a server restart.",
          },
          {
            correct: true,
            text: "All 25,000 clients reconnect at once and overload the other servers.",
          },
          {
            correct: false,
            text: "The load balancer replays the lost messages to the wrong clients.",
            wrongIdea: "A balancer keeps no message history.",
          },
          {
            correct: false,
            text: "The clients fall back to polling for good.",
            wrongIdea: "Clients reconnect. Nothing moves them to another protocol.",
          },
        ],
      },
      {
        id: "new-server",
        subskill: "long-lived",
        question:
          "A new server joins a pool whose clients hold long-lived connections. How much load does it take at first?",
        options: [
          {
            correct: false,
            text: "An equal share at once",
            wrongIdea:
              "Treats long-lived connections like requests that are spread as they arrive.",
          },
          {
            correct: true,
            text: "Only new connections, so far less than the others",
          },
          { correct: false, text: "None, ever", wrongIdea: "New connections still reach it." },
          {
            correct: false,
            text: "Half of every other server's connections",
            wrongIdea: "Open connections stay where they are.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "protocol-choice",
        fields: [
          {
            id: "choices",
            label: "Choice per feature",
            asks: "One line per feature: the protocol you choose.",
            subskills: ["rest-default", "graphql", "grpc", "push"],
          },
          {
            id: "direction",
            label: "Direction",
            asks: "Who sends messages in each feature, and how often.",
            subskills: ["push"],
          },
          {
            id: "cost",
            label: "Cost",
            asks: "The requests and open connections each choice adds.",
            subskills: ["push", "long-lived"],
          },
          {
            id: "why-not-rest",
            label: "Why not REST",
            asks: "For each feature that leaves REST, the words in the requirement that ruled REST out.",
            subskills: ["rest-default"],
          },
        ],
      },
      {
        id: "explanation",
        fields: [
          {
            id: "answer",
            label: "Answer",
            asks: "Your answer in two or three sentences.",
            subskills: ["push", "graphql"],
          },
          {
            id: "example",
            label: "Example",
            asks: "A concrete case, with numbers where you can.",
            subskills: ["push", "graphql"],
          },
          {
            id: "trade-off",
            label: "Trade-off",
            asks: "What the alternative would give, and what it would cost.",
            subskills: ["push", "graphql", "long-lived"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "five-protocols",
        form: "protocol-choice",
        prompt:
          "Choose a protocol for a public CRUD API, an internal pricing service, live scores, shared cursors, and a dashboard that refreshes each minute.",
        judgeLooksFor: [
          "REST for the public CRUD API.",
          "gRPC for the internal pricing service.",
          "Server-sent events for live scores, because only the server speaks.",
          "WebSockets for shared cursors, because every client sends often and sees the others.",
          "Polling for the dashboard, because once a minute needs no open connection.",
        ],
      },
      {
        id: "sse-or-websockets",
        form: "explanation",
        prompt:
          "Explain what SSE cannot do that WebSockets can, and why SSE is still often the better choice.",
        judgeLooksFor: [
          "Server-sent events carry messages from server to client only; the client sends with ordinary requests.",
          "Server-sent events carry text, while WebSockets also carry binary.",
          "Server-sent events are plain HTTP, so proxies, balancers and authentication work as usual.",
          "The browser reconnects an event stream by itself and can resume from the last event ID.",
          "WebSockets earn their cost only when the client also sends often, as in chat or games.",
        ],
      },
      {
        id: "n-plus-one",
        form: "explanation",
        prompt: "Describe the N+1 query problem in a GraphQL resolver.",
        judgeLooksFor: [
          "A list is fetched with one query, then a resolver per item runs one more query each.",
          "A count, such as 21 queries for 20 posts with their authors.",
          "The fix: a batching loader that collects one level's keys into a single query, bringing it to 2.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"What in the requirements made you leave REST, if anything did?"',
    '"Who sends messages in your design, and how often?"',
    '"How many connections are open at peak, and what happens to them during a deploy?"',
    '"What does your choice cost compared with plain polling?"',
  ],
} satisfies SubconceptInput;
