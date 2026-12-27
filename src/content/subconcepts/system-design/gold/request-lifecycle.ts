// SD-G1.1 Request Lifecycle and Transport, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Entry =
  | { kind: "action"; lane: string; text: string; time: number }
  | { kind: "message"; from: string; to: string; text: string; lost: boolean; time: number };
type Var = { name: string; value: string | number };

const act = (time: number, lane: string, text: string): Entry => ({
  kind: "action",
  lane,
  text,
  time,
});
const msg = (time: number, from: string, to: string, text: string, lost = false): Entry => ({
  kind: "message",
  from,
  to,
  text,
  lost,
  time,
});

/** Client, DNS resolver and server on a time axis in milliseconds. */
function pageLoad(timeline: Entry[], client: Var[]) {
  return {
    type: "lanes" as const,
    lanes: [
      { id: "client", label: "Client", vars: client },
      { id: "resolver", label: "DNS resolver", vars: [] },
      { id: "server", label: "Server", vars: [] },
    ],
    timeUnit: "ms" as const,
    timeline,
  };
}

// Preset A: a first visit to maps.example. The resolver is 12 ms away there and back, the
// server 70 ms. Times are when each message is sent.
const firstVisit: Entry[] = [
  msg(0, "client", "resolver", "Application (DNS over UDP): where is maps.example?"),
  msg(6, "resolver", "client", "Application (DNS): maps.example is 192.0.2.44"),
  msg(12, "client", "server", "Transport (TCP): SYN"),
  msg(47, "server", "client", "Transport (TCP): SYN-ACK"),
  msg(82, "client", "server", "Transport (TCP): ACK"),
  msg(82, "client", "server", "TLS: ClientHello, with a key share"),
  msg(117, "server", "client", "TLS: ServerHello, certificate, Finished"),
  msg(152, "client", "server", "TLS: Finished"),
  msg(152, "client", "server", "Application (HTTP), encrypted: GET /"),
  msg(187, "server", "client", "Application (HTTP), encrypted: 200 OK, first bytes of HTML"),
  act(222, "client", "The first byte of the page arrives"),
];
const trips = (n: number): Var[] => [{ name: "round trips finished", value: n }];

// The switch of preset A: a repeat visit an hour later with the address still cached.
const repeatVisit: Entry[] = [
  act(0, "client", "The address of maps.example is still in the cache"),
  msg(0, "client", "server", "Transport (TCP): SYN"),
  msg(35, "server", "client", "Transport (TCP): SYN-ACK"),
  msg(70, "client", "server", "Transport (TCP): ACK"),
  msg(70, "client", "server", "TLS: ClientHello, with a key share"),
  msg(105, "server", "client", "TLS: ServerHello, certificate, Finished"),
  msg(140, "client", "server", "TLS: Finished"),
  msg(140, "client", "server", "Application (HTTP), encrypted: GET /"),
  msg(175, "server", "client", "Application (HTTP), encrypted: 200 OK, first bytes of HTML"),
  act(210, "client", "The first byte of the page arrives"),
];

/** Sender and receiver of preset B, with what the receiver has handed to the browser. */
function stream(timeline: Entry[], delivered: string, held: string) {
  return {
    type: "lanes" as const,
    lanes: [
      {
        id: "client",
        label: "Client",
        vars: [
          { name: "handed to the browser", value: delivered },
          { name: "held back", value: held },
        ],
      },
      { id: "server", label: "Server", vars: [{ name: "resend timer", value: "250 ms" }] },
    ],
    timeUnit: "ms" as const,
    timeline,
  };
}

// Preset B: the server sends a response in four TCP segments, 35 ms each way, and segment 2 is
// lost. This sender resends a segment only when its 250 ms timer runs out.
const tcpLoss: Entry[] = [
  msg(0, "server", "client", "Transport (TCP): segment 1"),
  msg(1, "server", "client", "Transport (TCP): segment 2", true),
  msg(2, "server", "client", "Transport (TCP): segment 3"),
  msg(3, "server", "client", "Transport (TCP): segment 4"),
  msg(35, "client", "server", "Transport (TCP): ACK, next expected 2"),
  msg(37, "client", "server", "Transport (TCP): ACK, next expected 2"),
  msg(38, "client", "server", "Transport (TCP): ACK, next expected 2"),
  act(251, "server", "The timer for segment 2 runs out"),
  msg(251, "server", "client", "Transport (TCP): segment 2, resent"),
  msg(286, "client", "server", "Transport (TCP): ACK, next expected 5"),
];

// The switch of preset B: the same four messages sent as UDP datagrams.
const udpLoss: Entry[] = [
  msg(0, "server", "client", "Transport (UDP): datagram 1"),
  msg(1, "server", "client", "Transport (UDP): datagram 2", true),
  msg(2, "server", "client", "Transport (UDP): datagram 3"),
  msg(3, "server", "client", "Transport (UDP): datagram 4"),
  act(35, "client", "Datagram 1 arrives and goes straight to the program"),
  act(37, "client", "Datagram 3 arrives and goes straight to the program"),
  act(38, "client", "Datagram 4 arrives and goes straight to the program"),
];

export default {
  id: "system-design.networking-fundamentals.request-lifecycle",
  code: "SD-G1.1",
  track: "system-design",
  tier: "gold",
  subtier: 1,
  pattern: "Networking Fundamentals",
  name: "Request Lifecycle and Transport",
  summary:
    "Follow one request from a typed address to the first byte of the response: the DNS lookup, the TCP connection, the TLS handshake and the HTTP exchange, what each layer adds, the round trips it costs, and when UDP fits better than TCP.",
  buildsOn: [],
  followedBy: [
    "system-design.networking-fundamentals.http-semantics",
    "system-design.communication-styles.protocol-choice",
    "system-design.processes-and-threads.processes-versus-threads",
    "system-design.scaling-a-service.load-balancing",
  ],

  triggers: [
    "what happens when a user opens the page",
    "resolve the hostname",
    "must arrive, and in order",
    "can tolerate loss",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Opening a page is a chain of steps, each waiting for the one before. The browser looks up the host name's IP address with DNS, opens a TCP connection to it, sets up encryption with a TLS handshake, then sends the HTTP request and reads the response. Lookups are cached.",
      },
      {
        kind: "text",
        text: "Each layer wraps what it is given in a header of its own. The application layer holds the message itself, such as a file sent to a printer. The transport layer adds ports, which name the program at each end, and for TCP the numbers that keep bytes in order. The network layer adds IP addresses, which routers read.",
      },
      {
        kind: "text",
        text: "A round trip is a message out and its answer back. Count the round trips before the first byte of a response, multiply by the time each takes, and you have most of a short request's wait. Which of them a second request can avoid is yours to work out.",
      },
      {
        kind: "text",
        text: "TCP gives two programs a connection in which every byte arrives, once, in the order it was written. It pays with a handshake first and with waiting when something is lost.",
      },
      {
        kind: "text",
        text: "UDP sends each datagram on its own, with no connection and no resend. Choose it when a late packet is worth less than a missing one, as with live radio.",
      },
    ],
    links: [
      {
        title: "Networking Essentials for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials",
        note: "the sections on networking layers and transport layer protocols",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "request-steps",
        title: "Steps of a request",
        statement:
          "List the steps of one request in order: DNS lookup, TCP connection, TLS handshake, HTTP request, HTTP response.",
        opening:
          '"A user types the address of a cookery site they have never visited and presses Enter. Take me from the key press to the first byte of the page."',
        level4:
          '"First the browser needs an IP address, so it checks its cache and then asks a DNS resolver, which may walk the root, top-level and authoritative servers if it has no cached answer. With the address it opens a TCP connection: SYN, SYN-ACK, ACK. Encryption cannot start before that, because the TLS messages travel inside the connection, so the TLS handshake comes next, where the server proves its name with a certificate and both sides agree keys. Only then does the encrypted GET go out, and the response comes back on the same connection. On this first visit that is one round trip to the resolver and three to the server with TLS 1.3. The edge case is a stale DNS answer after a move: the lookup succeeds and the connection then fails. HTTP/3 is the alternative that shortens this, because QUIC sets up the connection and the encryption in one round trip."',
        belowLevel4:
          "The player puts TLS before TCP, leaves out DNS, or cannot say why each step must wait for the one before.",
        followUps: [
          {
            when: "The player puts the TLS handshake before the TCP connection.",
            ask: '"The TLS ClientHello is a message. What carries it to the server?"',
          },
        ],
      },
      {
        id: "layers",
        title: "What each layer adds",
        statement: "Say what the application, transport and network layers each add.",
        opening:
          '"A mail client hands a message to the network on its way to a mail server. What does each layer wrap around it, and who reads each wrapper?"',
        level4:
          '"The application layer is the message itself in the mail protocol\'s own format, with its commands and headers, read only by the mail server program. The transport layer adds a header with source and destination ports, so the right program at each end gets it, and with TCP also sequence and acknowledgement numbers, so bytes can be put back in order and losses noticed. The network layer adds an IP header with the source and destination addresses and a hop limit, and that is the only part a router in the middle reads to choose the next hop. On the way up at the far end each layer strips its own header. So routing needs only the IP header, and the mail server program never sees one. Each wrapper costs bytes: at least 20 for TCP and 20 for IPv4, which is why a tiny packet is mostly header."',
        belowLevel4:
          "The player mixes up ports and addresses, or says routers read the application message.",
      },
      {
        id: "round-trips",
        title: "Counting round trips",
        statement:
          "Count the round trips before the first byte of the response and say which ones a second request avoids.",
        opening:
          '"The server is 130 ms away there and back, and the resolver 15 ms. How long until the first byte on a first visit with TLS 1.2, and what does the next page on the same connection cost?"',
        level4:
          '"One round trip to the resolver, 15 ms, then four to the server: one for the TCP handshake, two for TLS 1.2, and one for the request and the first byte back. That is 15 plus 520, so 535 ms before any processing time. The next page on the same open connection skips the lookup and both handshakes, so it costs one round trip, 130 ms. A new connection later, with the address still cached, would pay the three handshake round trips again but not the lookup, so with the request that is 520 ms. TLS 1.3 saves one of those round trips, and HTTP/3 folds the TCP and TLS handshakes into one, which matters most on a long distance like this one."',
        belowLevel4:
          "The player counts only the HTTP request, or adds a DNS lookup to every request.",
      },
      {
        id: "tcp",
        title: "TCP's promise and price",
        statement: "State what TCP guarantees and what those guarantees cost.",
        opening:
          '"A share-price service streams updates to traders over TCP. What does TCP promise them, and what can that promise cost them?"',
        level4:
          '"TCP promises that every byte arrives, once, in the order it was sent, or that the connection reports a failure. It does that with sequence numbers, acknowledgements and resending, plus flow control so a slow reader is not flooded and congestion control so the sender slows down when the network is full. It promises nothing about when. The cost here is head-of-line blocking: if one segment is lost, every update behind it waits for the resend, even though those later updates already arrived, so a trader can see a burst of stale prices at once. There is also a handshake before the first byte, and TCP keeps no message boundaries, so the program has to frame its own updates. If only the newest price matters, UDP with a sequence number per update would drop the stale one instead of waiting for it."',
        belowLevel4:
          "The player says TCP guarantees fast or timely delivery, or cannot name a cost beyond the handshake.",
        followUps: [
          {
            when: "The player says TCP delivers data within a set time.",
            ask: '"A segment is lost and its resend is lost too. When does the data behind it reach the trader?"',
          },
        ],
      },
      {
        id: "udp",
        title: "UDP and the choice",
        statement: "State what UDP offers, and choose a transport from a requirement.",
        opening:
          '"A smart doorbell streams live video to a phone. Which transport would you choose, and what happens when a packet is lost?"',
        level4:
          '"UDP. It gives each datagram ports and a checksum and nothing more: no connection, no resend, no order and no slowing down for congestion. For live video that is the point. A lost packet is a small glitch in one frame, and asking for it again would deliver it after the moment had passed while everything behind it waited. The application carries a sequence number and a timestamp in each packet, so it can spot gaps, put packets in order and drop late ones, and it can send extra recovery data or ask for a fresh key frame. The edge case is the doorbell\'s recorded clips: those must arrive whole, so I would upload them over TCP. UDP is not TCP with the slow parts removed; anything reliable on top of it the application has to build, as QUIC does."',
        belowLevel4:
          'The player chooses by habit ("video means UDP") without the requirement, or thinks UDP still resends lost data.',
      },
    ],
  },

  drills: [
    {
      id: "page-load-order",
      type: "trace",
      title: "Eight shuffled steps of a page load",
      subskills: ["request-steps"],
      prompt: [
        "A browser loads `https://tickets.example/` for the first time. Nothing is cached, and the page is served over TLS 1.3.",
        "The eight steps below are shuffled. Give each its position, the protocol it belongs to, and why it cannot come earlier.",
      ],
      table: {
        promptLabel: "Step (shuffled)",
        columns: [
          {
            id: "position",
            label: "Position",
            marking: "choice",
            options: ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"],
          },
          {
            id: "protocol",
            label: "Protocol",
            marking: "choice",
            options: ["DNS", "TCP", "TLS", "HTTP"],
          },
          { id: "why", label: "Why not earlier", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The browser sends `GET /`, encrypted",
            cells: {
              position: "7th",
              protocol: "HTTP",
              why: "The request needs the open connection and the agreed keys.",
            },
          },
          {
            prompt: "The browser sends SYN to 203.0.113.9 on port 443",
            cells: {
              position: "3rd",
              protocol: "TCP",
              why: "It needs the IP address, which only the DNS answer gives.",
            },
          },
          {
            prompt: "The browser asks a resolver for the address of `tickets.example`",
            cells: {
              position: "1st",
              protocol: "DNS",
              why: "Nothing else can start without an address to send to.",
            },
          },
          {
            prompt: "The server sends `200 OK` with the first bytes of the HTML",
            cells: {
              position: "8th",
              protocol: "HTTP",
              why: "It answers the request, so the request must have arrived.",
            },
          },
          {
            prompt: "The browser sends a ClientHello listing the ciphers it supports",
            cells: {
              position: "5th",
              protocol: "TLS",
              why: "TLS messages travel inside the TCP connection, so the connection must be open.",
            },
          },
          {
            prompt: "The resolver answers with 203.0.113.9",
            cells: {
              position: "2nd",
              protocol: "DNS",
              why: "It answers the lookup.",
            },
          },
          {
            prompt: "The server sends its certificate, and the browser checks it",
            cells: {
              position: "6th",
              protocol: "TLS",
              why: "It answers the ClientHello.",
            },
          },
          {
            prompt: "The server answers SYN-ACK, and the browser replies ACK",
            cells: {
              position: "4th",
              protocol: "TCP",
              why: "It answers the SYN.",
            },
          },
        ],
      },
    },
    {
      id: "lost-segment",
      type: "trace",
      title: "One lost segment and its resend",
      subskills: ["tcp"],
      prompt: [
        "A server sends five TCP segments, numbered 1 to 5, to a browser.",
        "The receiver acknowledges cumulatively: each ACK names the next segment it is waiting for. It hands bytes to the browser only in order, and holds back anything that arrives after a gap. This sender resends a segment only when that segment's 200 ms timer runs out.",
        "For each event, give the ACK the receiver sends, what it hands to the browser, and what it is holding back afterwards.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "ack", label: "ACK sent", marking: "exact" },
          { id: "handed", label: "Handed to the browser", marking: "judged" },
          { id: "held", label: "Held back", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Segment 1 arrives",
            cells: { ack: "ACK 2", handed: "Segment 1", held: "Nothing" },
            calc: { ack: "1 + 1" },
          },
          {
            prompt: "Segment 2 arrives",
            cells: { ack: "ACK 3", handed: "Segment 2", held: "Nothing" },
            calc: { ack: "2 + 1" },
          },
          {
            prompt: "Segment 3 is lost on the way",
            cells: { ack: "None", handed: "Nothing", held: "Nothing" },
          },
          {
            prompt: "Segment 4 arrives",
            cells: {
              ack: "ACK 3",
              handed: "Nothing, because segment 3 is still missing",
              held: "Segment 4",
            },
            calc: { ack: "2 + 1" },
          },
          {
            prompt: "Segment 5 arrives",
            cells: {
              ack: "ACK 3",
              handed: "Nothing",
              held: "Segments 4 and 5",
            },
            calc: { ack: "2 + 1" },
          },
          {
            prompt: "The timer for segment 3 runs out, the sender resends it, and it arrives",
            cells: {
              ack: "ACK 6",
              handed: "Segments 3, 4 and 5, in that order",
              held: "Nothing",
            },
            calc: { ack: "5 + 1" },
          },
        ],
      },
    },
    {
      id: "dns-or-down",
      type: "predict",
      title: "DNS failed, or the server is down",
      subskills: ["request-steps"],
      prompt: [
        "A user opens `https://garden.example/`. For each fault, say which step fails first and what the user sees.",
        "No firewall drops packets on the way, so a machine that is on answers whatever reaches it.",
      ],
      table: {
        promptLabel: "Fault",
        columns: [
          {
            id: "step",
            label: "Step that fails",
            marking: "choice",
            options: ["DNS lookup", "TCP connection", "TLS handshake", "HTTP response"],
          },
          { id: "sees", label: "What the user sees", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The user mistyped the name, and no DNS record exists for it",
            cells: {
              step: "DNS lookup",
              sees: "At once, an error that the server's address could not be found. No packet ever reaches a web server.",
            },
          },
          {
            prompt: "The name resolves, but the machine at that address is switched off",
            cells: {
              step: "TCP connection",
              sees: "The SYN gets no answer, so the browser waits for some seconds and then reports a timeout.",
            },
          },
          {
            prompt: "The machine is on, but no program is listening on port 443",
            cells: {
              step: "TCP connection",
              sees: 'An error at once, "connection refused": the machine answers the SYN with a reset.',
            },
          },
          {
            prompt: "The site's certificate expired yesterday",
            cells: {
              step: "TLS handshake",
              sees: "A security warning from the browser. The connection opened, but no HTTP request was sent.",
            },
          },
          {
            prompt: "The web server is running, but its code crashes on this page",
            cells: {
              step: "HTTP response",
              sees: "An error page with a 5xx status code. Every earlier step worked.",
            },
          },
          {
            prompt:
              "The site moved to a new machine, the resolver still holds the old address in its cache, and the old machine is switched off",
            cells: {
              step: "TCP connection",
              sees: "The lookup succeeds with the stale address, then the connection times out. It mends itself once the cached record expires.",
            },
          },
        ],
      },
    },
    {
      id: "round-trips",
      type: "predict",
      title: "Round trips before the first byte",
      subskills: ["round-trips"],
      prompt: [
        "The server is 50 ms away there and back, and the DNS resolver 20 ms. A DNS lookup costs one round trip to the resolver, or none when the browser has the address cached.",
        "A TCP handshake costs one round trip, TLS 1.3 one more, and TLS 1.2 two more. HTTP/3 runs over QUIC, which sets up the connection and its encryption together in one round trip. The request costs one round trip to the first byte. Ignore the time the server spends working.",
        "Count the round trips, including the one to the resolver, give the time to the first byte, and name what was skipped.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          { id: "trips", label: "Round trips", marking: "exact" },
          { id: "ms", label: "Time to first byte (ms)", marking: "exact" },
          { id: "skipped", label: "Skipped", marking: "judged" },
        ],
        rows: [
          {
            prompt: "First visit over HTTPS with TLS 1.3, nothing cached",
            cells: { trips: "4", ms: "170", skipped: "Nothing." },
            calc: { trips: "1 + 1 + 1 + 1", ms: "20 + 3 * 50" },
          },
          {
            prompt: "First visit over HTTPS with TLS 1.2, nothing cached",
            cells: { trips: "5", ms: "220", skipped: "Nothing. TLS 1.2 costs a round trip more." },
            calc: { trips: "1 + 1 + 2 + 1", ms: "20 + 4 * 50" },
          },
          {
            prompt: "A second request on the same open TLS 1.3 connection",
            cells: {
              trips: "1",
              ms: "50",
              skipped: "The lookup and both handshakes. The connection and its keys are reused.",
            },
            calc: { trips: "1", ms: "1 * 50" },
          },
          {
            prompt:
              "A new TLS 1.3 connection five minutes later, with the address still cached in the browser",
            cells: {
              trips: "3",
              ms: "150",
              skipped: "Only the lookup. A new connection pays both handshakes again.",
            },
            calc: { trips: "1 + 1 + 1", ms: "3 * 50" },
          },
          {
            prompt: "A new plain HTTP connection, with the address cached",
            cells: {
              trips: "2",
              ms: "100",
              skipped: "The lookup, and there is no TLS handshake at all.",
            },
            calc: { trips: "1 + 1", ms: "2 * 50" },
          },
          {
            prompt: "First visit over HTTP/3, nothing cached",
            cells: {
              trips: "3",
              ms: "120",
              skipped:
                "Nothing, but QUIC does the work of the TCP and TLS handshakes in one round trip.",
            },
            calc: { trips: "1 + 1 + 1", ms: "20 + 2 * 50" },
          },
        ],
      },
    },
    {
      id: "wrap-a-message",
      type: "predict",
      title: "Bytes added by each layer",
      subskills: ["layers"],
      prompt: [
        "Assume the smallest headers: 20 bytes for TCP, 8 for UDP and 20 for IPv4. Ignore the link layer.",
        "For each message, give its size once the transport layer has wrapped it, its size once the network layer has wrapped that, and what the new headers say.",
      ],
      table: {
        promptLabel: "Message",
        columns: [
          { id: "segment", label: "After transport (bytes)", marking: "exact" },
          { id: "packet", label: "After network (bytes)", marking: "exact" },
          { id: "says", label: "What the headers say", marking: "judged" },
        ],
        rows: [
          {
            prompt: "An HTTP request of 400 bytes, sent in one TCP segment",
            cells: {
              segment: "420",
              packet: "440",
              says: "TCP adds the two ports and the sequence and acknowledgement numbers. IP adds the two addresses and a hop limit.",
            },
            calc: { segment: "400 + 20", packet: "400 + 20 + 20" },
          },
          {
            prompt: "A DNS query of 36 bytes over UDP",
            cells: {
              segment: "44",
              packet: "64",
              says: "UDP adds only the ports, a length and a checksum. IP adds the addresses.",
            },
            calc: { segment: "36 + 8", packet: "36 + 8 + 20" },
          },
          {
            prompt: "A TCP acknowledgement that carries no data",
            cells: {
              segment: "20",
              packet: "40",
              says: "Every byte is header. An acknowledgement is pure overhead.",
            },
            calc: { segment: "0 + 20", packet: "0 + 20 + 20" },
          },
          {
            prompt: "A game update of 90 bytes over UDP",
            cells: {
              segment: "98",
              packet: "118",
              says: "The same UDP and IP headers as the DNS query. Small messages pay a large share in headers.",
            },
            calc: { segment: "90 + 8", packet: "90 + 8 + 20" },
          },
        ],
      },
    },
    {
      id: "headers-by-layer",
      type: "predict",
      title: "Which layer wrote this field",
      subskills: ["layers"],
      prompt: [
        "A browser sends one HTTPS request. Each row is a field somewhere in the packet that leaves the laptop.",
        "Say which layer added it and who reads it.",
      ],
      table: {
        promptLabel: "Field",
        columns: [
          {
            id: "layer",
            label: "Layer",
            marking: "choice",
            options: ["Application", "Transport", "Network"],
          },
          { id: "reader", label: "Who reads it, and why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`Host: shop.example`",
            cells: {
              layer: "Application",
              reader: "The web server, to pick which site on the machine the request is for.",
            },
          },
          {
            prompt: "Destination port 443",
            cells: {
              layer: "Transport",
              reader:
                "The server's operating system, to hand the data to the program listening on 443.",
            },
          },
          {
            prompt: "Sequence number",
            cells: {
              layer: "Transport",
              reader: "The receiving TCP, to put bytes in order and notice a gap.",
            },
          },
          {
            prompt: "Destination IP address",
            cells: {
              layer: "Network",
              reader: "Every router on the way, to choose the next hop.",
            },
          },
          {
            prompt: "Time to live, a hop count",
            cells: {
              layer: "Network",
              reader:
                "Each router lowers it and drops the packet at zero, so a routing loop cannot keep it forever.",
            },
          },
          {
            prompt: "`Cookie: theme=dark`",
            cells: {
              layer: "Application",
              reader: "The web application, which reads it as part of the request.",
            },
          },
          {
            prompt: "Source port 52114",
            cells: {
              layer: "Transport",
              reader: "The laptop, to match the reply to the browser tab's connection.",
            },
          },
          {
            prompt: "`Content-Type: application/json`",
            cells: {
              layer: "Application",
              reader: "The web application, to know how to read the body.",
            },
          },
        ],
      },
    },
    {
      id: "tcp-promises",
      type: "predict",
      title: "What TCP promises",
      subskills: ["tcp"],
      prompt: ["Say whether each statement about a TCP connection is true, and why."],
      table: {
        promptLabel: "Statement",
        columns: [
          { id: "true", label: "True", marking: "choice", options: ["True", "False"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Every byte the sender writes arrives, unless the connection breaks.",
            cells: {
              true: "True",
              why: "Lost segments are noticed from the acknowledgements and resent.",
            },
          },
          {
            prompt: "The bytes are read in the order they were written.",
            cells: {
              true: "True",
              why: "Sequence numbers let the receiver put segments back in order before handing them on.",
            },
          },
          {
            prompt: "The data arrives within a fixed time limit.",
            cells: {
              true: "False",
              why: "TCP promises that data arrives, not when. A resend, or a resend of a resend, can take far longer than usual.",
            },
          },
          {
            prompt: "Two writes of 300 bytes are read as two separate messages of 300 bytes.",
            cells: {
              true: "False",
              why: "TCP is a stream of bytes with no message boundaries. The reader may get all 600 at once, or other splits, so the program must frame its own messages.",
            },
            calc: { why: "300 + 300" },
          },
          {
            prompt: "An acknowledgement means the receiving program has handled the data.",
            cells: {
              true: "False",
              why: "It means the receiving machine's TCP has the bytes. The program may not have read them yet, or may crash before it does.",
            },
          },
          {
            prompt: "When the network is congested, TCP slows the sender down.",
            cells: {
              true: "True",
              why: "Congestion control shrinks how much may be in flight when losses suggest the network is full.",
            },
          },
          {
            prompt: "A lost segment holds up bytes behind it that have already arrived.",
            cells: {
              true: "True",
              why: "In-order delivery means nothing after the gap is handed on until the gap is filled. This is head-of-line blocking.",
            },
          },
        ],
      },
    },
    {
      id: "loss-by-transport",
      type: "predict",
      title: "Loss and reordering under each transport",
      subskills: ["tcp", "udp"],
      prompt: [
        "A sender sends six messages, numbered 1 to 6, over a network that loses or reorders one of them.",
        "For each case, say what the receiving program reads, in order, and who repairs the problem.",
      ],
      table: {
        promptLabel: "Case",
        columns: [
          { id: "reads", label: "What the program reads", marking: "judged" },
          {
            id: "repairs",
            label: "Who repairs it",
            marking: "choice",
            options: ["TCP", "Nobody", "The application"],
          },
        ],
        rows: [
          {
            prompt: "TCP, and message 4 is lost once",
            cells: {
              reads:
                "1, 2 and 3, then a pause until 4 is resent, then 4, 5 and 6. 5 and 6 wait even though they arrived.",
              repairs: "TCP",
            },
          },
          {
            prompt: "UDP, and message 4 is lost",
            cells: {
              reads: "1, 2, 3, 5 and 6. Message 4 never arrives, and nothing reports it.",
              repairs: "Nobody",
            },
          },
          {
            prompt: "TCP, and message 3 arrives after message 5",
            cells: {
              reads: "1 to 6 in order. 4 and 5 are held back until 3 arrives.",
              repairs: "TCP",
            },
          },
          {
            prompt: "UDP, and message 3 arrives after message 5",
            cells: {
              reads: "1, 2, 4, 5, 3 and 6, in the order they arrived.",
              repairs: "Nobody",
            },
          },
          {
            prompt:
              "UDP, message 3 arrives after message 5, and the program puts a number in each message and keeps only the newest",
            cells: {
              reads:
                "1, 2, 4, 5 and 6. When 3 arrives it is older than 5, so the program drops it.",
              repairs: "The application",
            },
          },
        ],
      },
    },
    {
      id: "pick-transport",
      type: "implement",
      title: "A transport for six workloads",
      subskills: ["udp", "tcp"],
      prompt: [
        "Choose TCP or raw UDP for each workload, and give the requirement that decided it.",
      ],
      answer: {
        promptLabel: "Workload",
        columns: [
          { id: "transport", label: "Transport", marking: "choice", options: ["TCP", "UDP"] },
          { id: "reason", label: "Reason", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A phone backs up its photos to the cloud overnight",
            cells: {
              transport: "TCP",
              reason:
                "Every byte must arrive, and nobody is waiting, so a resend costs nothing that matters.",
            },
          },
          {
            prompt:
              "A drone sends its altitude 20 times a second to a ground screen that shows only the latest value",
            cells: {
              transport: "UDP",
              reason:
                "A lost reading is replaced 50 ms later, and waiting for a resend would only show an older one.",
            },
            calc: { reason: "1000 / 20" },
          },
          {
            prompt: "Two people talk live through a walkie-talkie app",
            cells: {
              transport: "UDP",
              reason: "Late speech is useless. A short gap is better than a growing delay.",
            },
          },
          {
            prompt: "A chat app delivers typed messages",
            cells: {
              transport: "TCP",
              reason: "Every message must arrive, and in order, or the conversation reads wrongly.",
            },
          },
          {
            prompt:
              "A film player keeps 30 seconds of a recorded film buffered ahead of the viewer",
            cells: {
              transport: "TCP",
              reason: "Every byte is needed, and the buffer hides the time a resend takes.",
            },
          },
          {
            prompt: "A shared document editor sends each edit to the other editors",
            cells: {
              transport: "TCP",
              reason: "Edits must all arrive and be applied in order, or the copies drift apart.",
            },
          },
        ],
      },
      markingNotes: [
        'The film row is the trap: "video means UDP" fails it. A recorded film is streamed over TCP because the buffer absorbs delay.',
        "For the film or the editor, a player who chose UDP and names QUIC earns the reason mark only, for saying that QUIC rebuilds reliable, ordered delivery on top of UDP.",
        "For the drone, TCP earns the reason mark only if the player names the cost: a lost reading delays every newer one behind it.",
      ],
    },
    {
      id: "symptom-to-layer",
      type: "trigger",
      title: "Seven symptoms, which layer",
      subskills: ["layers"],
      prompt: [
        "Each symptom is shown without a label.",
        "Name the layer or step where the fault shows itself, and the words that decided it.",
      ],
      statements: [
        {
          text: "The office laptops cannot resolve the hostname of the payroll site, but typing its IP address loads the page.",
          answer: "Application layer: the DNS lookup",
          subconcept: "system-design.networking-fundamentals.request-lifecycle",
          why: "The address works and the name does not, so the fault is in turning the name into an address.",
        },
        {
          text: "Every byte of the nightly export must arrive, and in order, and it does, but now and then the transfer stalls for a second before carrying on.",
          answer: "Transport layer: TCP resending a lost segment",
          subconcept: "system-design.networking-fundamentals.request-lifecycle",
          why: "Nothing is missing and nothing is out of order, yet there are pauses: that is loss repaired by resending, with later bytes held back.",
        },
        {
          text: "The intercom can tolerate loss, and on a bad line the voice drops out for a moment and comes back in the present, with the missing words gone.",
          answer: "Transport layer: UDP, which does not resend",
          subconcept: "system-design.networking-fundamentals.request-lifecycle",
          why: "Words are skipped rather than delayed, so nothing asked for them again.",
        },
        {
          text: "From the Leeds office nothing comes back when a user opens the page, though it works from home, and a trace shows the packets going no further than the second router.",
          answer: "Network layer: routing",
          subconcept: "system-design.networking-fundamentals.request-lifecycle",
          why: "Packets die at a router on one path, so the fault is in how packets are passed along, not in either end.",
        },
        {
          text: "Every step of the page load works, and the browser shows the site's own page saying the item cannot be found, with status code 404.",
          answer: "Application layer: the HTTP response itself",
          subconcept: "system-design.networking-fundamentals.http-semantics",
          why: "The network delivered a full answer. What the status code means is SD-G1.3.",
        },
        {
          text: "Users who logged in are asked to log in again on every page they open.",
          answer: "Not a network fault: how HTTP keeps a user logged in",
          subconcept: "system-design.networking-fundamentals.http-semantics",
          why: "Every page loads, so transport works. Carrying the login from request to request is SD-G1.3.",
        },
        {
          text: "Since the ticket sale was announced, the site has had more traffic than one server can take: every page still loads, but each one takes eight seconds.",
          answer: "Not a network fault: one server's capacity",
          subconcept: "system-design.scaling-a-service.load-balancing",
          why: "Every step of the page load works, only slowly, because one machine is doing all the work. Spreading it over several is SD-P2.2.",
        },
      ],
    },
    {
      id: "name-it",
      type: "trigger",
      title: "Seven unlabelled requirements",
      subskills: ["request-steps", "udp"],
      prompt: [
        "Each requirement is shown without a label.",
        "Name what it calls for, and the words that decided it.",
      ],
      statements: [
        {
          text: "Walk me through what happens when a user opens the page at weather.example on a new phone.",
          answer:
            "The request lifecycle: DNS lookup, TCP connection, TLS handshake, HTTP request and response",
          subconcept: "system-design.networking-fundamentals.request-lifecycle",
          why: '"What happens when a user opens the page" asks for the steps in order.',
        },
        {
          text: "Before the app can call its API for the first time, it has to resolve the hostname `api.parcels.example`.",
          answer: "A DNS lookup",
          subconcept: "system-design.networking-fundamentals.request-lifecycle",
          why: '"Resolve the hostname" is the name-to-address step, and the answer can then be cached.',
        },
        {
          text: "Ledger entries sent between two banks must arrive, and in order.",
          answer: "TCP",
          subconcept: "system-design.networking-fundamentals.request-lifecycle",
          why: '"Must arrive, and in order" is exactly what TCP guarantees.',
        },
        {
          text: "The heart monitor's feed to the nurses' screen can tolerate loss, but each reading should be as fresh as possible.",
          answer: "UDP",
          subconcept: "system-design.networking-fundamentals.request-lifecycle",
          why: '"Can tolerate loss" with freshness first: a resend would only deliver an older reading.',
        },
        {
          text: "Fans must see the score change live on every open page.",
          answer: "Server push, such as server-sent events",
          subconcept: "system-design.communication-styles.protocol-choice",
          why: '"Live" is about who speaks first, which SD-P3.1 covers. The transport underneath is still TCP.',
        },
        {
          text: "In the board game, moves travel in both directions, several times a second.",
          answer: "A two-way channel, such as WebSockets",
          subconcept: "system-design.communication-styles.protocol-choice",
          why: '"Both directions" picks an application protocol, which SD-P3.1 covers.',
        },
        {
          text: "The team wants the API to be stateless, so that any server can answer any request.",
          answer: "Stateless HTTP requests",
          subconcept: "system-design.networking-fundamentals.http-semantics",
          why: '"Stateless" is about what each request carries, which SD-G1.3 covers.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "lanes", type: "lanes" }],
    presets: [
      {
        id: "A",
        label: "A first visit to maps.example",
        steps: [
          {
            caption: "The user presses Enter. Nothing is cached.",
            views: [pageLoad([], trips(0))],
          },
          {
            caption: "The browser asks the resolver for the address.",
            ask: {
              kind: "choice",
              prompt: "Which transport carries this DNS query?",
              options: ["TCP", "UDP"],
              answer: "UDP",
            },
            views: [pageLoad(firstVisit.slice(0, 1), trips(0))],
          },
          {
            caption: "The resolver answers with the IP address: one round trip, 12 ms.",
            views: [pageLoad(firstVisit.slice(0, 2), trips(1))],
          },
          {
            caption: "The browser opens a TCP connection with a SYN.",
            views: [pageLoad(firstVisit.slice(0, 3), trips(1))],
          },
          {
            caption: "The server answers SYN-ACK.",
            views: [pageLoad(firstVisit.slice(0, 4), trips(2))],
          },
          {
            caption: "The browser completes the handshake with an ACK.",
            ask: {
              kind: "value",
              prompt: "Can the browser send the GET now?",
              answer: "Not yet. The page is HTTPS, so the TLS handshake comes first.",
            },
            views: [pageLoad(firstVisit.slice(0, 5), trips(2))],
          },
          {
            caption: "In the same moment it starts TLS with a ClientHello.",
            views: [pageLoad(firstVisit.slice(0, 6), trips(2))],
          },
          {
            caption: "The server proves its name with a certificate and agrees keys.",
            views: [pageLoad(firstVisit.slice(0, 7), trips(3))],
          },
          {
            caption: "The browser finishes its side of the handshake.",
            views: [pageLoad(firstVisit.slice(0, 8), trips(3))],
          },
          {
            caption: "The encrypted GET goes out on the same connection.",
            ask: {
              kind: "value",
              prompt: "How many round trips will be finished when the first byte arrives?",
              answer: "Four: one to the resolver and three to the server.",
            },
            views: [pageLoad(firstVisit.slice(0, 9), trips(3))],
          },
          {
            caption: "The server sends the first bytes of the HTML.",
            views: [pageLoad(firstVisit.slice(0, 10), trips(4))],
          },
          {
            caption:
              "The first byte arrives at 222 ms: 12 ms for the lookup and three 70 ms round trips.",
            views: [pageLoad(firstVisit, trips(4))],
          },
        ],
        switches: [
          {
            id: "repeat-visit",
            label: "Come back an hour later, with the address still cached",
            steps: [
              {
                caption: "The browser still has the address, so there is no lookup.",
                views: [pageLoad(repeatVisit.slice(0, 1), trips(0))],
              },
              {
                caption: "A new connection starts with a SYN.",
                views: [pageLoad(repeatVisit.slice(0, 2), trips(0))],
              },
              {
                caption: "The server answers SYN-ACK.",
                views: [pageLoad(repeatVisit.slice(0, 3), trips(1))],
              },
              {
                caption: "The browser sends its ACK.",
                views: [pageLoad(repeatVisit.slice(0, 4), trips(1))],
              },
              {
                caption: "TLS starts again, because the old connection is gone.",
                views: [pageLoad(repeatVisit.slice(0, 5), trips(1))],
              },
              {
                caption: "The server answers with its certificate.",
                views: [pageLoad(repeatVisit.slice(0, 6), trips(2))],
              },
              {
                caption: "The browser finishes the handshake.",
                views: [pageLoad(repeatVisit.slice(0, 7), trips(2))],
              },
              {
                caption: "The GET goes out.",
                views: [pageLoad(repeatVisit.slice(0, 8), trips(2))],
              },
              {
                caption: "The server sends the first bytes.",
                views: [pageLoad(repeatVisit.slice(0, 9), trips(3))],
              },
              {
                caption: "The first byte arrives at 210 ms: only the 12 ms lookup was saved.",
                views: [pageLoad(repeatVisit, trips(3))],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "A response in four TCP segments, one lost",
        steps: [
          {
            caption: "The server is about to send its response in four segments.",
            views: [stream([], "nothing", "nothing")],
          },
          {
            caption: "Segment 1 goes out.",
            views: [stream(tcpLoss.slice(0, 1), "nothing", "nothing")],
          },
          {
            caption: "Segment 2 is lost on the way.",
            views: [stream(tcpLoss.slice(0, 2), "nothing", "nothing")],
          },
          {
            caption: "Segment 3 goes out.",
            views: [stream(tcpLoss.slice(0, 3), "nothing", "nothing")],
          },
          {
            caption: "Segment 4 goes out.",
            views: [stream(tcpLoss.slice(0, 4), "nothing", "nothing")],
          },
          {
            caption: "Segment 1 arrives, is handed on, and is acknowledged.",
            views: [stream(tcpLoss.slice(0, 5), "segment 1", "nothing")],
          },
          {
            caption: "Segment 3 arrives after a gap, so it is held back.",
            ask: {
              kind: "value",
              prompt: "Which segment does this ACK say the client is waiting for?",
              answer: "Segment 2, still.",
            },
            views: [stream(tcpLoss.slice(0, 6), "segment 1", "segment 3")],
          },
          {
            caption: "Segment 4 is held back too, and the ACK repeats.",
            views: [stream(tcpLoss.slice(0, 7), "segment 1", "segments 3 and 4")],
          },
          {
            caption: "Segment 2's timer runs out on the server.",
            views: [stream(tcpLoss.slice(0, 8), "segment 1", "segments 3 and 4")],
          },
          {
            caption: "The server resends segment 2.",
            ask: {
              kind: "value",
              prompt: "What will the client hand to the browser when it arrives?",
              answer: "Segments 2, 3 and 4, in order.",
            },
            views: [stream(tcpLoss.slice(0, 9), "segment 1", "segments 3 and 4")],
          },
          {
            caption: "The gap is filled: all four are handed on in order, 286 ms after the start.",
            views: [stream(tcpLoss, "segments 1 to 4", "nothing")],
          },
        ],
        switches: [
          {
            id: "udp",
            label: "Send the same four messages over UDP",
            steps: [
              {
                caption: "The server is about to send four datagrams.",
                views: [stream([], "nothing", "nothing")],
              },
              {
                caption: "Datagram 1 goes out.",
                views: [stream(udpLoss.slice(0, 1), "nothing", "nothing")],
              },
              {
                caption: "Datagram 2 is lost on the way.",
                views: [stream(udpLoss.slice(0, 2), "nothing", "nothing")],
              },
              {
                caption: "Datagram 3 goes out.",
                views: [stream(udpLoss.slice(0, 3), "nothing", "nothing")],
              },
              {
                caption: "Datagram 4 goes out.",
                views: [stream(udpLoss.slice(0, 4), "nothing", "nothing")],
              },
              {
                caption: "Datagram 1 arrives and is handed on at once.",
                views: [stream(udpLoss.slice(0, 5), "datagram 1", "nothing")],
              },
              {
                caption: "Datagram 3 arrives and is handed on at once, with no wait for 2.",
                ask: {
                  kind: "value",
                  prompt: "Will datagram 2 ever arrive?",
                  answer: "No. Nothing acknowledges datagrams, so nothing resends them.",
                },
                views: [stream(udpLoss.slice(0, 6), "datagrams 1 and 3", "nothing")],
              },
              {
                caption: "Datagram 4 arrives: the program has 1, 3 and 4 by 38 ms, and 2 is gone.",
                views: [stream(udpLoss, "datagrams 1, 3 and 4", "nothing")],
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
        id: "first-request-order",
        subskill: "request-steps",
        question:
          "In which order does a browser work through its first HTTPS request to a new site?",
        options: [
          {
            correct: false,
            text: "DNS lookup, TLS handshake, TCP connection, HTTP request, HTTP response",
            wrongIdea: "The TLS handshake comes before the TCP connection.",
          },
          {
            correct: true,
            text: "DNS lookup, TCP connection, TLS handshake, HTTP request, HTTP response",
          },
          {
            correct: false,
            text: "TCP connection, DNS lookup, TLS handshake, HTTP request, HTTP response",
            wrongIdea: "A connection can be opened before the address is known.",
          },
          {
            correct: false,
            text: "TLS handshake, DNS lookup, TCP connection, HTTP request, HTTP response",
            wrongIdea: "The TLS handshake comes before the TCP connection.",
          },
        ],
      },
      {
        id: "why-tls-second",
        subskill: "request-steps",
        question: "Why does the TLS handshake come after the TCP connection?",
        options: [
          {
            correct: true,
            text: "TLS messages travel over the TCP connection, so the connection must exist first.",
          },
          {
            correct: false,
            text: "It does not: TLS comes first, so that the TCP handshake is encrypted.",
            wrongIdea: "The TLS handshake comes before the TCP connection.",
          },
          {
            correct: false,
            text: "TLS needs a fresh DNS answer, which arrives during the TCP handshake.",
            wrongIdea: "DNS is consulted on every request.",
          },
          {
            correct: false,
            text: "It is only a convention; either order works.",
            wrongIdea: "The TLS handshake can come before the TCP connection.",
          },
        ],
      },
      {
        id: "port-picks-program",
        subskill: "layers",
        question:
          "Which layer's header carries the number that picks the program on the receiving machine?",
        options: [
          {
            correct: false,
            text: "The network layer's",
            wrongIdea: "The IP address picks the program, when it only picks the machine.",
          },
          { correct: true, text: "The transport layer's" },
          {
            correct: false,
            text: "The application layer's",
            wrongIdea: "The message must be read before the machine knows which program wants it.",
          },
          {
            correct: false,
            text: "None: the operating system guesses from the message",
            wrongIdea: "Delivery to a program needs no header field.",
          },
        ],
      },
      {
        id: "router-reads",
        subskill: "layers",
        question:
          "A router halfway between a laptop and a server passes on one packet. What does it read to choose the next hop?",
        options: [
          {
            correct: false,
            text: "The destination port",
            wrongIdea: "Routers read transport headers to route.",
          },
          {
            correct: false,
            text: "The `Host` header of the HTTP request",
            wrongIdea: "Routers read the application message.",
          },
          { correct: true, text: "The destination IP address" },
          {
            correct: false,
            text: "The TCP sequence number",
            wrongIdea: "Routers read transport headers to route.",
          },
        ],
      },
      {
        id: "cached-first-byte",
        subskill: "round-trips",
        question:
          "The server is 80 ms away there and back, the address is already cached, and the page uses TLS 1.3 on a new connection. How long until the first byte, ignoring server work?",
        options: [
          {
            correct: false,
            text: "320 ms",
            wrongIdea: "DNS is consulted on every request.",
          },
          { correct: true, text: "240 ms" },
          {
            correct: false,
            text: "160 ms",
            wrongIdea: "A new connection does not need the TLS handshake again.",
          },
          {
            correct: false,
            text: "80 ms",
            wrongIdea: "Only the HTTP request costs a round trip.",
          },
        ],
      },
      {
        id: "repeat-visit-skips",
        subskill: "round-trips",
        question:
          "A user returns to a site the next morning. The browser opens a new connection, and the DNS answer is still cached. Which round trips are skipped?",
        options: [
          { correct: true, text: "Only the DNS lookup" },
          {
            correct: false,
            text: "None, because every request starts with a DNS lookup",
            wrongIdea: "DNS is consulted on every request.",
          },
          {
            correct: false,
            text: "The TCP and TLS handshakes, because the server remembers the browser",
            wrongIdea: "A new connection can reuse an old connection's handshakes.",
          },
          {
            correct: false,
            text: "Everything except the HTTP request",
            wrongIdea: "The connection from yesterday is still open.",
          },
        ],
      },
      {
        id: "tcp-guarantee",
        subskill: "tcp",
        question: "What does TCP guarantee?",
        options: [
          {
            correct: false,
            text: "Every byte arrives within a fixed time.",
            wrongIdea: "TCP guarantees when data arrives and not only that it arrives.",
          },
          {
            correct: true,
            text: "Every byte arrives once and in order, or the connection reports a failure.",
          },
          {
            correct: false,
            text: "Each write arrives as one separate message.",
            wrongIdea: "TCP keeps message boundaries.",
          },
          {
            correct: false,
            text: "The receiving program has processed every byte that was acknowledged.",
            wrongIdea: "An acknowledgement comes from the program, not from TCP.",
          },
        ],
      },
      {
        id: "tcp-cost-live",
        subskill: "tcp",
        question:
          "A live video call runs over TCP and one packet is lost. What does TCP's guarantee cost the call?",
        options: [
          {
            correct: false,
            text: "Nothing, because TCP delivers every packet on time.",
            wrongIdea: "TCP guarantees when data arrives and not only that it arrives.",
          },
          {
            correct: true,
            text: "Everything behind the lost packet waits for its resend, so the picture freezes and then catches up.",
          },
          {
            correct: false,
            text: "The lost packet is skipped and the call carries on.",
            wrongIdea: "TCP drops lost data the way UDP does.",
          },
          {
            correct: false,
            text: "The resend is guaranteed to arrive within one round trip, so the delay is too small to notice.",
            wrongIdea: "TCP guarantees when data arrives and not only that it arrives.",
          },
        ],
      },
      {
        id: "udp-offers",
        subskill: "udp",
        question: "Which statement describes UDP?",
        options: [
          {
            correct: false,
            text: "It is TCP with the handshake removed, so it delivers everything in order, only faster.",
            wrongIdea: "UDP is TCP with the slow parts removed.",
          },
          {
            correct: true,
            text: "It sends each datagram on its own, with no connection, no resend and no ordering. The application decides what to do about loss.",
          },
          {
            correct: false,
            text: "It still resends lost data, but skips the acknowledgements.",
            wrongIdea: "UDP is TCP with the slow parts removed.",
          },
          {
            correct: false,
            text: "It encrypts each datagram by default.",
            wrongIdea: "Encryption belongs to the transport.",
          },
        ],
      },
      {
        id: "udp-workload",
        subskill: "udp",
        question: "Which workload suits UDP best?",
        options: [
          {
            correct: false,
            text: "Uploading a signed contract, because UDP is the faster transport",
            wrongIdea: "UDP is TCP with the slow parts removed.",
          },
          { correct: true, text: "Live voice, where a late packet is worth nothing" },
          {
            correct: false,
            text: "A bank transfer, because UDP skips the handshake",
            wrongIdea: "UDP is TCP with the slow parts removed.",
          },
          {
            correct: false,
            text: "Downloading a software update",
            wrongIdea: "Any large transfer is faster over UDP.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "round-trip-list",
        fields: [
          {
            id: "trips",
            label: "Round trips",
            asks: "Every network round trip in order, with what each one is for.",
            subskills: ["request-steps", "round-trips"],
          },
          {
            id: "repeat",
            label: "Skipped on a repeat visit",
            asks: "Which round trips a repeat visit can skip, and what makes each skip possible.",
            subskills: ["round-trips"],
          },
          {
            id: "total",
            label: "Total",
            asks: "The count before the first byte, and the time for latencies you state.",
            subskills: ["round-trips"],
          },
        ],
      },
      {
        id: "transport-choice",
        fields: [
          {
            id: "choices",
            label: "Choice per workload",
            asks: "One line per workload: TCP or UDP, and one sentence why.",
            subskills: ["udp", "tcp"],
          },
          {
            id: "on-loss",
            label: "On a lost packet",
            asks: "What happens to each workload when a packet is lost.",
            subskills: ["tcp", "udp"],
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
            subskills: ["udp", "tcp"],
          },
          {
            id: "example",
            label: "Example",
            asks: "A concrete case, with numbers where you can.",
            subskills: ["udp", "tcp"],
          },
          {
            id: "trade-off",
            label: "Trade-off",
            asks: "What the alternative would give, and what it would cost.",
            subskills: ["udp", "tcp"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "profile-page",
        form: "round-trip-list",
        prompt:
          "List every network round trip in loading a profile page, and mark the ones that can be skipped on a repeat visit.",
        judgeLooksFor: [
          "The DNS lookup, then the TCP handshake, then the TLS handshake, then the request for the page, in that order.",
          "The requests the page makes afterwards, such as its data and images, on the same connection where possible.",
          "On a repeat visit, the lookup is skipped while the answer is cached, and the handshakes are skipped only if the connection is still open.",
          "A total with stated latencies, such as one resolver round trip plus three to the server for TLS 1.3.",
        ],
      },
      {
        id: "five-workloads",
        form: "transport-choice",
        prompt:
          "Choose the transport for a file download, game position updates, a DNS lookup, a video call and a payment API, with one sentence each.",
        judgeLooksFor: [
          "TCP for the file download, because every byte is needed.",
          "UDP for game position updates, because a newer update replaces a lost one.",
          "UDP for a DNS lookup, because it is one small question and answer, with the client asking again if no answer comes, and TCP for large answers.",
          "UDP for the video call, because late media is useless.",
          "TCP for the payment API, because every byte must arrive and in order, under HTTPS.",
        ],
      },
      {
        id: "video-call-loss",
        form: "explanation",
        prompt:
          "Describe what a video call does about a lost packet, and why it does not ask for it again.",
        judgeLooksFor: [
          "It notices the gap from the sequence numbers it puts in each packet.",
          "It hides the loss: it repeats or blends the last audio, or shows a frame with a small flaw, and may ask for a fresh key frame.",
          "Asking again would deliver the packet after it should have been played, and would hold up newer packets.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Walk me through the round trips before the first byte, and which of them your design avoids on the second request."',
    '"Which transport did you choose, and what happens when a packet is lost?"',
    '"What does a router in the middle see of your request?"',
    '"Where would a stale DNS answer show up in your design?"',
  ],
} satisfies SubconceptInput;
