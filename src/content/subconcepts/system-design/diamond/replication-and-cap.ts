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
        text: "A network partition cuts replicas off from each other while they keep running. A cut-off replica must either refuse what it cannot confirm, keeping consistency, or answer from its own copy, keeping availability. That is the choice the CAP theorem names, and it is made per feature: a library can keep showing its catalogue while refusing new loans.",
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
          '"A follower is 700 ms behind. A user changes their avatar, and the next page load, 200 ms later, reads from that follower. What do they see, and what do other users who read from that follower see?"',
        level4:
          '"They see the old avatar, because the change reaches that follower about half a second after the page load. That breaks read-your-writes. Everyone else who reads from that follower sees the old avatar too, and the rest of the database as it was 700 ms ago, which is fine for most pages. Two more traps: a user whose reads land on different followers can watch data go backwards, and lag is not fixed. A burst of writes, a long query on the follower or a slow link can stretch it to seconds or minutes, so I would watch it and stop sending reads to a follower that falls too far behind. For the avatar I would send that user\'s reads to the leader for a short time after they write."',
        belowLevel4:
          "The player assumes followers are current, or treats lag as a small fixed number.",
      },
      {
        id: "partition",
        title: "During a partition",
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
        followUps: [
          {
            when: "The player makes one choice for the whole app.",
            ask: '"A hotel app shows room photos and takes bookings for the last room. During the partition, what does an error cost on each of those two?"',
          },
          {
            when: "The player chooses without naming a cost.",
            ask: '"Take order tracking. What does an old position cost the customer, and what does an error cost them?"',
          },
        ],
      },
      {
        id: "levels",
        title: "Consistency levels",
        statement: "Name the levels between strong and eventual consistency.",
        opening:
          '"Strong and eventual are the two ends. Pick two levels in between, say what each one promises, and name a feature that needs it."',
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
        "For each read, give the name returned, whether it is the newest name, and how many milliseconds after the read that copy catches up with the leader as it is then. Where the copy is current, write Current.",
      ],
      table: {
        promptLabel: "Read",
        columns: [
          { id: "name", label: "Name returned", marking: "exact" },
          { id: "newest", label: "Newest?", marking: "choice", options: ["Yes", "No"] },
          {
            id: "catches-up",
            label: "Catches up in (ms)",
            marking: "exact",
            format: "A number, or Current",
          },
        ],
        rows: [
          {
            prompt: "t = 50 ms, from F1",
            cells: {
              name: "Moss",
              newest: "No",
              "catches-up": "50",
            },
            calc: { "catches-up": "100 - 50" },
          },
          {
            prompt: "t = 150 ms, from F1",
            cells: { name: "Moss Rivera", newest: "Yes", "catches-up": "Current" },
          },
          {
            prompt: "t = 400 ms, from F2",
            cells: {
              name: "Moss",
              newest: "No",
              "catches-up": "1,600",
            },
            calc: { "catches-up": "2000 - 400" },
          },
          {
            prompt: "t = 400 ms, from the leader",
            cells: {
              name: "Moss Rivera",
              newest: "Yes",
              "catches-up": "Current",
            },
          },
          {
            prompt: "t = 2,600 ms, from F2",
            cells: {
              name: "Moss Rivera",
              newest: "No",
              "catches-up": "1,900",
            },
            calc: { "catches-up": "2500 + 2000 - 2600" },
          },
          {
            prompt: "t = 2,700 ms, from F1, as member 58 opens the profile",
            cells: { name: "Mo Rivera", newest: "Yes", "catches-up": "Current" },
          },
          {
            prompt: "t = 2,750 ms, from F2, as member 58 reloads the page",
            cells: { name: "Moss Rivera", newest: "No", "catches-up": "1,750" },
            calc: { "catches-up": "2500 + 2000 - 2750" },
          },
        ],
      },
      markingNotes: [
        "F1 applies the two changes at 100 ms and 2,600 ms, and F2 applies them at 2,000 ms and 4,500 ms. The leader is always current.",
        "In the last two reads the member's own name goes backwards, though neither follower ever did.",
      ],
    },
    {
      id: "sync-or-async",
      type: "predict",
      title: "Synchronous or asynchronous",
      subskills: ["leader-follower"],
      prompt: [
        "A leader commits each write locally in 4 ms, then sends it to both followers at once. F1 is in the same zone, and its confirmation reaches the leader 2 ms after the leader sends. F2 is in another region, and its confirmation arrives 140 ms after the leader sends. A leader that is synchronous to a follower waits for it, however long that takes.",
        "For each setup, give how long the client waits for OK, counted from when the leader receives the write, or write `Never` if no OK comes. Then say whether a write that got OK survives if the leader dies the instant it sends OK, taking with it every write no follower has confirmed. Last, say what happens to new writes while F2's region is cut off.",
      ],
      table: {
        promptLabel: "Setup",
        columns: [
          { id: "ok", label: "OK after (ms)", marking: "exact", format: "A number, or Never" },
          {
            id: "survives",
            label: "Survives the crash",
            marking: "choice",
            options: ["Yes", "No", "There is no such write"],
          },
          { id: "cut-off", label: "New writes while F2 is cut off", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Asynchronous to both followers",
            cells: { ok: "4", survives: "No", "cut-off": "They carry on at the same speed." },
            calc: { ok: "4" },
          },
          {
            prompt: "Synchronous to F1, asynchronous to F2",
            cells: { ok: "6", survives: "Yes", "cut-off": "They carry on at the same speed." },
            calc: { ok: "4 + 2" },
          },
          {
            prompt: "Synchronous to both followers",
            cells: {
              ok: "144",
              survives: "Yes",
              "cut-off": "They stop: each one waits for F2, which cannot answer.",
            },
            calc: { ok: "4 + 140" },
          },
          {
            prompt: "Synchronous to F2, asynchronous to F1",
            cells: {
              ok: "144",
              survives: "Yes",
              "cut-off": "They stop: each one waits for F2, which cannot answer.",
            },
            calc: { ok: "4 + 140" },
          },
          {
            prompt: "Synchronous to F1, asynchronous to F2, after F1 has crashed",
            cells: {
              ok: "Never",
              survives: "There is no such write",
              "cut-off": "They have already stopped, because F1 cannot confirm them.",
            },
          },
        ],
      },
      markingNotes: [
        "Making only F2 synchronous costs as much as making both synchronous, and protects no better than making only F1 synchronous.",
        "An asynchronous follower that is cut off falls behind, and catches up when the link returns.",
        "Some databases let the leader stop waiting after a timeout. Writes then carry on, but one that got OK can be lost.",
      ],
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
            prompt: "How many writes must the other follower copy from the new leader to catch up?",
            cells: { answer: "9", why: "Positions 4,110 to 4,118." },
            calc: { answer: "4118 - 4109", why: ["4109 + 1", "4118"] },
          },
          {
            prompt:
              "The new leader takes over and accepts new writes. Then Paris restarts, still holding the writes that the new leader never received. Must Paris keep them or discard them? Answer `Keep them` or `Discard them`.",
            cells: {
              answer: "Discard them",
              why: "Lyon has given their log positions to new writes, and Paris must now follow Lyon's log.",
            },
            accept: { answer: ["Discard", "Discard those writes", "Throw them away", "Drop them"] },
          },
          {
            prompt:
              "Had the follower you chose been a synchronous one, how many acknowledged writes could have been lost?",
            cells: {
              answer: "0",
              why: "Paris would acknowledge a write only after Lyon confirmed it, so everything acknowledged would be on Lyon.",
            },
            accept: { answer: ["None"] },
            calc: { answer: "0" },
          },
          {
            prompt:
              "Suppose Paris was never dead, only cut off from the other two for 30 seconds, and one of them was promoted in that time. Nothing has told Paris. When the link returns, how many machines are accepting writes?",
            cells: {
              answer: "2",
              why: "Paris still acts as leader and so does Lyon, so each takes writes the other does not have.",
            },
            calc: { answer: "1 + 1" },
          },
        ],
      },
      markingNotes: [
        "Two machines acting as leader at once is called split brain. A common guard gives each new leader a higher term number, and replicas refuse writes that carry an older term.",
      ],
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
              why: "The follower must first apply the 30,000 writes ahead of it, at 2,000 a second.",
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
              sees: "The edit is saved, as on any other day.",
            },
          },
          {
            prompt: "Consistency mode: a Singapore user opens that note at minute 3.",
            cells: {
              outcome: "Refused",
              sees: "An error, and not the note.",
            },
          },
          {
            prompt: "Consistency mode: a Singapore user edits a different note at minute 4.",
            cells: {
              outcome: "Refused",
              sees: "An error, and the edit is not saved.",
            },
          },
          {
            prompt:
              "Availability mode: a Singapore user opens the note that Frankfurt edited at minute 2.",
            cells: {
              outcome: "Served",
              sees: "The note as it was before the partition, without the Frankfurt edit.",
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
              sees: "Singapore's title, because it was written later.",
            },
          },
          {
            prompt: "Either mode: a Frankfurt user reads a note at minute 6.",
            cells: {
              outcome: "Served",
              sees: "The latest version saved in Frankfurt.",
            },
          },
        ],
      },
      markingNotes: [
        "In consistency mode Singapore refuses even a read, because its copy may be old and it has no way to check.",
        "The side that holds the leader carries on as normal in both modes.",
        "The merge drops the Frankfurt title, though its user was told that it was saved.",
      ],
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
              why: "A transfer checked against a stale balance could overdraw an account.",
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
              "A print shop in the cut-off region refuses orders for a limited run of 20 prints.",
            cells: {
              choice: "Consistency",
              right: "Yes",
              why: "Two regions selling separately could sell more prints than exist.",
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
        "For each feature, choose what it keeps during a partition, name the consistency level it needs, and give the business reason: what a wrong answer would cost, or what an error would.",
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
            prompt: "Pay the wallet's balance out to the rider's bank account",
            cells: {
              keeps: "Consistency",
              level: "Strong",
              reason:
                "The same balance paid out in both regions is money the company does not get back. A payout that waits a few minutes costs nothing.",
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
        "Another level is right too when the reason calls for it, such as monotonic reads for a leaderboard whose ranks must not jump back and forth.",
        "Any delay that suits the map is right, from a few seconds to about a minute.",
        "A reason that names one of the two costs is enough.",
      ],
    },
    {
      id: "name-the-level",
      type: "predict",
      title: "Which level would have prevented it",
      subskills: ["levels"],
      prompt: [
        "Each report describes something users saw. Name the weakest consistency level that would have prevented it, and one way to provide that level. Where nothing needs preventing, say that there is nothing to provide.",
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
            prompt:
              "Traders find prices on their dashboard that are four minutes old. Up to 20 seconds would have been fine.",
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
            cells: { level: "Eventual is enough", how: "There is nothing to provide." },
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
          "A database has one leader and three followers, and replication is asynchronous. A client's write has just been answered with OK. Which copies are certain to hold it?",
        options: [
          {
            correct: false,
            text: "The leader and one follower",
            wrongIdea: "An OK means that at least one follower has confirmed the write.",
          },
          { correct: true, text: "The leader alone" },
          {
            correct: false,
            text: "Most of the copies",
            wrongIdea:
              "An OK means that a majority of the copies have agreed, whatever the replication mode.",
          },
          {
            correct: false,
            text: "All of the copies",
            wrongIdea: "Followers are always up to date.",
          },
        ],
      },
      {
        id: "one-sync-follower",
        subskill: "leader-follower",
        question:
          "A leader waits for one nearby follower to confirm a write before it answers OK, and sends the write to two distant followers afterwards. Which promise can the team make?",
        options: [
          {
            correct: false,
            text: "A write that got OK survives the loss of any two machines",
            wrongIdea: "Every follower holds a write by the time the client hears OK.",
          },
          {
            correct: false,
            text: "A write that got no answer is on none of the machines",
            wrongIdea: "A write the client never heard about was not saved.",
          },
          {
            correct: false,
            text: "A read from a distant follower is at most one write behind",
            wrongIdea: "Asynchronous followers trail the leader by a small, fixed amount.",
          },
          { correct: true, text: "A write that got OK survives the loss of the leader" },
        ],
      },
      {
        id: "comment-after-reload",
        subskill: "lag",
        question:
          "A site reads from followers that run about 450 ms behind the leader. A user posts a comment and is told that it is saved. Who might load the page 130 ms later and not see it?",
        options: [
          {
            correct: false,
            text: "Anyone except the user who posted it",
            wrongIdea: "A writer always sees their own writes.",
          },
          {
            correct: false,
            text: "Readers in another region",
            wrongIdea: "Lag comes from distance, so a nearby follower has none.",
          },
          { correct: true, text: "Anyone, including the user who posted it" },
          {
            correct: false,
            text: "Nobody, once the site has said it is saved",
            wrongIdea: "An OK from the leader means that every copy has the write.",
          },
        ],
      },
      {
        id: "goes-backwards",
        subskill: "lag",
        question:
          "A user loads a page twice, and the second load shows older data than the first. No machine has failed. Which explanation fits?",
        options: [
          {
            correct: false,
            text: "Both loads read from one follower, whose lag grew in between",
            wrongIdea: "A follower that falls further behind shows older data than it did before.",
          },
          { correct: true, text: "The two loads read from followers with different lag" },
          {
            correct: false,
            text: "The first load read from a follower and the second from the leader",
            wrongIdea: "A follower can be ahead of its leader.",
          },
          {
            correct: false,
            text: "Both loads read from the leader, which was busy with writes",
            wrongIdea: "A busy leader answers reads with old data.",
          },
        ],
      },
      {
        id: "partition-truth",
        subskill: "partition",
        question:
          "A follower can reach its users but has lost its link to the leader, which goes on taking writes. Here are four plans for reads until the link returns. Which one cannot work?",
        options: [
          {
            correct: false,
            text: "Answer every read, and say that the value may be out of date",
            wrongIdea: "A follower may not answer at all once it has lost its leader.",
          },
          {
            correct: false,
            text: "Refuse every read, and ask the user to try again later",
            wrongIdea: "Refusing requests is never a sound choice during a partition.",
          },
          {
            correct: true,
            text: "Answer every read, and check first that the value is the latest",
          },
          {
            correct: false,
            text: "Answer reads of the catalogue, and refuse reads of account balances",
            wrongIdea: "The choice is made once for the whole system.",
          },
        ],
      },
      {
        id: "cut-off-answers",
        subskill: "partition",
        question:
          "A leader replicates asynchronously to two followers. Users send each request to the nearest machine, and a follower passes writes on to the leader. For account balances the team chose consistency. One follower loses its link to the other two machines. Which balance requests must fail?",
        options: [
          {
            correct: false,
            text: "Those sent to the cut-off follower, writes but not reads",
            wrongIdea: "A read can come from any copy without giving up consistency.",
          },
          {
            correct: false,
            text: "Those sent to any of the three machines, reads as well as writes",
            wrongIdea: "Choosing consistency stops the whole system during a partition.",
          },
          { correct: true, text: "Those sent to the cut-off follower, reads as well as writes" },
          {
            correct: false,
            text: "Those sent to the leader, writes but not reads",
            wrongIdea:
              "A leader must stop taking writes when one asynchronous follower cannot be reached.",
          },
        ],
      },
      {
        id: "reviews-and-payment",
        subskill: "per-feature",
        question:
          "An online chemist runs in two regions, with the leader in one of them, and the link between them fails. Which feature should refuse requests in the cut-off region?",
        options: [
          {
            correct: false,
            text: "Reading a medicine's leaflet, which changes a few times a year",
            wrongIdea: "Important information must be refused when it might be a few minutes old.",
          },
          { correct: true, text: "Collecting a prescription, which can be used one time" },
          {
            correct: false,
            text: "Adding a medicine to a basket, which one customer uses",
            wrongIdea: "Every write needs consistency, whoever else depends on it.",
          },
          {
            correct: false,
            text: "Reading a medicine's price, which is checked again at payment",
            wrongIdea: "Anything to do with money needs consistency.",
          },
        ],
      },
      {
        id: "own-edits",
        subskill: "levels",
        question:
          "A site promises its members read-your-writes, and no stronger consistency level. Which of these can still happen?",
        options: [
          {
            correct: false,
            text: "A member renames an album, and the next page shows the old name",
            wrongIdea: "Read-your-writes covers new items but not changes to old ones.",
          },
          {
            correct: true,
            text: "A member reads a friend's comment, and the next page does not have it",
          },
          {
            correct: false,
            text: "A member deletes a friend's comment, and the next page shows it again",
            wrongIdea: "Read-your-writes does not cover a delete.",
          },
          {
            correct: false,
            text: "A member accepts a friend's invitation, and the next page shows it as open",
            wrongIdea: "Read-your-writes stops at data that someone else created.",
          },
        ],
      },
      {
        id: "strongest-first",
        subskill: "levels",
        question:
          "Which list orders these consistency levels from the strongest promise to the weakest?",
        options: [
          {
            correct: false,
            text: "Strong, read-your-writes, causal, eventual",
            wrongIdea:
              "Seeing your own writes is a stronger promise than seeing causes before their effects.",
          },
          {
            correct: false,
            text: "Causal, strong, read-your-writes, eventual",
            wrongIdea:
              "Keeping causes before effects is a stronger promise than seeing every write.",
          },
          {
            correct: false,
            text: "Strong, causal, eventual, read-your-writes",
            wrongIdea:
              "Copies that agree in the end promise a writer more than read-your-writes does.",
          },
          { correct: true, text: "Strong, causal, read-your-writes, eventual" },
        ],
      },
      {
        id: "reply-first",
        subskill: "levels",
        question:
          "A photo site reads from followers, and replicates an album's member list separately from its photos. A user removes a colleague from an album and then adds a private photo. The colleague reloads the album and sees the photo. Which is the weakest consistency level that rules this out?",
        options: [
          {
            correct: false,
            text: "Strong",
            wrongIdea: "Two changes stay in order only if every read sees every write.",
          },
          {
            correct: false,
            text: "Read-your-writes",
            wrongIdea: "What the user sees of their own changes is also what the colleague sees.",
          },
          { correct: true, text: "Causal" },
          {
            correct: false,
            text: "Monotonic reads",
            wrongIdea:
              "A reader who never goes backwards also sees other people's changes in the order they were made.",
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
            asks: "For each feature, what a stale answer or a refused request would cost.",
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
            asks: "What each half does with reads and writes, and how your system decides which half may carry on.",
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
          'A ticketing site runs in two regions, and the link between them can fail. It has an event list, seat maps, seat holds during checkout, payment, and a "my tickets" page. For each feature, choose consistency or availability.',
        judgeLooksFor: [
          "Consistency for seat holds and payment, because selling one seat twice or charging a card twice costs more than an error.",
          "Availability for the event list, because an old list costs little and an error loses the visit.",
          "Availability for seat maps, because a hold checks the seat again before anything is sold.",
          'Availability for "my tickets", with read-your-writes so that a buyer sees the ticket they just bought.',
          "A level for each of the others: strong for holds and payment, and eventual or bounded staleness for the list and the maps.",
          "What a cut-off user sees: older pages for the available features, and an error or a request to try later for holds and payment.",
        ],
      },
      {
        id: "read-own-writes",
        form: "own-writes",
        prompt:
          "Reads go to followers, and replication is asynchronous. Give two ways to let users read their own writes.",
        judgeLooksFor: [
          "One way that works, such as reading from the leader for a while after a write, tracking the log position of the user's last write, or always reading the user's own profile from the leader.",
          "A second, different way that works.",
          "The cost of each way given, such as more load on the leader or tracking positions per user.",
          "One real case that still shows a stale read, such as a second device or lag longer than the window.",
        ],
      },
      {
        id: "two-node-partition",
        form: "partition-halves",
        prompt:
          "A two-node system, with one node in each data centre, loses the link between them. Describe what each half does if the system keeps consistency, and what each half does if it keeps availability.",
        judgeLooksFor: [
          "Consistency: at most one half keeps taking writes, with how that is decided. Either a half chosen in advance, such as the one with the leader, carries on while the other refuses reads and writes, or every write needs both nodes, so both halves refuse writes until the link returns.",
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
