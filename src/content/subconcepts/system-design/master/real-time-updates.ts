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
          '"A speech is streamed to 8 million viewers, and each reaction should show up for everyone. How do you fan it out?"',
        level4:
          '"Viewers of the speech connect to connection servers that each subscribe once to the speech\'s channel. A reaction is published once, pub/sub sends it to each subscribed server, and each server writes it to its own viewers. At 50,000 viewers a server that is 160 servers, so one publish becomes 160 deliveries and 8 million socket writes. The trap is the rate: at 1,000 reactions a second, pushing each one to everyone is 8 billion writes a second. So servers count reactions instead and publish a total once a second, and viewers get one update a second. Comments get the same treatment, a sample or the most liked. One channel per viewer is the alternative I reject: every event would cost 8 million publishes."',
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
        "Conversation 512 has three members: Ada, Bram and Chen. Ada holds a WebSocket to connection server S1, Bram to S2, and Chen to S3.",
        "Each connection server subscribes, on a pub/sub layer, to the channel of every conversation that one of its connected users belongs to, and unsubscribes when it no longer has one. A message is stored, with the next number of its conversation, before it is published. The last stored message of conversation 512 is number 76.",
        "Follow Ada's message. For each event, say which component acts and what it does.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          {
            id: "who",
            label: "Acts",
            marking: "choice",
            options: ["Ada", "S1", "Message store", "Pub/sub", "S2", "S3", "Bram", "Chen"],
          },
          { id: "does", label: "What it does", marking: "judged" },
        ],
        rows: [
          {
            prompt: 'Ada sends "on my way".',
            cells: { who: "Ada", does: "Sends it to S1 over her WebSocket." },
          },
          {
            prompt: "The message gets its number.",
            cells: {
              who: "Message store",
              does: "Saves it as message 77 of conversation 512.",
            },
            calc: { does: "76 + 1" },
          },
          {
            prompt: "The message leaves S1.",
            cells: { who: "S1", does: "Publishes message 77 on the channel `conv:512`." },
          },
          {
            prompt: "Copies of the message leave the pub/sub layer.",
            cells: {
              who: "Pub/sub",
              does: "Sends one copy to each subscriber of `conv:512`: S1, S2 and S3, 3 in all. S1 is subscribed because Ada is connected to it.",
            },
            calc: { does: "3" },
          },
          {
            prompt: "Message 77 is pushed to Bram's phone.",
            cells: {
              who: "S2",
              does: "Pushes message 77 down Bram's WebSocket, the only connection it holds for conversation 512.",
            },
          },
          {
            prompt: "Bram's phone records what it has seen.",
            cells: { who: "Bram", does: "Stores 77 as the last number seen in conversation 512." },
          },
          {
            prompt:
              "Chen has closed the app, and S3 holds no other member of conversation 512. Who tidies up?",
            cells: {
              who: "S3",
              does: "Unsubscribes from `conv:512`, so later messages are not sent to S3.",
            },
          },
          {
            prompt:
              "Bram's message 78 has been stored and published while Chen is offline. Who passes it on?",
            cells: {
              who: "Pub/sub",
              does: "Delivers 78 to S1 and S2 only. Chen gets nothing now and reads 78 from the store when he reconnects.",
            },
            calc: { does: "76 + 2" },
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
        "A ride-hailing app pushes trip updates to riders' phones. Riders hold WebSockets to a pool of 30 connection servers, and trip updates are raised by a trip service that holds no connections.",
        "Write the rule that gets an update for rider R to the server holding R's connection, twice: once with a pub/sub layer and once with consistent hashing of rider IDs onto the 30 servers.",
      ],
      answer: {
        promptLabel: "Question",
        columns: [
          { id: "pubsub", label: "With pub/sub", marking: "judged" },
          { id: "hash", label: "With consistent hashing", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Where R connects",
            cells: {
              pubsub: "Any server, by least connections.",
              hash: "The server that owns R's position on the ring. The balancer, or a lookup the phone calls first, picks it.",
            },
          },
          {
            prompt: "What the server does when R connects",
            cells: {
              pubsub: "Subscribes to `rider:R`, and unsubscribes when R disconnects.",
              hash: "Nothing extra: ownership follows from the hash.",
            },
          },
          {
            prompt: "How the trip service sends an update for R",
            cells: {
              pubsub: "Publishes it on `rider:R`, without knowing which server holds R.",
              hash: "Hashes R and calls the owning server directly.",
            },
          },
          {
            prompt: "R has the app open on a phone and a tablet",
            cells: {
              pubsub: "Both servers subscribe to `rider:R`, so both devices get the update.",
              hash: "Both devices must connect to R's owner, because only it receives R's updates.",
            },
          },
          {
            prompt: "A connection server dies",
            cells: {
              pubsub:
                "Its subscriptions vanish. Its riders reconnect anywhere and subscribe again, then catch up from the store.",
              hash: "Its arc passes to the next server, where its riders reconnect. Updates sent in between must be read from the store.",
            },
          },
          {
            prompt: "A 31st server is added",
            cells: {
              pubsub: "Nothing moves. New connections start to land on it.",
              hash: "Riders on the arc it takes over, about 1 in 31 with even spacing, are disconnected and reconnect to it.",
            },
            calc: { hash: "30 + 1" },
          },
          {
            prompt: "What grows with load",
            cells: {
              pubsub:
                "Subscribe and unsubscribe traffic on every connect, and the pub/sub layer itself.",
              hash: "Forced reconnects whenever the set of servers changes.",
            },
          },
        ],
      },
      markingNotes: [
        "A registry of rider to server, kept up to date on connect and disconnect, is accepted in place of either column when the player says how a dead server's entries are cleared, such as a short expiry renewed by heartbeats.",
        "An answer in which the trip service writes to R's socket itself, or any server delivers to R without a route, fails the drill.",
        "Broadcasting every update to all 30 servers and letting each drop what it does not hold is marked down: it works, but every server handles every update.",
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
        "Answer each row in order. Later rows keep the changes of earlier ones.",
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
            prompt: "Server D joins at position 40. Which user's owner changes?",
            cells: { answer: "Vic", why: "Vic at 30 now reaches D at 40 before B at 55." },
          },
          {
            prompt: "How many of the five users must reconnect because D joined?",
            cells: {
              answer: "1",
              why: "Only the arc from 21 to 40 changes owner, and only Vic is on it.",
            },
            calc: { answer: "1", why: ["20 + 1", "40"] },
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
              why: "C does not hold Yul's connection yet. The event must be in the store, and Yul reads it after reconnecting.",
            },
          },
        ],
      },
    },
    {
      id: "offline-thirty-seconds",
      type: "predict",
      title: "A phone offline for 30 seconds",
      subskills: ["catch-up"],
      prompt: [
        "Kai's phone is in conversation 88. It has shown every message up to number 340 when it loses signal for 30 seconds, and messages 341 to 346 are sent meanwhile. Numbers are given by the message store, one conversation at a time.",
        "The phone reconnects to a different connection server from the one it left. For each design, say how many of the six messages from the gap the phone receives on reconnect, and what it shows.",
      ],
      table: {
        promptLabel: "Design",
        columns: [
          { id: "received", label: "Messages from the gap", marking: "exact" },
          { id: "shows", label: "What the phone shows", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Messages go through pub/sub only and are never stored.",
            cells: {
              received: "0",
              shows:
                "A silent gap. Pub/sub delivered 341 to 346 to the servers subscribed at the time, and no server held Kai.",
            },
            calc: { received: "0" },
          },
          {
            prompt:
              "Messages are not stored, but the old server keeps a buffer in memory of what it could not send to each connection.",
            cells: {
              received: "0",
              shows:
                "The same gap. The buffer is on the old server, which drops it once Kai's connection times out.",
            },
            calc: { received: "0" },
          },
          {
            prompt: "Messages are stored, and the phone sends `after=340`.",
            cells: {
              received: "6",
              shows: "341 to 346 in order from the store, then live messages.",
            },
            calc: { received: "346 - 340" },
          },
          {
            prompt:
              "Messages are stored, and the phone asks for messages sent after the time it received message 340, as read on its own clock, which runs 5 s fast. Messages 341 and 342 were sent within 5 s of message 340.",
            cells: {
              received: "4",
              shows:
                "343 to 346. Messages 341 and 342 are lost without any sign, because their times fall before the phone's wrong cut-off.",
            },
            calc: { received: "346 - 342" },
          },
          {
            prompt:
              "Messages are stored, the phone sends `after=340`, and message 347 arrives live while 341 to 346 are still on their way.",
            cells: {
              received: "6",
              shows:
                "347 may arrive before 345 and 346. The phone holds it until the numbers before it are in, then shows 341 to 347 in order.",
            },
            calc: { received: "346 - 340" },
          },
          {
            prompt:
              "Messages are stored, the phone sends `after=340`, but the store keeps only the newest 4 messages of each conversation.",
            cells: {
              received: "4",
              shows:
                "343 to 346. The phone sees that the first one is not 341, knows 2 are missing, and reloads the conversation another way.",
            },
            calc: { received: "346 - 342", shows: "342 - 340" },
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
        "Nia and Oto read the conversation from two other servers. For each design, say whether everyone sees the same order, and what Nia's screen does.",
      ],
      table: {
        promptLabel: "Design",
        columns: [
          {
            id: "same",
            label: "Same order for everyone",
            marking: "choice",
            options: ["Yes", "No"],
          },
          { id: "nia", label: "What Nia's screen does", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Messages carry no number, and each screen shows them as they arrive.",
            cells: {
              same: "No",
              nia: "Shows whichever arrived first. Oto's screen may show the other order, and a later reply can make no sense.",
            },
          },
          {
            prompt: "Messages carry the time on the sender's phone, and screens sort by it.",
            cells: {
              same: "Yes",
              nia: "Sorts by the phones' clocks, so everyone agrees, but a phone whose clock is wrong puts its message in the wrong place, even before a message it answers.",
            },
          },
          {
            prompt:
              "The store gives each message the next number of the conversation as it saves it, and screens sort by that.",
            cells: {
              same: "Yes",
              nia: "Shows the store's order, which is the same for everyone and does not depend on any phone's clock.",
            },
          },
          {
            prompt: "Nia's screen has shown 501 and receives 503.",
            cells: {
              same: "Yes",
              nia: "Knows 502 is missing, holds 503, and fetches 502 from the store before showing both.",
            },
          },
          {
            prompt: "Nia's screen receives 503 twice, once from a catch-up and once live.",
            cells: { same: "Yes", nia: "Drops the second copy, because it has already shown 503." },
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
        "For each feature, choose the cheapest client connection that meets its need, and say why. Where the row asks for a load, give it.",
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
          { id: "why", label: "Why, and the load", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A parcel page shows the van's arrival time, which may be up to 60 s out of date. 90,000 pages are open at once, and each polls every 30 s. Requests a second?",
            cells: {
              conn: "Polling",
              why: "3,000 cheap reads a second, which any API handles. A push channel would hold 90,000 connections open for an update a minute.",
            },
            calc: { why: "90_000 / 30" },
          },
          {
            prompt: "The same parcel page polling every 2 s instead. Requests a second?",
            cells: {
              conn: "Polling",
              why: "45,000 a second, 15 times the load, to cut the staleness by at most 28 s on data allowed to be 60 s old.",
            },
            calc: { why: ["90_000 / 2", "30 / 2", "30 - 2"] },
          },
          {
            prompt:
              "An auction page shows each new bid the moment it lands. Viewers never send anything over the channel; bidding is an ordinary POST.",
            cells: {
              conn: "Server-sent events",
              why: "One direction, server to client, needed at once. SSE runs over plain HTTP and resumes from the last event ID after a drop.",
            },
          },
          {
            prompt:
              "A shared whiteboard sends each pen stroke to everyone, from everyone, 30 times a second.",
            cells: {
              conn: "WebSockets",
              why: "Frequent messages in both directions. A new HTTP request per stroke would cost far more.",
            },
          },
          {
            prompt:
              "A support chat widget must work inside office networks whose proxies hold back streamed responses and block WebSocket upgrades.",
            cells: {
              conn: "Long polling",
              why: "Each long poll is an ordinary request and response, which the proxies pass, and it still answers as soon as a message exists.",
            },
          },
          {
            prompt:
              "A trading screen shows prices that are useless once a second old, 10 updates a second per symbol, from server to screen only.",
            cells: {
              conn: "Server-sent events",
              why: "Fast, but in one direction. WebSockets also work and are worth it only if the screen sends orders over the same channel.",
            },
            accept: { conn: ["WebSockets"] },
          },
        ],
      },
    },
    {
      id: "connection-fleet",
      type: "predict",
      title: "A fleet holding 1.8 million connections",
      subskills: ["connection-servers"],
      prompt: [
        "A chat service holds 1.8 million WebSocket connections. One connection server holds at most 45,000, with headroom kept on top of that. A deploy replaces one server at a time.",
        "Give each number, and say what it means.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "value", label: "Value", marking: "exact" },
          { id: "means", label: "What it means", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Servers needed.",
            cells: { value: "40", means: "Sized by connections held, not by requests a second." },
            calc: { value: "1_800_000 / 45_000" },
          },
          {
            prompt: "Connections dropped when one server restarts.",
            cells: {
              value: "45,000",
              means:
                "Every client on it at once. A socket does not survive the process that holds it.",
            },
            calc: { value: "1_800_000 / 40" },
          },
          {
            prompt: "Those clients all reconnect at once. New connections in that one second.",
            cells: {
              value: "45,000",
              means:
                "Each with a TLS handshake and a catch-up read, a spike the other servers and the store must absorb.",
            },
            calc: { value: "45_000 / 1" },
          },
          {
            prompt: "Each client waits a random time up to 30 s first. New connections a second.",
            cells: { value: "1,500", means: "The same clients, spread out, so nothing spikes." },
            calc: { value: "45_000 / 30" },
          },
          {
            prompt:
              "A 41st server joins while the others hold 45,000 each, and 41,000 new connections open over the next hour. How many go to the new server under round robin?",
            cells: {
              value: "1,000",
              means:
                "Its share of new connections only. Existing connections never move, so it stays nearly empty.",
            },
            calc: { value: "41_000 / 41" },
          },
          {
            prompt: "The same, under least connections.",
            cells: {
              value: "41,000",
              means:
                "Every new connection goes to the emptiest server until it catches up, which is what long-lived connections need.",
            },
            calc: { value: "41_000" },
          },
          {
            prompt:
              "A rolling deploy of all 40 servers, each drained for 2 minutes. Minutes it takes.",
            cells: {
              value: "80",
              means:
                "Draining slowly is what keeps the reconnects spread out, so deploys are slow.",
            },
            calc: { value: "40 * 2" },
          },
          {
            prompt:
              "A phone dies in a lift without closing its socket. The server sends a heartbeat every 25 s and drops a connection after 2 missed replies. Seconds until the slot is freed.",
            cells: {
              value: "50",
              means:
                "Until then the server still counts the phone as online, so presence lags by up to this long.",
            },
            calc: { value: "25 * 2" },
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
        "A live quiz show has 480,000 players, connected evenly to 40 connection servers. Each new question must reach every player within a second. Players also send reactions, 2,000 a second in all, and every player sees reaction totals.",
        "Give each number, and say what it means for the design.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "value", label: "Value", marking: "exact" },
          { id: "means", label: "What it means", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Publishes per question, with one pub/sub channel per player.",
            cells: {
              value: "480,000",
              means: "The pub/sub layer does one unit of work per player for every event.",
            },
            calc: { value: "480_000 * 1" },
          },
          {
            prompt: "Publishes per question, with one channel for the game.",
            cells: {
              value: "1",
              means: "The cost of publishing no longer grows with the audience.",
            },
            calc: { value: "1" },
          },
          {
            prompt: "Deliveries from pub/sub per question, with one channel for the game.",
            cells: { value: "40", means: "One to each subscribed connection server." },
            calc: { value: "40" },
          },
          {
            prompt: "Socket writes each server makes per question.",
            cells: {
              value: "12,000",
              means:
                "Each server copies the question to its own players. This part always grows with the audience.",
            },
            calc: { value: "480_000 / 40" },
          },
          {
            prompt: "Socket writes a second if every reaction is pushed to every player.",
            cells: {
              value: "960,000,000",
              means: "Far beyond the fleet, and nobody can read 2,000 reactions a second anyway.",
            },
            calc: { value: "2_000 * 480_000" },
          },
          {
            prompt:
              "Each server counts the reactions it receives and publishes its count once a second. Pub/sub messages a second for this.",
            cells: {
              value: "40",
              means: "One small count per server, however many reactions arrive.",
            },
            calc: { value: "40 * 1" },
          },
          {
            prompt: "Socket writes a second if every player gets the summed totals once a second.",
            cells: {
              value: "480,000",
              means:
                "One small update per player per second: what people can read, and 2,000 times less.",
            },
            calc: { value: "480_000 * 1", means: "2_000 * 480_000 / 480_000" },
          },
        ],
      },
    },
    {
      id: "push-or-poll",
      type: "trigger",
      title: "Ten unlabelled requirements",
      subskills: ["connection", "routing", "catch-up", "big-audience"],
      prompt: [
        "Each requirement is shown without a label.",
        "Say whether it needs push, polling, or no live channel at all, and give the words that decided it.",
      ],
      statements: [
        {
          text: "Riders want to see it instantly when a driver accepts their trip.",
          answer: "Push, server to client: server-sent events or a WebSocket",
          subconcept: "system-design.realtime-and-asynchronous-patterns.real-time-updates",
          why: '"See it instantly": a timer could not meet it without polling very often.',
        },
        {
          text: "Fans follow the live score of every match on their list, and a goal should appear within a second or two.",
          answer: "Push, server to client: server-sent events or a WebSocket",
          subconcept: "system-design.realtime-and-asynchronous-patterns.real-time-updates",
          why: '"Live" with a freshness of a second, from server to fan only, so server-sent events are enough.',
        },
        {
          text: "A charity shows a live fundraising total on its home page, and a total a few minutes old is fine.",
          answer: "Polling is enough",
          subconcept: "system-design.realtime-and-asynchronous-patterns.real-time-updates",
          why: '"Live" here tolerates minutes, so a timer meets it.',
        },
        {
          text: "Neighbours chat one to one and in groups on phones that lose signal often.",
          answer:
            "Push over WebSockets, with stored, numbered messages to catch up after each drop",
          subconcept: "system-design.realtime-and-asynchronous-patterns.real-time-updates",
          why: '"Chat" means messages both ways within a second, and dropped signal means catching up.',
        },
        {
          text: "A green dot shows who is online among each user's contacts.",
          answer: "Push over the existing connection, with heartbeats",
          subconcept: "system-design.realtime-and-asynchronous-patterns.real-time-updates",
          why: '"Who is online" is presence: the connection servers know it and must tell the contacts.',
        },
        {
          text: "A new comment on a stream should notify everyone watching, up to 300,000 viewers.",
          answer: "Push through one channel per stream",
          subconcept: "system-design.realtime-and-asynchronous-patterns.real-time-updates",
          why: '"Notify everyone watching" is a fan-out to a huge audience.',
        },
        {
          text: "A tax report takes minutes to build, and the page should say when it is ready.",
          answer: "Polling is enough",
          subconcept:
            "system-design.realtime-and-asynchronous-patterns.managing-long-running-tasks",
          why: '"Takes minutes" is a background job, which SD-M2.2 covers. Polling the job status every few seconds is plenty.',
        },
        {
          text: "Each user's home feed of the accounts they follow should open in under half a second.",
          answer: "No live channel: a feed built ahead of time",
          subconcept: "system-design.scaling-patterns.scaling-reads",
          why: 'A "feed" is a read to make fast, which SD-M1.1 covers.',
        },
        {
          text: "In a drawing game, each player's strokes go out to the others and their guesses come back: messages flow in both directions many times a minute.",
          answer: "Messages both ways: WebSockets",
          subconcept: "system-design.communication-styles.protocol-choice",
          why: '"Both directions" is the protocol choice of SD-P3.1.',
        },
        {
          text: "Checkout must return at once, and the receipt email can process in the background and arrive a minute later.",
          answer: "No live channel: a queue",
          subconcept: "system-design.building-blocks.queues-and-streams",
          why: '"Process in the background" moves the work to a queue, which SD-D3.2 covers.',
        },
      ],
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
          "A weather page shows a forecast that the source updates every 10 minutes. How should the page get updates?",
        options: [
          { correct: true, text: "Poll every few minutes." },
          {
            correct: false,
            text: "A WebSocket, because polling is never the right answer.",
            wrongIdea: "Polling is never the right answer.",
          },
          {
            correct: false,
            text: "Server-sent events, because polling always wastes requests.",
            wrongIdea: "Polling is never the right answer.",
          },
          {
            correct: false,
            text: "A long poll held open for 10 minutes.",
            wrongIdea: "Holds a connection open for a change a timer would catch.",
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
            wrongIdea: "Server-sent events carry only server to client.",
          },
          { correct: true, text: "WebSockets" },
          {
            correct: false,
            text: "Long polling",
            wrongIdea: "A new request for every message, in both directions, at 12 a second.",
          },
          {
            correct: false,
            text: "Polling once a second",
            wrongIdea: "Cannot carry 12 updates a second, either way.",
          },
        ],
      },
      {
        id: "polling-fits",
        subskill: "connection",
        question: "Which feature is best served by plain polling?",
        options: [
          {
            correct: false,
            text: "None: polling is never the right answer.",
            wrongIdea: "Polling is never the right answer.",
          },
          {
            correct: false,
            text: "A one-to-one chat",
            wrongIdea: "Chat needs messages in about a second, both ways.",
          },
          {
            correct: true,
            text: "A page of daily sales totals that may be 5 minutes old",
          },
          {
            correct: false,
            text: "Other users' cursors on a shared document",
            wrongIdea: "Cursors move many times a second, both ways.",
          },
        ],
      },
      {
        id: "notification-route",
        subskill: "routing",
        question:
          "A notification for user 4,481 is created by the billing service. User 4,481's WebSocket is held by connection server 19. How does it get there?",
        options: [
          {
            correct: false,
            text: "The billing service pushes it to user 4,481 itself.",
            wrongIdea:
              "Any server can deliver to a client without knowing which server holds the connection.",
          },
          {
            correct: true,
            text: "Server 19 subscribed to user 4,481's channel when the user connected, so a publish on that channel reaches it.",
          },
          {
            correct: false,
            text: "The load balancer forwards it to user 4,481's socket.",
            wrongIdea:
              "Any server can deliver to a client without knowing which server holds the connection.",
          },
          {
            correct: false,
            text: "It is sent to every client on every server, and clients drop what is not theirs.",
            wrongIdea: "Sends every event to everyone, so cost grows with all users.",
          },
        ],
      },
      {
        id: "hash-ring-grows",
        subskill: "routing",
        question:
          "Users are placed on connection servers by consistent hashing of their IDs. What happens when a server is added?",
        options: [
          {
            correct: true,
            text: "Users on the arc it takes over are disconnected and reconnect to it; everyone else stays.",
          },
          {
            correct: false,
            text: "Every user reconnects, because every position changes owner.",
            wrongIdea: "Treats a ring like hashing modulo the number of servers.",
          },
          {
            correct: false,
            text: "Senders keep using the old owner, which delivers to the moved users anyway.",
            wrongIdea:
              "Any server can deliver to a client without knowing which server holds the connection.",
          },
          {
            correct: false,
            text: "The moved connections carry over to the new server without a break.",
            wrongIdea: "A WebSocket connection survives a server restart.",
          },
        ],
      },
      {
        id: "two-senders",
        subskill: "catch-up",
        question:
          "Messages carry no sequence number. Two members post at the same moment from different connection servers. What do the other members see?",
        options: [
          {
            correct: false,
            text: "The same order everywhere, because pub/sub keeps messages in order.",
            wrongIdea: "Messages arrive in order without a sequence number.",
          },
          { correct: true, text: "Possibly different orders on different screens" },
          {
            correct: false,
            text: "The order in which they were typed",
            wrongIdea: "Messages arrive in order without a sequence number.",
          },
          {
            correct: false,
            text: "The same order everywhere, because the network delivers in order.",
            wrongIdea: "Messages arrive in order without a sequence number.",
          },
        ],
      },
      {
        id: "missed-count",
        subskill: "catch-up",
        question:
          "A phone reconnects and says the last message it saw was 4,170. The conversation is now at 4,183. How many messages should the server send before the live ones?",
        options: [
          {
            correct: false,
            text: "0, because the connection resumes where it left off",
            wrongIdea: "A WebSocket connection survives a server restart.",
          },
          { correct: true, text: "13" },
          { correct: false, text: "14", wrongIdea: "Sends message 4,170 again." },
          {
            correct: false,
            text: "4,183",
            wrongIdea: "Resends the whole history instead of what was missed.",
          },
        ],
      },
      {
        id: "deploy-drops",
        subskill: "connection-servers",
        question:
          "A connection server holding 50,000 WebSockets is restarted for a deploy. What happens to those connections?",
        options: [
          {
            correct: false,
            text: "They move to another server with the process.",
            wrongIdea: "A WebSocket connection survives a server restart.",
          },
          {
            correct: true,
            text: "They all drop, and the clients must reconnect, each after a random wait.",
          },
          {
            correct: false,
            text: "They pause and carry on when the server is back.",
            wrongIdea: "A WebSocket connection survives a server restart.",
          },
          {
            correct: false,
            text: "The load balancer keeps them open and replays them.",
            wrongIdea: "A balancer cannot keep a connection whose server process has exited.",
          },
        ],
      },
      {
        id: "new-servers-idle",
        subskill: "connection-servers",
        question:
          "After 8 connection servers are added to 24 busy ones, the new servers stay nearly empty for hours. Why?",
        options: [
          {
            correct: true,
            text: "Existing connections never move, and round robin gives the new servers only their share of new connections.",
          },
          {
            correct: false,
            text: "Any server can serve any client, so load should already be even; the new ones are broken.",
            wrongIdea:
              "Any server can deliver to a client without knowing which server holds the connection.",
          },
          {
            correct: false,
            text: "New servers cannot subscribe to pub/sub channels until they restart.",
            wrongIdea: "Invents a limit; subscribing is a normal call.",
          },
          {
            correct: false,
            text: "Clients prefer older servers because their certificates are cached.",
            wrongIdea: "Blames the client for a placement choice the balancer made.",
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
            wrongIdea: "Makes the cost of every event grow with the audience.",
          },
          {
            correct: true,
            text: "One publish on the event's channel, and each server copies it to its own viewers",
          },
          {
            correct: false,
            text: "The commenter's server writes it straight to all 2 million sockets.",
            wrongIdea:
              "Any server can deliver to a client without knowing which server holds the connection.",
          },
          {
            correct: false,
            text: "Store it, and have every viewer poll every 100 ms.",
            wrongIdea: "Twenty million requests a second to save a fraction of a second.",
          },
        ],
      },
      {
        id: "reaction-flood",
        subskill: "big-audience",
        question:
          "Viewers send 5,000 reactions a second to a stream with 1 million viewers. What should each viewer receive?",
        options: [
          {
            correct: false,
            text: "Every reaction, pushed as it arrives",
            wrongIdea: "Ignores that the cost is reactions times viewers.",
          },
          { correct: true, text: "A total per kind of reaction, about once a second" },
          {
            correct: false,
            text: "Every reaction, in a strict global order",
            wrongIdea: "Pays for an order nobody can read at 5,000 a second.",
          },
          {
            correct: false,
            text: "Nothing: reactions should only be counted at the end",
            wrongIdea: "Drops the live feature instead of shaping it.",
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
            asks: "Where missed messages are kept, and for how long.",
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
            asks: "The things the system stores.",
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
            asks: "The components and the calls between them, including the connection servers and how events reach them.",
            subskills: ["routing", "connection-servers"],
          },
          {
            id: "data-flow",
            label: "Data flow",
            asks: "Numbered steps for one event from sender to every recipient, and for a reconnect.",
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
          "What happens to viewers when a connection server restarts.",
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
          "A two-way connection such as a WebSocket held by many connection servers, and a way to reach the server that holds a recipient, such as pub/sub or a registry.",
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
          "Design live comments for video streams: viewers post comments, and everyone watching a stream sees new comments within a couple of seconds, including streams with millions of viewers.",
        judgeLooksFor: [
          "Requirements: viewers can post a comment and see new ones within a couple of seconds, with numbers such as viewers on the largest stream and comments a second.",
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
