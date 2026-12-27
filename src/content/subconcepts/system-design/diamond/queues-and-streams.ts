// SD-D3.2 Queues and Streams, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Hop = { from: string; to: string; text: string; lost?: boolean };
type Var = { name: string; value: string | number };
type Status = "up" | "down";

// Preset A: an upload service queues thumbnail jobs t-1 and t-2. A delivered message is hidden
// for 15 s, and comes back if it is not acknowledged by then.

function thumbs(opts: {
  w1: Status;
  w1Doing: string;
  w2Doing: string;
  writes: number;
  request: Hop | null;
}) {
  return {
    type: "system" as const,
    components: [
      { id: "api", label: "Upload service", kind: "service" as const },
      { id: "queue", label: "Thumbnail queue", kind: "queue" as const },
      {
        id: "w1",
        label: "Worker W1",
        kind: "worker" as const,
        status: opts.w1,
        counters: [{ name: "working on", value: opts.w1Doing }],
      },
      {
        id: "w2",
        label: "Worker W2",
        kind: "worker" as const,
        counters: [{ name: "working on", value: opts.w2Doing }],
      },
      {
        id: "store",
        label: "Thumbnail store",
        kind: "store" as const,
        counters: [{ name: "thumbnails written", value: opts.writes }],
      },
    ],
    links: [
      { from: "api", to: "queue" },
      { from: "queue", to: "w1" },
      { from: "queue", to: "w2" },
      { from: "w1", to: "store" },
      { from: "w2", to: "store" },
    ],
    request: opts.request,
  };
}

function queueState(visible: string[], inFlight: string[], vars: Var[]) {
  return {
    type: "sequence" as const,
    arrays: [
      { name: "visible", cells: visible },
      { name: "in flight", cells: inFlight },
    ],
    vars,
  };
}

const clock = (s: number, t1: number, t2: number): Var[] => [
  { name: "time", value: `${s} s` },
  { name: "t-1 deliveries", value: t1 },
  { name: "t-2 deliveries", value: t2 },
];

// Preset B: a stream of order events with two partitions, chosen by customer number % 2.

const p0Events = ["c4: placed"];
const p1Events = ["c7: placed", "c7: paid"];

function orderStream(opts: { email: number; stats: number; audit?: number; request: Hop | null }) {
  const reader = (id: string, label: string, read: number) => ({
    id,
    label,
    kind: "worker" as const,
    counters: [{ name: "events read", value: read }],
  });
  return {
    type: "system" as const,
    components: [
      { id: "orders", label: "Order service", kind: "service" as const },
      { id: "stream", label: "Order events stream", kind: "queue" as const },
      reader("email", "Group email", opts.email),
      reader("stats", "Group stats", opts.stats),
      ...(opts.audit === undefined ? [] : [reader("audit", "Group audit", opts.audit)]),
    ],
    links: [
      { from: "orders", to: "stream" },
      { from: "stream", to: "email" },
      { from: "stream", to: "stats" },
      ...(opts.audit === undefined ? [] : [{ from: "stream", to: "audit" }]),
    ],
    request: opts.request,
  };
}

/** Each pointer marks the last offset a group has read in that partition, or null for none. */
function partitions(
  p0: string[],
  p1: string[],
  read: { group: string; p0: number | null; p1: number | null }[],
  highlight: { p0?: number[]; p1?: number[] } = {},
) {
  return {
    type: "sequence" as const,
    arrays: [
      {
        name: "partition 0",
        cells: p0,
        pointers: read.map((r) => ({ name: r.group, index: r.p0 })),
        highlight: highlight.p0 ?? [],
      },
      {
        name: "partition 1",
        cells: p1,
        pointers: read.map((r) => ({ name: r.group, index: r.p1 })),
        highlight: highlight.p1 ?? [],
      },
    ],
  };
}

export default {
  id: "system-design.building-blocks.queues-and-streams",
  code: "SD-D3.2",
  track: "system-design",
  tier: "diamond",
  subtier: 3,
  pattern: "Building Blocks",
  name: "Queues and Streams",
  summary:
    "Take slow or bursty work out of the request with a queue, make consumers safe against repeated delivery, and choose a stream with a partition key when several groups must read the same ordered events.",
  buildsOn: [
    "system-design.scaling-a-service.timeouts-retries-and-circuit-breakers",
    "system-design.api-design.api-patterns",
    "system-design.core-concepts.sharding",
  ],
  followedBy: [
    "system-design.scaling-patterns.scaling-reads",
    "system-design.realtime-and-asynchronous-patterns.managing-long-running-tasks",
    "system-design.correctness-patterns.dealing-with-contention",
    "system-design.realtime-and-asynchronous-patterns.real-time-updates",
  ],

  triggers: [
    "takes too long to do in the request",
    "traffic comes in bursts",
    "process in the background",
    "several consumers of the same event",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A queue sits between the code that accepts work and the code that does it. The request handler writes a message and answers at once, and workers take messages at their own pace. A café app can confirm an order straight away and let a worker print the kitchen ticket.",
      },
      {
        kind: "text",
        text: "A worker takes a message, does the work, then acknowledges it, and only then is the message deleted. A message that is not acknowledged in time becomes visible again and goes to another worker, so the same message can arrive more than once. One that keeps failing is moved to a dead-letter queue after a set number of attempts.",
      },
      {
        kind: "text",
        text: "A stream is an append-only log split into partitions. Events stay for a retention period whether or not anyone has read them. Each consumer group keeps its own position, the offset, in each partition, and within a group each partition is read by one consumer at a time. Order holds within a partition, not across partitions.",
      },
      {
        kind: "text",
        text: "Producers and consumers rarely run at the same rate. When producers are faster, the backlog grows. What that does to waiting times, and what to do about it, is yours to work out.",
      },
    ],
    links: [
      {
        title: "Key Technologies",
        url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/key-technologies",
      },
      {
        title: "Kafka Deep Dive for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/deep-dives/kafka",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "decouple",
        title: "Accept, then do",
        statement: "Use a queue to separate accepting work from doing it.",
        opening:
          '"A tax app\'s submit button calls a government gateway that can take 55 seconds to answer. What do you change?"',
        level4:
          '"I stop doing the slow call inside the request. The request validates the return, saves it with the status submitted, puts a message with its ID on a queue, and answers in milliseconds with that ID. A worker calls the gateway and updates the status, and the app shows it by polling the return or by a push. The user waits on the gateway either way, but no longer with a request and a server thread held open, and a gateway outage now builds a backlog that drains later instead of failing every submission. The edge case is anything the user must know before leaving the page, such as whether the return is valid: that check stays in the request. Keeping the call synchronous with a long timeout is the alternative I reject, because 55-second requests tie up the servers and fail when the gateway is down."',
        belowLevel4:
          "The player says the queue makes the slow step faster, or puts a step behind the queue that the user must see the result of before the response.",
      },
      {
        id: "at-least-once",
        title: "At-least-once",
        statement: "Explain at-least-once delivery and why consumers must be idempotent.",
        opening:
          '"A worker awards a trophy after a user\'s hundredth run, and it receives the same message twice. What happens, and how do you stop it mattering?"',
        level4:
          '"Most queues deliver at least once: a worker can finish the work and crash before its acknowledgement lands, so the queue gives the message to someone else. If the worker inserts a trophy row with a new ID, the user gets two trophies. So I make the effect idempotent: the trophy row\'s key is the user and the trophy type, so the second insert conflicts and is skipped, or I record the message ID in a processed table in the same transaction as the effect. An effect outside my database, such as a push notification, gets the message ID as a deduplication key if the provider supports one, and otherwise I accept a rare duplicate. Exactly-once delivery is the alternative people assume, and the queue cannot give it, because it cannot know whether a crashed worker finished."',
        belowLevel4:
          "The player believes the queue delivers each message exactly once, or relies on the queue to remove duplicates.",
      },
      {
        id: "ack-retry-dlq",
        title: "Ack, retry, dead letter",
        statement: "Describe acknowledgement, retry and a dead-letter queue.",
        opening:
          '"One message points at a product image that cannot be decoded, and every worker that touches it fails. Walk me through what the queue does with it."',
        level4:
          '"A worker receives it, and the queue hides it for the visibility timeout. The worker fails and does not acknowledge, so when the timeout ends the message is visible again and another worker gets it. That is the retry. Each delivery raises its receive count, and when the count reaches the limit, say five, the queue moves it to a dead-letter queue instead, where it stops using workers and an alert asks a person to look. Messages behind it keep flowing, because a plain queue that does not promise order hands out messages independently. I acknowledge only after the work is saved, never on receipt, or a crash loses the message. One edge case: the timeout must be longer than the slowest normal job, or a healthy message comes back while it is still being worked on. Retrying in a tight loop inside the worker is the alternative, and it hides the failure and blocks that worker."',
        belowLevel4:
          "The player acknowledges on receipt, or has no limit on attempts, so a poison message cycles for ever.",
      },
      {
        id: "queue-vs-stream",
        title: "Queue or stream",
        statement:
          "Tell a queue from a stream: a stream keeps its history and many groups can read it.",
        opening:
          '"An insurer wants its fraud, ledger and marketing systems each to see every claim payment, and the ledger team wants to rebuild from the last fortnight. Queue or stream?"',
        level4:
          '"A stream. A queue deletes a message once one worker acknowledges it, so three systems would need three queues fed with three copies, and nothing could be replayed. A stream appends each payment to a log that keeps it for the retention period, and each system is its own consumer group with its own offsets, so all three read every event at their own pace, and the ledger rebuilds by starting a new group, or resetting its offsets, from two weeks ago. Retention must cover that fortnight, which sets the storage. Where one piece of work just needs doing once by any free worker, such as sending each statement email, a queue is simpler, gives per-message retries and dead letters, and scales workers without thinking about partitions."',
        belowLevel4:
          "The player treats queues and streams as the same thing, or gives several teams one queue to share.",
      },
      {
        id: "partitions",
        title: "Partition key",
        statement:
          "Choose a partition key so that related messages stay in order, and scale consumers with a consumer group.",
        opening:
          '"Moves in 30,000 live chess games must each be processed in order. How do you partition, and how do you scale the consumers?"',
        level4:
          "\"The partition key is the game ID. Every move of one game hashes to the same partition, and a partition is read in order by one consumer in the group, so a game's moves are applied in order, while different games spread over all the partitions. To scale, I add consumers to the group, and the partitions are shared out among them. The partition count is the ceiling: with 24 partitions, a 25th consumer sits idle, so I pick the count for the peak I expect. Order across games is not kept, and the design does not need it. The edge case is a hot key: a game streamed to millions might get far more events, but moves are rare per game, so the game ID spreads well here. A random key is the alternative I reject: even load, but one game's moves land in different partitions and can be applied out of order.\"",
        belowLevel4:
          "The player picks a key that splits one entity across partitions, or adds consumers beyond the partition count and expects more throughput.",
      },
      {
        id: "backpressure",
        title: "Producers outrun consumers",
        statement: "Explain what happens when producers outrun consumers.",
        opening:
          '"A flash sale puts 9,000 order messages a second on a queue whose workers handle 2,500 a second. What happens over the next fifteen minutes?"',
        level4:
          '"The backlog grows by 6,500 messages a second, so after fifteen minutes it holds about 5.9 million, and a message added then waits about 39 minutes for a worker. The queue absorbs it only while it has room and while the wait is acceptable. So I add workers if the work scales, which needs the database behind them to keep up too, or I decide what to shed: reject new orders with a clear retry-later answer at the edge, or drop low-value messages such as analytics first. I watch queue depth and the age of the oldest message, and scale workers on them. The edge case is a backlog that outlives the messages\' usefulness, such as a reservation that expires before it is processed. Letting the queue grow without limit is the alternative I reject, because the wait becomes the outage."',
        belowLevel4:
          "The player says the queue makes the work faster or never fills, or has no plan when it does.",
      },
    ],
  },

  drills: [
    {
      id: "crash-and-redeliver",
      type: "trace",
      title: "A print order through a worker crash",
      subskills: ["ack-retry-dlq", "at-least-once"],
      prompt: [
        "A photo printing shop queues one message per order. When a worker receives a message, the queue hides it for 30 s. If the worker acknowledges it within that time, the queue deletes it; otherwise it becomes visible again. Each order takes a worker 20 s.",
        "Follow message `order 5521`, the only message in the queue. For each event, say whether the message is visible afterwards, its receive count, and the state.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "visible", label: "Visible afterwards", marking: "choice", options: ["Yes", "No"] },
          { id: "count", label: "Receive count", marking: "exact" },
          { id: "state", label: "State", marking: "judged" },
        ],
        rows: [
          {
            prompt: "At 0 s the shop's API sends the message.",
            cells: { visible: "Yes", count: "0", state: "It waits for a worker." },
            calc: { count: "0" },
          },
          {
            prompt: "At 2 s worker A receives it.",
            cells: { visible: "No", count: "1", state: "Hidden until 32 s while A works." },
            calc: { count: "0 + 1", state: "2 + 30" },
          },
          {
            prompt: "At 14 s worker A crashes, halfway through the order.",
            cells: {
              visible: "No",
              count: "1",
              state: "Nothing tells the queue. The message stays hidden until 32 s.",
            },
            calc: { count: "0 + 1", state: "2 + 30" },
          },
          {
            prompt: "At 20 s worker B asks for a message.",
            cells: {
              visible: "No",
              count: "1",
              state: "B gets nothing, because the only message is still hidden.",
            },
            calc: { count: "0 + 1" },
          },
          {
            prompt: "At 32 s the hiding period ends.",
            cells: {
              visible: "Yes",
              count: "1",
              state: "The message is visible again, exactly as A received it.",
            },
            calc: { count: "0 + 1" },
          },
          {
            prompt: "At 33 s worker B receives it.",
            cells: {
              visible: "No",
              count: "2",
              state:
                "Hidden until 63 s. B starts the order from the beginning, so the half A did is done again.",
            },
            calc: { count: "1 + 1", state: "33 + 30" },
          },
          {
            prompt: "At 53 s worker B finishes and acknowledges.",
            cells: {
              visible: "No",
              count: "2",
              state:
                "The queue deletes the message. The order was worked on twice, so the work must be safe to repeat.",
            },
            calc: { count: "1 + 1" },
          },
          {
            prompt:
              "Suppose instead that B's order takes 40 s, so it is still working at 63 s. What happens at 63 s?",
            cells: {
              visible: "Yes",
              count: "2",
              state:
                "The hiding period ends while B is still working, so another worker can take the same order at the same time. The hiding period must be longer than the slowest job.",
            },
            calc: { count: "1 + 1" },
          },
        ],
      },
    },
    {
      id: "duplicate-effects",
      type: "predict",
      title: "One workout message, delivered twice",
      subskills: ["at-least-once"],
      prompt: [
        "A fitness app queues one message when a user finishes a workout. The message carries the workout's ID and end time. Before it arrives, the user has 120 points and 3 free workouts left.",
        "Each consumer below receives the same message twice. Say whether the second delivery does harm, what the state is afterwards, and how to make the consumer safe.",
      ],
      table: {
        promptLabel: "Consumer",
        columns: [
          { id: "harm", label: "Harmful", marking: "choice", options: ["Yes", "No"] },
          { id: "after", label: "Afterwards", marking: "judged" },
          { id: "fix", label: "Fix", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Adds 50 points with `points = points + 50`.",
            cells: {
              harm: "Yes",
              after: "220 points instead of 170.",
              fix: "Record the message ID in a processed table in the same transaction as the update, and skip IDs already there.",
            },
            calc: { after: ["120 + 50 * 2", "120 + 50"] },
          },
          {
            prompt: "Sets `last_workout_at` to the end time in the message.",
            cells: {
              harm: "No",
              after: "The same value, written twice.",
              fix: "None needed: setting a value is idempotent.",
            },
          },
          {
            prompt: "Inserts a row into `workouts` with a new random ID.",
            cells: {
              harm: "Yes",
              after: "The workout appears twice in the history.",
              fix: "Use the workout ID from the message as the key, so the second insert conflicts and is skipped.",
            },
          },
          {
            prompt:
              "Inserts a row into `workouts` keyed by the workout ID from the message, skipping it on a conflict.",
            cells: {
              harm: "No",
              after: "One row.",
              fix: "None needed.",
            },
          },
          {
            prompt: 'Sends the push notification "Workout saved".',
            cells: {
              harm: "Yes",
              after: "Two notifications.",
              fix: "Record that it was sent, keyed by message ID, and check before sending, or pass the ID as a deduplication key if the push service takes one. A rare duplicate may still slip through a crash between the send and the record.",
            },
          },
          {
            prompt: "Decrements `free_workouts_left` by 1.",
            cells: {
              harm: "Yes",
              after: "1 free workout left instead of 2.",
              fix: "The same processed-message check as for the points.",
            },
            calc: { after: ["3 - 2", "3 - 1"] },
          },
          {
            prompt: "Draws a summary picture and writes it to `summaries/{workoutId}.png`.",
            cells: {
              harm: "No",
              after: "The same object, overwritten with the same picture.",
              fix: "None needed: the key comes from the message.",
            },
          },
        ],
      },
    },
    {
      id: "move-slow-step",
      type: "implement",
      title: "Badges out of the registration request",
      subskills: ["decouple", "at-least-once", "ack-retry-dlq"],
      prompt: [
        "A conference site's registration request does four things in turn: validate the form (20 ms), insert the registration (10 ms), make a PDF badge (3,000 ms), and email the badge (1,500 ms). Writing a message to a queue takes 5 ms.",
        "Move the slow work behind a queue. Fill in each setting, with a reason.",
      ],
      answer: {
        promptLabel: "Setting",
        columns: [
          { id: "value", label: "Value", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "What stays in the request",
            cells: {
              value:
                "Validate, insert the registration with badge status pending, then write the message.",
              why: "The registration must be saved before the user is told it worked. The badge can follow.",
            },
          },
          {
            prompt: "Response time",
            cells: {
              value: "35 ms instead of 4,530 ms.",
              why: "The 4.5 s of badge work no longer sits in the request.",
            },
            calc: {
              value: ["20 + 10 + 5", "20 + 10 + 3_000 + 1_500"],
              why: "(3_000 + 1_500) / 1_000",
            },
          },
          {
            prompt: "Response",
            cells: {
              value: "201 with the registration, showing the badge as on its way.",
              why: "The registration exists now; only the badge is pending.",
            },
          },
          {
            prompt: "Message",
            cells: {
              value: "The registration ID.",
              why: "Small, and the worker reads the current details from the database, so the message never carries stale data.",
            },
          },
          {
            prompt: "Worker",
            cells: {
              value:
                "Makes the PDF, stores it under `badges/{registrationId}.pdf`, emails it if the badge status is not yet sent, sets the status to sent, then acknowledges.",
              why: "It acknowledges only once the work is saved, so a crash means a retry, not a lost badge.",
            },
          },
          {
            prompt: "Duplicates",
            cells: {
              value: "The fixed PDF key and the status check make a second delivery harmless.",
              why: "Delivery is at least once.",
            },
          },
          {
            prompt: "Failures",
            cells: {
              value:
                "Retry with backoff up to 5 deliveries, then the dead-letter queue and an alert.",
              why: "A broken badge must not cycle for ever, and the registration stays valid while a person looks.",
            },
          },
          {
            prompt: "What the user sees",
            cells: {
              value: "A confirmation at once, then the badge by email shortly after.",
              why: "The page says the badge is on its way, and the account page shows its status.",
            },
          },
        ],
      },
      markingNotes: [
        "Putting the insert behind the queue is marked down for subskill 1: the user would be told about a registration that might never be saved.",
        "A message that carries the whole form is accepted, with a note that the worker may act on stale data.",
        "A worker that acknowledges before emailing fails subskill 3.",
        "A worker with no duplicate guard fails subskill 2.",
      ],
    },
    {
      id: "producers-outrun",
      type: "predict",
      title: "A presale against five workers",
      subskills: ["backpressure"],
      prompt: [
        "A ticket site queues one message per order. During a 10-minute presale, orders arrive at 500 a second. Five workers each handle 60 a second. After the presale, orders arrive at 100 a second. The queue starts empty.",
        "Answer each question with a number, and say how you got it.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "exact" },
          { id: "how", label: "How", marking: "judged" },
        ],
        rows: [
          {
            prompt: "How many orders a second can the workers handle?",
            cells: { answer: "300", how: "Five workers at 60 a second each." },
            calc: { answer: "5 * 60" },
          },
          {
            prompt: "By how many messages a second does the backlog grow during the presale?",
            cells: { answer: "200", how: "Arrivals minus what the workers take." },
            calc: { answer: "500 - 5 * 60" },
          },
          {
            prompt: "How many messages are waiting when the presale ends?",
            cells: { answer: "120,000", how: "200 a second for 600 seconds." },
            calc: { answer: "(500 - 300) * 10 * 60", how: ["500 - 300", "10 * 60"] },
          },
          {
            prompt:
              "How many seconds does an order placed as the presale ends wait before a worker takes it?",
            cells: { answer: "400", how: "120,000 ahead of it, taken at 300 a second." },
            calc: { answer: "120_000 / 300", how: ["120_000", "5 * 60"] },
          },
          {
            prompt: "How many seconds after the presale until the backlog is gone?",
            cells: {
              answer: "600",
              how: "It shrinks by 200 a second: 300 taken, 100 still arriving. That is 10 minutes.",
            },
            calc: { answer: "120_000 / (300 - 100)", how: ["300 - 100", "600 / 60"] },
          },
          {
            prompt: "How many workers would keep up with the presale?",
            cells: { answer: "9", how: "500 divided by 60 is just over 8, so 9." },
            calc: { answer: "-(-500 // 60)", how: "500 // 60" },
          },
          {
            prompt:
              "If the queue could hold at most 100,000 messages, after how many seconds of the presale would it be full?",
            cells: {
              answer: "500",
              how: "100,000 at 200 a second. From then on the producers must be told to slow down, or orders are refused.",
            },
            calc: { answer: "100_000 / 200", how: "500 - 5 * 60" },
          },
        ],
      },
    },
    {
      id: "partition-order",
      type: "trace",
      title: "Parcel events in four partitions",
      subskills: ["partitions"],
      prompt: [
        "A courier writes tracking events to a stream with 4 partitions, numbered 0 to 3. The producer picks the partition with `parcel number % 4`, the remainder after dividing by 4. Each partition starts empty, so its first event gets offset 0.",
        "The consumer group `tracking` has two consumers: C1 reads partitions 0 and 1, and C2 reads partitions 2 and 3.",
        "The events arrive in the order of the rows. For each, give its partition, its offset, the consumer that reads it, and a note.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "partition", label: "Partition", marking: "exact" },
          { id: "offset", label: "Offset", marking: "exact" },
          { id: "consumer", label: "Read by", marking: "choice", options: ["C1", "C2"] },
          { id: "note", label: "Note", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Parcel 41 scanned at the depot",
            cells: {
              partition: "1",
              offset: "0",
              consumer: "C1",
              note: "The first event in partition 1.",
            },
            calc: { partition: "41 % 4", offset: "0", note: "41 % 4" },
          },
          {
            prompt: "Parcel 58 scanned at the depot",
            cells: {
              partition: "2",
              offset: "0",
              consumer: "C2",
              note: "A different parcel, in a different partition.",
            },
            calc: { partition: "58 % 4", offset: "0" },
          },
          {
            prompt: "Parcel 41 loaded on a van",
            cells: {
              partition: "1",
              offset: "1",
              consumer: "C1",
              note: "Behind parcel 41's scan in the same partition, so C1 reads it second.",
            },
            calc: { partition: "41 % 4", offset: "0 + 1" },
          },
          {
            prompt: "Parcel 63 scanned at the depot",
            cells: {
              partition: "3",
              offset: "0",
              consumer: "C2",
              note: "C2 now has two partitions with events.",
            },
            calc: { partition: "63 % 4", offset: "0" },
          },
          {
            prompt: "Parcel 58 loaded on a van",
            cells: {
              partition: "2",
              offset: "1",
              consumer: "C2",
              note: "In order after parcel 58's scan.",
            },
            calc: { partition: "58 % 4", offset: "0 + 1" },
          },
          {
            prompt: "Parcel 41 delivered",
            cells: {
              partition: "1",
              offset: "2",
              consumer: "C1",
              note: "All three of parcel 41's events are in partition 1, in the order they were written.",
            },
            calc: { partition: "41 % 4", offset: "1 + 1" },
          },
          {
            prompt:
              "Parcel 41 loaded on a van, if the producer had instead sent the events to partitions in turn, 0, 1, 2, 3, starting with the first event",
            cells: {
              partition: "2",
              offset: "0",
              consumer: "C2",
              note: "Parcel 41's scan went to partition 0 and C1. C2 can process the loading before C1 processes the scan.",
            },
            calc: { partition: "(3 - 1) % 4", offset: "0", note: "(1 - 1) % 4" },
          },
        ],
      },
    },
    {
      id: "stream-behaviour",
      type: "predict",
      title: "What a queue forgets and a stream keeps",
      subskills: ["queue-vs-stream", "partitions"],
      prompt: [
        "A shop has a job queue and an order-event stream. The stream keeps events for 7 days, and within a consumer group each partition is read by exactly one consumer.",
        "Answer each question, and say why.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Two workers read the job queue. How many of them process job J, barring a redelivery?",
            cells: { answer: "One.", why: "A queue hands each message to one worker." },
          },
          {
            prompt:
              "Two consumer groups, billing and search, read the stream, with two consumers each. How many consumers process order event E?",
            cells: {
              answer: "Two: one in each group.",
              why: "Each group reads every event, and inside a group one consumer owns each partition.",
            },
          },
          {
            prompt:
              "A worker acknowledged job J yesterday. A new team connects a worker to the queue today. Can it read J?",
            cells: { answer: "No.", why: "The queue deleted J when it was acknowledged." },
          },
          {
            prompt:
              "A new consumer group starts today from the earliest offset of the stream. What does it read?",
            cells: {
              answer: "Every event from the last 7 days, in order within each partition.",
              why: "Reading does not delete events; retention does.",
            },
          },
          {
            prompt: "Can that new group read an order event from 9 days ago?",
            cells: { answer: "No.", why: "It is past the 7-day retention, so it is gone." },
          },
          {
            prompt:
              "Group search has read up to and including offset 1,200 of a partition whose newest event has offset 1,499. How many events is it behind?",
            cells: {
              answer: "299.",
              why: "Offsets 1,201 to 1,499 are unread. This lag is what to watch.",
            },
            calc: { answer: "1_499 - 1_200", why: ["1_200 + 1", "1_499"] },
          },
          {
            prompt:
              "The stream has 6 partitions, and group billing grows to 8 consumers. How many consumers sit idle?",
            cells: {
              answer: "2.",
              why: "Within a group each partition has one consumer, so consumers beyond the partition count get nothing.",
            },
            calc: { answer: "8 - 6" },
          },
          {
            prompt:
              "Group billing shrinks to 4 consumers. How many partitions does the busiest one read?",
            cells: {
              answer: "2.",
              why: "6 partitions over 4 consumers: two read 2 and two read 1.",
            },
            calc: { answer: "-(-6 // 4)", why: ["6 - 4", "4 - 2"] },
          },
        ],
      },
    },
    {
      id: "poison-message",
      type: "trace",
      title: "A corrupt invoice in the queue",
      subskills: ["ack-retry-dlq"],
      prompt: [
        "An accounts app queues one message per invoice. The queue does not promise order, so any visible message can go to any free worker. A delivered message is hidden for 20 s. A worker that fails does not acknowledge. After a message's third failed delivery, the queue moves it to the dead-letter queue instead of making it visible again.",
        "`invoice 9` is corrupt and fails at once on every attempt. `invoice 10`, queued just behind it, is fine and takes 3 s.",
        "For each event, say where the message is afterwards, how many times it has been delivered, and the state.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          {
            id: "where",
            label: "Where afterwards",
            marking: "choice",
            options: ["Visible", "Hidden", "Dead-letter queue", "Deleted"],
          },
          { id: "deliveries", label: "Deliveries", marking: "exact" },
          { id: "state", label: "State", marking: "judged" },
        ],
        rows: [
          {
            prompt: "At 0 s a worker receives `invoice 9` and fails.",
            cells: {
              where: "Hidden",
              deliveries: "1",
              state: "Hidden until 20 s, unacknowledged.",
            },
            calc: { deliveries: "1", state: "0 + 20" },
          },
          {
            prompt: "At 1 s a worker receives `invoice 10` and acknowledges it at 4 s.",
            cells: {
              where: "Deleted",
              deliveries: "1",
              state:
                "Done. In this queue, which does not promise order, a failing message ahead does not hold up the rest. A queue that keeps strict order would block here.",
            },
            calc: { deliveries: "1" },
          },
          {
            prompt: "At 20 s a worker receives `invoice 9` and fails.",
            cells: { where: "Hidden", deliveries: "2", state: "Hidden until 40 s." },
            calc: { deliveries: "1 + 1", state: "20 + 20" },
          },
          {
            prompt: "At 40 s a worker receives `invoice 9` and fails.",
            cells: {
              where: "Hidden",
              deliveries: "3",
              state: "Hidden until 60 s. That was the third failure.",
            },
            calc: { deliveries: "2 + 1", state: "40 + 20" },
          },
          {
            prompt: "At 60 s the hiding period ends.",
            cells: {
              where: "Dead-letter queue",
              deliveries: "3",
              state:
                "Moved aside. Workers stop spending time on it, and an alert asks a person to look.",
            },
            calc: { deliveries: "2 + 1" },
          },
          {
            prompt:
              "With no dead-letter queue, how many deliveries of `invoice 9` start before 200 s, and where is it at 199 s?",
            cells: {
              where: "Hidden",
              deliveries: "10",
              state: "One every 20 s, at 0, 20 and so on up to 180, and it never stops on its own.",
            },
            calc: { deliveries: "200 // 20", state: ["0", "20", "180"] },
          },
        ],
      },
    },
    {
      id: "choose-keys",
      type: "implement",
      title: "Partition keys for five streams",
      subskills: ["partitions"],
      prompt: [
        "For each stream, choose the partition key, say what stays in order, and name the risk of your choice.",
      ],
      answer: {
        promptLabel: "Stream",
        columns: [
          { id: "key", label: "Key", marking: "judged" },
          { id: "order", label: "In order", marking: "judged" },
          { id: "risk", label: "Risk", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Messages in group chats, shown in the order they were sent",
            cells: {
              key: "The conversation ID",
              order: "All messages of one conversation.",
              risk: "A very busy conversation makes one partition hot.",
            },
          },
          {
            prompt: "Deposits and withdrawals on bank accounts",
            cells: {
              key: "The account ID",
              order: "Every change to one account.",
              risk: "A transfer touches two accounts in two partitions, so it needs its own handling.",
            },
          },
          {
            prompt: "Page views counted per page each hour, where order does not matter",
            cells: {
              key: "None, or a random key",
              order: "Nothing, and nothing needs to be.",
              risk: "Keying by page would make the home page's partition hot for no gain.",
            },
          },
          {
            prompt: "Price ticks for shares, applied in order per share",
            cells: {
              key: "The share's symbol",
              order: "Every tick of one share.",
              risk: "The most traded symbols make their partitions much busier than the rest.",
            },
          },
          {
            prompt: "Readings from home thermostats, each applied in order per device",
            cells: {
              key: "The device ID",
              order: "Every reading of one device.",
              risk: "Low: millions of devices with similar rates spread evenly.",
            },
          },
        ],
      },
      markingNotes: [
        "A key that splits one ordered entity across partitions, such as the user ID for group chats or a random key for accounts, fails the row.",
        "For page views, keying by page is accepted if the player names the hot home page as the risk.",
      ],
    },
    {
      id: "queue-or-stream",
      type: "trigger",
      title: "Nine unlabelled requirements",
      subskills: ["decouple", "queue-vs-stream", "backpressure"],
      prompt: [
        "Each requirement is shown without a label.",
        "Name what it calls for and the words that decided it.",
      ],
      statements: [
        {
          text: "Making the monthly statement PDF takes too long to do in the request, about eight seconds.",
          answer: "A queue with background workers",
          subconcept: "system-design.building-blocks.queues-and-streams",
          why: '"Takes too long to do in the request": accept the request, do the work behind a queue.',
        },
        {
          text: "Traffic comes in bursts: a television advert brings twenty times the usual signups for two minutes, and each signup calls a slow partner.",
          answer: "A queue with background workers",
          subconcept: "system-design.building-blocks.queues-and-streams",
          why: '"Traffic comes in bursts": the queue holds the peak and workers drain it at a steady rate.',
        },
        {
          text: "Each new listing's photos must be checked for banned content once. We can process in the background; the listing just stays hidden until the check passes.",
          answer: "A queue with background workers",
          subconcept: "system-design.building-blocks.queues-and-streams",
          why: '"Process in the background", once, by any worker: a queue, not a stream.',
        },
        {
          text: "Billing, search and analytics are several consumers of the same event, a new order, and analytics wants to reprocess last month.",
          answer: "A stream, with a consumer group per team",
          subconcept: "system-design.building-blocks.queues-and-streams",
          why: '"Several consumers of the same event" plus replay: a stream keeps history for many groups.',
        },
        {
          text: "The risk team is one of several consumers of the same event history and wants to start from the first event of the week.",
          answer: "A stream, with a consumer group per team",
          subconcept: "system-design.building-blocks.queues-and-streams",
          why: '"Several consumers of the same event history", one of them reading from a chosen point: a stream keeps the events, and each group has its own offsets.',
        },
        {
          text: "Slightly stale is fine for the exchange rates on the home page, but the database is read on every visit.",
          answer: "A cache",
          subconcept: "system-design.core-concepts.caching",
          why: "Repeated reads that may be a little old, which SD-D2.1 covers.",
        },
        {
          text: "Everyone watching an auction must see it instantly when a new bid arrives.",
          answer: "Server push to connected clients",
          subconcept: "system-design.realtime-and-asynchronous-patterns.real-time-updates",
          why: '"See it instantly" is about pushing to clients, which SD-M2.1 covers.',
        },
        {
          text: "Building a customer's data export takes minutes, and they want to see how far it has got.",
          answer: "A job with a status the client can check",
          subconcept:
            "system-design.realtime-and-asynchronous-patterns.managing-long-running-tasks",
          why: '"Takes minutes" with progress: a long-running job, which SD-M2.2 builds on a queue.',
        },
        {
          text: "Moving stock between two warehouses is two updates: both steps or neither.",
          answer: "A database transaction",
          subconcept: "system-design.relational-data.transactions-and-acid",
          why: '"Both steps or neither" is atomicity, which SD-G4.2 covers.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "system", type: "system" },
      { id: "queue", type: "sequence" },
    ],
    presets: [
      {
        id: "A",
        label: "Two thumbnail jobs and a worker crash",
        steps: [
          {
            caption: "Two jobs wait. A delivered message is hidden for 15 s.",
            views: [
              thumbs({ w1: "up", w1Doing: "-", w2Doing: "-", writes: 0, request: null }),
              queueState(["t-1", "t-2"], [], clock(0, 0, 0)),
            ],
          },
          {
            caption: "At 0 s the queue delivers t-1 to W1.",
            views: [
              thumbs({
                w1: "up",
                w1Doing: "t-1",
                w2Doing: "-",
                writes: 0,
                request: { from: "queue", to: "w1", text: "t-1" },
              }),
              queueState(["t-2"], ["t-1, W1, hidden until 15 s"], clock(0, 1, 0)),
            ],
          },
          {
            caption: "At 1 s the queue delivers t-2 to W2.",
            views: [
              thumbs({
                w1: "up",
                w1Doing: "t-1",
                w2Doing: "t-2",
                writes: 0,
                request: { from: "queue", to: "w2", text: "t-2" },
              }),
              queueState(
                [],
                ["t-1, W1, hidden until 15 s", "t-2, W2, hidden until 16 s"],
                clock(1, 1, 1),
              ),
            ],
          },
          {
            caption: "At 3 s W2 writes the thumbnail for t-2.",
            views: [
              thumbs({
                w1: "up",
                w1Doing: "t-1",
                w2Doing: "t-2",
                writes: 1,
                request: { from: "w2", to: "store", text: "Write thumbnail for t-2" },
              }),
              queueState(
                [],
                ["t-1, W1, hidden until 15 s", "t-2, W2, hidden until 16 s"],
                clock(3, 1, 1),
              ),
            ],
          },
          {
            caption: "At 4 s W2 acknowledges t-2, and the queue deletes it.",
            views: [
              thumbs({
                w1: "up",
                w1Doing: "t-1",
                w2Doing: "-",
                writes: 1,
                request: { from: "w2", to: "queue", text: "Ack t-2" },
              }),
              queueState([], ["t-1, W1, hidden until 15 s"], clock(4, 1, 1)),
            ],
          },
          {
            caption: "At 6 s W1 crashes before finishing t-1.",
            ask: {
              kind: "value",
              prompt: "When can another worker get t-1?",
              answer: "At 15 s, when its hiding period ends.",
            },
            views: [
              thumbs({ w1: "down", w1Doing: "-", w2Doing: "-", writes: 1, request: null }),
              queueState([], ["t-1, W1, hidden until 15 s"], clock(6, 1, 1)),
            ],
          },
          {
            caption: "At 15 s the hiding period ends, and t-1 is visible again.",
            views: [
              thumbs({ w1: "down", w1Doing: "-", w2Doing: "-", writes: 1, request: null }),
              queueState(["t-1"], [], clock(15, 1, 1)),
            ],
          },
          {
            caption: "At 16 s the queue delivers t-1 to W2.",
            views: [
              thumbs({
                w1: "down",
                w1Doing: "-",
                w2Doing: "t-1",
                writes: 1,
                request: { from: "queue", to: "w2", text: "t-1, second delivery" },
              }),
              queueState([], ["t-1, W2, hidden until 31 s"], clock(16, 2, 1)),
            ],
          },
          {
            caption: "At 18 s W2 writes the thumbnail for t-1.",
            views: [
              thumbs({
                w1: "down",
                w1Doing: "-",
                w2Doing: "t-1",
                writes: 2,
                request: { from: "w2", to: "store", text: "Write thumbnail for t-1" },
              }),
              queueState([], ["t-1, W2, hidden until 31 s"], clock(18, 2, 1)),
            ],
          },
          {
            caption: "At 19 s W2 acknowledges t-1, and the queue is empty.",
            views: [
              thumbs({
                w1: "down",
                w1Doing: "-",
                w2Doing: "-",
                writes: 2,
                request: { from: "w2", to: "queue", text: "Ack t-1" },
              }),
              queueState([], [], clock(19, 2, 1)),
            ],
          },
        ],
        switches: [
          {
            id: "short-hide",
            label: "Hide for 5 s, with jobs that take 8 s",
            steps: [
              {
                caption:
                  "One job waits. A delivered message is hidden for 5 s, a job takes 8 s, and an acknowledgement from any delivery deletes the message.",
                views: [
                  thumbs({ w1: "up", w1Doing: "-", w2Doing: "-", writes: 0, request: null }),
                  queueState(["t-1"], [], clock(0, 0, 0)),
                ],
              },
              {
                caption: "At 0 s the queue delivers t-1 to W1.",
                views: [
                  thumbs({
                    w1: "up",
                    w1Doing: "t-1",
                    w2Doing: "-",
                    writes: 0,
                    request: { from: "queue", to: "w1", text: "t-1" },
                  }),
                  queueState([], ["t-1, W1, hidden until 5 s"], clock(0, 1, 0)),
                ],
              },
              {
                caption: "At 5 s the hiding period ends while W1 is still working.",
                ask: {
                  kind: "value",
                  prompt: "Nothing has failed. Can another worker now get t-1?",
                  answer: "Yes. The queue only knows that no acknowledgement came in time.",
                },
                views: [
                  thumbs({ w1: "up", w1Doing: "t-1", w2Doing: "-", writes: 0, request: null }),
                  queueState(["t-1"], [], clock(5, 1, 0)),
                ],
              },
              {
                caption: "At 6 s the queue delivers t-1 to W2 as well.",
                views: [
                  thumbs({
                    w1: "up",
                    w1Doing: "t-1",
                    w2Doing: "t-1",
                    writes: 0,
                    request: { from: "queue", to: "w2", text: "t-1, second delivery" },
                  }),
                  queueState([], ["t-1, W2, hidden until 11 s"], clock(6, 2, 0)),
                ],
              },
              {
                caption: "At 8 s W1 finishes and writes the thumbnail.",
                views: [
                  thumbs({
                    w1: "up",
                    w1Doing: "t-1",
                    w2Doing: "t-1",
                    writes: 1,
                    request: { from: "w1", to: "store", text: "Write thumbnail for t-1" },
                  }),
                  queueState([], ["t-1, W2, hidden until 11 s"], clock(8, 2, 0)),
                ],
              },
              {
                caption:
                  "At 8 s W1 acknowledges t-1, and the queue deletes it while W2 is still working.",
                views: [
                  thumbs({
                    w1: "up",
                    w1Doing: "-",
                    w2Doing: "t-1",
                    writes: 1,
                    request: { from: "w1", to: "queue", text: "Ack t-1" },
                  }),
                  queueState([], [], clock(8, 2, 0)),
                ],
              },
              {
                caption: "At 14 s W2 writes the same thumbnail again.",
                ask: {
                  kind: "value",
                  prompt: "Why is the second write harmless here, and what would make it harmful?",
                  answer:
                    "It overwrites the same key with the same picture. A write that added something, such as a new row, would duplicate it.",
                },
                views: [
                  thumbs({
                    w1: "up",
                    w1Doing: "-",
                    w2Doing: "t-1",
                    writes: 2,
                    request: { from: "w2", to: "store", text: "Write thumbnail for t-1" },
                  }),
                  queueState([], [], clock(14, 2, 0)),
                ],
              },
              {
                caption:
                  "At 14 s W2 acknowledges, but there is nothing left to delete. One job ran twice.",
                views: [
                  thumbs({
                    w1: "up",
                    w1Doing: "-",
                    w2Doing: "-",
                    writes: 2,
                    request: { from: "w2", to: "queue", text: "Ack t-1: already gone" },
                  }),
                  queueState([], [], clock(14, 2, 0)),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Order events in a stream with three groups",
        steps: [
          {
            caption: "The stream has two partitions, chosen by customer number % 2.",
            views: [
              orderStream({ email: 0, stats: 0, request: null }),
              partitions(
                [],
                [],
                [
                  { group: "email", p0: null, p1: null },
                  { group: "stats", p0: null, p1: null },
                ],
              ),
            ],
          },
          {
            caption: "Customer 7 places an order, which goes to partition 1 at offset 0.",
            views: [
              orderStream({
                email: 0,
                stats: 0,
                request: { from: "orders", to: "stream", text: "c7: placed" },
              }),
              partitions(
                [],
                ["c7: placed"],
                [
                  { group: "email", p0: null, p1: null },
                  { group: "stats", p0: null, p1: null },
                ],
                { p1: [0] },
              ),
            ],
          },
          {
            caption: "Customer 4 places an order, which goes to partition 0.",
            views: [
              orderStream({
                email: 0,
                stats: 0,
                request: { from: "orders", to: "stream", text: "c4: placed" },
              }),
              partitions(
                p0Events,
                ["c7: placed"],
                [
                  { group: "email", p0: null, p1: null },
                  { group: "stats", p0: null, p1: null },
                ],
                { p0: [0] },
              ),
            ],
          },
          {
            caption: "Customer 7 pays, and the event lands behind their order in partition 1.",
            ask: {
              kind: "value",
              prompt: "Which partition will hold customer 7's payment, and why?",
              answer: "Partition 1, because the key is the customer and 7 % 2 is 1.",
            },
            views: [
              orderStream({
                email: 0,
                stats: 0,
                request: { from: "orders", to: "stream", text: "c7: paid" },
              }),
              partitions(
                p0Events,
                p1Events,
                [
                  { group: "email", p0: null, p1: null },
                  { group: "stats", p0: null, p1: null },
                ],
                { p1: [1] },
              ),
            ],
          },
          {
            caption: "Group email reads offset 0 of partition 1.",
            views: [
              orderStream({
                email: 1,
                stats: 0,
                request: { from: "stream", to: "email", text: "c7: placed" },
              }),
              partitions(p0Events, p1Events, [
                { group: "email", p0: null, p1: 0 },
                { group: "stats", p0: null, p1: null },
              ]),
            ],
          },
          {
            caption: "Group stats reads the same event at its own pace.",
            views: [
              orderStream({
                email: 1,
                stats: 1,
                request: { from: "stream", to: "stats", text: "c7: placed" },
              }),
              partitions(p0Events, p1Events, [
                { group: "email", p0: null, p1: 0 },
                { group: "stats", p0: null, p1: 0 },
              ]),
            ],
          },
          {
            caption: "Group email reads offset 1 of partition 1.",
            views: [
              orderStream({
                email: 2,
                stats: 1,
                request: { from: "stream", to: "email", text: "c7: paid" },
              }),
              partitions(p0Events, p1Events, [
                { group: "email", p0: null, p1: 1 },
                { group: "stats", p0: null, p1: 0 },
              ]),
            ],
          },
          {
            caption: "Group email reads offset 0 of partition 0.",
            ask: {
              kind: "choice",
              prompt: "Group email has now read every event. Are they still in the stream?",
              options: ["Yes", "No"],
              answer: "Yes",
            },
            views: [
              orderStream({
                email: 3,
                stats: 1,
                request: { from: "stream", to: "email", text: "c4: placed" },
              }),
              partitions(p0Events, p1Events, [
                { group: "email", p0: 0, p1: 1 },
                { group: "stats", p0: null, p1: 0 },
              ]),
            ],
          },
          {
            caption: "A new group, audit, joins and starts from the earliest offsets.",
            views: [
              orderStream({ email: 3, stats: 1, audit: 0, request: null }),
              partitions(p0Events, p1Events, [
                { group: "email", p0: 0, p1: 1 },
                { group: "stats", p0: null, p1: 0 },
                { group: "audit", p0: null, p1: null },
              ]),
            ],
          },
          {
            caption:
              "Group audit reads offset 0 of partition 1, an event the others read long ago.",
            views: [
              orderStream({
                email: 3,
                stats: 1,
                audit: 1,
                request: { from: "stream", to: "audit", text: "c7: placed" },
              }),
              partitions(p0Events, p1Events, [
                { group: "email", p0: 0, p1: 1 },
                { group: "stats", p0: null, p1: 0 },
                { group: "audit", p0: null, p1: 0 },
              ]),
            ],
          },
        ],
      },
    ],
  },

  questions: {
    multipleChoice: [
      {
        id: "preview-behind-queue",
        subskill: "decouple",
        question:
          "An upload request also makes a video preview, which takes 4 seconds. The preview moves behind a queue. What changes for the user?",
        options: [
          {
            correct: true,
            text: "The upload answers at once, and the preview appears a few seconds later",
          },
          {
            correct: false,
            text: "The preview itself is now made in well under a second",
            wrongIdea: "A queue makes the work itself faster.",
          },
          {
            correct: false,
            text: "The preview is now guaranteed to be made exactly once",
            wrongIdea: "A queue delivers each message exactly once.",
          },
          {
            correct: false,
            text: "Nothing, because the request still waits for the worker",
            wrongIdea: "The request has to wait for the queued work.",
          },
        ],
      },
      {
        id: "stays-in-request",
        subskill: "decouple",
        question:
          "A checkout request reserves stock, emails a receipt, updates a sales dashboard and makes an invoice PDF. Which must stay in the request?",
        options: [
          {
            correct: false,
            text: "Making the invoice PDF",
            wrongIdea: "The user must wait for every side effect.",
          },
          { correct: true, text: "Reserving the stock" },
          {
            correct: false,
            text: "Emailing the receipt",
            wrongIdea: "The user must wait for every side effect.",
          },
          {
            correct: false,
            text: "None of them: queue all four and the checkout gets faster overall",
            wrongIdea: "A queue makes the work itself faster.",
          },
        ],
      },
      {
        id: "what-to-assume",
        subskill: "at-least-once",
        question: "A queue promises at-least-once delivery. What must a consumer assume?",
        options: [
          {
            correct: false,
            text: "Each message arrives exactly once",
            wrongIdea: "A queue delivers each message exactly once.",
          },
          { correct: true, text: "It may receive the same message more than once" },
          {
            correct: false,
            text: "It can read any old message again later, as from a log",
            wrongIdea: "A queue and a stream are the same thing.",
          },
          {
            correct: false,
            text: "Messages that arrive twice are always ones that failed the first time",
            wrongIdea: "A duplicate means the first attempt failed.",
          },
        ],
      },
      {
        id: "referral-credit",
        subskill: "at-least-once",
        question:
          "A consumer adds £5 credit for each referral message, with `credit = credit + 5`. A customer had £70, and one referral message was delivered three times. What is the credit now, and what should it be?",
        options: [
          { correct: true, text: "£85, where it should be £75" },
          {
            correct: false,
            text: "£75, because the queue drops the extra copies",
            wrongIdea: "A queue delivers each message exactly once.",
          },
          {
            correct: false,
            text: "£80, where it should be £75",
            wrongIdea: "A message is redelivered at most once.",
          },
          {
            correct: false,
            text: "£75, because only a stream delivers a message more than once",
            wrongIdea: "A queue and a stream are the same thing.",
          },
        ],
      },
      {
        id: "when-to-ack",
        subskill: "ack-retry-dlq",
        question: "When should a worker acknowledge a message?",
        options: [
          {
            correct: false,
            text: "As soon as it receives it, so no other worker takes it",
            wrongIdea: "Acknowledging early is safe.",
          },
          { correct: true, text: "After the work is done and its result is saved" },
          {
            correct: false,
            text: "Never, because the queue deletes each message once it is delivered",
            wrongIdea: "A queue delivers each message exactly once.",
          },
          {
            correct: false,
            text: "Before and after the work, so the queue can time it",
            wrongIdea: "An acknowledgement is a progress report.",
          },
        ],
      },
      {
        id: "dead-letter-purpose",
        subskill: "ack-retry-dlq",
        question: "What is a dead-letter queue for?",
        options: [
          {
            correct: true,
            text: "Holding messages that failed a set number of times, so they stop using workers and can be inspected",
          },
          {
            correct: false,
            text: "Processing failed messages faster on a separate set of workers",
            wrongIdea: "A queue makes the work itself faster.",
          },
          {
            correct: false,
            text: "Keeping every message so that other teams can replay them",
            wrongIdea: "A queue and a stream are the same thing.",
          },
          {
            correct: false,
            text: "Catching duplicates so that each message is processed exactly once",
            wrongIdea: "A queue delivers each message exactly once.",
          },
        ],
      },
      {
        id: "stream-difference",
        subskill: "queue-vs-stream",
        question: "What does a stream do that a queue does not?",
        options: [
          {
            correct: false,
            text: "Nothing: they are two names for the same thing",
            wrongIdea: "A queue and a stream are the same thing.",
          },
          {
            correct: true,
            text: "Keeps events after they are read, so several groups can each read all of them",
          },
          {
            correct: false,
            text: "Delivers each event exactly once to a single consumer",
            wrongIdea: "A queue delivers each message exactly once.",
          },
          {
            correct: false,
            text: "Makes each consumer's work faster",
            wrongIdea: "A queue makes the work itself faster.",
          },
        ],
      },
      {
        id: "three-teams-replay",
        subskill: "queue-vs-stream",
        question:
          'Three teams each need every "refund issued" event, and one of them wants to replay last week. Which fits?',
        options: [
          {
            correct: false,
            text: "One queue that all three teams' workers read from",
            wrongIdea: "A queue and a stream are the same thing.",
          },
          { correct: true, text: "A stream, with one consumer group per team" },
          {
            correct: false,
            text: "Three queues, with each event written to all three",
            wrongIdea: "Copying each event to a queue per team also allows a replay.",
          },
          {
            correct: false,
            text: "A cache that holds the latest refund",
            wrongIdea: "A cache can stand in for an event history.",
          },
        ],
      },
      {
        id: "idle-consumers",
        subskill: "partitions",
        question:
          "A stream gives each partition to exactly one consumer of a group. It has 37 partitions, and one group has 42 consumers. How many of them receive nothing?",
        options: [
          {
            correct: false,
            text: "0, because any consumer can take any event, as from a queue",
            wrongIdea: "A queue and a stream are the same thing.",
          },
          { correct: true, text: "5" },
          {
            correct: false,
            text: "37",
            wrongIdea: "Counts the partitions instead of the spare consumers.",
          },
          {
            correct: false,
            text: "0, because the partitions split into smaller pieces to fit",
            wrongIdea: "Partitions divide themselves among extra consumers.",
          },
        ],
      },
      {
        id: "account-key",
        subskill: "partitions",
        question:
          "Each loyalty card's point changes must be applied in order. Which partition key fits?",
        options: [
          { correct: true, text: "The card number" },
          {
            correct: false,
            text: "A random key, for an even spread",
            wrongIdea: "Spreading load matters more than keeping related events together.",
          },
          {
            correct: false,
            text: "The type of change, such as earn or spend",
            wrongIdea: "Any field makes a good key.",
          },
          {
            correct: false,
            text: "The time of the change, since time keeps order across partitions",
            wrongIdea: "Order holds across partitions.",
          },
        ],
      },
      {
        id: "backlog-size",
        subskill: "backpressure",
        question:
          "Producers send 1,300 messages a second for 12 minutes, and the consumers handle 1,000 a second. How many messages wait at the end?",
        options: [
          { correct: true, text: "216,000" },
          {
            correct: false,
            text: "0",
            wrongIdea: "A queue makes the work itself faster.",
          },
          {
            correct: false,
            text: "3,600",
            wrongIdea: "Forgets to turn minutes into seconds.",
          },
          {
            correct: false,
            text: "936,000",
            wrongIdea: "Counts every message sent, not the difference.",
          },
        ],
      },
      {
        id: "hours-behind",
        subskill: "backpressure",
        question: "Producers outrun consumers for hours and nothing changes. What happens?",
        options: [
          {
            correct: false,
            text: "The queue speeds the workers up until they catch up",
            wrongIdea: "A queue makes the work itself faster.",
          },
          {
            correct: true,
            text: "The backlog keeps growing, each new message waits longer, and in the end the queue's limit or retention is hit",
          },
          {
            correct: false,
            text: "The producers slow down on their own",
            wrongIdea: "Backpressure happens without anyone building it.",
          },
          {
            correct: false,
            text: "Nothing, because a queue holds any backlog for ever",
            wrongIdea: "A queue has no limit.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "async-step",
        fields: [
          {
            id: "request",
            label: "In the request",
            asks: "What the request still does, and what it returns.",
            subskills: ["decouple"],
          },
          {
            id: "message",
            label: "Message",
            asks: "What the message carries.",
            subskills: ["decouple"],
          },
          {
            id: "worker",
            label: "Worker",
            asks: "What the worker does, and when it acknowledges.",
            subskills: ["ack-retry-dlq"],
          },
          {
            id: "failure",
            label: "Failure and duplicates",
            asks: "Retries, the dead-letter queue, and why a second delivery does no harm.",
            subskills: ["ack-retry-dlq", "at-least-once"],
          },
          {
            id: "user",
            label: "What the user sees",
            asks: "What the user sees at each stage, and how they learn the work is done.",
            subskills: ["decouple"],
          },
        ],
      },
      {
        id: "failure-trace",
        fields: [
          {
            id: "timeline",
            label: "Timeline",
            asks: "Each event, with its time, from first delivery to deletion.",
            subskills: ["ack-retry-dlq"],
          },
          {
            id: "message-state",
            label: "Message state",
            asks: "Whether the message is visible or hidden after each event, and its delivery count.",
            subskills: ["ack-retry-dlq"],
          },
          {
            id: "repeat",
            label: "Work done twice",
            asks: "Which work runs twice, and what makes that harmless.",
            subskills: ["at-least-once"],
          },
          {
            id: "limit",
            label: "If it keeps failing",
            asks: "What happens if every delivery fails.",
            subskills: ["ack-retry-dlq"],
          },
        ],
      },
      {
        id: "queue-or-stream",
        fields: [
          {
            id: "choice",
            label: "Choice",
            asks: "Queue or stream for each need.",
            subskills: ["queue-vs-stream"],
          },
          {
            id: "reason",
            label: "Reason",
            asks: "The words in the need that decided it.",
            subskills: ["queue-vs-stream"],
          },
          {
            id: "readers",
            label: "Readers",
            asks: "How the workers or consumer groups are arranged.",
            subskills: ["queue-vs-stream", "partitions"],
          },
        ],
      },
      {
        id: "partition-key",
        fields: [
          {
            id: "key",
            label: "Key",
            asks: "The partition key.",
            subskills: ["partitions"],
          },
          {
            id: "order",
            label: "What stays in order",
            asks: "Which events keep their order, and which need not.",
            subskills: ["partitions"],
          },
          {
            id: "scale",
            label: "Scaling",
            asks: "The partition count and the consumer group, and what limits adding consumers.",
            subskills: ["partitions", "backpressure"],
          },
          {
            id: "risk",
            label: "Risk",
            asks: "Where the key could make one partition hot, and what you would do.",
            subskills: ["partitions"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "thumbnails",
        form: "async-step",
        prompt:
          "Move thumbnail generation out of the upload request and describe what the user sees.",
        judgeLooksFor: [
          "The upload request stores the photo and its row, writes a message, and answers at once.",
          "A message with the photo ID, and a worker that writes thumbnails under fixed keys.",
          "Acknowledgement only after the thumbnails are saved, with retries and a dead-letter queue.",
          "Why a repeated delivery is harmless.",
          "A placeholder in the app until the thumbnail exists, then the real one by polling or a push.",
        ],
      },
      {
        id: "worker-crash",
        form: "failure-trace",
        prompt: "A worker crashes halfway through a message. Trace what happens to the message.",
        judgeLooksFor: [
          "The message hidden on delivery and not acknowledged by the crashed worker.",
          "The message visible again when the visibility timeout ends, with a higher delivery count.",
          "A second worker doing the whole job again.",
          "The half-done work repeated, so the job must be idempotent.",
          "A dead-letter queue if the message keeps failing.",
        ],
      },
      {
        id: "emails-and-activity-log",
        form: "queue-or-stream",
        prompt:
          "Choose a queue or a stream for sending emails and for an activity log read by three teams.",
        judgeLooksFor: [
          "A queue for emails: each one sent once by any worker, with retries and a dead-letter queue.",
          "A stream for the activity log: kept for a retention period, and read by all three teams.",
          "One consumer group per team, each with its own offsets.",
          "Replay as the reason a queue does not fit the log.",
        ],
      },
      {
        id: "ride-events",
        form: "partition-key",
        prompt:
          "Choose the partition key for ride events so that the events of each ride stay in order.",
        judgeLooksFor: [
          "The ride ID as the key, so each ride's events share a partition.",
          "Order kept within a ride, and not needed across rides.",
          "Consumers added to a group up to the partition count.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Your worker crashes after the work but before the acknowledgement. What happens next?"',
    '"Which of your consumers does harm if a message arrives twice?"',
    '"Why a queue here and not a stream, or the other way round?"',
    '"Producers send twice what your workers can take for an hour. What does the user see?"',
  ],
} satisfies SubconceptInput;
