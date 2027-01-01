// SD-P2.3 Timeouts, Retries and Circuit Breakers, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Entry =
  | { kind: "action"; lane: string; text: string; time?: number }
  | { kind: "message"; from: string; to: string; text: string; lost?: boolean; time?: number };
type Hop = { from: string; to: string; text: string; lost?: boolean };
type Var = { name: string; value: string | number };

const act = (lane: string, text: string): Entry => ({ kind: "action", lane, text });
const msg = (from: string, to: string, text: string, lost = false): Entry => ({
  kind: "message",
  from,
  to,
  text,
  lost,
});

/** The same entry, at a time on the lanes' time axis. */
const at = (time: number, entry: Entry): Entry => ({ ...entry, time });

function lanes(
  defs: { id: string; label: string; vars?: Var[] }[],
  timeline: Entry[],
  timeUnit?: "ms" | "s",
) {
  return {
    type: "lanes" as const,
    lanes: defs.map((d) => ({ id: d.id, label: d.label, vars: d.vars ?? [] })),
    ...(timeUnit ? { timeUnit } : {}),
    timeline,
  };
}

// Preset A: a checkout service calls a pricing service that has become slow.

const aTimeline: Entry[] = [
  at(0, msg("shopper", "checkout", "GET /basket")),
  at(0, msg("checkout", "pricing", "Attempt 1, GET /prices")),
  at(500, act("checkout", "Timeout. Wait 140 ms, a random value up to 200.")),
  at(640, msg("checkout", "pricing", "Attempt 2")),
  at(650, msg("pricing", "checkout", "503 Service Unavailable")),
  at(650, act("checkout", "Wait 310 ms, a random value up to 400.")),
  at(960, msg("checkout", "pricing", "Attempt 3")),
  at(1000, msg("pricing", "checkout", "200 with prices")),
  at(1000, msg("checkout", "shopper", "200 with the basket")),
  at(2000, act("pricing", "Finishes attempt 1. Nobody is waiting.")),
];

function retryLanes(n: number, attempt: number) {
  return lanes(
    [
      { id: "shopper", label: "Shopper" },
      {
        id: "checkout",
        label: "Checkout",
        vars: [
          { name: "timeout", value: "500 ms" },
          { name: "attempt", value: attempt },
        ],
      },
      { id: "pricing", label: "Pricing" },
    ],
    aTimeline.slice(0, n),
    "ms",
  );
}

function shop(checkout: Var[], pricing: Var[], request: Hop | null, pricingDown = false) {
  return {
    type: "system" as const,
    components: [
      { id: "shopper", label: "Shopper", kind: "client" as const },
      { id: "checkout", label: "Checkout", kind: "service" as const, counters: checkout },
      {
        id: "pricing",
        label: "Pricing",
        kind: "service" as const,
        status: pricingDown ? ("down" as const) : ("up" as const),
        counters: pricing,
      },
    ],
    links: [
      { from: "shopper", to: "checkout" },
      { from: "checkout", to: "pricing" },
    ],
    request,
  };
}

const attempts = (n: number): Var[] => [{ name: "attempts", value: n }];
const working = (n: number): Var[] => [{ name: "working on", value: n }];

// The switch of preset A: the same call with no timeout.

const hangTimeline: Entry[] = [
  at(0, msg("shopper", "checkout", "GET /basket")),
  at(0, msg("checkout", "pricing", "GET /prices, with no timeout")),
  at(
    0,
    act("checkout", "Over the next 5 s, 99 more basket requests arrive, and each waits on pricing"),
  ),
  at(5, act("checkout", "All 100 threads are waiting, so new requests of every kind queue")),
  at(10, act("shopper", "Gives up and closes the page")),
  at(30, msg("pricing", "checkout", "200 with prices, for a shopper who has left")),
];

function hangLanes(n: number, busy: number) {
  return lanes(
    [
      { id: "shopper", label: "Shopper" },
      {
        id: "checkout",
        label: "Checkout",
        vars: [
          { name: "timeout", value: "none" },
          { name: "threads busy", value: `${busy} of 100` },
        ],
      },
      { id: "pricing", label: "Pricing" },
    ],
    hangTimeline.slice(0, n),
    "s",
  );
}

const threads = (busy: number): Var[] => [{ name: "threads busy", value: `${busy} of 100` }];

// Preset B: a breaker that opens after 3 failures in a row, stays open 10 s, then lets one trial
// call through. Pricing is down from t=0 s and recovers at t=15 s.

const bTimeline: Entry[] = [
  at(0, msg("checkout", "pricing", "Call 1, answered 503")),
  at(1, msg("checkout", "pricing", "Call 2, answered 503")),
  at(2, msg("checkout", "pricing", "Call 3, answered 503")),
  at(4, act("checkout", "Call 4 fails at once. Saved prices are shown.")),
  at(12, act("checkout", "The open period ends")),
  at(12, msg("checkout", "pricing", "Trial call 5, answered 503")),
  at(15, act("pricing", "Pricing recovers")),
  at(18, act("checkout", "Call 6 fails at once. Saved prices are shown.")),
  at(22, act("checkout", "The open period ends")),
  at(22, msg("checkout", "pricing", "Trial call 7, answered 200")),
  at(23, msg("checkout", "pricing", "Call 8, answered 200")),
];

function breakerLanes(n: number, state: string, failures: number, openUntil: string) {
  return lanes(
    [
      {
        id: "checkout",
        label: "Checkout",
        vars: [
          { name: "breaker", value: state },
          { name: "failures in a row", value: failures },
          { name: "open until", value: openUntil },
        ],
      },
      { id: "pricing", label: "Pricing" },
    ],
    bTimeline.slice(0, n),
    "s",
  );
}

function breakerSystem(state: string, received: number, pricingDown: boolean, request: Hop | null) {
  return {
    type: "system" as const,
    components: [
      {
        id: "checkout",
        label: "Checkout",
        kind: "service" as const,
        counters: [{ name: "breaker", value: state }],
      },
      {
        id: "pricing",
        label: "Pricing",
        kind: "service" as const,
        status: pricingDown ? ("down" as const) : ("up" as const),
        counters: [{ name: "calls received", value: received }],
      },
    ],
    links: [{ from: "checkout", to: "pricing" }],
    request,
  };
}

// Preset C: A calls B calls C calls the database D, which is down.

const chainLanes = [
  { id: "a", label: "Service A" },
  { id: "b", label: "Service B" },
  { id: "c", label: "Service C" },
  { id: "d", label: "Database D" },
];

function chainSystem(b: number, c: number, d: number, request: Hop | null) {
  const service = (id: string, label: string, n: number) => ({
    id,
    label,
    kind: "service" as const,
    counters: [{ name: "calls received", value: n }],
  });
  return {
    type: "system" as const,
    components: [
      { id: "user", label: "User", kind: "client" as const },
      service("a", "Service A", 1),
      service("b", "Service B", b),
      service("c", "Service C", c),
      {
        id: "d",
        label: "Database D",
        kind: "store" as const,
        status: "down" as const,
        counters: [{ name: "calls received", value: d }],
      },
    ],
    links: [
      { from: "user", to: "a" },
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "c", to: "d" },
    ],
    request,
  };
}

const cTimeline: Entry[] = [
  msg("a", "b", "A, attempt 1"),
  msg("b", "c", "B, attempt 1"),
  msg("c", "d", "C, attempts 1 and 2, both refused", true),
  msg("c", "b", "error"),
  msg("b", "c", "B, attempt 2"),
  msg("c", "d", "C, attempts 1 and 2, both refused", true),
  msg("c", "b", "error"),
  msg("b", "a", "error"),
  act("a", "A, attempt 2: B and C repeat all of the above"),
  act("a", "A gives up and returns 503 to the user"),
];

const topOnlyTimeline: Entry[] = [
  msg("a", "b", "A, attempt 1"),
  msg("b", "c", "B, its only attempt"),
  msg("c", "d", "C, its only attempt, refused", true),
  msg("b", "a", "error, passed straight up"),
  act("a", "A, attempt 2: one call each to B, C and D"),
  act("a", "A gives up and returns 503 to the user"),
];

export default {
  id: "system-design.scaling-a-service.timeouts-retries-and-circuit-breakers",
  code: "SD-P2.3",
  track: "system-design",
  tier: "platinum",
  subtier: 2,
  pattern: "Scaling a Service",
  name: "Timeouts, Retries and Circuit Breakers",
  summary:
    "Keep one slow or failing service from dragging down everything that calls it: a timeout on every call, retries only where a repeat is harmless and spaced out with backoff and jitter, and a circuit breaker that stops calling a service that keeps failing.",
  buildsOn: [
    "system-design.scaling-a-service.load-balancing",
    "system-design.api-design.rest-resource-design",
    "system-design.api-design.api-patterns",
  ],
  followedBy: [
    "system-design.realtime-and-asynchronous-patterns.managing-long-running-tasks",
    "system-design.building-blocks.queues-and-streams",
  ],

  triggers: [
    "the downstream service is slow",
    "retry",
    "cascading failure",
    "everything timed out at once",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A network call can fail fast, fail slowly, or never answer. A timeout turns the last two into a fast failure. Without one, a caller holds a thread or a connection for as long as the callee hangs, and once every thread is waiting the caller serves nothing at all.",
      },
      {
        kind: "text",
        text: "Set a timeout a little above the callee's normal slow case, and inside the time the user will wait. Down a chain of calls, each timeout should be shorter than the one above it.",
      },
      {
        kind: "text",
        text: "Retry only what is likely to pass and harmless to repeat. Wait longer before each retry, which is exponential backoff, and wait a random part of that, which is jitter. Cap both the wait and the number of attempts. Why each part matters is yours to work out from the drills.",
      },
      {
        kind: "text",
        text: "Retries multiply across layers: each attempt at one layer becomes a full set of attempts at the next. Retry in one layer and let the others fail fast.",
      },
      {
        kind: "text",
        text: "A circuit breaker stops calls to a dependency that keeps failing. Closed, it passes calls and counts failures. Past a threshold it opens, and calls fail at once without being sent. After a cool-down it goes half-open and lets a trial call through: success closes it, and failure opens it again.",
      },
    ],
    links: [
      {
        title: "Networking Essentials for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials",
        note: "the section on handling failures and fault modes",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "timeouts",
        title: "Timeouts",
        statement: "Give every network call a timeout and explain what happens without one.",
        opening:
          '"Your booking service calls a seat-map service, and the seat map suddenly takes 45 seconds to answer. What happens to booking, and what would you change?"',
        level4:
          '"Without a timeout, each booking request holds a thread for the full 45 seconds. With a pool of 120 threads and 30 requests a second, the pool is gone in four seconds, and then even pages that never call the seat map wait, because they share the pool. That is how one slow service takes down its callers. So every network call gets a timeout, set a little above the callee\'s normal slow case, such as its 99th percentile, and inside the time the user will wait. Down a chain the timeouts must shrink, or better, a deadline travels with the request so the bottom stops when the top has given up. The edge case is a call that changes state: after a timeout I do not know whether it happened, so what I do next depends on idempotency."',
        belowLevel4:
          "The player trusts library defaults, which often wait forever, or sets the same timeout at every layer of a chain.",
      },
      {
        id: "idempotent-retries",
        title: "Only idempotent retries",
        statement: "Retry only operations that are idempotent.",
        opening: '"Which failed calls would you retry automatically, and which not?"',
        level4:
          '"I retry when the failure is likely to pass and a repeat cannot do harm: a timeout, a connection reset, a 503 or a 429, on an idempotent call such as a GET, a PUT that sets a value, or a DELETE. I never retry a 400 or a 404, because the same request fails the same way. A POST that charges a card is the dangerous case. After a timeout I cannot tell whether the charge happened, and a blind retry may charge twice, so I make it safe first with an idempotency key, which lets the server return the first result to the repeat, or I check the payment\'s status before trying again. A 429 also says how long to wait, and I honour it."',
        belowLevel4:
          "The player retries every failure, or treats a timed-out POST as one that certainly failed.",
        followUps: [
          {
            when: 'The player says "retry the POST after a timeout".',
            ask: '"The first request reached the provider and charged the card. What does the customer see after your retry?"',
          },
        ],
      },
      {
        id: "backoff-jitter",
        title: "Backoff and jitter",
        statement: "Use exponential backoff with jitter and explain what each part prevents.",
        opening: '"How long should a client wait before each retry?"',
        level4:
          '"Longer each time, and a random amount. Exponential backoff, say 100 ms, then 200, then 400, gives a struggling service room to recover instead of hitting it hardest when it is weakest. Jitter picks a random wait up to that value, so a thousand clients that failed together do not come back together in waves. I cap the wait, say at 2 seconds, and the attempts at about three, because without caps the eleventh retry alone can wait over 100 seconds, long after the user has left. If the server sends Retry-After, I use it. A fixed delay is the alternative I reject: it keeps every client in step and never eases off."',
        belowLevel4:
          "The player retries at once or at a fixed interval, or cannot say what jitter adds to backoff.",
      },
      {
        id: "circuit-breaker",
        title: "Circuit breaker",
        statement: "Walk a circuit breaker through closed, open and half-open.",
        opening: '"What is a circuit breaker, and what does it do during an outage?"',
        level4:
          '"It wraps the calls to one dependency. Closed is normal: calls go through and it counts failures. When failures cross a threshold, say five in a row or half the calls in ten seconds, it opens, and for a cool-down period every call fails at once without touching the dependency, so callers stop waiting on timeouts and the dependency gets room to recover. When the cool-down ends it goes half-open and lets a trial call through. If that succeeds it closes, and if it fails it opens for another period. While it is open I need a fallback, such as saved prices or a clear error. One edge case: if the dependency recovers during the open period, nobody notices until the next trial, so the cool-down trades recovery time against load."',
        belowLevel4:
          "The player says an open breaker keeps sending requests, or leaves out the half-open state.",
      },
      {
        id: "amplification",
        title: "Retries multiply",
        statement: "Show how retries at several layers multiply load.",
        opening:
          '"A request passes through four services before reaching a database that is down. Each service makes two attempts. How many calls reach the database?"',
        level4:
          '"Each layer makes two attempts for every call it receives, so the counts multiply: two calls at the second service, four at the third, eight at the fourth, and sixteen at the database for one user request. At 500 user requests a second that is 8,000 calls a second aimed at something already down. The fix is to retry in one place, usually the layer nearest the failure, and let the others fail fast, with a retry budget, such as retries capped at ten percent of calls, and breakers so that a known outage stops retries altogether. I also check that inner timeouts are shorter than outer ones, or the outer layer retries while the inner one is still working."',
        belowLevel4:
          "The player adds the attempts instead of multiplying them, or does not see that retrying at every layer is the problem.",
      },
    ],
  },

  drills: [
    {
      id: "deadlines",
      type: "trace",
      title: "A slow service at the bottom of a chain",
      subskills: ["timeouts"],
      prompt: [
        "Web calls Orders, which calls Pricing, which calls Tax. Web's timeout on Orders is 3 s, Orders' timeout on Pricing is 2 s, and Pricing's timeout on Tax is 1 s. Tax has started taking 60 s to answer.",
        "Follow one user request. For each event, give when it happens, in seconds after the request reaches Web, and the state afterwards. Ignore network time.",
        "The last two rows change one timeout: Pricing's timeout on Tax is now 5 s, and everything else stays the same.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "when", label: "When (s)", marking: "exact" },
          { id: "state", label: "State afterwards", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Pricing sends its call to Tax.",
            cells: { when: "0", state: "Pricing holds one thread while it waits." },
            calc: { when: "0" },
          },
          {
            prompt: "Pricing stops waiting for Tax.",
            cells: {
              when: "1",
              state: "Its 1 s timeout fires. It frees the thread and returns an error to Orders.",
            },
            calc: { when: "0 + 1" },
          },
          {
            prompt: "Orders answers Web.",
            cells: {
              when: "1",
              state:
                "Orders gets the error well inside its own 2 s timeout and passes an error, or a fallback, up to Web.",
            },
            calc: { when: "0 + 1" },
          },
          {
            prompt: "The user sees a response.",
            cells: {
              when: "1",
              state: "An error, or a page without prices, after one second instead of a hang.",
            },
            calc: { when: "0 + 1" },
          },
          {
            prompt: "Tax finishes the work.",
            cells: {
              when: "60",
              state: "Nobody is waiting, so the work is wasted.",
            },
            calc: { when: "0 + 60" },
          },
          {
            prompt: "With a 5 s timeout on Tax: Orders stops waiting for Pricing.",
            cells: {
              when: "2",
              state: "Orders gives up and answers Web, while Pricing is still waiting on Tax.",
            },
            calc: { when: "0 + 2" },
          },
          {
            prompt: "With a 5 s timeout on Tax: Pricing stops waiting for Tax.",
            cells: {
              when: "5",
              state: "Pricing frees the thread it held for 3 s after Orders had stopped waiting.",
            },
            calc: { when: "0 + 5", state: "5 - 2" },
          },
        ],
      },
    },
    {
      id: "no-timeouts",
      type: "predict",
      title: "No timeouts anywhere",
      subskills: ["timeouts"],
      prompt: [
        "Web calls Orders, which calls Pricing, which calls Tax, and Tax takes 60 s to answer. No call has a timeout. Web has 50 threads, and Orders and Pricing have 10 each.",
        "A request takes a thread in every service it reaches and keeps it until its answer comes back. A call that finds no free thread waits for one, while its caller keeps its own thread.",
        "Checkout requests arrive at 20 a second, the first at 0 s. Other pages use only Web; treat them, and the network, as taking no time.",
        "For each event, give when it happens and what users of the site see from then on.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "when", label: "When (s)", marking: "exact" },
          { id: "sees", label: "What users see", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The first checkout request finds no free thread in Orders.",
            cells: {
              when: "0.5",
              sees: "Checkout hangs, because requests 1 to 10 hold all ten threads. Other pages still work.",
            },
            calc: { when: "10 / 20" },
          },
          {
            prompt: "The first checkout request finds no free thread in Web.",
            cells: {
              when: "2.5",
              sees: "Every page hangs, even the home page, which never calls Tax: fifty stuck checkouts hold every Web thread.",
            },
            calc: { when: "50 / 20" },
          },
          {
            prompt: "The first thread in Pricing is freed.",
            cells: {
              when: "60",
              sees: "The first checkout finishes after a minute. Everyone behind it is still waiting.",
            },
            calc: { when: "0 + 60" },
          },
        ],
      },
    },
    {
      id: "breaker-walk",
      type: "trace",
      title: "A breaker through eight calls",
      subskills: ["circuit-breaker"],
      prompt: [
        "A circuit breaker opens after 5 failures in a row and stays open for 30 s. Then it goes half-open and lets one trial call through: success closes it, and failure opens it for another 30 s.",
        "It starts closed with no failures. For each call, give the breaker's state when the call arrives, whether the call reaches the service, the state afterwards, and why.",
      ],
      table: {
        promptLabel: "Call",
        columns: [
          {
            id: "arrives",
            label: "State on arrival",
            marking: "choice",
            options: ["Closed", "Open", "Half-open"],
          },
          {
            id: "reaches",
            label: "Reaches the service",
            marking: "choice",
            options: ["Yes", "No"],
          },
          {
            id: "after",
            label: "State afterwards",
            marking: "choice",
            options: ["Closed", "Open", "Half-open"],
          },
          { id: "note", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "t=0 s: the call fails.",
            cells: { arrives: "Closed", reaches: "Yes", after: "Closed", note: "One failure." },
          },
          {
            prompt: "t=1, 2 and 3 s: three calls, all failing.",
            cells: {
              arrives: "Closed",
              reaches: "Yes",
              after: "Closed",
              note: "Four failures in a row, one short of the threshold.",
            },
          },
          {
            prompt: "t=4 s: the call fails.",
            cells: {
              arrives: "Closed",
              reaches: "Yes",
              after: "Open",
              note: "The fifth failure in a row opens it until 34 s.",
            },
            calc: { note: "4 + 30" },
          },
          {
            prompt: "t=10 s: a call arrives.",
            cells: {
              arrives: "Open",
              reaches: "No",
              after: "Open",
              note: "It fails at once without being sent.",
            },
          },
          {
            prompt: "t=35 s: a call arrives, and the service is still failing.",
            cells: {
              arrives: "Half-open",
              reaches: "Yes",
              after: "Open",
              note: "It is the trial call. It fails, so the breaker opens again until 65 s.",
            },
            calc: { note: "35 + 30" },
          },
          {
            prompt: "t=50 s: a call arrives, and the service has recovered.",
            cells: {
              arrives: "Open",
              reaches: "No",
              after: "Open",
              note: "The breaker cannot know about the recovery until its next trial.",
            },
          },
          {
            prompt: "t=66 s: a call arrives and would succeed.",
            cells: {
              arrives: "Half-open",
              reaches: "Yes",
              after: "Closed",
              note: "The trial succeeds, so the breaker closes.",
            },
          },
          {
            prompt: "t=67 s: the call fails.",
            cells: {
              arrives: "Closed",
              reaches: "Yes",
              after: "Closed",
              note: "The count starts again at one failure.",
            },
          },
        ],
      },
    },
    {
      id: "retry-multiplication",
      type: "predict",
      title: "Calls that reach the bottom",
      subskills: ["amplification"],
      prompt: [
        "A user request enters service A, which calls B, which calls C, which calls the database D. Every attempt counts as a call.",
        "Unless a row says otherwise, D is down and every call to it fails at once.",
        "For each policy, give the number of calls that reach D and why.",
      ],
      table: {
        promptLabel: "Policy",
        columns: [
          { id: "calls", label: "Calls reaching D", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A, B and C each make 1 attempt and up to 3 retries.",
            cells: {
              calls: "64",
              why: "Four attempts per layer, 4 times 4 times 4: each attempt at one layer becomes four at the next.",
            },
            calc: { calls: "(1 + 3) ** 3", why: "1 + 3" },
          },
          {
            prompt: "A, B and C each make up to 6 attempts in all.",
            cells: {
              calls: "216",
              why: "6 times 6 times 6. Count attempts, not retries: 6 attempts is the first try and 5 retries.",
            },
            calc: { calls: "6 * 6 * 6", why: "6 - 1" },
          },
          {
            prompt: "Only A retries, 1 attempt and up to 3 retries. B and C make 1 attempt each.",
            cells: { calls: "4", why: "Each of A's attempts passes straight down once." },
            calc: { calls: "(1 + 3) * 1 * 1" },
          },
          {
            prompt: "Only C retries, 1 attempt and up to 3 retries. A and B make 1 attempt each.",
            cells: {
              calls: "4",
              why: "The same count, with the retry next to the failure, where it costs least.",
            },
            calc: { calls: "1 * 1 * (1 + 3)" },
          },
          {
            prompt: "A and C each make up to 6 attempts in all. B makes 1.",
            cells: { calls: "36", why: "6 times 1 times 6." },
            calc: { calls: "6 * 1 * 6" },
          },
          {
            prompt:
              "Every layer makes 1 attempt and up to 3 retries, and D fails only the first call it gets.",
            cells: {
              calls: "2",
              why: "C's first retry succeeds, so B and A never see a failure.",
            },
            calc: { calls: "1 + 1" },
          },
          {
            prompt:
              "Every layer makes 1 attempt and up to 3 retries, D is down, and 250 user requests arrive each second. Give the calls reaching D each second.",
            cells: {
              calls: "16,000",
              why: "64 calls for each request, so 16,000 a second aimed at a database that is already down.",
            },
            calc: { calls: "(1 + 3) ** 3 * 250", why: ["(1 + 3) ** 3", "(1 + 3) ** 3 * 250"] },
          },
        ],
      },
    },
    {
      id: "backoff-waves",
      type: "predict",
      title: "When a thousand retries land",
      subskills: ["backoff-jitter"],
      prompt: [
        "A service restarts, and 1,000 clients see their calls fail at the same moment. Each client then retries under the policy in the row.",
        "Times are measured from the failure, and a call takes no time. Say whether the clients' retries stay in step, and when they land.",
      ],
      table: {
        promptLabel: "Policy",
        columns: [
          { id: "in-step", label: "Retries in step", marking: "choice", options: ["Yes", "No"] },
          { id: "when", label: "When they land", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Retry at once, three times.",
            cells: {
              "in-step": "Yes",
              when: "1,000 retries at once, three times over, while the service is still starting.",
            },
          },
          {
            prompt: "Wait 1 s before each of three retries.",
            cells: { "in-step": "Yes", when: "1,000 at 1 s, 1,000 at 2 s and 1,000 at 3 s." },
            calc: { when: ["1", "1 + 1", "1 + 1 + 1"] },
          },
          {
            prompt: "Wait 100 ms, then 200 ms, then 400 ms.",
            cells: {
              "in-step": "Yes",
              when: "1,000 at 100 ms, 1,000 at 300 ms and 1,000 at 700 ms.",
            },
            calc: { when: ["100", "100 + 200", "100 + 200 + 400"] },
          },
          {
            prompt: "Wait a random time up to 100 ms, then up to 200 ms, then up to 400 ms.",
            cells: {
              "in-step": "No",
              when: "The first 1,000 are spread over 100 ms, and each later wave is spread wider.",
            },
          },
          {
            prompt:
              "Random waits whose upper limit doubles from 100 ms with no cap, for 11 retries. Say too how long the 11th wait can be.",
            cells: {
              "in-step": "No",
              when: "Spread out, each wave wider than the last. The 11th wait can reach 102.4 s.",
            },
            calc: { when: "0.1 * 2 ** 10" },
          },
        ],
      },
    },
    {
      id: "quote-retry-policy",
      type: "implement",
      title: "A retry policy for a price feed",
      subskills: ["timeouts", "idempotent-retries", "backoff-jitter", "circuit-breaker"],
      prompt: [
        "A share-trading app shows prices. Its backend calls an internal quote service with `GET /quotes?symbols=...`.",
        "The quote service usually answers in 40 ms, its 99th percentile is 300 ms, and under load it sometimes returns 503. The screen must show prices within 2 seconds.",
        "Write the timeout and retry policy for this call by answering each question.",
      ],
      answer: {
        promptLabel: "Question",
        columns: [{ id: "value", label: "Your policy", marking: "judged" }],
        rows: [
          {
            prompt: "How long may one attempt take, and which figure does that follow from?",
            cells: {
              value:
                "500 ms, above the 99th percentile of 300 ms, so that healthy calls are not cut off.",
            },
          },
          {
            prompt: "How many attempts do you make, and how long can they all take at worst?",
            cells: {
              value:
                "3 attempts. At 500 ms each, with waits of up to 100 and 200 ms, they take at most 1.8 s.",
            },
            calc: { value: "(3 * 500 + 100 + 200) / 1_000" },
          },
          {
            prompt:
              "How long is the wait before each retry, and what does each part of it prevent?",
            cells: {
              value:
                "A random wait of up to 100 ms, then of up to 200 ms. Longer waits stop the backend from pressing a service that is struggling, and the random part stops its instances from retrying in step.",
            },
          },
          {
            prompt: "Which failures do you retry, and why does a repeat of this call do no harm?",
            cells: {
              value:
                "Timeouts, connection errors and 503. The call is a `GET`, so it changes nothing.",
            },
          },
          {
            prompt: "Which failures do you not retry, and why?",
            cells: { value: "400, 401 and 404, because the same request fails the same way." },
          },
          {
            prompt: "In a long outage, when do calls stop altogether, and how do they start again?",
            cells: {
              value:
                "A circuit breaker opens when about half the calls in 10 s fail, and lets a trial call through after 5 s.",
            },
          },
          {
            prompt: "What does the screen show when no price has arrived in time?",
            cells: { value: "The last known prices, marked as delayed." },
          },
        ],
      },
      markingNotes: [
        "Other numbers are right when they follow from the latency figures and the 2 s limit. A timeout below the 99th percentile, such as 100 ms, cuts off healthy calls.",
        "Attempts and waits that can add up to more than 2 s break the screen's limit.",
        "A wait with no random part lets every instance of the backend retry at the same moment.",
        "A 429 is worth retrying too, after the wait it names.",
        "Any fallback is right if nobody could take it for a live price.",
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "timeline", type: "lanes" },
      { id: "system", type: "system" },
    ],
    presets: [
      {
        id: "A",
        label: "Time out, back off with jitter, retry",
        steps: [
          {
            caption: "Checkout calls pricing with a 500 ms timeout and up to three attempts.",
            views: [retryLanes(0, 0), shop(attempts(0), working(0), null)],
          },
          {
            caption: "A shopper opens the basket.",
            views: [
              retryLanes(1, 0),
              shop(attempts(0), working(0), {
                from: "shopper",
                to: "checkout",
                text: "GET /basket",
              }),
            ],
          },
          {
            caption: "Checkout asks pricing for the prices.",
            views: [
              retryLanes(2, 1),
              shop(attempts(1), working(1), {
                from: "checkout",
                to: "pricing",
                text: "attempt 1",
              }),
            ],
          },
          {
            caption:
              "Pricing has not answered in 500 ms, so checkout stops waiting and picks a random wait.",
            ask: {
              kind: "value",
              prompt: "Is it safe for checkout to send the call again?",
              answer: "Yes. It is a `GET`, so a repeat changes nothing.",
            },
            views: [retryLanes(3, 1), shop(attempts(1), working(1), null)],
          },
          {
            caption: "Checkout sends attempt 2.",
            views: [
              retryLanes(4, 2),
              shop(attempts(2), working(2), {
                from: "checkout",
                to: "pricing",
                text: "attempt 2",
              }),
            ],
          },
          {
            caption: "The overloaded pricing service refuses at once.",
            views: [
              retryLanes(5, 2),
              shop(attempts(2), working(1), {
                from: "pricing",
                to: "checkout",
                text: "503 Service Unavailable",
              }),
            ],
          },
          {
            caption: "Checkout waits again, up to twice as long as before.",
            ask: {
              kind: "value",
              prompt: "Why a random wait instead of exactly 400 ms?",
              answer:
                "So that the many checkout instances that failed together do not retry together.",
            },
            views: [retryLanes(6, 2), shop(attempts(2), working(1), null)],
          },
          {
            caption: "Checkout sends attempt 3.",
            views: [
              retryLanes(7, 3),
              shop(attempts(3), working(2), {
                from: "checkout",
                to: "pricing",
                text: "attempt 3",
              }),
            ],
          },
          {
            caption: "Pricing answers attempt 3.",
            views: [
              retryLanes(8, 3),
              shop(attempts(3), working(1), {
                from: "pricing",
                to: "checkout",
                text: "200 with prices",
              }),
            ],
          },
          {
            caption: "The shopper gets the basket after one second.",
            views: [
              retryLanes(9, 3),
              shop(attempts(3), working(1), {
                from: "checkout",
                to: "shopper",
                text: "200 with the basket",
              }),
            ],
          },
          {
            caption: "Pricing finally finishes attempt 1, and the answer goes nowhere.",
            views: [retryLanes(10, 3), shop(attempts(3), working(0), null)],
          },
        ],
        switches: [
          {
            id: "no-timeout",
            label: "Remove the timeout",
            steps: [
              {
                caption: "Checkout has 100 threads and calls pricing with no timeout.",
                views: [hangLanes(0, 0), shop(threads(0), working(0), null)],
              },
              {
                caption: "A shopper opens the basket.",
                views: [
                  hangLanes(1, 1),
                  shop(threads(1), working(0), {
                    from: "shopper",
                    to: "checkout",
                    text: "GET /basket",
                  }),
                ],
              },
              {
                caption: "Checkout calls pricing, which hangs.",
                views: [
                  hangLanes(2, 1),
                  shop(threads(1), working(1), {
                    from: "checkout",
                    to: "pricing",
                    text: "GET /prices",
                  }),
                ],
              },
              {
                caption:
                  "Twenty basket requests a second keep arriving, and each one waits on pricing.",
                views: [hangLanes(3, 100), shop(threads(100), working(100), null)],
              },
              {
                caption: "After five seconds every checkout thread is waiting.",
                ask: {
                  kind: "value",
                  prompt:
                    "A shopper now opens their order history, which never calls pricing. What happens?",
                  answer: "It waits too, because every checkout thread is stuck on pricing.",
                },
                views: [hangLanes(4, 100), shop(threads(100), working(100), null)],
              },
              {
                caption: "The first shopper gives up.",
                views: [hangLanes(5, 100), shop(threads(100), working(100), null)],
              },
              {
                caption:
                  "Pricing answers after 30 seconds, for a shopper who has gone, and a queued request takes the freed thread at once.",
                views: [
                  hangLanes(6, 100),
                  shop(threads(100), working(100), {
                    from: "pricing",
                    to: "checkout",
                    text: "200 with prices",
                  }),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "A circuit breaker through one outage and one recovery",
        steps: [
          {
            caption: "The breaker is closed. It opens after 3 failures in a row, for 10 s.",
            views: [breakerLanes(0, "closed", 0, "none"), breakerSystem("closed", 0, true, null)],
          },
          {
            caption: "Call 1 reaches pricing, which is down, and fails.",
            views: [
              breakerLanes(1, "closed", 1, "none"),
              breakerSystem("closed", 1, true, { from: "checkout", to: "pricing", text: "call 1" }),
            ],
          },
          {
            caption: "Call 2 fails too.",
            views: [
              breakerLanes(2, "closed", 2, "none"),
              breakerSystem("closed", 2, true, { from: "checkout", to: "pricing", text: "call 2" }),
            ],
          },
          {
            caption: "Call 3 is the third failure in a row, so the breaker opens until 12 s.",
            ask: {
              kind: "choice",
              prompt:
                "Call 3 fails too, the third failure in a row. What state will the breaker be in?",
              options: ["Closed", "Open", "Half-open"],
              answer: "Open",
            },
            views: [
              breakerLanes(3, "open", 3, "12 s"),
              breakerSystem("open", 3, true, { from: "checkout", to: "pricing", text: "call 3" }),
            ],
          },
          {
            caption: "Call 4 fails at once, and checkout shows saved prices.",
            ask: {
              kind: "choice",
              prompt: "Does call 4 reach pricing?",
              options: ["Yes", "No"],
              answer: "No",
            },
            views: [breakerLanes(4, "open", 3, "12 s"), breakerSystem("open", 3, true, null)],
          },
          {
            caption: "The open period ends, and the breaker goes half-open.",
            views: [
              breakerLanes(5, "half-open", 3, "none"),
              breakerSystem("half-open", 3, true, null),
            ],
          },
          {
            caption: "The trial call fails, so the breaker opens again until 22 s.",
            views: [
              breakerLanes(6, "open", 3, "22 s"),
              breakerSystem("open", 4, true, {
                from: "checkout",
                to: "pricing",
                text: "trial call 5",
              }),
            ],
          },
          {
            caption: "Pricing recovers at 15 s.",
            views: [breakerLanes(7, "open", 3, "22 s"), breakerSystem("open", 4, false, null)],
          },
          {
            caption: "Call 6 still fails at once, because the breaker is open.",
            ask: {
              kind: "value",
              prompt: "Pricing is healthy again. When will a call next reach it?",
              answer: "At 22 s, when the breaker lets its next trial call through.",
            },
            views: [breakerLanes(8, "open", 3, "22 s"), breakerSystem("open", 4, false, null)],
          },
          {
            caption: "The open period ends again, and the breaker goes half-open.",
            views: [
              breakerLanes(9, "half-open", 3, "none"),
              breakerSystem("half-open", 4, false, null),
            ],
          },
          {
            caption: "The trial call succeeds, so the breaker closes and clears its count.",
            views: [
              breakerLanes(10, "closed", 0, "none"),
              breakerSystem("closed", 5, false, {
                from: "checkout",
                to: "pricing",
                text: "trial call 7",
              }),
            ],
          },
          {
            caption: "Call 8 goes through as normal.",
            views: [
              breakerLanes(11, "closed", 0, "none"),
              breakerSystem("closed", 6, false, {
                from: "checkout",
                to: "pricing",
                text: "call 8",
              }),
            ],
          },
        ],
      },
      {
        id: "C",
        label: "Three layers each make two attempts",
        steps: [
          {
            caption:
              "A calls B, B calls C, C calls the database D, and D is down. Every layer makes up to 2 attempts.",
            views: [lanes(chainLanes, []), chainSystem(0, 0, 0, null)],
          },
          {
            caption: "A calls B.",
            views: [
              lanes(chainLanes, cTimeline.slice(0, 1)),
              chainSystem(1, 0, 0, { from: "a", to: "b", text: "attempt 1" }),
            ],
          },
          {
            caption: "B calls C.",
            views: [
              lanes(chainLanes, cTimeline.slice(0, 2)),
              chainSystem(1, 1, 0, { from: "b", to: "c", text: "attempt 1" }),
            ],
          },
          {
            caption: "C tries D twice, and both calls are refused.",
            views: [
              lanes(chainLanes, cTimeline.slice(0, 3)),
              chainSystem(1, 1, 2, { from: "c", to: "d", text: "2 attempts", lost: true }),
            ],
          },
          {
            caption: "C gives up and returns an error to B.",
            ask: {
              kind: "value",
              prompt: "How many calls will D have received when B gives up?",
              answer: "4: B tries C twice, and each time C tries D twice.",
            },
            views: [
              lanes(chainLanes, cTimeline.slice(0, 4)),
              chainSystem(1, 1, 2, { from: "c", to: "b", text: "error" }),
            ],
          },
          {
            caption: "B tries C a second time.",
            views: [
              lanes(chainLanes, cTimeline.slice(0, 5)),
              chainSystem(1, 2, 2, { from: "b", to: "c", text: "attempt 2" }),
            ],
          },
          {
            caption: "C tries D twice more.",
            views: [
              lanes(chainLanes, cTimeline.slice(0, 6)),
              chainSystem(1, 2, 4, { from: "c", to: "d", text: "2 attempts", lost: true }),
            ],
          },
          {
            caption: "C returns an error again.",
            views: [
              lanes(chainLanes, cTimeline.slice(0, 7)),
              chainSystem(1, 2, 4, { from: "c", to: "b", text: "error" }),
            ],
          },
          {
            caption: "B gives up and returns an error to A.",
            views: [
              lanes(chainLanes, cTimeline.slice(0, 8)),
              chainSystem(1, 2, 4, { from: "b", to: "a", text: "error" }),
            ],
          },
          {
            caption: "A's second attempt repeats everything below it.",
            ask: {
              kind: "value",
              prompt: "How many calls will D have received after this attempt?",
              answer: "8",
            },
            views: [
              lanes(chainLanes, cTimeline.slice(0, 9)),
              chainSystem(2, 4, 8, { from: "a", to: "b", text: "attempt 2" }),
            ],
          },
          {
            caption:
              "The user gets one error, after 8 calls to a database that was down all along.",
            views: [
              lanes(chainLanes, cTimeline),
              chainSystem(2, 4, 8, { from: "a", to: "user", text: "503" }),
            ],
          },
        ],
        switches: [
          {
            id: "retry-only-at-top",
            label: "Retry only in A",
            steps: [
              {
                caption: "Only A retries, up to 2 attempts. B and C make one attempt each.",
                views: [lanes(chainLanes, []), chainSystem(0, 0, 0, null)],
              },
              {
                caption: "A calls B.",
                views: [
                  lanes(chainLanes, topOnlyTimeline.slice(0, 1)),
                  chainSystem(1, 0, 0, { from: "a", to: "b", text: "attempt 1" }),
                ],
              },
              {
                caption: "B calls C once.",
                views: [
                  lanes(chainLanes, topOnlyTimeline.slice(0, 2)),
                  chainSystem(1, 1, 0, { from: "b", to: "c", text: "only attempt" }),
                ],
              },
              {
                caption: "C calls D once, and it is refused.",
                views: [
                  lanes(chainLanes, topOnlyTimeline.slice(0, 3)),
                  chainSystem(1, 1, 1, { from: "c", to: "d", text: "only attempt", lost: true }),
                ],
              },
              {
                caption: "The error goes straight up to A.",
                ask: {
                  kind: "value",
                  prompt: "How many calls will D have received when A gives up?",
                  answer: "2",
                },
                views: [
                  lanes(chainLanes, topOnlyTimeline.slice(0, 4)),
                  chainSystem(1, 1, 1, { from: "b", to: "a", text: "error" }),
                ],
              },
              {
                caption: "A's second attempt sends one more call down the chain.",
                views: [
                  lanes(chainLanes, topOnlyTimeline.slice(0, 5)),
                  chainSystem(2, 2, 2, { from: "a", to: "b", text: "attempt 2" }),
                ],
              },
              {
                caption: "The user gets the same error after 2 calls to D instead of 8.",
                views: [
                  lanes(chainLanes, topOnlyTimeline),
                  chainSystem(2, 2, 2, { from: "a", to: "user", text: "503" }),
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
        id: "no-timeout-effect",
        subskill: "timeouts",
        question:
          "A service answers every page with threads from one pool. It calls a dependency with no timeout, and the dependency stops answering. What happens?",
        options: [
          { correct: true, text: "The waiting calls hold threads until none is left for any page" },
          {
            correct: false,
            text: "The calls fail after the few seconds that the library waits by default",
            wrongIdea: "Every client library comes with a short default timeout.",
          },
          {
            correct: false,
            text: "The pages that use the dependency hang, and the others stay fast",
            wrongIdea: "A slow dependency hurts only the requests that call it.",
          },
          {
            correct: false,
            text: "The network closes the silent connections, so the calls soon fail",
            wrongIdea: "The network notices when the other side has stopped working.",
          },
        ],
      },
      {
        id: "chain-timeouts",
        subskill: "timeouts",
        question: "A gateway calls Search, which calls Index. How should their timeouts compare?",
        options: [
          { correct: false, text: "All the same", wrongIdea: "One timeout suits every layer." },
          { correct: true, text: "Each inner timeout shorter than the one above it" },
          {
            correct: false,
            text: "Each inner timeout longer than the one above it",
            wrongIdea: "The calls nearest the bottom need the most time.",
          },
          {
            correct: false,
            text: "Only the outermost call needs one",
            wrongIdea: "When the outer call times out, the inner calls stop as well.",
          },
        ],
      },
      {
        id: "safe-retry",
        subskill: "idempotent-retries",
        question:
          "A client library retries some failures on its own. Which of these should it retry?",
        options: [
          {
            correct: false,
            text: "`POST /payments`, sent with no key, that timed out",
            wrongIdea: "A call that timed out has not happened.",
          },
          {
            correct: false,
            text: "`PUT /users/58/name` that was answered with 400",
            wrongIdea: "Any idempotent call is worth retrying, whatever the error.",
          },
          {
            correct: false,
            text: "`POST /messages` whose connection reset before an answer",
            wrongIdea: "A call that got no answer was never processed.",
          },
          { correct: true, text: "`DELETE /sessions/58` that timed out" },
        ],
      },
      {
        id: "timed-out-charge",
        subskill: "idempotent-retries",
        question: "A call that charges a card times out. What does the caller know?",
        options: [
          {
            correct: false,
            text: "The charge failed, so it can be sent again.",
            wrongIdea: "Every call is safe to retry.",
          },
          {
            correct: false,
            text: "The charge succeeded.",
            wrongIdea: "A slow answer is a late success.",
          },
          { correct: true, text: "Nothing: the charge may or may not have happened." },
          {
            correct: false,
            text: "The provider will refund any duplicate on its own.",
            wrongIdea: "The other side cleans up after an unsafe retry.",
          },
        ],
      },
      {
        id: "overloaded-503",
        subskill: "backoff-jitter",
        question:
          "Thousands of clients get a 503 from an overloaded service at the same moment. Which retry rule gives it the best chance to recover?",
        options: [
          {
            correct: false,
            text: "Up to four tries, with waits of exactly 1, 2 and then 4 seconds",
            wrongIdea: "Longer waits are enough to keep the clients apart.",
          },
          {
            correct: false,
            text: "One retry straight away, and then a random wait before the rest",
            wrongIdea: "One quick retry costs a struggling service nothing.",
          },
          {
            correct: true,
            text: "Up to four tries, each after a random wait from a growing range",
          },
          {
            correct: false,
            text: "Tries without limit, each after a random wait of up to ten seconds",
            wrongIdea: "Random waits make endless retries harmless.",
          },
        ],
      },
      {
        id: "jitter-purpose",
        subskill: "backoff-jitter",
        question: "What does jitter add to exponential backoff?",
        options: [
          { correct: true, text: "It keeps clients that failed together from retrying together" },
          {
            correct: false,
            text: "It makes each wait longer than the last, so the load eases off",
            wrongIdea: "Jitter and the growth of the waits are the same thing.",
          },
          {
            correct: false,
            text: "It limits the attempts, so that a client gives up in the end",
            wrongIdea: "Jitter decides when to stop.",
          },
          {
            correct: false,
            text: "It makes retries safe for calls that are not idempotent",
            wrongIdea: "Every call is safe to retry if the timing is right.",
          },
        ],
      },
      {
        id: "open-state",
        subskill: "circuit-breaker",
        question: "What does a circuit breaker do while it is open?",
        options: [
          {
            correct: false,
            text: "Sends every call, with a shorter timeout.",
            wrongIdea: "An open breaker keeps sending requests.",
          },
          { correct: true, text: "Fails each call at once without sending it." },
          {
            correct: false,
            text: "Holds calls until the dependency recovers, then sends them.",
            wrongIdea: "An open breaker queues calls for later.",
          },
          {
            correct: false,
            text: "Sends one call in ten and fails the rest.",
            wrongIdea: "An open breaker keeps sending some of the requests.",
          },
        ],
      },
      {
        id: "cool-down-ends",
        subskill: "circuit-breaker",
        question:
          "A breaker's open period ends while the dependency is still down. What happens to the next call?",
        options: [
          {
            correct: false,
            text: "It is sent, and so are those after it until enough of them have failed",
            wrongIdea: "An open breaker closes when its period ends.",
          },
          {
            correct: false,
            text: "It fails at once, because no health check has passed yet",
            wrongIdea: "A breaker reopens the way once a health check passes.",
          },
          {
            correct: false,
            text: "It waits while the breaker sends a test request of its own",
            wrongIdea: "A breaker finds out about a recovery with its own traffic.",
          },
          { correct: true, text: "It is sent as a trial, and its failure opens the breaker again" },
        ],
      },
      {
        id: "two-layers-five-attempts",
        subskill: "amplification",
        question:
          "Two services in a chain each make up to 5 attempts, and the database at the bottom is down. How many calls reach the database for one user request?",
        options: [
          { correct: false, text: "5", wrongIdea: "Counts the retries of one layer only." },
          {
            correct: false,
            text: "10",
            wrongIdea: "Adds the attempts of the layers instead of multiplying them.",
          },
          { correct: true, text: "25" },
          { correct: false, text: "125", wrongIdea: "Counts one layer too many." },
        ],
      },
      {
        id: "where-to-retry",
        subskill: "amplification",
        question:
          "Three layers each make up to 4 attempts, and the database below them is failing under the load. Which change takes the most calls off it?",
        options: [
          {
            correct: false,
            text: "Backoff with jitter at all three layers",
            wrongIdea: "Spreading retries out makes them fewer.",
          },
          {
            correct: false,
            text: "Half as many attempts at every layer",
            wrongIdea: "Fewer attempts everywhere do as much as retrying in one place.",
          },
          { correct: true, text: "Retries at one layer, with the others failing fast" },
          {
            correct: false,
            text: "A shorter timeout on the calls at every layer",
            wrongIdea: "Calls that fail sooner are retried less.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "retry-policy",
        fields: [
          {
            id: "timeout",
            label: "Timeout",
            asks: "The timeout for each attempt and the overall deadline, with the numbers behind them.",
            subskills: ["timeouts"],
          },
          {
            id: "retries",
            label: "Retries",
            asks: "What is retried, how many times, and what is never retried.",
            subskills: ["idempotent-retries", "amplification"],
          },
          {
            id: "safety",
            label: "Retry safety",
            asks: "What makes a repeat of this call harmless.",
            subskills: ["idempotent-retries"],
          },
          {
            id: "backoff",
            label: "Backoff",
            asks: "The wait before each retry and its random part.",
            subskills: ["backoff-jitter"],
          },
          {
            id: "breaker",
            label: "Breaker",
            asks: "When calls stop, and how they resume.",
            subskills: ["circuit-breaker"],
          },
          {
            id: "user",
            label: "What the user sees",
            asks: "What the user sees while the call is slow or failing.",
            subskills: ["timeouts", "circuit-breaker"],
          },
        ],
      },
      {
        id: "amplification",
        fields: [
          {
            id: "chain",
            label: "Call chain",
            asks: "The services and who calls whom.",
            subskills: ["amplification"],
          },
          {
            id: "counts",
            label: "Counts",
            asks: "The calls each service and the store receive for one tap, with the arithmetic, and then the calls a second that reach the store.",
            subskills: ["amplification"],
          },
          {
            id: "fix",
            label: "Fix",
            asks: "Where the retries should happen instead, what the other layers do, and how many calls then reach the bottom.",
            subskills: ["amplification", "circuit-breaker"],
          },
        ],
      },
      {
        id: "breaker-walk",
        fields: [
          {
            id: "settings",
            label: "Settings",
            asks: "What counts as a failure, the threshold, the open period and the trial rule, with a reason for the threshold.",
            subskills: ["circuit-breaker"],
          },
          {
            id: "outage",
            label: "Outage",
            asks: "Each change of state as the courier fails, with times, and what shoppers get meanwhile.",
            subskills: ["circuit-breaker", "timeouts"],
          },
          {
            id: "recovery",
            label: "Recovery",
            asks: "Each change of state as it recovers, with times, and how long calls stay off after the courier is back.",
            subskills: ["circuit-breaker"],
          },
          {
            id: "shared",
            label: "One or many",
            asks: "Whether the servers share one breaker or keep one each, and what that choice costs.",
            subskills: ["circuit-breaker"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "slow-payment-provider",
        form: "retry-policy",
        prompt:
          "A payment provider usually answers in 800 ms, and 99 answers in 100 arrive within 2.4 seconds, but now and then one takes 30 seconds. The shopper must hear something within 9 seconds. Set the timeout and retry policy for the call that charges a card, and justify each number.",
        judgeLooksFor: [
          "A timeout for each attempt argued from the provider's figures: a little above 2.4 seconds, or longer so that a slow charge is not abandoned, with the shopper told something in the meantime.",
          "An overall deadline that lets the shopper hear something within 9 seconds.",
          "What is retried, such as timeouts and 503, a small cap on the attempts, and what is never retried, such as a declined card or a 400.",
          "What makes a repeat harmless, such as an idempotency key or a check of the payment's status first.",
          "A wait before each retry that grows, with a random part.",
          "When calls stop in a long outage and how they resume, such as a breaker with a trial call.",
          "What the shopper sees in the slow case, such as a payment shown as pending and confirmed later.",
        ],
      },
      {
        id: "twenty-seven-calls",
        form: "amplification",
        prompt:
          "A phone app calls Feed, Feed calls Profiles, and Profiles calls a user store that is down. The app, Feed and Profiles each make up to 3 attempts. Work out how many calls reach the store for one tap in the app, and for 1,200 taps a second. Then change the policy and work it out again.",
        judgeLooksFor: [
          "The chain: three callers, one above the other, over a store that fails.",
          "The attempts multiply: 3 calls to Feed, 9 to Profiles and 27 to the store for one tap.",
          "32,400 calls a second reach the store at 1,200 taps a second.",
          "Retries in one layer only, while the other two pass the failure straight up.",
          "The new count: 3 calls to the store for one tap, or fewer with a retry budget or a breaker.",
        ],
      },
      {
        id: "breaker-outage",
        form: "breaker-walk",
        prompt:
          "A checkout asks a courier company for a delivery price 80 times a second, from ten servers. Choose the settings of a circuit breaker for that call, then walk it through one outage and one recovery.",
        judgeLooksFor: [
          "What counts as a failure, such as a timeout or a 5xx but not a 4xx, and a threshold argued from the traffic, such as half the calls in ten seconds.",
          "Closed to open when the threshold is passed, with a time. From then on calls fail at once and shoppers get a fallback, such as a standard delivery price.",
          "Open to half-open when the open period ends, with a trial call. A failed trial opens it again.",
          "A successful trial closes it. The courier can have been back for up to a whole open period before that.",
          "One breaker for each server or one for all, with a cost, such as each server having to see the failures for itself, or a shared state that every call has to read.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"What is your timeout, and which number did you derive it from?"',
    '"Which of your calls is unsafe to repeat, and what makes the retry safe?"',
    '"A thousand clients fail at the same moment. When do their retries land?"',
    '"How many calls reach the bottom of your chain while it is down?"',
  ],
} satisfies SubconceptInput;
