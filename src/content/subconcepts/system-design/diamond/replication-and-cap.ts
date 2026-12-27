// SD-D2.2 Replication and CAP, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Hop = { from: string; to: string; text: string; lost?: boolean };
type Var = { name: string; value: string | number };
type Entry =
  | { kind: "action"; lane: string; text: string; time: number }
  | { kind: "message"; from: string; to: string; text: string; lost: boolean; time: number };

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

function store(id: string, label: string, name: string, key: string, value: string | number) {
  return {
    id,
    label,
    kind: "store" as const,
    data: [{ kind: "dict" as const, name, entries: [[key, value]] as [string, string | number][] }],
  };
}

// Preset A: a café's menu on a leader and two followers. F2 is in another region, 150 ms away.

/** The café system, with the soup of the day held by the leader, F1 and F2. */
function cafe(copies: [string, string, string], request: Hop | null) {
  return {
    type: "system" as const,
    components: [
      { id: "owner", label: "Café owner", kind: "client" as const },
      store("leader", "Leader", "menu", "soup", copies[0]),
      store("f1", "Follower F1, same zone", "menu", "soup", copies[1]),
      store("f2", "Follower F2, other region", "menu", "soup", copies[2]),
      { id: "customer", label: "Customer", kind: "client" as const },
    ],
    links: [
      { from: "owner", to: "leader" },
      { from: "leader", to: "f1" },
      { from: "leader", to: "f2" },
      { from: "customer", to: "f2" },
    ],
    request,
  };
}

function cafeLanes(mode: string, timeline: Entry[]) {
  return {
    type: "lanes" as const,
    lanes: [
      { id: "owner", label: "Café owner", vars: [] },
      { id: "leader", label: "Leader", vars: [{ name: "replication", value: mode }] },
      { id: "f1", label: "F1", vars: [{ name: "one-way delay", value: "1 ms" }] },
      { id: "f2", label: "F2", vars: [{ name: "one-way delay", value: "150 ms" }] },
      { id: "customer", label: "Customer", vars: [] },
    ],
    timeUnit: "ms" as const,
    timeline,
  };
}

const asyncTimeline: Entry[] = [
  msg(0, "owner", "leader", "SET soup = tomato"),
  act(1, "leader", "Commits soup = tomato"),
  msg(1, "leader", "owner", "OK"),
  msg(1, "leader", "f1", "soup = tomato"),
  msg(1, "leader", "f2", "soup = tomato"),
  msg(40, "customer", "f2", "GET soup"),
  msg(40, "f2", "customer", "leek"),
  act(151, "f2", "Applies soup = tomato"),
  msg(230, "customer", "f2", "GET soup"),
  msg(230, "f2", "customer", "tomato"),
];

const asyncAt = (n: number) => cafeLanes("asynchronous", asyncTimeline.slice(0, n));

const syncTimeline: Entry[] = [
  msg(0, "owner", "leader", "SET soup = tomato"),
  act(1, "leader", "Commits soup = tomato, then waits for both followers"),
  msg(1, "leader", "f1", "soup = tomato"),
  msg(1, "leader", "f2", "soup = tomato"),
  msg(2, "f1", "leader", "Applied"),
  msg(40, "customer", "f2", "GET soup"),
  msg(40, "f2", "customer", "leek"),
  act(151, "f2", "Applies soup = tomato"),
  msg(151, "f2", "leader", "Applied"),
  msg(301, "leader", "owner", "OK"),
  msg(320, "customer", "f2", "GET soup"),
  msg(320, "f2", "customer", "tomato"),
];

const syncAt = (n: number) => cafeLanes("synchronous to both", syncTimeline.slice(0, n));

// Preset B: a lamp shop with the leader and F1 in East and F2 in West. The link between the
// regions fails at t = 0 s and returns at t = 60 s.

/** The shop system. `linked` is false while the link between East and West is cut. */
function shop(copies: [number, number, number], linked: boolean, request: Hop | null) {
  return {
    type: "system" as const,
    components: [
      { id: "buyer", label: "East buyer", kind: "client" as const },
      store("leader", "Leader, East", "stock", "lamp", copies[0]),
      store("f1", "Follower F1, East", "stock", "lamp", copies[1]),
      store("f2", "Follower F2, West", "stock", "lamp", copies[2]),
      { id: "shopper", label: "West shopper", kind: "client" as const },
    ],
    links: [
      { from: "buyer", to: "leader" },
      { from: "leader", to: "f1" },
      ...(linked ? [{ from: "leader", to: "f2" }] : []),
      { from: "shopper", to: "f2" },
    ],
    request,
  };
}

function shopLanes(f2: Var[], timeline: Entry[]) {
  return {
    type: "lanes" as const,
    lanes: [
      { id: "buyer", label: "East buyer", vars: [] },
      { id: "leader", label: "Leader", vars: [] },
      { id: "f1", label: "F1", vars: [] },
      { id: "f2", label: "F2", vars: f2 },
      { id: "shopper", label: "West shopper", vars: [] },
    ],
    timeUnit: "s" as const,
    timeline,
  };
}

const partitionStart: Entry[] = [
  act(0, "f2", "Loses its link to the leader"),
  msg(5, "buyer", "leader", "Buy one lamp"),
  act(5, "leader", "Commits lamp = 2"),
  msg(5, "leader", "f1", "lamp = 2"),
  msg(5, "leader", "f2", "lamp = 2", true),
  msg(5, "leader", "buyer", "OK, order placed"),
];

const refuseTimeline: Entry[] = [
  ...partitionStart,
  msg(20, "shopper", "f2", "GET lamp stock"),
  msg(20, "f2", "shopper", "503: cannot confirm the latest stock"),
  msg(25, "shopper", "f2", "Buy one lamp"),
  msg(25, "f2", "shopper", "503: try again later"),
  act(60, "f2", "Its link to the leader returns"),
  msg(60, "leader", "f2", "lamp = 2"),
];

function refuseAt(n: number) {
  const link = n >= 1 && n < 11 ? "cut" : "up";
  return shopLanes(
    [
      { name: "link to leader", value: link },
      { name: "mode", value: "consistency" },
    ],
    refuseTimeline.slice(0, n),
  );
}

const serveTimeline: Entry[] = [
  ...partitionStart,
  msg(20, "shopper", "f2", "GET lamp stock"),
  msg(20, "f2", "shopper", "3 in stock"),
  msg(25, "shopper", "f2", "Buy one lamp"),
  act(25, "f2", "Queues the order to pass on later"),
  msg(25, "f2", "shopper", "OK, order placed"),
  act(60, "f2", "Its link to the leader returns"),
  msg(60, "f2", "leader", "Queued order: buy one lamp"),
  act(60, "leader", "Commits lamp = 1"),
  msg(60, "leader", "f1", "lamp = 1"),
  msg(60, "leader", "f2", "lamp = 1"),
];

function serveAt(n: number) {
  const link = n >= 1 && n < 12 ? "cut" : "up";
  const queued = n >= 10 && n < 13 ? 1 : 0;
  return shopLanes(
    [
      { name: "link to leader", value: link },
      { name: "mode", value: "availability" },
      { name: "queued orders", value: queued },
    ],
    serveTimeline.slice(0, n),
  );
}

export default {
  id: "system-design.core-concepts.replication-and-cap",
  code: "SD-D2.2",
  track: "system-design",
  tier: "diamond",
  subtier: 2,
  pattern: "Core Concepts",
  name: "Replication and CAP",
  summary:
    "Keep copies of the data on several machines so that it survives a failure and reads spread out, then decide, feature by feature, what each copy does when the network splits them: refuse, or answer with what it has.",
  buildsOn: [
    "system-design.relational-data.transactions-and-acid",
    "system-design.scaling-a-service.load-balancing",
    "system-design.core-concepts.caching",
  ],
  followedBy: ["system-design.technology-deep-dives.core-databases-in-depth"],

  triggers: [
    "must stay up during a failure",
    "read your own writes",
    "a stale read is acceptable",
    "strongly consistent",
    "across regions",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Replication keeps copies of the same data on several machines. Usually one leader takes every write and records it in a log, and each follower replays that log and serves reads. A recipe site with a follower in each of two other zones survives losing a machine and spreads reads over three.",
      },
      {
        kind: "text",
        text: "With synchronous replication the leader waits for a follower to confirm a write before telling the client it worked. With asynchronous replication it replies first and ships the write afterwards. Which followers, if any, deserve to be synchronous is worth reasoning through.",
      },
      {
        kind: "text",
        text: "Replication lag is the delay between the leader committing a write and a follower applying it. Usually it is milliseconds, but a busy or distant follower can fall seconds behind.",
      },
      {
        kind: "text",
        text: "A network partition cuts replicas off from each other while they keep running. A cut-off replica must either refuse what it cannot confirm, keeping consistency, or answer from its own copy, keeping availability. That is the choice the CAP theorem names, and it is made per feature: a forum can keep showing threads while refusing password changes.",
      },
      {
        kind: "text",
        text: "Between strong consistency, where every read sees the latest write, and eventual consistency, where copies agree once writes stop, sit read-your-writes, monotonic reads, causal consistency and bounded staleness. Matching them to features is yours to work out.",
      },
    ],
    links: [
      {
        title: "CAP Theorem for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/cap-theorem",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "leader-follower",
        title: "Leader and followers",
        statement: "Describe leader and follower replication, synchronous and asynchronous.",
        opening:
          '"A gaming leaderboard runs on one leader and four followers. Walk me through a score update, and tell me what changes if one follower is made synchronous."',
        level4:
          '"The score goes to the leader, which commits it to its log and, with asynchronous replication, answers the player at once; each follower applies the change a little later, and reads can go to any of the five machines. If I make one follower synchronous, the leader answers only after that follower confirms, so an acknowledged score survives the leader dying, because I can promote that follower. The cost is that follower\'s round trip on every write, and if it stalls, writes stall too unless the leader falls back to asynchronous. I would make a nearby follower synchronous and leave the distant ones asynchronous. Making all four synchronous makes every write as slow as the slowest follower and stops writes whenever any one of them is unreachable."',
        belowLevel4:
          "The player says followers take writes too, or cannot say what an acknowledgement promises under each mode.",
        followUps: [
          {
            when: "The player makes every follower synchronous.",
            ask: '"One follower\'s data centre goes offline. What happens to the next write?"',
          },
        ],
      },
      {
        id: "lag",
        title: "Replication lag",
        statement: "Explain replication lag and what a reader of a follower can see.",
        opening:
          '"A follower is 700 ms behind. A user changes their avatar, and the next page load, 200 ms later, reads from that follower. What do they see, and what else can readers of that follower see?"',
        level4:
          '"They see the old avatar, because the change reaches that follower about half a second after the page load. That breaks read-your-writes. Every reader of that follower sees the database as it was 700 ms ago, which is fine for most pages. Two more traps: a user whose reads land on different followers can watch data go backwards, and lag is not fixed. A burst of writes, a long query on the follower or a slow link can stretch it to seconds or minutes, so I would watch it and stop sending reads to a follower that falls too far behind. For the avatar I would send that user\'s reads to the leader for a short time after they write."',
        belowLevel4:
          "The player assumes followers are current, or treats lag as a small fixed number.",
      },
      {
        id: "partition",
        title: "The partition choice",
        statement:
          "State the choice a network partition forces: refuse requests or serve possibly stale data.",
        opening:
          '"Your service runs in Dublin and Tokyo, and the link between them drops for five minutes. Users on both sides keep sending requests. What must each side do?"',
        level4:
          '"Each side must choose, for every request it cannot confirm with the other side. It can refuse with an error, which keeps consistency: nobody reads stale data, and the two sides never accept conflicting writes. Or it can answer from its own copy and take writes locally, which keeps availability, at the price of stale reads and of writes that may conflict when the link returns and must then be merged. There is no third option while the link is down. Usually the side that holds the leader carries on as normal, so the choice bites on the side that is cut off. Without a partition there is no such choice, only the everyday trade between speed and freshness."',
        belowLevel4:
          "The player describes a design that stays consistent and available during the partition, or treats partitions as something a good network prevents.",
        followUps: [
          {
            when: "The player says both sides keep serving fresh data.",
            ask: '"A user in Tokyo changes an address, and a user in Dublin reads it a second later. Where did Dublin get the new address?"',
          },
        ],
      },
      {
        id: "per-feature",
        title: "Choice per feature",
        statement: "Choose consistency or availability per feature and give the business reason.",
        opening:
          '"A food-delivery app has a menu, a basket, payment and order tracking. Which of these need consistency during a partition, and which should stay available?"',
        level4:
          '"The menu and order tracking stay available: a menu a few minutes old or a courier dot a few seconds behind costs little, while an error page loses the order. Payment needs consistency: charging a card twice, or taking an order for a restaurant that has just closed, costs money and trust, so I would rather show an error and let the user try again. The basket sits between. Only its owner writes it, so I keep it available and give that user read-your-writes. The product does not make one choice; each feature makes its own, by weighing what a wrong answer costs the business against what an error costs."',
        belowLevel4:
          "The player picks one answer for the whole app, or chooses without saying what a stale or refused answer costs.",
      },
      {
        id: "levels",
        title: "Consistency levels",
        statement: "Name the levels between strong and eventual consistency.",
        opening:
          '"Strong and eventual are the two ends. Name the levels in between, and give me a feature that needs each."',
        level4:
          '"Read-your-writes: after I post, I see my post, which a profile edit needs. Monotonic reads: I never see data go backwards, which a live score needs when reads hit different followers. Causal: an answer never appears before the question it answers, which comment threads need. Bounded staleness: data is never more than a set time old, such as a price feed allowed to lag by a few seconds. Each is cheaper than strong consistency because it constrains only some readers or some orderings, so most can still be served by followers. I keep strong for things like claiming a unique username, and eventual for counters such as views."',
        belowLevel4:
          "The player knows only strong and eventual, or cannot tie a level to a feature.",
      },
    ],
  },

  drills: [
    {
      id: "lagging-follower",
      type: "trace",
      title: "Reads from two lagging followers",
      subskills: ["lag"],
      prompt: [
        "A profile service has a leader and two followers, F1 and F2, with asynchronous replication. F1 applies each write 100 ms after the leader commits it. F2 shares its disk with a backup job and applies each write 2,000 ms after the leader commits it.",
        "At the start, every copy says member 58's display name is Moss. At t = 0 ms the leader commits a change to Moss Rivera, and at t = 2,500 ms it commits a change to Mo Rivera.",
        "For each read, give the name returned, whether it is the newest name, and how long until that copy catches up.",
      ],
      table: {
        promptLabel: "Read",
        columns: [
          { id: "name", label: "Name returned", marking: "exact" },
          { id: "newest", label: "Newest?", marking: "choice", options: ["Yes", "No"] },
          { id: "catches-up", label: "Catches up", marking: "judged" },
        ],
        rows: [
          {
            prompt: "t = 50 ms, from F1",
            cells: {
              name: "Moss",
              newest: "No",
              "catches-up": "In 50 ms, when F1 applies the change at 100 ms.",
            },
            calc: { "catches-up": "100 - 50" },
          },
          {
            prompt: "t = 150 ms, from F1",
            cells: { name: "Moss Rivera", newest: "Yes", "catches-up": "It is current." },
          },
          {
            prompt: "t = 400 ms, from F2",
            cells: {
              name: "Moss",
              newest: "No",
              "catches-up": "In 1,600 ms, when F2 applies the change at 2,000 ms.",
            },
            calc: { "catches-up": "2000 - 400" },
          },
          {
            prompt: "t = 400 ms, from the leader",
            cells: {
              name: "Moss Rivera",
              newest: "Yes",
              "catches-up": "The leader is always current.",
            },
          },
          {
            prompt: "t = 2,600 ms, from F2",
            cells: {
              name: "Moss Rivera",
              newest: "No",
              "catches-up":
                "In 1,900 ms. The second change, committed at 2,500 ms, reaches F2 at 4,500 ms.",
            },
            calc: { "catches-up": ["2500 + 2000", "2500 + 2000 - 2600"] },
          },
          {
            prompt: "t = 2,650 ms, from F1",
            cells: {
              name: "Mo Rivera",
              newest: "Yes",
              "catches-up": "It is current: F1 applied the second change at 2,600 ms.",
            },
            calc: { "catches-up": "2500 + 100" },
          },
          {
            prompt:
              "Member 58 reloads her profile twice. The first read reaches F1 at t = 2,700 ms, the second reaches F2 at t = 2,750 ms. Give both names as `first, then second`, and say whether the second is the newest.",
            cells: {
              name: "Mo Rivera, then Moss Rivera",
              newest: "No",
              "catches-up":
                "Her own name goes backwards between two reloads, because the reads hit copies with different lag. F2 shows Mo Rivera only at 4,500 ms. Sending all of one user's reads to the same copy prevents it.",
            },
            accept: { name: ["Mo Rivera then Moss Rivera"] },
            calc: { "catches-up": "2500 + 2000" },
          },
        ],
      },
    },
    {
      id: "sync-or-async",
      type: "predict",
      title: "Synchronous or asynchronous",
      subskills: ["leader-follower"],
      prompt: [
        "A leader commits each write locally in 4 ms, then sends it to both followers at once. F1 is in the same zone, and its confirmation reaches the leader 2 ms after the leader sends. F2 is in another region, and its confirmation arrives 140 ms after the leader sends.",
        "For each setup, give how long the client waits for OK, counted from when the leader receives the write, or write `Never` if writes stop. Then say whether an acknowledged write survives if the leader dies the instant it sends OK, taking with it every write no follower has confirmed. Last, say what happens to writes while F2's region is cut off.",
      ],
      table: {
        promptLabel: "Setup",
        columns: [
          { id: "ok", label: "OK after (ms)", marking: "exact" },
          {
            id: "survives",
            label: "Survives the crash",
            marking: "choice",
            options: ["Yes", "No"],
          },
          { id: "cut-off", label: "While F2 is cut off", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Asynchronous to both followers",
            cells: {
              ok: "4",
              survives: "No",
              "cut-off":
                "Writes carry on at the same speed. F2 falls behind and catches up when the link returns.",
            },
            calc: { ok: "4" },
          },
          {
            prompt: "Synchronous to F1, asynchronous to F2",
            cells: {
              ok: "6",
              survives: "Yes",
              "cut-off": "Writes carry on at 6 ms each. F2 catches up later.",
            },
            calc: { ok: "4 + 2", "cut-off": "4 + 2" },
          },
          {
            prompt: "Synchronous to both followers",
            cells: {
              ok: "144",
              survives: "Yes",
              "cut-off":
                "Every write waits for F2, which cannot answer, so writes stop until F2 returns or is taken out of the synchronous set.",
            },
            calc: { ok: "4 + 140" },
          },
          {
            prompt: "Synchronous to F2, asynchronous to F1",
            cells: {
              ok: "144",
              survives: "Yes",
              "cut-off":
                "Writes stop, as with both. This setup waits on the slow, distant follower and gains nothing over making F1 the synchronous one.",
            },
            calc: { ok: "4 + 140" },
          },
          {
            prompt: "Synchronous to F1, asynchronous to F2, and F1 has just crashed",
            cells: {
              ok: "Never",
              survives: "Yes",
              "cut-off":
                "Writes have already stopped, because nothing can confirm them. Nothing acknowledged is lost. Some databases let the leader fall back to asynchronous after a timeout, which keeps writes going but drops the guarantee.",
            },
          },
        ],
      },
    },
    {
      id: "failover",
      type: "trace",
      title: "The leader dies with writes in flight",
      subskills: ["leader-follower", "lag"],
      prompt: [
        "Paris is the leader, and Lyon and Montreal are asynchronous followers. Every write takes the next log position, and Paris acknowledges each write as soon as it has committed it locally.",
        "Paris has committed writes up to position 4,120 when its machine dies. Lyon has applied writes up to 4,118, and Montreal up to 4,109.",
        "Answer each question in order.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Which follower should become the new leader?",
            cells: {
              answer: "Lyon",
              why: "It has applied the most writes, so promoting it loses the least.",
            },
          },
          {
            prompt: "How many acknowledged writes are lost for good?",
            cells: {
              answer: "2",
              why: "Positions 4,119 and 4,120 were confirmed to their clients but reached no follower.",
            },
            calc: { answer: "4120 - 4118", why: ["4118 + 1", "4118 + 2"] },
          },
          {
            prompt: "How many writes must Montreal copy from Lyon to catch up?",
            cells: { answer: "9", why: "Positions 4,110 to 4,118." },
            calc: { answer: "4118 - 4109", why: ["4109 + 1", "4118"] },
          },
          {
            prompt:
              "Paris restarts, still holding its own writes 4,119 and 4,120. Must it keep them or discard them? Answer `Keep them` or `Discard them`.",
            cells: {
              answer: "Discard them",
              why: "Lyon has since given those positions to new writes. Paris rejoins as a follower and copies Lyon's log, so its own versions must go.",
            },
            accept: { answer: ["Discard", "Discard those writes", "Throw them away", "Drop them"] },
          },
          {
            prompt:
              "Had Lyon been a synchronous follower, how many acknowledged writes could have been lost?",
            cells: {
              answer: "0",
              why: "Paris would acknowledge a write only after Lyon confirmed it, so everything acknowledged would be on Lyon.",
            },
            accept: { answer: ["None"] },
            calc: { answer: "0" },
          },
          {
            prompt:
              "Suppose Paris was never dead, only cut off for 30 seconds, and it comes back still acting as leader after Lyon was promoted. What is the danger: stale reads, lost writes, or two leaders?",
            cells: {
              answer: "Two leaders",
              why: "Both accept writes and their logs split. The cluster must stop the old leader, for example by giving each new leader a higher term number that replicas check, so writes from an older term are refused.",
            },
            accept: { answer: ["Split brain", "Split-brain", "2 leaders"] },
          },
        ],
      },
    },
    {
      id: "lag-under-load",
      type: "predict",
      title: "A follower during a flash sale",
      subskills: ["lag"],
      prompt: [
        "A follower can apply at most 2,000 writes a second. The leader normally takes 800 writes a second, and the follower keeps up.",
        "A flash sale runs for 60 seconds, during which the leader takes 2,500 writes a second. Afterwards it takes 1,000 a second.",
        "Answer each question.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "How many writes behind is the follower when the sale ends?",
            cells: {
              answer: "30,000",
              why: "It falls 500 further behind each second, for 60 seconds.",
            },
            calc: { answer: "(2500 - 2000) * 60", why: "2500 - 2000" },
          },
          {
            prompt:
              "When the sale ends, how many seconds old is the newest write the follower shows?",
            cells: {
              answer: "12",
              why: "It has applied 120,000 of the sale's writes, and the leader had reached that point 48 seconds into the sale.",
            },
            calc: {
              answer: "60 - 2000 * 60 / 2500",
              why: ["2000 * 60", "2000 * 60 / 2500"],
            },
          },
          {
            prompt:
              "A buyer places the sale's last order just as it ends. How many seconds later does that order appear on the follower?",
            cells: {
              answer: "15",
              why: "The follower must first apply the 30,000 writes ahead of it, at 2,000 a second. Writes that arrive after the order queue behind it and do not delay it.",
            },
            calc: { answer: "(2500 - 2000) * 60 / 2000", why: "(2500 - 2000) * 60" },
          },
          {
            prompt: "How many seconds after the sale until the follower has fully caught up?",
            cells: {
              answer: "30",
              why: "New writes keep arriving at 1,000 a second, so the backlog shrinks by only 1,000 a second.",
            },
            calc: { answer: "(2500 - 2000) * 60 / (2000 - 1000)", why: "2000 - 1000" },
          },
          {
            prompt:
              "How long would catching up take if the leader stayed at 2,000 writes a second after the sale? Write `Never` if it does not catch up.",
            cells: {
              answer: "Never",
              why: "The follower applies exactly as fast as writes arrive, so the backlog of 30,000 never shrinks.",
            },
            calc: { why: "(2500 - 2000) * 60" },
          },
        ],
      },
    },
    {
      id: "partition-sides",
      type: "predict",
      title: "Two cities, one cut link",
      subskills: ["partition"],
      prompt: [
        "A note-taking service keeps three copies of every note: the leader and one follower in Frankfurt, and one follower in Singapore. Users read and write through the copy nearest them, and writes made in Singapore are normally passed on to the leader.",
        "The link between the two cities fails for ten minutes. The service runs in one of two modes.",
        "Consistency mode: only replicas that can reach the leader serve requests. A replica that cannot reach it returns an error.",
        "Availability mode: every replica serves reads from its own copy and accepts writes. When the link returns, the copies are merged, and for each note the later write wins.",
        "For each request, say whether it is served or refused, and what the user sees.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          {
            id: "outcome",
            label: "Outcome",
            marking: "choice",
            options: ["Served", "Refused"],
          },
          { id: "sees", label: "What the user sees", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Consistency mode: a Frankfurt user edits a note at minute 2.",
            cells: {
              outcome: "Served",
              sees: "The edit is saved on the leader and the Frankfurt follower. Singapore gets it when the link returns.",
            },
          },
          {
            prompt: "Consistency mode: a Singapore user opens that note at minute 3.",
            cells: {
              outcome: "Refused",
              sees: "An error. Singapore's copy may be stale, and it has no way to check.",
            },
          },
          {
            prompt: "Consistency mode: a Singapore user edits a different note at minute 4.",
            cells: {
              outcome: "Refused",
              sees: "An error. Singapore cannot reach the leader to take the write.",
            },
          },
          {
            prompt:
              "Availability mode: a Singapore user opens the note that Frankfurt edited at minute 2.",
            cells: {
              outcome: "Served",
              sees: "The note as it was before the partition, with no sign that an edit is missing.",
            },
          },
          {
            prompt:
              "Availability mode: one note's title is changed in Frankfurt at minute 5 and in Singapore at minute 7.",
            cells: {
              outcome: "Served",
              sees: "Both users are told their title was saved, and each sees their own.",
            },
          },
          {
            prompt:
              "Availability mode: the link returns at minute 10 and the copies merge. The Frankfurt user who changed that title opens the note.",
            cells: {
              outcome: "Served",
              sees: "Singapore's title, because it was written later. The Frankfurt edit is gone, though it was confirmed.",
            },
          },
          {
            prompt: "Either mode: a Frankfurt user reads a note at minute 6.",
            cells: {
              outcome: "Served",
              sees: "The latest Frankfurt version. The side that holds the leader carries on as normal.",
            },
          },
        ],
      },
    },
    {
      id: "what-was-chosen",
      type: "predict",
      title: "What each feature chose",
      subskills: ["partition", "per-feature"],
      prompt: [
        "Each report describes how one feature behaved while a region was cut off from the region that holds the leader.",
        "Say which choice the feature made, whether it was right for that feature, and why.",
      ],
      table: {
        promptLabel: "Report",
        columns: [
          {
            id: "choice",
            label: "Choice made",
            marking: "choice",
            options: ["Consistency", "Availability"],
          },
          { id: "right", label: "Right for it?", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A bank app in the cut-off region still shows balances, with a note that they may be out of date.",
            cells: {
              choice: "Availability",
              right: "Yes",
              why: "A labelled balance a few minutes old misleads no one, and an error would flood support.",
            },
          },
          {
            prompt: 'In the same app, transfers return "Try again later".',
            cells: {
              choice: "Consistency",
              right: "Yes",
              why: "A transfer checked against a stale balance could overdraw an account. One app, two choices.",
            },
          },
          {
            prompt:
              "A social app keeps showing posts in the cut-off region, with like counts a few minutes behind.",
            cells: {
              choice: "Availability",
              right: "Yes",
              why: "Old like counts cost nothing, and an empty feed loses the visit.",
            },
          },
          {
            prompt:
              "Sign-up keeps working in the cut-off region. When the link returns, two accounts have the same username.",
            cells: {
              choice: "Availability",
              right: "No",
              why: "A unique name needs one place to check. Refusing sign-ups for a few minutes costs far less than repairing duplicate accounts.",
            },
          },
          {
            prompt: "A news site in the cut-off region shows an error page for every article.",
            cells: {
              choice: "Consistency",
              right: "No",
              why: "An article a few minutes old is fine. Readers lose the whole site for no gain.",
            },
          },
          {
            prompt:
              "A print shop in the cut-off region refuses orders for a limited run of 20 prints, but still shows the gallery.",
            cells: {
              choice: "Consistency",
              right: "Yes",
              why: "Two regions selling separately could sell more prints than exist. The gallery stays available, so the shop made the choice per feature.",
            },
          },
        ],
      },
    },
    {
      id: "bike-share",
      type: "implement",
      title: "A consistency need for every feature",
      subskills: ["per-feature", "levels"],
      prompt: [
        "A bike-share app runs in two regions, and the link between them can fail.",
        "For each feature, choose what it keeps during a partition, name the consistency level it needs, and give the business reason.",
      ],
      answer: {
        promptLabel: "Feature",
        columns: [
          {
            id: "keeps",
            label: "Keeps",
            marking: "choice",
            options: ["Consistency", "Availability"],
          },
          { id: "level", label: "Level", marking: "judged" },
          { id: "reason", label: "Business reason", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Unlock a bike at a dock",
            cells: {
              keeps: "Consistency",
              level: "Strong",
              reason:
                "Only one rider may hold a bike. Two riders unlocking the same bike means a refund, a complaint and a bike nobody can track.",
            },
          },
          {
            prompt: "The map of free bikes near me",
            cells: {
              keeps: "Availability",
              level: "Bounded staleness, a few seconds",
              reason: "An old map costs a short walk. No map at all loses the ride.",
            },
          },
          {
            prompt: "My ride history",
            cells: {
              keeps: "Availability",
              level: "Read-your-writes",
              reason:
                "Only the rider reads it, and they expect the ride they just finished to be there.",
            },
          },
          {
            prompt: "Charge the wallet when a ride ends",
            cells: {
              keeps: "Consistency",
              level: "Strong",
              reason:
                "A charge taken twice, or a wallet spent below zero on both sides of a partition, costs money and trust.",
            },
          },
          {
            prompt: "The monthly distance leaderboard",
            cells: {
              keeps: "Availability",
              level: "Eventual",
              reason: "A ranking that is minutes behind harms no one.",
            },
          },
          {
            prompt: "Change my password",
            cells: {
              keeps: "Consistency",
              level: "Strong",
              reason:
                "Once changed, the old password must stop working everywhere. A stale copy that still accepts it lets an attacker in.",
            },
          },
          {
            prompt: "Replies under a report of a broken dock",
            cells: {
              keeps: "Availability",
              level: "Causal",
              reason:
                "Replies may lag, but a reply shown before the report it answers makes no sense.",
            },
          },
        ],
      },
      markingNotes: [
        "A row passes when the choice and the reason agree and the reason names what a wrong or a refused answer costs, even if the level differs.",
        "Consistency for the bike map fails the row unless the player says why an error beats an old map.",
        "Monotonic reads is accepted for the leaderboard when the player says ranks must not jump back and forth.",
        "A player who chooses one mode for the whole app fails subskill 4.",
      ],
    },
    {
      id: "name-the-level",
      type: "predict",
      title: "Which level would have prevented it",
      subskills: ["levels"],
      prompt: [
        "Each report describes something users saw. Name the weakest consistency level that would have prevented it, and one way to provide that level.",
      ],
      table: {
        promptLabel: "Report",
        columns: [
          {
            id: "level",
            label: "Level",
            marking: "choice",
            options: [
              "Read-your-writes",
              "Monotonic reads",
              "Causal",
              "Bounded staleness",
              "Strong",
              "Eventual is enough",
            ],
          },
          { id: "how", label: "One way to provide it", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A seller changes a listing's price, the page reloads, and the old price is back.",
            cells: {
              level: "Read-your-writes",
              how: "Send the seller's reads to the leader for a short time after a write, or read from a follower only once it has applied the seller's last write.",
            },
          },
          {
            prompt:
              "A fan refreshes a match page three times and sees the score 2-1, then 1-1, then 2-1.",
            cells: {
              level: "Monotonic reads",
              how: "Send each user's reads to the same follower, or have the client remember the newest log position it has seen and skip followers behind it.",
            },
          },
          {
            prompt:
              'In a group chat, the reply "Yes, eight works" appears for some members before the question it answers.',
            cells: {
              level: "Causal",
              how: "Deliver each conversation's messages in the order they were written, for example from one ordered log per conversation.",
            },
          },
          {
            prompt: "A trading dashboard may show prices up to 20 seconds old, but never older.",
            cells: {
              level: "Bounded staleness",
              how: "Stop serving reads from any follower whose lag passes 20 seconds, and send those reads elsewhere.",
            },
          },
          {
            prompt:
              "Two support agents in different offices both claim the same ticket, and both are told it is theirs.",
            cells: {
              level: "Strong",
              how: "Send every claim to the leader as one write that succeeds only if the ticket is still unclaimed.",
            },
          },
          {
            prompt: "A video's view count is a few minutes behind on some pages, and nobody minds.",
            cells: { level: "Eventual is enough", how: "Nothing to fix." },
          },
        ],
      },
    },
    {
      id: "stale-or-not",
      type: "trigger",
      title: "Eight unlabelled requirements",
      subskills: ["per-feature", "partition"],
      prompt: [
        "Each requirement is shown without a label.",
        "Say whether a stale read is tolerable, name what the requirement calls for, and give the words that decided it.",
      ],
      statements: [
        {
          text: 'The brief asks for "read your own writes": after someone changes their profile photo, the very next page they load shows the new one.',
          answer: "Not for the writer: read-your-writes",
          subconcept: "system-design.core-concepts.replication-and-cap",
          why: '"Read your own writes" is a promise to the user who wrote. Other users may still see the old photo for a moment.',
        },
        {
          text: "Two people must never both be told that the same username is free. Sign-up has to be strongly consistent.",
          answer: "No: strong consistency, refusing sign-ups during a partition",
          subconcept: "system-design.core-concepts.replication-and-cap",
          why: '"Never both" and "strongly consistent" rule out answering from a copy that may be behind.',
        },
        {
          text: "The store locator must stay up during a failure of a whole data centre, and a stale read is acceptable: a shop's opening hours change a few times a year.",
          answer: "Yes: eventual consistency, with copies in more than one place",
          subconcept: "system-design.core-concepts.replication-and-cap",
          why: '"Must stay up during a failure" needs copies elsewhere, and "a stale read is acceptable" lets them keep answering when cut off, which is choosing availability.',
        },
        {
          text: "Players across regions share one leaderboard, and a rank a few seconds old is fine.",
          answer: "Yes: eventual consistency, with copies in more than one place",
          subconcept: "system-design.core-concepts.replication-and-cap",
          why: '"Across regions" means long links that can fail, and a few seconds of staleness is allowed.',
        },
        {
          text: "The product page is read-heavy: the same data is requested again and again, and slightly stale is fine.",
          answer: "A cache",
          subconcept: "system-design.core-concepts.caching",
          why: '"Read-heavy" and "requested again and again" call for SD-D2.1 first. Followers help too, but a cache is cheaper.',
        },
        {
          text: "A refund must credit the customer and take the amount back from the seller's balance, all or nothing.",
          answer: "A transaction",
          subconcept: "system-design.relational-data.transactions-and-acid",
          why: '"All or nothing" is atomicity, SD-G4.2. Fresh reads alone do not make two updates happen together.',
        },
        {
          text: "Two fans press buy on the last item at the same moment, and only one may get it.",
          answer: "Contention control on the item",
          subconcept: "system-design.correctness-patterns.dealing-with-contention",
          why: '"The last item" and "at the same moment" are SD-M3.1. Both buyers can read one left before either writes, so a fresh read is not enough.',
        },
        {
          text: "Photo metadata has outgrown the largest database server we can rent: too much data for one machine.",
          answer: "Sharding",
          subconcept: "system-design.core-concepts.sharding",
          why: '"Too much data for one machine" is SD-D2.3. Copies of the same data do not make it smaller.',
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
        label: "One write, one lagging follower",
        steps: [
          {
            caption: "The leader and both followers say the soup of the day is leek.",
            views: [cafe(["leek", "leek", "leek"], null), asyncAt(0)],
          },
          {
            caption: "The owner sets the soup to tomato, on the leader.",
            views: [
              cafe(["leek", "leek", "leek"], {
                from: "owner",
                to: "leader",
                text: "SET soup = tomato",
              }),
              asyncAt(1),
            ],
          },
          {
            caption: "The leader commits the change.",
            views: [cafe(["tomato", "leek", "leek"], null), asyncAt(2)],
          },
          {
            caption: "The leader tells the owner it worked, without waiting for either follower.",
            ask: {
              kind: "choice",
              prompt: "How many copies hold tomato when the owner hears OK?",
              options: ["One", "Two", "Three"],
              answer: "One",
            },
            views: [
              cafe(["tomato", "leek", "leek"], { from: "leader", to: "owner", text: "OK" }),
              asyncAt(3),
            ],
          },
          {
            caption: "The change reaches F1 in the same zone, which applies it.",
            views: [
              cafe(["tomato", "tomato", "leek"], {
                from: "leader",
                to: "f1",
                text: "soup = tomato",
              }),
              asyncAt(4),
            ],
          },
          {
            caption: "The change sets off for F2, 150 ms away in another region.",
            views: [
              cafe(["tomato", "tomato", "leek"], {
                from: "leader",
                to: "f2",
                text: "soup = tomato",
              }),
              asyncAt(5),
            ],
          },
          {
            caption: "At 40 ms a customer near F2 asks for the soup of the day.",
            views: [
              cafe(["tomato", "tomato", "leek"], {
                from: "customer",
                to: "f2",
                text: "GET soup",
              }),
              asyncAt(6),
            ],
          },
          {
            caption: "F2 answers from its own copy, which is still leek.",
            ask: {
              kind: "choice",
              prompt: "What will F2 answer?",
              options: ["leek", "tomato", "An error"],
              answer: "leek",
            },
            views: [
              cafe(["tomato", "tomato", "leek"], { from: "f2", to: "customer", text: "leek" }),
              asyncAt(7),
            ],
          },
          {
            caption: "At 151 ms the change arrives and F2 applies it.",
            views: [cafe(["tomato", "tomato", "tomato"], null), asyncAt(8)],
          },
          {
            caption: "At 230 ms the customer asks again.",
            views: [
              cafe(["tomato", "tomato", "tomato"], {
                from: "customer",
                to: "f2",
                text: "GET soup",
              }),
              asyncAt(9),
            ],
          },
          {
            caption: "F2 now answers tomato: the copies have converged.",
            ask: {
              kind: "value",
              prompt: "For how long could a reader of F2 see leek after the owner's OK?",
              answer: "About 150 ms, until the change crossed to F2.",
            },
            views: [
              cafe(["tomato", "tomato", "tomato"], { from: "f2", to: "customer", text: "tomato" }),
              asyncAt(10),
            ],
          },
        ],
        switches: [
          {
            id: "synchronous",
            label: "Make replication synchronous to both followers",
            steps: [
              {
                caption: "The leader and both followers say the soup of the day is leek.",
                views: [cafe(["leek", "leek", "leek"], null), syncAt(0)],
              },
              {
                caption: "The owner sets the soup to tomato, on the leader.",
                views: [
                  cafe(["leek", "leek", "leek"], {
                    from: "owner",
                    to: "leader",
                    text: "SET soup = tomato",
                  }),
                  syncAt(1),
                ],
              },
              {
                caption: "The leader commits the change and holds back its OK.",
                views: [cafe(["tomato", "leek", "leek"], null), syncAt(2)],
              },
              {
                caption: "The change reaches F1, which applies it.",
                views: [
                  cafe(["tomato", "tomato", "leek"], {
                    from: "leader",
                    to: "f1",
                    text: "soup = tomato",
                  }),
                  syncAt(3),
                ],
              },
              {
                caption: "The change sets off for F2, 150 ms away.",
                views: [
                  cafe(["tomato", "tomato", "leek"], {
                    from: "leader",
                    to: "f2",
                    text: "soup = tomato",
                  }),
                  syncAt(4),
                ],
              },
              {
                caption: "F1 confirms at 2 ms. The leader still waits for F2.",
                views: [
                  cafe(["tomato", "tomato", "leek"], { from: "f1", to: "leader", text: "Applied" }),
                  syncAt(5),
                ],
              },
              {
                caption: "At 40 ms a customer near F2 asks for the soup of the day.",
                views: [
                  cafe(["tomato", "tomato", "leek"], {
                    from: "customer",
                    to: "f2",
                    text: "GET soup",
                  }),
                  syncAt(6),
                ],
              },
              {
                caption: "F2 answers leek, before the owner has been told the write worked.",
                ask: {
                  kind: "value",
                  prompt: "The owner has not heard OK yet. Is leek a wrong answer?",
                  answer: "No. The write has not finished, so either value is allowed.",
                },
                views: [
                  cafe(["tomato", "tomato", "leek"], { from: "f2", to: "customer", text: "leek" }),
                  syncAt(7),
                ],
              },
              {
                caption: "At 151 ms the change arrives and F2 applies it.",
                views: [cafe(["tomato", "tomato", "tomato"], null), syncAt(8)],
              },
              {
                caption: "F2 confirms, and its reply takes another 150 ms to cross back.",
                views: [
                  cafe(["tomato", "tomato", "tomato"], {
                    from: "f2",
                    to: "leader",
                    text: "Applied",
                  }),
                  syncAt(9),
                ],
              },
              {
                caption: "At 301 ms the leader tells the owner it worked.",
                ask: {
                  kind: "value",
                  prompt: "What did the owner gain by waiting, and what did it cost?",
                  answer:
                    "Every copy holds tomato before OK, so losing the leader loses nothing acknowledged. The owner waited about 300 ms instead of 1.",
                },
                views: [
                  cafe(["tomato", "tomato", "tomato"], { from: "leader", to: "owner", text: "OK" }),
                  syncAt(10),
                ],
              },
              {
                caption: "At 320 ms the customer asks again.",
                views: [
                  cafe(["tomato", "tomato", "tomato"], {
                    from: "customer",
                    to: "f2",
                    text: "GET soup",
                  }),
                  syncAt(11),
                ],
              },
              {
                caption: "F2 answers tomato. Any read after the OK sees the new value.",
                views: [
                  cafe(["tomato", "tomato", "tomato"], {
                    from: "f2",
                    to: "customer",
                    text: "tomato",
                  }),
                  syncAt(12),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "A partition, with the cut-off side refusing",
        steps: [
          {
            caption: "Three copies say there are 3 lamps in stock. The leader and F1 are in East.",
            views: [shop([3, 3, 3], true, null), refuseAt(0)],
          },
          {
            caption: "The link between East and West fails. F2 keeps running, alone.",
            views: [shop([3, 3, 3], false, null), refuseAt(1)],
          },
          {
            caption: "An East buyer orders a lamp.",
            views: [
              shop([3, 3, 3], false, { from: "buyer", to: "leader", text: "Buy one lamp" }),
              refuseAt(2),
            ],
          },
          {
            caption: "The leader commits the new stock.",
            views: [shop([2, 3, 3], false, null), refuseAt(3)],
          },
          {
            caption: "F1 applies the change.",
            views: [
              shop([2, 2, 3], false, { from: "leader", to: "f1", text: "lamp = 2" }),
              refuseAt(4),
            ],
          },
          {
            caption: "The change for F2 is lost on the cut link.",
            views: [
              shop([2, 2, 3], false, { from: "leader", to: "f2", text: "lamp = 2", lost: true }),
              refuseAt(5),
            ],
          },
          {
            caption: "The East buyer is told the order is placed.",
            views: [
              shop([2, 2, 3], false, { from: "leader", to: "buyer", text: "OK, order placed" }),
              refuseAt(6),
            ],
          },
          {
            caption: "A West shopper asks F2 how many lamps are left.",
            views: [
              shop([2, 2, 3], false, { from: "shopper", to: "f2", text: "GET lamp stock" }),
              refuseAt(7),
            ],
          },
          {
            caption: "F2 cannot reach the leader to confirm its copy, so it refuses.",
            ask: {
              kind: "choice",
              prompt: "In consistency mode, what will F2 answer?",
              options: ["3 in stock", "2 in stock", "An error"],
              answer: "An error",
            },
            views: [
              shop([2, 2, 3], false, {
                from: "f2",
                to: "shopper",
                text: "503: cannot confirm the latest stock",
              }),
              refuseAt(8),
            ],
          },
          {
            caption: "The shopper tries to buy a lamp anyway.",
            views: [
              shop([2, 2, 3], false, { from: "shopper", to: "f2", text: "Buy one lamp" }),
              refuseAt(9),
            ],
          },
          {
            caption: "F2 refuses the order too: West has lost the shop for now.",
            views: [
              shop([2, 2, 3], false, { from: "f2", to: "shopper", text: "503: try again later" }),
              refuseAt(10),
            ],
          },
          {
            caption: "At 60 s the link returns.",
            views: [shop([2, 2, 3], true, null), refuseAt(11)],
          },
          {
            caption: "The leader sends F2 the change it missed, and all three copies agree.",
            views: [
              shop([2, 2, 2], true, { from: "leader", to: "f2", text: "lamp = 2" }),
              refuseAt(12),
            ],
          },
        ],
        switches: [
          {
            id: "availability",
            label: "Let the cut-off side keep serving",
            steps: [
              {
                caption:
                  "Three copies say there are 3 lamps in stock. The leader and F1 are in East.",
                views: [shop([3, 3, 3], true, null), serveAt(0)],
              },
              {
                caption: "The link between East and West fails. F2 keeps running, alone.",
                views: [shop([3, 3, 3], false, null), serveAt(1)],
              },
              {
                caption: "An East buyer orders a lamp.",
                views: [
                  shop([3, 3, 3], false, { from: "buyer", to: "leader", text: "Buy one lamp" }),
                  serveAt(2),
                ],
              },
              {
                caption: "The leader commits the new stock.",
                views: [shop([2, 3, 3], false, null), serveAt(3)],
              },
              {
                caption: "F1 applies the change.",
                views: [
                  shop([2, 2, 3], false, { from: "leader", to: "f1", text: "lamp = 2" }),
                  serveAt(4),
                ],
              },
              {
                caption: "The change for F2 is lost on the cut link.",
                views: [
                  shop([2, 2, 3], false, {
                    from: "leader",
                    to: "f2",
                    text: "lamp = 2",
                    lost: true,
                  }),
                  serveAt(5),
                ],
              },
              {
                caption: "The East buyer is told the order is placed.",
                views: [
                  shop([2, 2, 3], false, {
                    from: "leader",
                    to: "buyer",
                    text: "OK, order placed",
                  }),
                  serveAt(6),
                ],
              },
              {
                caption: "A West shopper asks F2 how many lamps are left.",
                views: [
                  shop([2, 2, 3], false, { from: "shopper", to: "f2", text: "GET lamp stock" }),
                  serveAt(7),
                ],
              },
              {
                caption: "F2 answers from its own copy.",
                ask: {
                  kind: "choice",
                  prompt: "In availability mode, what will F2 answer?",
                  options: ["3 in stock", "2 in stock", "An error"],
                  answer: "3 in stock",
                },
                views: [
                  shop([2, 2, 3], false, { from: "f2", to: "shopper", text: "3 in stock" }),
                  serveAt(8),
                ],
              },
              {
                caption: "The shopper orders a lamp.",
                views: [
                  shop([2, 2, 3], false, { from: "shopper", to: "f2", text: "Buy one lamp" }),
                  serveAt(9),
                ],
              },
              {
                caption: "F2 cannot reach the leader, so it queues the order to pass on later.",
                views: [shop([2, 2, 3], false, null), serveAt(10)],
              },
              {
                caption: "The West shopper is told the order is placed.",
                views: [
                  shop([2, 2, 3], false, {
                    from: "f2",
                    to: "shopper",
                    text: "OK, order placed",
                  }),
                  serveAt(11),
                ],
              },
              {
                caption: "At 60 s the link returns.",
                views: [shop([2, 2, 3], true, null), serveAt(12)],
              },
              {
                caption: "F2 passes the queued order to the leader.",
                views: [
                  shop([2, 2, 3], true, {
                    from: "f2",
                    to: "leader",
                    text: "Queued order: buy one lamp",
                  }),
                  serveAt(13),
                ],
              },
              {
                caption: "The leader commits the second sale.",
                ask: {
                  kind: "value",
                  prompt:
                    "Had only one lamp been in stock at the start, what would have gone wrong?",
                  answer:
                    "Both buyers would have been told their order was placed for the same last lamp.",
                },
                views: [shop([1, 2, 3], true, null), serveAt(14)],
              },
              {
                caption: "F1 applies the new stock.",
                views: [
                  shop([1, 1, 3], true, { from: "leader", to: "f1", text: "lamp = 1" }),
                  serveAt(15),
                ],
              },
              {
                caption: "F2 applies it too, and all three copies agree again.",
                views: [
                  shop([1, 1, 1], true, { from: "leader", to: "f2", text: "lamp = 1" }),
                  serveAt(16),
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
        id: "where-writes-go",
        subskill: "leader-follower",
        question:
          "In leader and follower replication, a client sends a write. Which statement is true?",
        options: [
          {
            correct: true,
            text: "The leader commits it and passes it on, and an asynchronous follower applies it some time later.",
          },
          {
            correct: false,
            text: "Any copy can take it, and the others copy it later.",
            wrongIdea: "Treats single-leader replication as if every copy took writes.",
          },
          {
            correct: false,
            text: "Once the leader says OK, every follower already has it.",
            wrongIdea: "Followers are always up to date.",
          },
          {
            correct: false,
            text: "The client sends it to each follower itself.",
            wrongIdea: "Puts the leader's job on the client.",
          },
        ],
      },
      {
        id: "one-sync-follower",
        subskill: "leader-follower",
        question:
          "A leader has one synchronous follower nearby and two asynchronous followers far away. What does the synchronous follower give?",
        options: [
          {
            correct: false,
            text: "All three followers are always up to date.",
            wrongIdea: "Followers are always up to date.",
          },
          {
            correct: true,
            text: "An acknowledged write survives the leader's loss, because that follower is known to hold it.",
          },
          {
            correct: false,
            text: "Reads from the distant followers are never stale.",
            wrongIdea: "Followers are always up to date.",
          },
          {
            correct: false,
            text: "Writes keep working, and every copy stays current, even while the distant followers are cut off.",
            wrongIdea: "A system keeps both consistency and availability during a partition.",
          },
        ],
      },
      {
        id: "comment-after-reload",
        subskill: "lag",
        question:
          "Replication lag is 450 ms. A user posts a comment, and the page reloads 130 ms later, reading from a follower. What does the user see?",
        options: [
          {
            correct: false,
            text: "Their comment, because followers are always current.",
            wrongIdea: "Followers are always up to date.",
          },
          { correct: true, text: "The page without their comment." },
          {
            correct: false,
            text: "Their comment, because a follower waits for writes it has not yet seen.",
            wrongIdea: "Followers are always up to date.",
          },
          {
            correct: false,
            text: "An error, because the follower knows it is behind.",
            wrongIdea: "Assumes a follower knows which writes it is missing.",
          },
        ],
      },
      {
        id: "goes-backwards",
        subskill: "lag",
        question:
          "A user reloads a page twice, and the second load shows older data than the first. What is the likeliest cause?",
        options: [
          { correct: true, text: "The two reads went to followers with different lag." },
          {
            correct: false,
            text: "The leader undid a write, since followers are always up to date.",
            wrongIdea: "Followers are always up to date.",
          },
          {
            correct: false,
            text: "The browser cached the second page, since followers are always up to date.",
            wrongIdea: "Followers are always up to date.",
          },
          {
            correct: false,
            text: "The database lost a committed write.",
            wrongIdea: "Blames durability for what the read path did.",
          },
        ],
      },
      {
        id: "partition-truth",
        subskill: "partition",
        question:
          "A network partition cuts one replica off from the others. Which statement is true?",
        options: [
          {
            correct: false,
            text: "A well-built system keeps serving fresh data on both sides.",
            wrongIdea: "A system keeps both consistency and availability during a partition.",
          },
          {
            correct: false,
            text: "Whether to refuse or serve stale data is decided once, for the whole product.",
            wrongIdea: "The choice is made once for the whole system.",
          },
          {
            correct: true,
            text: "For requests it cannot confirm, the cut-off replica must either refuse them or answer with possibly stale data.",
          },
          {
            correct: false,
            text: "Partitions happen only between regions, so one data centre can ignore them.",
            wrongIdea: "Assumes links inside one data centre never fail.",
          },
        ],
      },
      {
        id: "cut-off-answers",
        subskill: "partition",
        question:
          "During a partition, a cut-off replica keeps answering reads from its own copy. What has the system given up for those reads?",
        options: [
          {
            correct: false,
            text: "Nothing, as long as replication was synchronous before the cut.",
            wrongIdea: "A system keeps both consistency and availability during a partition.",
          },
          { correct: true, text: "Consistency: the answers may be stale." },
          {
            correct: false,
            text: "Availability.",
            wrongIdea: "Mixes up the two sides of the choice.",
          },
          {
            correct: false,
            text: "Nothing, because its copy was current when the link failed.",
            wrongIdea: "A system keeps both consistency and availability during a partition.",
          },
        ],
      },
      {
        id: "reviews-and-payment",
        subskill: "per-feature",
        question:
          "A shop is planning for a partition between its two regions. Which pair fits product reviews and payment?",
        options: [
          {
            correct: false,
            text: "Consistency for both, because one product makes one choice.",
            wrongIdea: "The choice is made once for the whole system.",
          },
          { correct: true, text: "Availability for reviews, consistency for payment." },
          {
            correct: false,
            text: "Availability for both, because one product makes one choice.",
            wrongIdea: "The choice is made once for the whole system.",
          },
          {
            correct: false,
            text: "Consistency for reviews, availability for payment.",
            wrongIdea: "Inverts what a wrong answer costs each feature.",
          },
        ],
      },
      {
        id: "why-feed-available",
        subskill: "per-feature",
        question: "Why does a social feed usually choose availability during a partition?",
        options: [
          {
            correct: true,
            text: "A feed a minute old costs little, while an error page loses the visit.",
          },
          {
            correct: false,
            text: "With fast enough replication it can be available and consistent at once.",
            wrongIdea: "A system keeps both consistency and availability during a partition.",
          },
          {
            correct: false,
            text: "The platform chose availability, so every feature follows.",
            wrongIdea: "The choice is made once for the whole system.",
          },
          {
            correct: false,
            text: "Its followers are always current, so nothing is ever stale.",
            wrongIdea: "Followers are always up to date.",
          },
        ],
      },
      {
        id: "cp-company",
        subskill: "per-feature",
        question:
          'An architect says: "We are a consistency-first company, so every service refuses requests during a partition." What is wrong with this?',
        options: [
          {
            correct: false,
            text: "Nothing. The choice is properly made once, for the whole company.",
            wrongIdea: "The choice is made once for the whole system.",
          },
          {
            correct: false,
            text: "They should keep both consistency and availability instead.",
            wrongIdea: "A system keeps both consistency and availability during a partition.",
          },
          {
            correct: true,
            text: "Each feature should choose, by what a stale answer and a refused request cost it.",
          },
          {
            correct: false,
            text: "Partitions cannot happen once replication is synchronous.",
            wrongIdea: "Assumes synchronous replication prevents links from failing.",
          },
        ],
      },
      {
        id: "own-edits",
        subskill: "levels",
        question:
          "Which level guarantees that a user sees their own edits, while other users may still see older data?",
        options: [
          {
            correct: false,
            text: "Eventual",
            wrongIdea:
              "Eventual promises agreement only once writes stop, with no promise to the writer.",
          },
          {
            correct: false,
            text: "Monotonic reads",
            wrongIdea: "Confuses never going backwards with seeing one's own writes.",
          },
          { correct: true, text: "Read-your-writes" },
          {
            correct: false,
            text: "Strong",
            wrongIdea: "Strong makes every user see every write, which the question rules out.",
          },
        ],
      },
      {
        id: "strongest-first",
        subskill: "levels",
        question: "Which list runs from strongest to weakest?",
        options: [
          { correct: true, text: "Strong, causal, eventual" },
          {
            correct: false,
            text: "Causal, strong, eventual",
            wrongIdea: "Thinks ordering some writes is stronger than seeing every write.",
          },
          { correct: false, text: "Eventual, causal, strong", wrongIdea: "Reverses the scale." },
          {
            correct: false,
            text: "Strong, eventual, causal",
            wrongIdea: "Thinks eventual promises more than causal.",
          },
        ],
      },
      {
        id: "reply-first",
        subskill: "levels",
        question:
          "In a comment thread, a reply sometimes appears before the comment it answers. Which level rules this out at the lowest cost?",
        options: [
          {
            correct: false,
            text: "Strong",
            wrongIdea: "Pays for every read to see every write when only order is needed.",
          },
          {
            correct: false,
            text: "Read-your-writes",
            wrongIdea: "Covers only a user's own writes, and here two people wrote.",
          },
          { correct: true, text: "Causal" },
          {
            correct: false,
            text: "None needed: followers are always current, so it cannot happen.",
            wrongIdea: "Followers are always up to date.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "feature-choices",
        fields: [
          {
            id: "choices",
            label: "Choice per feature",
            asks: "One line per feature: consistency or availability during a partition.",
            subskills: ["per-feature"],
          },
          {
            id: "reasons",
            label: "Business reason",
            asks: "For each feature, what a stale answer would cost and what a refused request would cost.",
            subskills: ["per-feature"],
          },
          {
            id: "levels",
            label: "Level",
            asks: "The consistency level each feature needs.",
            subskills: ["levels"],
          },
          {
            id: "during",
            label: "During a partition",
            asks: "What a user of each feature sees while their region is cut off.",
            subskills: ["partition"],
          },
        ],
      },
      {
        id: "own-writes",
        fields: [
          {
            id: "first",
            label: "First way",
            asks: "How it works, and what it costs.",
            subskills: ["lag", "levels"],
          },
          {
            id: "second",
            label: "Second way",
            asks: "How it works, and what it costs.",
            subskills: ["lag", "levels"],
          },
          {
            id: "edge",
            label: "Edge case",
            asks: "One case where your ways still show a stale read, and what you would do.",
            subskills: ["lag"],
          },
        ],
      },
      {
        id: "partition-halves",
        fields: [
          {
            id: "consistency",
            label: "Consistency",
            asks: "What each half does with reads and writes.",
            subskills: ["partition"],
          },
          {
            id: "availability",
            label: "Availability",
            asks: "What each half does with reads and writes, and what happens when the link returns.",
            subskills: ["partition"],
          },
          {
            id: "pick",
            label: "Your pick",
            asks: "Which you would choose for a product you name, and the business reason.",
            subskills: ["per-feature"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "ticketing-site",
        form: "feature-choices",
        prompt:
          'A ticketing site has an event list, seat maps, seat holds during checkout, payment, and a "my tickets" page. For each feature, choose consistency or availability.',
        judgeLooksFor: [
          "Consistency for seat holds and payment, because one seat must never be sold twice and a card must not be charged twice.",
          "Availability for the event list, with the staleness stated.",
          "Seat maps kept available but treated as a hint, with the hold as the real check.",
          'Read-your-writes for "my tickets", so a buyer sees the ticket they just bought.',
          "Choices made feature by feature, each with what a wrong or a refused answer costs.",
        ],
      },
      {
        id: "read-own-writes",
        form: "own-writes",
        prompt:
          "Reads go to followers, and replication is asynchronous. Give two ways to let users read their own writes.",
        judgeLooksFor: [
          "One way that works, such as reading from the leader for a while after a write, tracking the log position of the user's last write, or quorum reads.",
          "A second, different way that works.",
          "The cost of each way given, such as more load on the leader or tracking positions per user.",
          "One real case that still shows a stale read, such as a second device or lag longer than the window.",
        ],
      },
      {
        id: "two-node-partition",
        form: "partition-halves",
        prompt:
          "A two-node system, with one node in each data centre, loses the link between them. Describe what each half does under each choice.",
        judgeLooksFor: [
          "Consistency: at most one half keeps writing. Accept either design if the answer says which it assumes: a half chosen in advance, such as the one holding the leader, carries on while the other refuses reads and writes; or writes need both nodes, through synchronous copies or a majority of two, so both halves refuse writes until the link returns.",
          "Availability: both halves serve reads from their own copy and accept writes.",
          "When the link returns under availability, conflicting writes must be merged, for example by keeping the later one, which loses the other.",
          "A choice for a named product, with a business reason.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Which of your features may serve stale data during a partition, and what does a stale answer cost there?"',
    '"Your leader dies. What can a client that was told OK lose, and how would you prevent it?"',
    '"A user edits something and reloads at once. Which copy answers, and what do they see?"',
    '"Which consistency level does each feature need, and why not a stronger one?"',
  ],
} satisfies SubconceptInput;
