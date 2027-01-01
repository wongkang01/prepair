// SD-M2.1 Real-time Updates, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Entry =
  | { kind: "action"; lane: string; text: string }
  | { kind: "message"; from: string; to: string; text: string; lost?: boolean };
type Hop = { from: string; to: string; text: string; lost?: boolean };
type Var = { name: string; value: string | number };
type Status = "up" | "down" | "unhealthy";

const act = (lane: string, text: string): Entry => ({ kind: "action", lane, text });
const msg = (from: string, to: string, text: string, lost = false): Entry => ({
  kind: "message",
  from,
  to,
  text,
  lost,
});

function lanes(defs: { id: string; label: string; vars?: Var[] }[], timeline: Entry[]) {
  return {
    type: "lanes" as const,
    lanes: defs.map((d) => ({ id: d.id, label: d.label, vars: d.vars ?? [] })),
    timeline,
  };
}

const server = (id: string, label: string, status: Status = "up", counters: Var[] = []) => ({
  id,
  label,
  kind: "service" as const,
  status,
  counters,
});
const pubsub = (counters: Var[] = []) => ({
  id: "pubsub",
  label: "Pub/sub",
  kind: "queue" as const,
  counters,
});

// Preset A: Dee, on S1, writes in room 7; Eli is on S2 and Fay on S3. The last stored message is 204.

const roomColumns = ["room", "number", "text"];
const stored204 = [[7, 204, "see you there"]];
const stored205 = [...stored204, [7, 205, "lunch at 1?"]];

function chatSystem(
  rows: (string | number)[][],
  request: Hop | null,
  s3: Status = "up",
  fayOn: "s3" | "s2" = "s3",
) {
  return {
    type: "system" as const,
    components: [
      { id: "dee", label: "Dee", kind: "client" as const },
      server("s1", "Server S1"),
      {
        id: "store",
        label: "Message store",
        kind: "store" as const,
        data: [{ kind: "table" as const, name: "messages", columns: roomColumns, rows }],
      },
      pubsub([{ name: "room:7 subscribers", value: s3 === "up" ? "S1, S2, S3" : "S1, S2" }]),
      server("s2", "Server S2"),
      server("s3", "Server S3", s3),
      { id: "eli", label: "Eli", kind: "client" as const },
      { id: "fay", label: "Fay", kind: "client" as const },
    ],
    links: [
      { from: "dee", to: "s1" },
      { from: "s1", to: "store" },
      { from: "s1", to: "pubsub" },
      { from: "pubsub", to: "s1" },
      { from: "pubsub", to: "s2" },
      { from: "pubsub", to: "s3" },
      { from: "s2", to: "eli" },
      fayOn === "s3" ? { from: "s3", to: "fay" } : { from: "s2", to: "fay" },
      { from: "s2", to: "store" },
    ],
    request,
  };
}

function chatLanes(timeline: Entry[], eli: number, fay: number) {
  return lanes(
    [
      { id: "dee", label: "Dee" },
      { id: "s1", label: "S1" },
      { id: "store", label: "Store" },
      { id: "pubsub", label: "Pub/sub" },
      { id: "s2", label: "S2" },
      { id: "s3", label: "S3" },
      { id: "eli", label: "Eli", vars: [{ name: "last number seen", value: eli }] },
      { id: "fay", label: "Fay", vars: [{ name: "last number seen", value: fay }] },
    ],
    timeline,
  );
}

const aTimeline: Entry[] = [
  msg("dee", "s1", "lunch at 1?"),
  msg("s1", "store", "save to room 7"),
  msg("s1", "pubsub", "publish #205 on room:7"),
  msg("pubsub", "s2", "#205"),
  msg("pubsub", "s3", "#205"),
  msg("pubsub", "s1", "#205"),
  msg("s2", "eli", "#205"),
  msg("s3", "fay", "#205"),
];

const restartTimeline: Entry[] = [
  ...aTimeline.slice(0, 4),
  msg("s2", "eli", "#205"),
  act("s3", "Restarts. Fay's connection drops, and S3's subscriptions go with it."),
  msg("fay", "s2", "reconnect, after=204"),
  msg("s2", "store", "read room 7 after 204"),
  msg("store", "s2", "#205"),
  msg("s2", "fay", "#205"),
];

// Preset B: Gil comments on stream 9, watched by 4,000 viewers on each of three servers.

function streamSystem(publishes: number, request: Hop | null) {
  const viewers = (id: string, label: string) => ({ id, label, kind: "client" as const });
  return {
    type: "system" as const,
    components: [
      { id: "gil", label: "Gil", kind: "client" as const },
      server("s1", "Server S1", "up", [{ name: "viewers", value: "4,000" }]),
      server("s2", "Server S2", "up", [{ name: "viewers", value: "4,000" }]),
      server("s3", "Server S3", "up", [{ name: "viewers", value: "4,000" }]),
      pubsub([{ name: "publishes", value: publishes }]),
      viewers("v1", "Viewers on S1"),
      viewers("v2", "Viewers on S2"),
      viewers("v3", "Viewers on S3"),
    ],
    links: [
      { from: "gil", to: "s1" },
      { from: "s1", to: "pubsub" },
      { from: "pubsub", to: "s1" },
      { from: "pubsub", to: "s2" },
      { from: "pubsub", to: "s3" },
      { from: "s1", to: "v1" },
      { from: "s2", to: "v2" },
      { from: "s3", to: "v3" },
    ],
    request,
  };
}

const streamLaneDefs = [
  { id: "gil", label: "Gil" },
  { id: "s1", label: "S1" },
  { id: "pubsub", label: "Pub/sub" },
  { id: "s2", label: "S2" },
  { id: "s3", label: "S3" },
  { id: "v1", label: "Viewers on S1" },
  { id: "v2", label: "Viewers on S2" },
  { id: "v3", label: "Viewers on S3" },
];

const bTimeline: Entry[] = [
  msg("gil", "s1", "comment: what a save"),
  msg("s1", "pubsub", "publish once on stream:9"),
  msg("pubsub", "s1", "comment"),
  msg("pubsub", "s2", "comment"),
  msg("pubsub", "s3", "comment"),
  msg("s1", "v1", "comment, to 4,000 sockets"),
  msg("s2", "v2", "comment, to 4,000 sockets"),
  msg("s3", "v3", "comment, to 4,000 sockets"),
];

const perViewerTimeline: Entry[] = [
  msg("gil", "s1", "comment: what a save"),
  msg("s1", "pubsub", "12,000 publishes, one per viewer channel"),
  msg("pubsub", "s1", "4,000 messages"),
  msg("pubsub", "s2", "4,000 messages"),
  msg("pubsub", "s3", "4,000 messages"),
  msg("s1", "v1", "comment, to 4,000 sockets"),
  msg("s2", "v2", "comment, to 4,000 sockets"),
  msg("s3", "v3", "comment, to 4,000 sockets"),
];

// Preset C: Hana's phone has shown room 3 up to message 58, and 59 to 61 were sent while it was off.

function catchUpSystem(rows: (string | number)[][], request: Hop | null) {
  return {
    type: "system" as const,
    components: [
      { id: "hana", label: "Hana's phone", kind: "client" as const },
      server("s2", "Server S2"),
      {
        id: "store",
        label: "Message store",
        kind: "store" as const,
        data: [{ kind: "table" as const, name: "messages", columns: roomColumns, rows }],
      },
      pubsub(),
      server("ivo", "Ivo's server"),
    ],
    links: [
      { from: "hana", to: "s2" },
      { from: "s2", to: "store" },
      { from: "s2", to: "pubsub" },
      { from: "pubsub", to: "s2" },
      { from: "ivo", to: "store" },
      { from: "ivo", to: "pubsub" },
    ],
    request,
  };
}

const room3: (string | number)[][] = [
  [3, 59, "running late"],
  [3, 60, "start without me"],
  [3, 61, "ok"],
];
const room3With62 = [...room3, [3, 62, "here now"]];

function catchUpLanes(timeline: Entry[], shown: string, held: string) {
  return lanes(
    [
      {
        id: "hana",
        label: "Hana's phone",
        vars: [
          { name: "shown up to", value: shown },
          { name: "held back", value: held },
        ],
      },
      { id: "s2", label: "S2" },
      { id: "store", label: "Store" },
      { id: "pubsub", label: "Pub/sub" },
      { id: "ivo", label: "Ivo's server" },
    ],
    timeline,
  );
}

const cTimeline: Entry[] = [
  msg("hana", "s2", "connect, after=58"),
  msg("s2", "pubsub", "subscribe room:3"),
  msg("s2", "store", "read room 3 after 58"),
  msg("ivo", "store", "save Ivo's message to room 3"),
  msg("ivo", "pubsub", "publish #62 on room:3"),
  msg("pubsub", "s2", "#62"),
  msg("s2", "hana", "#62"),
  msg("store", "s2", "#59, #60, #61"),
  msg("s2", "hana", "#59, #60, #61"),
];

export default {
  id: "system-design.realtime-and-asynchronous-patterns.real-time-updates",
  code: "SD-M2.1",
  track: "system-design",
  tier: "master",
  subtier: 1,
  pattern: "Realtime and Asynchronous Patterns",
  name: "Real-time Updates",
  summary:
    "Get an event to the people who should see it within a second or so: the cheapest client connection that is fresh enough, a route from the event to the server holding each connection, missed messages replayed in order after a reconnect, and connection servers and huge audiences kept under control.",
  buildsOn: [
    "system-design.communication-styles.protocol-choice",
    "system-design.building-blocks.queues-and-streams",
    "system-design.core-concepts.sharding",
  ],
  followedBy: [],

  triggers: ["see it instantly", "live", "chat", "who is online", "notify everyone watching"],

  primer: {
    body: [
      {
        kind: "text",
        text: "Choose the cheapest connection that is fresh enough. A league table that may lag by a quarter of an hour can poll. A stream of server events with nothing sent back suits server-sent events. Traffic in both directions needs WebSockets. Long polling is the fallback when streaming is blocked.",
      },
      {
        kind: "text",
        text: "Each client holds its connection to one server among many, and an event usually starts somewhere else. Either each connection server subscribes on a pub/sub layer to the topics its clients care about, or users are placed on servers by consistent hashing so that any sender can work out the owner. Which costs less as servers come and go is yours to find.",
      },
      {
        kind: "text",
        text: "Connections drop. So every message gets a number from one place per conversation and is kept in a store before it is sent. A client that comes back says the last number it saw and receives everything after it.",
      },
      {
        kind: "text",
        text: "A connection server holds state: its open sockets. Restarting it disconnects all its clients at once, and they all come back at once unless each waits a random time.",
      },
      {
        kind: "text",
        text: "To reach a huge audience, publish an event once per topic, not once per viewer, and let each server copy it to its own clients. When events arrive faster than people can read them, send totals or samples.",
      },
    ],
    links: [],
    references: [
      {
        title: "Common Patterns",
        url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/patterns",
      },
      {
        title: "Networking Essentials for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials",
      },
    ],
  },

  rubric: {
    subskills: [
      {
        id: "connection",
        title: "Client connection",
        statement:
          "Choose the client connection: polling, long polling, server-sent events or WebSockets.",
        opening:
          '"A hospital ward screen shows which beds are free. Nurses change it a few times an hour, and the screen may lag by a minute. How does the screen get its updates?"',
        level4:
          '"It polls, every 30 seconds or so. The data changes rarely and may lag by a minute, so a cheap GET on a timer meets the need, survives restarts on either side without any reconnect logic, and caches well. A few hundred screens polling twice a minute is a handful of requests a second. If the ward later wanted changes within a second, I would move to server-sent events, because the screen never sends anything back over the channel, and SSE reconnects on its own and can resume from the last event ID. Server-sent events from the start would also be acceptable, as long as I say that polling would do and why I still prefer them. WebSockets would be the choice only if the screen sent frequent messages too. The edge case with polling is a burst of changes between two polls: the screen shows only the latest state, which is fine here."',
        belowLevel4:
          "The player picks WebSockets for every live feature, or rules polling out without asking how fresh the data must be.",
        followUps: [
          {
            when: "The player picks WebSockets.",
            ask: '"What does the screen ever send over that socket, and what does holding it open cost you?"',
          },
        ],
      },
      {
        id: "routing",
        title: "Route to the right server",
        statement:
          "Get an event to the server that holds the right connection, with pub/sub or with consistent hashing.",
        opening:
          '"Users of a dating app are connected to 27 WebSocket servers. When two users match, how does the right server learn that it must tell each of them?"',
        level4:
          '"The match is made by some service that holds no connections, so it needs a route. With pub/sub, each connection server subscribes to a channel per connected user when the user connects and unsubscribes on disconnect, and the match service publishes to both users\' channels; it never needs to know which server holds whom. With consistent hashing, users are placed on servers by hashing their ID onto a ring, so the match service hashes each user and sends to that server directly. Pub/sub costs a subscription change on every connect and disconnect. Hashing costs reconnects: when a server joins or leaves, the users on the arc that changes owner must move. A user with two phones on two servers works with pub/sub, because both servers subscribe. If the user is offline, neither delivers, so the match must also be stored for the next connect."',
        belowLevel4:
          "The player has the service send the event over a connection it does not hold, or broadcasts every event to every server.",
      },
      {
        id: "catch-up",
        title: "Catch up in order",
        statement: "Recover missed messages after a reconnect, in order.",
        opening:
          '"A delivery driver\'s tablet loses signal for two minutes in a tunnel while dispatch sends it four new jobs. How does it get them, in the order they were sent?"',
        level4:
          '"Every message to the driver is written to a store with a number that increases per driver, assigned in one place, before it is pushed. The tablet remembers the last number it processed. When it reconnects, wherever it lands, it sends that number, the server subscribes it to live messages first, then reads everything after the number from the store and sends it. Live messages that overtake the catch-up are held by the tablet until the numbers before them arrive, and a number it has already seen is dropped, so a job is never done twice. Without the store, a plain pub/sub layer would have delivered the four jobs to nobody. Without numbers, the tablet could not tell a gap from a quiet spell. The store keeps a bounded history, so a tablet away too long gets a full reload instead."',
        belowLevel4:
          "The player relies on the connection to deliver what was sent while it was down, or orders messages by the sender's clock.",
      },
      {
        id: "connection-servers",
        title: "Long-lived connections",
        statement: "Scale servers that hold long-lived connections.",
        opening:
          '"You must hold 3 million open connections, and one server can hold 60,000. How many servers do you run, and what happens when you deploy?"',
        level4:
          '"50 at full load, so I run about 60 to leave room for a lost server and for growth. A deploy restarts each server, and every connection on it drops, so I drain one server at a time: stop sending it new connections, close its sockets gradually, and have clients wait a random time before reconnecting, so that 60,000 clients do not all return in the same second. New connections go by least connections, because existing ones never move, and a newly added server would otherwise stay nearly empty. I scale on connection count and memory rather than CPU, detect dead clients with heartbeats, and keep the connection servers thin: they hold sockets and route, and the logic lives behind them."',
        belowLevel4:
          "The player assumes connections survive a restart or spread out by themselves, or sizes the fleet by requests a second.",
        followUps: [
          {
            when: "The player says the balancer moves the connections during a deploy.",
            ask: '"The process holding those sockets has exited. What exactly would the balancer move?"',
          },
        ],
      },
      {
        id: "big-audience",
        title: "Huge audiences",
        statement: "Fan one event out to a very large audience.",
        opening:
          '"A speech is streamed to 8 million viewers, who send 1,250 reactions a second, and everyone should see how the audience is reacting. What do you send the viewers, and how does it reach them all?"',
        level4:
          '"I send totals, not reactions: a count of each kind, about once a second. Pushing each of 1,250 reactions a second to everyone would be 10 billion socket writes a second, and nobody could read them. Viewers connect to connection servers that each subscribe once to the speech\'s channel. Each server counts the reactions it receives and publishes its counts once a second, they are summed, and pub/sub hands the totals to every subscribed server, which writes them to its own viewers. At 50,000 viewers a server that is 160 servers, so one publish becomes 160 deliveries and 8 million socket writes. Comments get the same treatment, a sample or the most liked. One channel per viewer is the alternative I reject: every event would cost 8 million publishes."',
        belowLevel4:
          "The player publishes once per viewer, or pushes every event to every viewer regardless of the rate.",
      },
    ],
  },

  drills: [
    {
      id: "two-recipients",
      type: "trace",
      title: "One message to two members on other servers",
      subskills: ["routing"],
      prompt: [
        "Conversation 512 has three members: Ada, Bram and Chen. Ada's phone holds a WebSocket to connection server S1, Bram's to S2, and Chen's to S3.",
        "Each connection server subscribes, on a pub/sub layer, to the channel of every conversation that one of its connected users belongs to, and unsubscribes when it no longer has one. A message is stored, with the next number of its conversation, before it is published. A phone that reconnects says the last number it saw. The last stored message of conversation 512 is number 76.",
        "Ada has just sent a message, and it has reached S1. Each row names something that has to happen. Say which component does it, and what exactly it does.",
      ],
      table: {
        promptLabel: "What has to happen",
        columns: [
          {
            id: "who",
            label: "Which component",
            marking: "choice",
            options: [
              "Ada's phone",
              "Bram's phone",
              "Chen's phone",
              "Message store",
              "Pub/sub",
              "S1",
              "S2",
              "S3",
            ],
          },
          { id: "does", label: "What it does", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The message gets its number. Give the number.",
            cells: {
              who: "Message store",
              does: "Saves it as message 77 of conversation 512.",
            },
            calc: { does: "76 + 1" },
          },
          {
            prompt: "The stored message has to reach the pub/sub layer.",
            cells: { who: "S1", does: "Publishes the message once, on the channel `conv:512`." },
          },
          {
            prompt: "Copies go out to connection servers. Say which servers get one.",
            cells: {
              who: "Pub/sub",
              does: "Sends one copy to each subscriber of `conv:512`: S1, S2 and S3. S1 is one because Ada is connected to it.",
            },
          },
          {
            prompt: "The message appears on Bram's screen within the second.",
            cells: { who: "S2", does: "Pushes it down Bram's WebSocket." },
          },
          {
            prompt:
              "Bram's place in the conversation has to be remembered, for the day his connection drops.",
            cells: {
              who: "Bram's phone",
              does: "Keeps 77 as the last number it has seen in conversation 512.",
            },
            calc: { does: "76 + 1" },
          },
          {
            prompt:
              "Chen closes the app. Copies of this conversation's messages must stop going where nobody needs them.",
            cells: {
              who: "S3",
              does: "Unsubscribes from `conv:512`, because it holds no other member.",
            },
          },
          {
            prompt:
              "While Chen is offline, Bram sends the next message, and it is stored and published. Connection servers must get it now. Say which.",
            cells: {
              who: "Pub/sub",
              does: "Sends it to S1 and S2 only, the two subscribers left.",
            },
          },
          {
            prompt:
              "An hour later Chen opens the app, and his phone connects to S1. Something must supply what he missed.",
            cells: {
              who: "Message store",
              does: "Returns the messages after 77, the last number his phone saw, when S1 asks for them.",
            },
            calc: { does: "76 + 1" },
          },
        ],
      },
    },
    {
      id: "routing-rule",
      type: "implement",
      title: "The routing rule, two ways",
      subskills: ["routing", "connection-servers"],
      prompt: [
        "A ride-hailing app pushes trip updates to riders' phones. Riders hold WebSockets to a pool of 30 connection servers, and trip updates are raised by a trip service that holds no connections. Every update is also stored.",
        "Write the rule that gets an update for rider R to the server holding R's connection, twice: once with a pub/sub layer and once with consistent hashing of rider IDs onto the 30 servers. Answer each row's question for both.",
      ],
      answer: {
        promptLabel: "Question",
        columns: [
          { id: "pubsub", label: "With pub/sub", marking: "judged" },
          { id: "hash", label: "With consistent hashing", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Which server does R connect to?",
            cells: {
              pubsub: "Any server, such as the one with the fewest connections.",
              hash: "The server that owns R's position on the ring.",
            },
          },
          {
            prompt: "What does that server do when R connects, and when R leaves?",
            cells: {
              pubsub: "Subscribes to `rider:R`, and unsubscribes when R disconnects.",
              hash: "Nothing extra: ownership follows from the hash.",
            },
          },
          {
            prompt: "How does the trip service send an update for R?",
            cells: {
              pubsub: "Publishes it on `rider:R`, without knowing which server holds R.",
              hash: "Hashes R and calls the owning server directly.",
            },
          },
          {
            prompt: "R has the app open on a phone and a tablet. How do both get the update?",
            cells: {
              pubsub: "The servers holding them both subscribe to `rider:R`.",
              hash: "Both devices connect to R's owner, because only it receives R's updates.",
            },
          },
          {
            prompt:
              "A connection server dies. Where do its riders go, and how do they get updates sent in between?",
            cells: {
              pubsub:
                "They reconnect to any server, which subscribes for them, and read what they missed from the store.",
              hash: "They reconnect to the next server on the ring, which now owns them, and read what they missed from the store.",
            },
          },
          {
            prompt: "A 31st server is added. Which riders have to reconnect?",
            cells: {
              pubsub: "None. Only new connections land on it.",
              hash: "Those on the arc it takes over, about 1 in 31 with even spacing.",
            },
            calc: { hash: "30 + 1" },
          },
          {
            prompt: "Which events cost extra work under each rule, and what work?",
            cells: {
              pubsub: "Every connect and disconnect: one subscribe or unsubscribe each.",
              hash: "Every change to the set of servers: the riders whose owner changed must reconnect.",
            },
          },
        ],
      },
      markingNotes: [
        "A registry of rider to server, updated on every connect and disconnect, is a third sound rule, as long as a dead server's entries are cleared, such as by a short expiry that heartbeats renew.",
        "The trip service cannot write to R's socket itself, and neither can a server that does not hold it.",
        "Sending every update to all 30 servers, each dropping what it does not hold, works but makes every server handle every update.",
      ],
    },
    {
      id: "ring-owners",
      type: "trace",
      title: "Five users on a ring of connection servers",
      subskills: ["routing", "connection-servers"],
      prompt: [
        "Users are placed on connection servers by consistent hashing on a ring of positions 0 to 99. A user belongs to the first server at or after the user's position, going round past 99 to 0. Servers sit at A = 20, B = 55 and C = 85.",
        "Users Uma, Vic, Wes, Xan and Yul hash to positions 10, 30, 60, 90 and 50. A connection is placed when it opens and never moves by itself; a user whose owner changes is disconnected and must reconnect to the new owner.",
        "Answer each row in order, and say why. Later rows keep the changes of earlier ones.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Which server holds Wes's connection?",
            cells: { answer: "C", why: "Position 60: the first server at or after it is C at 85." },
          },
          {
            prompt: "An event for Xan is raised. Which server must it go to?",
            cells: {
              answer: "A",
              why: "Position 90: nothing sits after 85, so it wraps to A at 20.",
            },
          },
          {
            prompt:
              "Server D joins at position 40. Which users must reconnect because of it? Give every name.",
            cells: {
              answer: "Vic",
              why: "Only the arc from 21 to 40 changes owner, and only Vic, at 30, is on it.",
            },
            calc: { why: ["20 + 1", "40"] },
          },
          {
            prompt: "Then B crashes. Which server owns Yul now?",
            cells: { answer: "C", why: "Yul at 50 skips the dead B at 55 and reaches C at 85." },
          },
          {
            prompt:
              "An event for Yul reaches C while Yul is still reconnecting. Can C push it to Yul now?",
            cells: {
              answer: "No",
              why: "C does not hold Yul's connection yet.",
            },
          },
        ],
      },
      markingNotes: [
        "An event that arrives between two connections is not lost if it was stored first: the user reads it after reconnecting.",
      ],
    },
    {
      id: "offline-thirty-seconds",
      type: "predict",
      title: "A phone offline for 30 seconds",
      subskills: ["catch-up"],
      prompt: [
        "Kai's phone is in conversation 88. Each message gets the next number of its conversation before it is sent. The phone has shown every message up to number 340 when it loses signal for 30 seconds, and messages 341 to 346 are sent meanwhile.",
        "The phone reconnects to a different connection server from the one it left. For each design, say how many of the six messages from the gap the phone receives on reconnect, and what it then shows and why.",
      ],
      table: {
        promptLabel: "Design",
        columns: [
          { id: "received", label: "Messages from the gap", marking: "exact" },
          { id: "shows", label: "What the phone shows, and why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Messages go through pub/sub only and are never stored.",
            cells: {
              received: "0",
              shows:
                "Nothing of 341 to 346. Pub/sub delivered them to the servers subscribed at the time, and no server held Kai.",
            },
            calc: { received: "0" },
          },
          {
            prompt:
              "Messages are not stored, but each server keeps a buffer in memory of what it could not send to a connection that dropped.",
            cells: {
              received: "0",
              shows:
                "Nothing of 341 to 346. They wait in the old server's memory, and the phone is now on another server.",
            },
            calc: { received: "0" },
          },
          {
            prompt: "Messages are stored, and the phone sends `after=340`.",
            cells: {
              received: "6",
              shows: "341 to 346 in order, read from the store, then live messages.",
            },
            calc: { received: "346 - 340" },
          },
          {
            prompt:
              "Messages are stored. This design's phone never looks at the numbers: it asks for messages sent after the time it received message 340, as read on its own clock, which runs 5 s fast. Messages 341 and 342 were sent within 5 s of message 340, and the rest later.",
            cells: {
              received: "4",
              shows:
                "343 to 346. Messages 341 and 342 were sent before the phone's wrong cut-off, and it has no sign that they exist.",
            },
            calc: { received: "346 - 342" },
          },
          {
            prompt:
              "Messages are stored, the phone sends `after=340`, and message 347 arrives live while 341 to 346 are still on their way.",
            cells: {
              received: "6",
              shows:
                "341 to 347 in order, because it holds 347 until the numbers before it are in.",
            },
            calc: { received: "346 - 340" },
          },
          {
            prompt:
              "Messages are stored, the phone sends `after=340`, but the store keeps only the newest 4 messages of each conversation. Say too what the phone can tell from the numbers.",
            cells: {
              received: "4",
              shows:
                "343 to 346, which is all the store still has. The first one is not 341, so the phone can tell that 2 are missing.",
            },
            calc: { received: "346 - 342", shows: "342 - 340" },
          },
          {
            prompt:
              "Messages are stored, the phone sends `after=340`, and the server starts live delivery before it reads the store, so 346 arrives both ways. Count each message once.",
            cells: {
              received: "6",
              shows: "341 to 346, once each. It drops the second 346, whose number it already has.",
            },
            calc: { received: "346 - 340" },
          },
        ],
      },
    },
    {
      id: "same-order",
      type: "predict",
      title: "Two messages at the same moment",
      subskills: ["catch-up"],
      prompt: [
        "Lia, connected to S1, and Max, connected to S2, post in the same conversation within a few milliseconds of each other. Pub/sub delivers each server's messages in the order that server published them, but the two servers' messages can reach other servers in either order.",
        "Nia and Oto read the conversation from two other servers. For each design, say whether their two screens end up in the same order, and what can still look wrong, or arrive late, on Nia's.",
      ],
      table: {
        promptLabel: "Design",
        columns: [
          {
            id: "same",
            label: "Same order in the end",
            marking: "choice",
            options: ["Yes", "No"],
          },
          { id: "nia", label: "What can still look wrong or arrive late", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Messages carry no number, and each screen shows them as they arrive.",
            cells: {
              same: "No",
              nia: "A reply can stand above the message it answers, if it arrived first.",
            },
          },
          {
            prompt: "Messages carry the time on the sender's phone, and screens sort by it.",
            cells: {
              same: "Yes",
              nia: "A phone whose clock is wrong puts its message in the wrong place, even before the one it answers.",
            },
          },
          {
            prompt:
              "The store gives each message the next number of the conversation as it saves it. Screens show a message as soon as it arrives, and sort by number.",
            cells: {
              same: "Yes",
              nia: "A message that arrives late is slotted in above one that is already on the screen.",
            },
          },
          {
            prompt:
              "The same numbers, but a screen shows a message only once it has every number before it, and fetches any that do not come.",
            cells: {
              same: "Yes",
              nia: "Nothing is out of place, but a message can appear late, while the one before it is fetched.",
            },
          },
        ],
      },
    },
    {
      id: "fresh-enough",
      type: "predict",
      title: "The cheapest connection that is fresh enough",
      subskills: ["connection"],
      prompt: [
        "For each feature, choose the cheapest client connection that meets its need, and say why.",
        "Where you choose polling, also give the interval you would use and the requests a second it makes.",
      ],
      table: {
        promptLabel: "Feature",
        columns: [
          {
            id: "conn",
            label: "Connection",
            marking: "choice",
            options: ["Polling", "Long polling", "Server-sent events", "WebSockets"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A parcel page shows the van's arrival time, which may be up to 60 s out of date. 90,000 pages are open at once.",
            cells: {
              conn: "Polling",
              why: "A change may wait up to 60 s, so a cheap GET on a timer will do, with no connections to hold open. Every 30 s makes 3,000 requests a second.",
            },
            calc: { why: "90_000 / 30" },
          },
          {
            prompt:
              "An auction page shows each new bid the moment it lands. Viewers never send anything over the channel; bidding is an ordinary POST.",
            cells: {
              conn: "Server-sent events",
              why: "It is needed at once and goes one way, from server to client, which a plain HTTP stream carries.",
            },
          },
          {
            prompt:
              "A shared whiteboard sends each pen stroke to everyone, from everyone, 30 times a second.",
            cells: {
              conn: "WebSockets",
              why: "Messages are frequent in both directions, and a new HTTP request for each one would cost far more.",
            },
          },
          {
            prompt:
              "A support chat widget must show a reply as soon as it is written. It has to work inside office networks whose proxies hold back streamed responses and block WebSocket upgrades.",
            cells: {
              conn: "Long polling",
              why: "Each long poll is an ordinary request and response, which the proxies pass, and it is answered as soon as a message exists.",
            },
          },
          {
            prompt:
              "A trading screen shows prices that are useless once a second old, 10 updates a second per symbol, from server to screen only.",
            cells: {
              conn: "Server-sent events",
              why: "Updates are too frequent for polling, and they go in one direction only.",
            },
            accept: { conn: ["WebSockets"] },
          },
        ],
      },
      markingNotes: [
        "For the parcel page any interval up to 60 s is right, with the load to match: 90,000 divided by the interval. Polling every 2 s would make 45,000 requests a second for freshness the page does not need.",
        "WebSockets also suit the trading screen, and pay off once the screen sends orders over the same channel.",
      ],
    },
    {
      id: "connection-fleet",
      type: "predict",
      title: "A fleet holding 1.8 million connections",
      subskills: ["connection-servers"],
      prompt: [
        "A chat service holds 1.8 million WebSocket connections. One connection server holds at most 45,000, with headroom kept on top of that. Every new connection needs a TLS handshake and a read of the messages its client missed.",
        "To drain a server is to send it no new connections and close its open ones a few at a time. Each row asks for a number, and then a question about it. Answer both.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "value", label: "Number", marking: "exact" },
          { id: "means", label: "Answer to the question", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Servers needed. Most clients send almost nothing all day: why can the fleet not be smaller?",
            cells: {
              value: "40",
              means:
                "An idle connection still takes its place on a server, so the fleet is sized by connections held and not by messages.",
            },
            calc: { value: "1_800_000 / 45_000" },
          },
          {
            prompt:
              "A full server dies, and its clients all reconnect within the same second. New connections in that second. What could this do to the rest of the service?",
            cells: {
              value: "45,000",
              means:
                "The handshakes and catch-up reads all land at once, and can overload the other servers or the message store.",
            },
            calc: { value: "1_800_000 / 40" },
          },
          {
            prompt:
              "The same, but each client first waits a random time up to 30 s. New connections a second. What do the clients give up in exchange?",
            cells: { value: "1,500", means: "Up to 30 s without live updates." },
            calc: { value: "45_000 / 30", means: "30" },
          },
          {
            prompt:
              "A 41st server joins while the others hold 45,000 each, and 41,000 new connections open over the next hour, under round robin. How many go to the new server? Why does it stay nearly empty?",
            cells: {
              value: "1,000",
              means: "It gets only its share of the new connections, and the open ones never move.",
            },
            calc: { value: "41_000 / 41" },
          },
          {
            prompt:
              "The same, under least connections. How many go to the new server? When would that stop?",
            cells: {
              value: "41,000",
              means: "Once it holds as many connections as the others.",
            },
            calc: { value: "41_000" },
          },
          {
            prompt:
              "A rolling deploy drains and restarts all 40 servers one after another, 2 minutes each. Minutes it takes. Why not close each server's connections in one go and finish sooner?",
            cells: {
              value: "80",
              means: "All of that server's clients would then reconnect at the same moment.",
            },
            calc: { value: "40 * 2" },
          },
          {
            prompt:
              "A phone dies in a lift just after it answered a heartbeat, without closing its socket. The server sends a heartbeat every 25 s, waits 10 s for each reply, and closes the connection when a second reply in a row does not come. Seconds from the phone's death to the close. What do the user's friends see meanwhile?",
            cells: {
              value: "60",
              means: "The user still shows as online.",
            },
            calc: { value: "25 * 2 + 10" },
          },
        ],
      },
    },
    {
      id: "quiz-show",
      type: "predict",
      title: "One question to 480,000 players",
      subskills: ["big-audience"],
      prompt: [
        "A live quiz show has 480,000 players, connected evenly to 40 connection servers. Each new question must reach every player within a second. Players also send reactions, 2,000 a second in all, and every player should see how the others are reacting.",
        "Each row asks for a number, and then a question about it. Answer both.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "value", label: "Number", marking: "exact" },
          { id: "means", label: "Answer to the question", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Publishes for one quiz question, with one pub/sub channel per player. What happens to this number when the audience doubles?",
            cells: { value: "480,000", means: "It doubles too." },
            calc: { value: "480_000 * 1" },
          },
          {
            prompt:
              "Publishes for one quiz question, with one channel for the game. What happens to this number when the audience doubles?",
            cells: { value: "1", means: "It stays the same." },
            calc: { value: "1" },
          },
          {
            prompt:
              "Deliveries from pub/sub for one quiz question, with one channel for the game. Who receives them?",
            cells: { value: "40", means: "The connection servers, one each, as its subscribers." },
            calc: { value: "40" },
          },
          {
            prompt:
              "Socket writes each server makes for one quiz question. Would a better choice of channels lower this number?",
            cells: {
              value: "12,000",
              means:
                "No. Each player needs a copy on their own socket, so only more servers or fewer players lower it.",
            },
            calc: { value: "480_000 / 40" },
          },
          {
            prompt:
              "Socket writes a second if every reaction is pushed to every player. Suppose the fleet could do it: what would a player get out of it?",
            cells: {
              value: "960,000,000",
              means: "Nothing useful, because nobody can follow 2,000 reactions a second.",
            },
            calc: { value: "2_000 * 480_000" },
          },
          {
            prompt:
              "Instead, each server counts the reactions it receives and publishes its counts once a second. Pub/sub messages a second for this. What happens to this number when the reactions double?",
            cells: { value: "40", means: "It stays the same: one message per server per second." },
            calc: { value: "40 * 1" },
          },
          {
            prompt:
              "Socket writes a second if every player gets the summed counts once a second. How many times fewer is that than one write per reaction per player?",
            cells: { value: "480,000", means: "2,000 times fewer." },
            calc: { value: "480_000 * 1", means: "2_000 * 480_000 / 480_000" },
          },
        ],
      },
    },
  ],

  visualisation: {
    views: [
      { id: "system", type: "system" },
      { id: "timeline", type: "lanes" },
    ],
    presets: [
      {
        id: "A",
        label: "One message to two members on other servers",
        steps: [
          {
            caption:
              "Dee is on S1, Eli on S2 and Fay on S3. Each server subscribes to room:7, because one of its users is in the room.",
            views: [chatSystem(stored204, null), chatLanes([], 204, 204)],
          },
          {
            caption: "Dee sends a message to room 7.",
            views: [
              chatSystem(stored204, { from: "dee", to: "s1", text: "lunch at 1?" }),
              chatLanes(aTimeline.slice(0, 1), 204, 204),
            ],
          },
          {
            caption: "S1 saves it, and the store gives it number 205.",
            views: [
              chatSystem(stored205, { from: "s1", to: "store", text: "save to room 7" }),
              chatLanes(aTimeline.slice(0, 2), 204, 204),
            ],
          },
          {
            caption: "S1 publishes message 205 once, on room:7.",
            ask: {
              kind: "value",
              prompt: "How many servers will pub/sub send it to?",
              answer: "3: every server with a member of room 7, including S1.",
            },
            views: [
              chatSystem(stored205, { from: "s1", to: "pubsub", text: "publish #205" }),
              chatLanes(aTimeline.slice(0, 3), 204, 204),
            ],
          },
          {
            caption: "Pub/sub hands it to S2.",
            views: [
              chatSystem(stored205, { from: "pubsub", to: "s2", text: "#205" }),
              chatLanes(aTimeline.slice(0, 4), 204, 204),
            ],
          },
          {
            caption: "Pub/sub hands it to S3.",
            views: [
              chatSystem(stored205, { from: "pubsub", to: "s3", text: "#205" }),
              chatLanes(aTimeline.slice(0, 5), 204, 204),
            ],
          },
          {
            caption: "Pub/sub hands it back to S1, which skips Dee, the sender.",
            views: [
              chatSystem(stored205, { from: "pubsub", to: "s1", text: "#205" }),
              chatLanes(aTimeline.slice(0, 6), 204, 204),
            ],
          },
          {
            caption: "S2 pushes it to Eli.",
            views: [
              chatSystem(stored205, { from: "s2", to: "eli", text: "#205" }),
              chatLanes(aTimeline.slice(0, 7), 205, 204),
            ],
          },
          {
            caption: "S3 pushes it to Fay.",
            views: [
              chatSystem(stored205, { from: "s3", to: "fay", text: "#205" }),
              chatLanes(aTimeline, 205, 205),
            ],
          },
        ],
        switches: [
          {
            id: "s3-restarts",
            label: "S3 restarts before it gets the message",
            steps: [
              {
                caption:
                  "Dee is on S1, Eli on S2 and Fay on S3. Each server subscribes to room:7, because one of its users is in the room.",
                views: [chatSystem(stored204, null), chatLanes([], 204, 204)],
              },
              {
                caption: "Dee sends a message to room 7.",
                views: [
                  chatSystem(stored204, { from: "dee", to: "s1", text: "lunch at 1?" }),
                  chatLanes(restartTimeline.slice(0, 1), 204, 204),
                ],
              },
              {
                caption: "S1 saves it, and the store gives it number 205.",
                views: [
                  chatSystem(stored205, { from: "s1", to: "store", text: "save to room 7" }),
                  chatLanes(restartTimeline.slice(0, 2), 204, 204),
                ],
              },
              {
                caption: "S1 publishes message 205 on room:7.",
                views: [
                  chatSystem(stored205, { from: "s1", to: "pubsub", text: "publish #205" }),
                  chatLanes(restartTimeline.slice(0, 3), 204, 204),
                ],
              },
              {
                caption: "Pub/sub hands it to S2.",
                views: [
                  chatSystem(stored205, { from: "pubsub", to: "s2", text: "#205" }),
                  chatLanes(restartTimeline.slice(0, 4), 204, 204),
                ],
              },
              {
                caption: "S2 pushes it to Eli.",
                views: [
                  chatSystem(stored205, { from: "s2", to: "eli", text: "#205" }),
                  chatLanes(restartTimeline.slice(0, 5), 205, 204),
                ],
              },
              {
                caption:
                  "S3 restarts before its copy arrives. Fay's connection and S3's subscription are gone.",
                ask: {
                  kind: "choice",
                  prompt: "Will pub/sub keep message 205 for S3 until it is back?",
                  options: ["Yes", "No"],
                  answer: "No",
                },
                views: [
                  chatSystem(stored205, null, "down"),
                  chatLanes(restartTimeline.slice(0, 6), 205, 204),
                ],
              },
              {
                caption:
                  "Fay's phone waits a random moment, then reconnects through the balancer and lands on S2.",
                ask: {
                  kind: "value",
                  prompt: "What must the phone tell S2?",
                  answer: "The last number it saw in room 7: 204.",
                },
                views: [
                  chatSystem(stored205, { from: "fay", to: "s2", text: "after=204" }, "down", "s2"),
                  chatLanes(restartTimeline.slice(0, 7), 205, 204),
                ],
              },
              {
                caption: "S2 reads room 7 after message 204 from the store.",
                views: [
                  chatSystem(
                    stored205,
                    { from: "s2", to: "store", text: "read room 7 after 204" },
                    "down",
                    "s2",
                  ),
                  chatLanes(restartTimeline.slice(0, 8), 205, 204),
                ],
              },
              {
                caption: "The store returns message 205.",
                views: [
                  chatSystem(stored205, { from: "store", to: "s2", text: "#205" }, "down", "s2"),
                  chatLanes(restartTimeline.slice(0, 9), 205, 204),
                ],
              },
              {
                caption: "S2 pushes it to Fay, who has missed nothing.",
                views: [
                  chatSystem(stored205, { from: "s2", to: "fay", text: "#205" }, "down", "s2"),
                  chatLanes(restartTimeline, 205, 205),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "One comment to 12,000 viewers on three servers",
        steps: [
          {
            caption:
              "Stream 9 has 4,000 viewers on each of S1, S2 and S3. Each server subscribes once to stream:9.",
            views: [streamSystem(0, null), lanes(streamLaneDefs, [])],
          },
          {
            caption: "Gil, a viewer on S1, posts a comment.",
            views: [
              streamSystem(0, { from: "gil", to: "s1", text: "what a save" }),
              lanes(streamLaneDefs, bTimeline.slice(0, 1)),
            ],
          },
          {
            caption: "S1 publishes it once, on stream:9.",
            ask: {
              kind: "value",
              prompt: "How many publishes did the comment cost?",
              answer: "1, however many viewers there are.",
            },
            views: [
              streamSystem(1, { from: "s1", to: "pubsub", text: "publish on stream:9" }),
              lanes(streamLaneDefs, bTimeline.slice(0, 2)),
            ],
          },
          {
            caption: "Pub/sub hands it to S1.",
            views: [
              streamSystem(1, { from: "pubsub", to: "s1", text: "comment" }),
              lanes(streamLaneDefs, bTimeline.slice(0, 3)),
            ],
          },
          {
            caption: "Pub/sub hands it to S2.",
            views: [
              streamSystem(1, { from: "pubsub", to: "s2", text: "comment" }),
              lanes(streamLaneDefs, bTimeline.slice(0, 4)),
            ],
          },
          {
            caption: "Pub/sub hands it to S3.",
            views: [
              streamSystem(1, { from: "pubsub", to: "s3", text: "comment" }),
              lanes(streamLaneDefs, bTimeline.slice(0, 5)),
            ],
          },
          {
            caption: "S1 writes it to each of its 4,000 viewers.",
            views: [
              streamSystem(1, { from: "s1", to: "v1", text: "to 4,000 sockets" }),
              lanes(streamLaneDefs, bTimeline.slice(0, 6)),
            ],
          },
          {
            caption: "S2 writes it to its 4,000.",
            views: [
              streamSystem(1, { from: "s2", to: "v2", text: "to 4,000 sockets" }),
              lanes(streamLaneDefs, bTimeline.slice(0, 7)),
            ],
          },
          {
            caption: "S3 writes it to its 4,000, and every viewer has the comment.",
            ask: {
              kind: "value",
              prompt: "How many socket writes did the comment cost in all?",
              answer: "12,000: one per viewer, done by the servers that hold them.",
            },
            views: [
              streamSystem(1, { from: "s3", to: "v3", text: "to 4,000 sockets" }),
              lanes(streamLaneDefs, bTimeline),
            ],
          },
        ],
        switches: [
          {
            id: "channel-per-viewer",
            label: "One channel per viewer",
            steps: [
              {
                caption:
                  "The same 12,000 viewers, but each server subscribes to one channel per viewer it holds.",
                views: [streamSystem(0, null), lanes(streamLaneDefs, [])],
              },
              {
                caption: "Gil posts a comment.",
                views: [
                  streamSystem(0, { from: "gil", to: "s1", text: "what a save" }),
                  lanes(streamLaneDefs, perViewerTimeline.slice(0, 1)),
                ],
              },
              {
                caption: "S1 must publish once for every viewer's channel.",
                ask: {
                  kind: "value",
                  prompt: "How many publishes is that?",
                  answer: "12,000, one per viewer.",
                },
                views: [
                  streamSystem(12000, {
                    from: "s1",
                    to: "pubsub",
                    text: "12,000 publishes",
                  }),
                  lanes(streamLaneDefs, perViewerTimeline.slice(0, 2)),
                ],
              },
              {
                caption: "Pub/sub sends S1 one message per viewer it holds.",
                views: [
                  streamSystem(12000, { from: "pubsub", to: "s1", text: "4,000 messages" }),
                  lanes(streamLaneDefs, perViewerTimeline.slice(0, 3)),
                ],
              },
              {
                caption: "And S2.",
                views: [
                  streamSystem(12000, { from: "pubsub", to: "s2", text: "4,000 messages" }),
                  lanes(streamLaneDefs, perViewerTimeline.slice(0, 4)),
                ],
              },
              {
                caption: "And S3.",
                views: [
                  streamSystem(12000, { from: "pubsub", to: "s3", text: "4,000 messages" }),
                  lanes(streamLaneDefs, perViewerTimeline.slice(0, 5)),
                ],
              },
              {
                caption: "S1 writes to its 4,000 viewers.",
                views: [
                  streamSystem(12000, { from: "s1", to: "v1", text: "to 4,000 sockets" }),
                  lanes(streamLaneDefs, perViewerTimeline.slice(0, 6)),
                ],
              },
              {
                caption: "S2 writes to its 4,000.",
                views: [
                  streamSystem(12000, { from: "s2", to: "v2", text: "to 4,000 sockets" }),
                  lanes(streamLaneDefs, perViewerTimeline.slice(0, 7)),
                ],
              },
              {
                caption:
                  "S3 writes to its 4,000. The same 12,000 socket writes, after 12,000 publishes instead of 1.",
                views: [
                  streamSystem(12000, { from: "s3", to: "v3", text: "to 4,000 sockets" }),
                  lanes(streamLaneDefs, perViewerTimeline),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "C",
        label: "A phone catches up while a new message arrives",
        steps: [
          {
            caption:
              "Hana's phone has shown room 3 up to message 58. Messages 59 to 61 were stored while it was offline.",
            views: [catchUpSystem(room3, null), catchUpLanes([], "58", "none")],
          },
          {
            caption: "The phone reconnects to S2 and says the last number it saw.",
            views: [
              catchUpSystem(room3, { from: "hana", to: "s2", text: "connect, after=58" }),
              catchUpLanes(cTimeline.slice(0, 1), "58", "none"),
            ],
          },
          {
            caption: "S2 subscribes to room:3 first, so nothing sent from now on can slip past.",
            ask: {
              kind: "value",
              prompt: "Why subscribe before reading the store, not after?",
              answer:
                "A message sent between the read and the subscribe would be in neither. Subscribing first means a message can arrive twice, which the numbers fix, but never zero times.",
            },
            views: [
              catchUpSystem(room3, { from: "s2", to: "pubsub", text: "subscribe room:3" }),
              catchUpLanes(cTimeline.slice(0, 2), "58", "none"),
            ],
          },
          {
            caption: "S2 asks the store for room 3 after message 58.",
            views: [
              catchUpSystem(room3, { from: "s2", to: "store", text: "read room 3 after 58" }),
              catchUpLanes(cTimeline.slice(0, 3), "58", "none"),
            ],
          },
          {
            caption: "Meanwhile Ivo sends a message, and the store gives it number 62.",
            views: [
              catchUpSystem(room3With62, { from: "ivo", to: "store", text: "save to room 3" }),
              catchUpLanes(cTimeline.slice(0, 4), "58", "none"),
            ],
          },
          {
            caption: "Ivo's server publishes 62 on room:3.",
            views: [
              catchUpSystem(room3With62, { from: "ivo", to: "pubsub", text: "publish #62" }),
              catchUpLanes(cTimeline.slice(0, 5), "58", "none"),
            ],
          },
          {
            caption: "62 reaches S2 live, because S2 has already subscribed.",
            views: [
              catchUpSystem(room3With62, { from: "pubsub", to: "s2", text: "#62" }),
              catchUpLanes(cTimeline.slice(0, 6), "58", "none"),
            ],
          },
          {
            caption: "S2 forwards 62, and the phone holds it back.",
            ask: {
              kind: "choice",
              prompt: "Should the phone show message 62 now?",
              options: ["Yes", "No"],
              answer: "No",
            },
            views: [
              catchUpSystem(room3With62, { from: "s2", to: "hana", text: "#62" }),
              catchUpLanes(cTimeline.slice(0, 7), "58", "62"),
            ],
          },
          {
            caption: "The store answers the read with 59, 60 and 61.",
            views: [
              catchUpSystem(room3With62, { from: "store", to: "s2", text: "#59, #60, #61" }),
              catchUpLanes(cTimeline.slice(0, 8), "58", "62"),
            ],
          },
          {
            caption: "S2 sends them on, and the phone shows 59 to 62 in order.",
            views: [
              catchUpSystem(room3With62, { from: "s2", to: "hana", text: "#59, #60, #61" }),
              catchUpLanes(cTimeline, "62", "none"),
            ],
          },
        ],
      },
    ],
  },

  questions: {
    multipleChoice: [
      {
        id: "forecast-page",
        subskill: "connection",
        question:
          "200,000 people keep a weather page open. The source publishes a new forecast every 18 minutes, and readers do not mind one that is a few minutes old. Which plan meets that need for the least work on your servers?",
        options: [
          {
            correct: false,
            text: "A poll every 3 seconds, so that a new forecast shows almost at once",
            wrongIdea: "Fresher data is worth its cost even when nobody needs it.",
          },
          {
            correct: false,
            text: "A server-sent events stream, which costs nothing between two forecasts",
            wrongIdea: "An open connection is free while nothing is sent on it.",
          },
          {
            correct: true,
            text: "A poll every 3 minutes, answered from a copy that a CDN keeps for a minute",
          },
          {
            correct: false,
            text: "A WebSocket, which spares the servers all requests with no news in them",
            wrongIdea: "The cost lies in requests, and connections held open do not count.",
          },
        ],
      },
      {
        id: "game-moves",
        subskill: "connection",
        question:
          "A multiplayer game sends each player's moves to the others 12 times a second, and each player sends moves too. Which connection fits?",
        options: [
          {
            correct: false,
            text: "Server-sent events",
            wrongIdea: "A server-sent events stream carries messages both ways.",
          },
          { correct: true, text: "WebSockets" },
          {
            correct: false,
            text: "Long polling",
            wrongIdea: "A new request for every message costs little, even at 12 a second.",
          },
          {
            correct: false,
            text: "Polling once a second",
            wrongIdea: "One request a second can keep up with 12 updates a second.",
          },
        ],
      },
      {
        id: "polling-fits",
        subskill: "connection",
        question:
          "A team wants to use plain polling for a new feature. Which fact about the feature is enough to show that it will do?",
        options: [
          {
            correct: false,
            text: "Its data changes only a few times an hour.",
            wrongIdea: "What changes rarely can wait, even a fire alarm.",
          },
          {
            correct: false,
            text: "Its clients never send anything back.",
            wrongIdea: "One-way traffic calls for polling, and two-way traffic for a push.",
          },
          {
            correct: true,
            text: "Its users can learn of a change a minute late.",
          },
          {
            correct: false,
            text: "Its audience is too large to hold a connection each.",
            wrongIdea: "Polling is cheaper than open connections at any interval.",
          },
        ],
      },
      {
        id: "notification-route",
        subskill: "routing",
        question:
          "A billing service raises a notification for user 4,481, whose WebSocket is on one of 64 connection servers. Which design delivers it without giving work to the other 63?",
        options: [
          {
            correct: false,
            text: "The servers share one queue, and whichever takes the notification pushes it to the user.",
            wrongIdea:
              "Any server can deliver to a client without knowing which server holds the connection.",
          },
          {
            correct: true,
            text: "Each server subscribes to a channel per connected user, and billing publishes on this user's.",
          },
          {
            correct: false,
            text: "Billing posts it to the load balancer, which passes it to the server with the user's socket.",
            wrongIdea: "A load balancer can look up which server holds a given user's socket.",
          },
          {
            correct: false,
            text: "Each server subscribes to one channel for all users, and drops what is not for its own.",
            wrongIdea: "Receiving a message and dropping it is no work.",
          },
        ],
      },
      {
        id: "hash-ring-grows",
        subskill: "routing",
        question:
          "Users are placed on connection servers by consistent hashing of their IDs, and a server joins the ring. Users who now belong to it reconnect to it at once, but one sender learns of it a few seconds later. What happens to the events it sends in those seconds?",
        options: [
          {
            correct: false,
            text: "All are delivered, since a user's hash leads to the same server before and after the change.",
            wrongIdea: "Consistent hashing keeps every user on one server for good.",
          },
          {
            correct: false,
            text: "Nearly all go astray, since one more server changes the owner of nearly every user.",
            wrongIdea: "A ring moves as many users as hashing modulo the number of servers.",
          },
          {
            correct: false,
            text: "All are delivered, since a server passes on events for users whose sockets it lacks.",
            wrongIdea:
              "Any server can deliver to a client without knowing which server holds the connection.",
          },
          {
            correct: true,
            text: "Those for users on the moved arc go astray, since their old owner no longer holds them.",
          },
        ],
      },
      {
        id: "two-senders",
        subskill: "catch-up",
        question:
          "To keep a group chat in order, each connection server numbers the messages it receives 1, 2, 3 and so on, and screens sort by number. Two members on different servers post at the same moment. What follows for the others?",
        options: [
          {
            correct: true,
            text: "The numbers can be equal, and two screens can show the pair in different orders.",
          },
          {
            correct: false,
            text: "The numbers can be equal, but pub/sub hands the pair to all screens in one order.",
            wrongIdea: "Pub/sub puts messages from all servers into one order.",
          },
          {
            correct: false,
            text: "The numbers differ, because servers in one group keep their counts in step.",
            wrongIdea: "Counters kept by separate servers agree without any coordination.",
          },
          {
            correct: false,
            text: "The numbers can be equal, but the order of arrival settles it the same way on all.",
            wrongIdea: "Messages arrive in order without a sequence number.",
          },
        ],
      },
      {
        id: "missed-count",
        subskill: "catch-up",
        question:
          "A phone that last saw message 4,170 reconnects when its conversation is at 4,183. The server subscribes it to live messages. Then message 4,184 is stored and published. Then the server reads the store from 4,171 on and sends what it finds. How many messages does the phone receive, repeats included?",
        options: [
          {
            correct: false,
            text: "13",
            wrongIdea: "Nothing sent during the reconnect reaches the phone.",
          },
          {
            correct: false,
            text: "14",
            wrongIdea: "The server leaves out of the catch-up what it has already sent live.",
          },
          { correct: true, text: "15" },
          {
            correct: false,
            text: "16",
            wrongIdea: "The catch-up starts with the last message the phone saw.",
          },
        ],
      },
      {
        id: "deploy-drops",
        subskill: "connection-servers",
        question:
          "A connection server holding 50,000 WebSockets is restarted for a deploy, behind a load balancer. What does each of its clients get?",
        options: [
          {
            correct: false,
            text: "A short silence, after which the same connection carries on",
            wrongIdea: "A WebSocket connection survives a server restart.",
          },
          {
            correct: false,
            text: "No break, as the balancer joins its connection to another server",
            wrongIdea: "A balancer can move an open WebSocket from one server to another.",
          },
          {
            correct: false,
            text: "A closed connection, which the new server process opens again",
            wrongIdea: "A server can open a WebSocket to a client that has lost its own.",
          },
          {
            correct: true,
            text: "A closed connection, with no updates until it opens a new one",
          },
        ],
      },
      {
        id: "new-servers-idle",
        subskill: "connection-servers",
        question:
          "Eight connection servers are added to 24 busy ones behind a round-robin balancer, and hours later they are still nearly empty. Which change would even out the connections?",
        options: [
          {
            correct: false,
            text: "Switching to least connections, so that open connections move to the empty servers",
            wrongIdea: "Least connections also moves connections that are already open.",
          },
          {
            correct: true,
            text: "Closing a few connections a minute on the busy servers, so that clients connect afresh",
          },
          {
            correct: false,
            text: "Giving the new servers more weight, so that open connections are shared out again",
            wrongIdea: "A change of weights makes a balancer place every open connection again.",
          },
          {
            correct: false,
            text: "Subscribing the new servers to every channel, so that they take over some users",
            wrongIdea: "A server that receives a user's messages can take over that user.",
          },
        ],
      },
      {
        id: "event-viewers",
        subskill: "big-audience",
        question:
          "An event has 2 million viewers on 100 connection servers. Which plan costs least for each comment?",
        options: [
          {
            correct: false,
            text: "One publish per viewer, on each viewer's own channel",
            wrongIdea: "A publish per viewer costs about the same as a publish per event.",
          },
          {
            correct: true,
            text: "One publish on the event's channel, and each server copies it to its own viewers",
          },
          {
            correct: false,
            text: "No publish: the commenter's server writes it straight to all 2 million sockets",
            wrongIdea:
              "Any server can deliver to a client without knowing which server holds the connection.",
          },
          {
            correct: false,
            text: "No publish: store it, and have every viewer poll every 100 ms",
            wrongIdea: "Very fast polling is cheaper than holding connections open.",
          },
        ],
      },
      {
        id: "reaction-flood",
        subskill: "big-audience",
        question:
          "A stream has 1 million viewers, who send 5,000 reactions a second. All of them should see how the crowd is reacting, and the connection servers can make 3 million socket writes a second in all. Which plan stays within that?",
        options: [
          {
            correct: false,
            text: "Publish each reaction once, and let every server copy it to its own viewers.",
            wrongIdea: "One publish per event makes any rate of events cheap to deliver.",
          },
          {
            correct: false,
            text: "Send each viewer the reactions themselves, in batches of 200 at a time.",
            wrongIdea: "Batching always brings the number of writes down far enough.",
          },
          {
            correct: false,
            text: "Push each reaction to one viewer in ten, chosen afresh each time.",
            wrongIdea: "Leaving out most viewers is enough, whatever the rate of events.",
          },
          {
            correct: true,
            text: "Send each viewer the count of each kind of reaction, once a second.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "fan-out",
        fields: [
          {
            id: "connection",
            label: "Connection",
            asks: "How viewers' clients connect, and why that kind.",
            subskills: ["connection"],
          },
          {
            id: "route",
            label: "Route",
            asks: "How a new event reaches every connection server that has viewers.",
            subskills: ["routing"],
          },
          {
            id: "copies",
            label: "Copies",
            asks: "Publishes, deliveries and socket writes for one event, with the numbers.",
            subskills: ["big-audience"],
          },
          {
            id: "overload",
            label: "Overload",
            asks: "What viewers receive when events arrive faster than anyone can read them.",
            subskills: ["big-audience"],
          },
          {
            id: "servers",
            label: "Servers",
            asks: "How many connection servers, how connections are placed, and what happens when one restarts.",
            subskills: ["connection-servers"],
          },
        ],
      },
      {
        id: "catch-up",
        fields: [
          {
            id: "numbering",
            label: "Numbering",
            asks: "Where each message gets its number, and what the number is per.",
            subskills: ["catch-up"],
          },
          {
            id: "storage",
            label: "Storage",
            asks: "Where messages are kept for a phone that is offline, from what moment, and for how long.",
            subskills: ["catch-up"],
          },
          {
            id: "reconnect",
            label: "Reconnect",
            asks: "What the phone sends when it reconnects, and the server's steps in order.",
            subskills: ["catch-up", "routing"],
          },
          {
            id: "overlap",
            label: "Overlap",
            asks: "Live messages that arrive during the catch-up, and duplicates.",
            subskills: ["catch-up"],
          },
          {
            id: "too-old",
            label: "Too far behind",
            asks: "What happens when the store no longer holds what the phone missed.",
            subskills: ["catch-up"],
          },
        ],
      },
      {
        id: "design",
        fields: [
          {
            id: "requirements",
            label: "Requirements",
            asks: 'Functional requirements as "users can" statements, and non-functional ones with numbers, including how fast an update must arrive.',
            subskills: ["connection"],
          },
          {
            id: "entities",
            label: "Core entities",
            asks: "The things the system stores, including what it must remember for people who are offline.",
            subskills: ["catch-up"],
          },
          {
            id: "api",
            label: "API",
            asks: "The endpoints and the messages sent over the live connection.",
            subskills: ["connection"],
          },
          {
            id: "components",
            label: "Components",
            asks: "The components and the calls between them: the kind of connection clients hold, and why that kind, the connection servers, and how events reach them.",
            subskills: ["routing", "connection-servers"],
          },
          {
            id: "data-flow",
            label: "Data flow",
            asks: "Numbered steps for one event from its sender to every recipient, with the point at which the sender is told it was sent, and for a reconnect.",
            subskills: ["routing", "catch-up"],
          },
          {
            id: "deep-dives",
            label: "Deep dives",
            asks: "The real-time problems you chose to go deep on, with numbers.",
            subskills: ["connection-servers", "big-audience", "catch-up"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "comment-to-viewers",
        form: "fan-out",
        prompt: "Deliver a new comment to 100,000 viewers of one live video.",
        judgeLooksFor: [
          "Viewers on server-sent events or WebSockets, with a reason.",
          "One channel per video, subscribed once by each connection server that has viewers.",
          "One publish per comment, one delivery per server, and one socket write per viewer, with the numbers for 100,000 viewers.",
          "Sampling or batching comments when they arrive faster than anyone can read.",
          "How many connection servers there are and how viewers are placed on them, and what happens to viewers when one restarts.",
        ],
      },
      {
        id: "thirty-seconds-offline",
        form: "catch-up",
        prompt:
          "A phone reconnects after 30 seconds offline. Get it the messages it missed, in order.",
        judgeLooksFor: [
          "A number per conversation, given by one place when the message is stored.",
          "Messages stored before they are pushed, so nothing depends on the connection.",
          "The phone sending the last number it saw, and the server subscribing before it reads the store.",
          "Live messages held until the gap is filled, and duplicates dropped by number.",
          "A full reload when the gap is older than the store keeps.",
        ],
      },
    ],
    design: [
      {
        id: "messaging-app",
        form: "design",
        prompt:
          "Design a messaging app for phones: one-to-one and group chats, delivery within a second when both people are online, and every message delivered after a phone comes back online.",
        judgeLooksFor: [
          "Requirements: users can send messages in one-to-one and group chats and receive those sent while offline, with numbers such as users online, messages a second and delivery within a second.",
          "Entities and messages: chats, members, messages and what each user or device has yet to receive, with the send, deliver and acknowledge messages on the live connection.",
          "A two-way connection such as a WebSocket, with the reason, held by many connection servers, and a way to reach the server that holds a recipient, such as pub/sub or a registry.",
          "The message stored before the sender is told it was sent, so a crash does not lose it.",
          "Numbered steps for one message from the sender to every recipient, including a group.",
          "Numbered steps for a phone coming back online: it gets everything it missed, such as from an inbox or by last message number, and a repeated message is recognised by its ID.",
          "A deep dive with numbers on a real-time problem, such as how many connection servers are needed, message order in a chat, or a server full of connections dying.",
        ],
        link: {
          title: "Design a Messaging App Like WhatsApp",
          url: "https://www.hellointerview.com/learn/system-design/problem-breakdowns/whatsapp",
        },
      },
      {
        id: "live-comments",
        form: "design",
        prompt:
          "Design live comments for video streams: viewers post comments, everyone watching a stream sees new comments within a couple of seconds, and people who join late can scroll back through earlier ones. Some streams have millions of viewers.",
        judgeLooksFor: [
          "Requirements: viewers can post a comment, see new ones within a couple of seconds and read earlier ones, with numbers such as viewers on the largest stream and comments a second.",
          "Entities and API: comments tied to a stream, an endpoint to post one, an endpoint to page through earlier ones, and the message that carries new comments to viewers.",
          "A live connection from server to viewer, such as server-sent events or a WebSocket, with the reason it suits many readers and few writers.",
          "Each comment stored, then passed to every connection server that has viewers of that stream, such as through pub/sub, and written by each to its own viewers.",
          "Numbered steps for one comment from its author to every viewer, and for a viewer who reconnects and fetches what they missed.",
          "A plan for a stream with millions of viewers, with the arithmetic, such as batching comments, showing only a sample, or serving short batches from a CDN.",
        ],
        link: {
          title: "Design Facebook's Live Comments System",
          url: "https://www.hellointerview.com/learn/system-design/problem-breakdowns/fb-live-comments",
        },
      },
    ],
  },

  defence: [
    '"Which connection does your client hold, and why not polling?"',
    '"An event is raised on a server that does not hold the user\'s connection. Trace how it arrives."',
    '"A phone was offline for a minute. What does it send when it reconnects, and what does it get back?"',
    '"You deploy a connection server holding tens of thousands of sockets. What happens to them, and to the rest of the fleet?"',
  ],
} satisfies SubconceptInput;
