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
        title: "Work behind a queue",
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
        followUps: [
          {
            when: "The player adds consumers without naming a limit.",
            ask: '"The moves are in 24 partitions, and you now run 36 consumers in the group. How many of them do any work, and why?"',
          },
        ],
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
        "Follow message `order 5521`, the only message in the queue. For each event, say whether the message is visible afterwards, its receive count, and what happens to it next, with the time where you can work one out.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "visible", label: "Visible afterwards", marking: "choice", options: ["Yes", "No"] },
          { id: "count", label: "Receive count", marking: "exact" },
          { id: "next", label: "What happens to it next", marking: "judged" },
        ],
        rows: [
          {
            prompt: "At 0 s the shop's API sends the message.",
            cells: { visible: "Yes", count: "0", next: "The next worker to ask receives it." },
            calc: { count: "0" },
          },
          {
            prompt: "At 2 s worker A receives it.",
            cells: {
              visible: "No",
              count: "1",
              next: "It becomes visible again at 32 s, unless A acknowledges it first.",
            },
            calc: { count: "0 + 1", next: "2 + 30" },
          },
          {
            prompt: "At 14 s worker A crashes, halfway through the order.",
            cells: { visible: "No", count: "1", next: "It becomes visible again at 32 s." },
            calc: { count: "0 + 1", next: "2 + 30" },
          },
          {
            prompt: "At 20 s worker B asks for a message.",
            cells: {
              visible: "No",
              count: "1",
              next: "B gets nothing. The message becomes visible again at 32 s.",
            },
            calc: { count: "0 + 1", next: "2 + 30" },
          },
          {
            prompt: "At 32.5 s no worker has asked again yet.",
            cells: { visible: "Yes", count: "1", next: "The next worker to ask receives it." },
            calc: { count: "0 + 1" },
          },
          {
            prompt: "At 33 s worker B asks again.",
            cells: {
              visible: "No",
              count: "2",
              next: "B has received it. It becomes visible again at 63 s, unless B acknowledges it first.",
            },
            calc: { count: "1 + 1", next: "2 + 30 + 1 + 30" },
          },
          {
            prompt: "At 53 s worker B finishes the order and acknowledges the message.",
            cells: { visible: "No", count: "2", next: "Nothing: the queue has deleted it." },
            calc: { count: "1 + 1" },
          },
          {
            prompt:
              "Suppose instead that B's order takes 40 s, so B is still working when its hiding period ends.",
            cells: {
              visible: "Yes",
              count: "2",
              next: "Another worker can receive it and work on the same order at the same time as B.",
            },
            calc: { count: "1 + 1" },
          },
        ],
      },
      markingNotes: [
        "A crashed worker tells the queue nothing. The message comes back because no acknowledgement arrived in time.",
        "Worker B does the whole order again, including the half A had finished, so an order must be safe to work on twice.",
        "The hiding period has to be longer than the slowest job, or a message comes back while a healthy worker is still on it.",
      ],
    },
    {
      id: "duplicate-effects",
      type: "predict",
      title: "One workout message, delivered twice",
      subskills: ["at-least-once"],
      prompt: [
        "A fitness app queues one message when a user finishes a workout. The message carries the workout's ID and end time. Before it arrives, the user has 120 points and 3 free workouts left.",
        "Each consumer below receives the same message twice. Say whether the second delivery does harm, what the state is after both deliveries, and how to make the consumer safe. Where it is safe already, write that no fix is needed.",
      ],
      table: {
        promptLabel: "Consumer",
        columns: [
          { id: "harm", label: "Harmful", marking: "choice", options: ["Yes", "No"] },
          { id: "after", label: "After both deliveries", marking: "judged" },
          { id: "fix", label: "Fix", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Adds 50 points with `points = points + 50`.",
            cells: {
              harm: "Yes",
              after: "220 points.",
              fix: "Record the message ID in a processed table in the same transaction as the update, and skip IDs already there.",
            },
            calc: { after: "120 + 50 * 2" },
          },
          {
            prompt: "Sets `last_workout_at` to the end time in the message.",
            cells: {
              harm: "No",
              after: "The end time from the message.",
              fix: "None needed.",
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
            prompt: "Deletes the row in `drafts` that has the workout ID from the message.",
            cells: {
              harm: "No",
              after: "The draft is gone.",
              fix: "None needed.",
            },
          },
          {
            prompt: 'Sends the push notification "Workout saved".',
            cells: {
              harm: "Yes",
              after: "Two notifications.",
              fix: "Record each message ID once its notification is sent, and check before sending, or pass the ID as a deduplication key if the push service takes one.",
            },
          },
          {
            prompt: "Decrements `free_workouts_left` by 1.",
            cells: {
              harm: "Yes",
              after: "1 free workout left.",
              fix: "The same processed-message check as for the points.",
            },
            calc: { after: "3 - 2" },
          },
          {
            prompt: "Draws a summary picture and writes it to `summaries/{workoutId}.png`.",
            cells: {
              harm: "No",
              after: "One picture, overwritten with the same picture.",
              fix: "None needed.",
            },
          },
        ],
      },
      markingNotes: [
        "Any change that makes the second delivery do nothing is right, such as one row of points per workout ID in place of a running total.",
        "Setting a value, deleting a row and writing to a name taken from the message all leave the same state, however often they run.",
        "A notification can still go out twice if the worker crashes between sending it and recording it. That rare duplicate is usually accepted.",
      ],
    },
    {
      id: "move-slow-step",
      type: "implement",
      title: "Badges out of the registration request",
      subskills: ["decouple", "at-least-once", "ack-retry-dlq"],
      prompt: [
        "A conference site's registration request does four things in turn: validate the form (20 ms), insert the registration (10 ms), make a PDF badge (3,000 ms), and email the badge (1,500 ms). Writing a message to a queue takes 5 ms.",
        "Move the slow work behind a queue. For each part of the design, say what you would do and why.",
      ],
      answer: {
        promptLabel: "Part of the design",
        columns: [
          { id: "value", label: "What you would do", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The steps that stay in the request, in order",
            cells: {
              value: "Validate the form, insert the registration, then write the message.",
              why: "The registration must be saved before the user is told it worked. The badge can follow.",
            },
          },
          {
            prompt: "The response time, before and after",
            cells: {
              value: "4,530 ms before, 35 ms after.",
              why: "The PDF and the email no longer run inside the request.",
            },
            calc: { value: ["20 + 10 + 3_000 + 1_500", "20 + 10 + 5"] },
          },
          {
            prompt: "The status code of the response, and what its body says",
            cells: {
              value: "201 or 202, with the registration and a note that its badge is on its way.",
              why: "The registration exists, which 201 says. Its badge is still to be made, which 202 says.",
            },
          },
          {
            prompt: "What the message carries",
            cells: {
              value: "The registration ID.",
              why: "It is small, and the worker reads the current details from the database instead of an old copy.",
            },
          },
          {
            prompt: "The worker's steps, in order, up to its acknowledgement",
            cells: {
              value: "Make the PDF, store it, email it, mark the badge as sent, then acknowledge.",
              why: "It acknowledges only once the work is done and saved, so a crash means a retry, not a lost badge.",
            },
          },
          {
            prompt: "A guard against a second delivery of the message",
            cells: {
              value:
                "Store the PDF under a name made from the registration ID, and email only a badge that is not yet marked as sent.",
              why: "Delivery is at least once: a worker can finish the work and crash before its acknowledgement.",
            },
          },
          {
            prompt: "A badge that fails every time",
            cells: {
              value:
                "After a set number of deliveries, such as 5, move its message to a dead-letter queue for a person to look at.",
              why: "Otherwise it is retried for ever, and takes workers from the badges that can be made.",
            },
          },
          {
            prompt: "An hour in which the email service is down",
            cells: {
              value: "Keep taking registrations, and send the waiting badges once it is back.",
              why: "The queue holds the work, so a failure behind it does not fail the request.",
            },
          },
        ],
      },
      markingNotes: [
        "The insert stays in the request. Behind the queue, the user would be told about a registration that might never be saved.",
        "201 and 202 are both right, each with the reason that fits it.",
        "A message that carries the whole form also works, though the worker may then act on old details.",
        "Acknowledging before the email goes out loses the badge if the worker crashes in between.",
        "Any small limit on deliveries is right.",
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
              how: "The backlog shrinks by 200 a second: 300 taken, 100 still arriving.",
            },
            calc: { answer: "120_000 / (300 - 100)", how: ["300 - 100", "5 * 60"] },
          },
          {
            prompt: "How many workers would keep up with the presale?",
            cells: { answer: "9", how: "500 divided by 60 is just over 8, so 9." },
            calc: { answer: "-(-500 // 60)", how: "500 // 60" },
          },
          {
            prompt:
              "If the queue could hold at most 100,000 messages, after how many seconds of the presale would it be full?",
            cells: { answer: "500", how: "100,000 messages at 200 a second." },
            calc: { answer: "100_000 / 200", how: "500 - 5 * 60" },
          },
        ],
      },
      markingNotes: [
        "Once a queue with a limit is full, the producers have to slow down or orders have to be refused.",
      ],
    },
    {
      id: "partition-order",
      type: "trace",
      title: "Parcel events in four partitions",
      subskills: ["partitions"],
      prompt: [
        "A courier writes tracking events to a stream with 4 partitions, numbered 0 to 3. The producer picks the partition with `parcel number % 4`, the remainder after dividing by 4. Each partition starts empty, so its first event gets offset 0.",
        "The consumer group `tracking` has two consumers: C1 reads partitions 0 and 1, and C2 reads partitions 2 and 3. Each works at its own pace.",
        "The events arrive in the order of the rows. For each, give its partition, its offset and the consumer that reads it. Then say whether it is sure to be processed after the earlier events of the same parcel.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "partition", label: "Partition", marking: "exact" },
          { id: "offset", label: "Offset", marking: "exact" },
          { id: "consumer", label: "Read by", marking: "choice", options: ["C1", "C2"] },
          {
            id: "order",
            label: "Order with the parcel's earlier events",
            marking: "choice",
            options: ["Kept", "Not kept", "No earlier event"],
          },
        ],
        rows: [
          {
            prompt: "Parcel 41 scanned at the depot",
            cells: { partition: "1", offset: "0", consumer: "C1", order: "No earlier event" },
            calc: { partition: "41 % 4", offset: "0" },
          },
          {
            prompt: "Parcel 58 scanned at the depot",
            cells: { partition: "2", offset: "0", consumer: "C2", order: "No earlier event" },
            calc: { partition: "58 % 4", offset: "0" },
          },
          {
            prompt: "Parcel 41 loaded on a van",
            cells: { partition: "1", offset: "1", consumer: "C1", order: "Kept" },
            calc: { partition: "41 % 4", offset: "0 + 1" },
          },
          {
            prompt: "Parcel 63 scanned at the depot",
            cells: { partition: "3", offset: "0", consumer: "C2", order: "No earlier event" },
            calc: { partition: "63 % 4", offset: "0" },
          },
          {
            prompt: "Parcel 58 loaded on a van",
            cells: { partition: "2", offset: "1", consumer: "C2", order: "Kept" },
            calc: { partition: "58 % 4", offset: "0 + 1" },
          },
          {
            prompt: "Parcel 41 delivered",
            cells: { partition: "1", offset: "2", consumer: "C1", order: "Kept" },
            calc: { partition: "41 % 4", offset: "1 + 1" },
          },
          {
            prompt:
              "Parcel 41 loaded on a van, if the producer had instead sent the events to partitions in turn, 0, 1, 2, 3, starting with the first event",
            cells: { partition: "2", offset: "0", consumer: "C2", order: "Not kept" },
            calc: { partition: "(3 - 1) % 4", offset: "0" },
          },
        ],
      },
      markingNotes: [
        "In the last row parcel 41's scan is in partition 0, read by C1, and its loading is in partition 2, read by C2, so C2 may process the loading first.",
      ],
    },
    {
      id: "stream-behaviour",
      type: "predict",
      title: "A job queue and an order-event stream",
      subskills: ["queue-vs-stream", "partitions"],
      prompt: [
        "A shop has a job queue and an order-event stream. The stream keeps events for 7 days, and a consumer group shares out the partitions as evenly as it can.",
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
              answer: "Every event from the last 7 days.",
              why: "Reading an event does not delete it. The end of its retention does.",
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
              why: "Offsets 1,201 to 1,499 are unread.",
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
      markingNotes: [
        "The number of unread events is the group's lag, and a lag that keeps growing means the group cannot keep up.",
      ],
    },
    {
      id: "poison-message",
      type: "trace",
      title: "A corrupt invoice in the queue",
      subskills: ["ack-retry-dlq"],
      prompt: [
        "An accounts app queues one message per invoice. The queue does not promise order, so any visible message can go to any free worker. A delivered message is hidden for 20 s, and a worker that fails does not acknowledge. When the hiding period of a message's third delivery ends without an acknowledgement, the queue moves the message to its dead-letter queue instead of making it visible.",
        "`invoice 9` is corrupt: a worker takes it the moment it is visible, and fails at once every time. `invoice 10`, queued just behind it, is fine and takes 3 s.",
        "For each event, say where the message it names is afterwards, how many times that message has been delivered, and why it is there.",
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
          { id: "why", label: "Why it is there", marking: "judged" },
        ],
        rows: [
          {
            prompt: "At 0 s a worker receives `invoice 9` and fails.",
            cells: {
              where: "Hidden",
              deliveries: "1",
              why: "It was delivered and not acknowledged, and its 20 s are not up.",
            },
            calc: { deliveries: "1" },
          },
          {
            prompt: "At 1 s a worker receives `invoice 10`, and at 4 s it acknowledges it.",
            cells: {
              where: "Deleted",
              deliveries: "1",
              why: "The worker acknowledged it.",
            },
            calc: { deliveries: "1" },
          },
          {
            prompt: "At 20 s a worker receives `invoice 9` and fails.",
            cells: {
              where: "Hidden",
              deliveries: "2",
              why: "The second delivery, not acknowledged, hides it for another 20 s.",
            },
            calc: { deliveries: "1 + 1" },
          },
          {
            prompt: "At 40 s a worker receives `invoice 9` and fails.",
            cells: {
              where: "Hidden",
              deliveries: "3",
              why: "The third delivery hides it too, and it stays hidden until its 20 s are up.",
            },
            calc: { deliveries: "2 + 1" },
          },
          {
            prompt: "At 60 s the hiding period of `invoice 9` ends.",
            cells: {
              where: "Dead-letter queue",
              deliveries: "3",
              why: "Its third delivery, the last one allowed, ended without an acknowledgement.",
            },
            calc: { deliveries: "2 + 1" },
          },
          {
            prompt:
              "With no dead-letter queue, how many deliveries of `invoice 9` start before 200 s, and where is it at 199 s?",
            cells: {
              where: "Hidden",
              deliveries: "10",
              why: "It is delivered every 20 s, and the delivery at 180 s hides it until 200 s.",
            },
            calc: { deliveries: "200 // 20", why: ["20", "180", "180 + 20"] },
          },
        ],
      },
      markingNotes: [
        "`invoice 10` is finished while `invoice 9` is still failing, because this queue does not promise order. A queue that keeps strict order would hold `invoice 10` back.",
        "Once `invoice 9` is moved aside, no worker spends time on it, and a person can look at it.",
      ],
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
              risk: "One page's views land in every partition, so its count has to be added up across the consumers.",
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
        "A key that splits one ordered thing across partitions, such as the user ID for group chats, lets its events be applied out of order.",
        "Any real risk of the chosen key is right, and so is a low risk with the reason it is low.",
        "Keying page views by page also works, and its risk is a hot partition for the home page.",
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
          "An upload request stores a clip, which takes 0.3 seconds, and then makes its preview, which takes 4 seconds. The team moves the preview behind a queue. What does a user notice?",
        options: [
          {
            correct: false,
            text: "The response takes about 0.3 seconds, and the preview appears sooner than before",
            wrongIdea: "A queue makes the work itself faster.",
          },
          {
            correct: false,
            text: "The response takes about 4 seconds as before, but more uploads can run at once",
            wrongIdea: "The request has to wait for the queued work.",
          },
          {
            correct: true,
            text: "The response takes about 0.3 seconds, and the preview appears some seconds later",
          },
          {
            correct: false,
            text: "The response takes about 4 seconds until uploads come in bursts, when the queue helps",
            wrongIdea: "A queue takes work out of the request only when traffic is heavy.",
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
        question:
          "A queue delivers each message at least once. For each message, a worker adds a prize to a player's balance. Which worker never adds the same prize twice and never loses one?",
        options: [
          {
            correct: false,
            text: "It acknowledges the message, then adds the prize to the balance",
            wrongIdea: "Acknowledging first makes a repeat impossible and costs nothing.",
          },
          {
            correct: false,
            text: "It adds the prize, then records the message ID in a second transaction, and skips recorded IDs",
            wrongIdea:
              "Recording the ID is enough, even if a crash can fall between the two writes.",
          },
          {
            correct: false,
            text: "It adds the prize and keeps the message ID in its memory, and skips the IDs it remembers",
            wrongIdea: "A repeat always comes back to the same running worker.",
          },
          {
            correct: true,
            text: "It adds the prize and records the message ID in one transaction, and skips recorded IDs",
          },
        ],
      },
      {
        id: "referral-credit",
        subskill: "at-least-once",
        question:
          "For a referral message, a worker adds £5 to a customer's credit and then acknowledges. The credit starts at £70. The first worker to get the message crashes before adding. The second adds, then crashes before acknowledging. The third finishes normally. What is the credit now?",
        options: [
          {
            correct: false,
            text: "£70",
            wrongIdea: "A message whose first delivery fails is dropped.",
          },
          { correct: false, text: "£75", wrongIdea: "Work that was never acknowledged is undone." },
          { correct: true, text: "£80" },
          {
            correct: false,
            text: "£85",
            wrongIdea: "Every delivery does its work, even one that crashed before it.",
          },
        ],
      },
      {
        id: "when-to-ack",
        subskill: "ack-retry-dlq",
        question:
          "A worker resizes an image in memory, uploads the result to storage, and then updates the image's row in the database. When should it acknowledge the message?",
        options: [
          {
            correct: false,
            text: "On receipt, so that no other worker takes the same message",
            wrongIdea:
              "Acknowledging early is safe, because it only tells other workers to keep away.",
          },
          {
            correct: true,
            text: "After the row update, so that a crash at any step brings the message back",
          },
          {
            correct: false,
            text: "After the resize, so that a slow upload does not use up the hiding time",
            wrongIdea:
              "Work counts as done once it is computed, even if the result is only in memory.",
          },
          {
            correct: false,
            text: "After the upload, so that a crash does not make it upload the image twice",
            wrongIdea: "Avoiding repeated work matters more than finishing the last step.",
          },
        ],
      },
      {
        id: "dead-letter-purpose",
        subskill: "ack-retry-dlq",
        question:
          "A team finds 65 messages in its dead-letter queue. What happened to each of them?",
        options: [
          {
            correct: false,
            text: "It was a second copy of a message that had already been worked on",
            wrongIdea: "A dead-letter queue catches duplicates.",
          },
          {
            correct: false,
            text: "It was acknowledged by a worker that then failed to save the result",
            wrongIdea: "The queue can tell when acknowledged work went wrong.",
          },
          {
            correct: true,
            text: "It was delivered as often as allowed and was never acknowledged",
          },
          {
            correct: false,
            text: "It was set aside after one failure, to be retried at a slower pace",
            wrongIdea: "A dead-letter queue is a slow lane for retries.",
          },
        ],
      },
      {
        id: "stream-difference",
        subskill: "queue-vs-stream",
        question:
          "A shop moves its order events from a queue to a stream with several consumer groups. A consumer reads an event and finishes with it. What happens to the event?",
        options: [
          {
            correct: false,
            text: "It is deleted once every consumer group has read it",
            wrongIdea: "A stream deletes an event when its last reader is done, as a queue does.",
          },
          { correct: true, text: "It stays for the retention period, whoever has read it" },
          {
            correct: false,
            text: "It is hidden from the other groups until it is acknowledged",
            wrongIdea: "A stream hides a delivered event from everyone else, as a queue does.",
          },
          {
            correct: false,
            text: "It moves to the next partition, where the next group reads it",
            wrongIdea: "Each consumer group has a partition of its own.",
          },
        ],
      },
      {
        id: "three-teams-replay",
        subskill: "queue-vs-stream",
        question:
          'A shop writes each "refund issued" event to three queues, one for each team that needs it. The finance team finds a bug in its worker, and wants to process last week\'s events again. What stops it?',
        options: [
          {
            correct: false,
            text: "The other two teams' workers have already taken those events",
            wrongIdea: "Teams with a queue each still compete for the same messages.",
          },
          {
            correct: false,
            text: "The worker's position has moved past them and cannot go back",
            wrongIdea: "A queue keeps old messages and tracks how far each reader has got.",
          },
          { correct: true, text: "The worker acknowledged them, so its queue no longer has them" },
          {
            correct: false,
            text: "The bug sent them to the dead-letter queue, which is not read",
            wrongIdea: "A dead-letter queue collects whatever a worker handled badly.",
          },
        ],
      },
      {
        id: "idle-consumers",
        subskill: "partitions",
        question:
          "A consumer group of 42 consumers reads a stream with 37 partitions, and it is falling behind. The team adds 11 consumers to the group. How many consumers now receive events?",
        options: [
          {
            correct: false,
            text: "53",
            wrongIdea: "Every added consumer takes a share of the events, as from a queue.",
          },
          {
            correct: false,
            text: "48",
            wrongIdea: "Each added consumer gets a new partition of its own.",
          },
          {
            correct: false,
            text: "42",
            wrongIdea: "All the consumers were busy before, and the new ones wait as spares.",
          },
          { correct: true, text: "37" },
        ],
      },
      {
        id: "account-key",
        subskill: "partitions",
        question:
          "Each loyalty card's point changes must be applied in order, and cards are used in many shops. Which partition key fits?",
        options: [
          {
            correct: false,
            text: "The card number and the change ID",
            wrongIdea: "Any key that contains the card number keeps that card's changes together.",
          },
          { correct: true, text: "The number on the card" },
          {
            correct: false,
            text: "The shop the card was used in",
            wrongIdea:
              "A card's changes reach the stream in order, whichever partitions they land in.",
          },
          {
            correct: false,
            text: "The time the card was used",
            wrongIdea: "Ordering by time holds across partitions.",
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
            asks: "What should happen to the message if every delivery fails.",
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
            asks: "For each, the words in the need that decided it, and what would go wrong with the other choice.",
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
            asks: "The partition key, and what is wrong with each key the question suggests.",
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
            asks: "Whether your key could make one partition hot, and why.",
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
          "A photo app's upload request stores the photo, then makes three sizes of thumbnail, which takes 6 seconds, and only then answers. The user's album opens as soon as the upload returns. Move the thumbnails out of the upload request, and describe what the user sees right after the upload, once the thumbnails exist, and when one photo's thumbnails can never be made.",
        judgeLooksFor: [
          "The upload request stores the photo and its row, writes a message, and answers at once.",
          "A message with the photo ID.",
          "A worker that makes and stores the thumbnails, and acknowledges only after they are saved.",
          "Retries up to a limit and then a dead-letter queue, with a repeat made harmless, such as by writing each size under a fixed name.",
          "A placeholder or the full photo in the album at first, then the thumbnail, which the app learns about by polling or a push.",
          "For a photo whose thumbnails never work, something lasting in their place, such as the photo scaled down or a plain icon, with the upload still safe.",
        ],
      },
      {
        id: "worker-crash",
        form: "failure-trace",
        prompt:
          "A travel app queues one message per trip. For each message a worker books the flight with one call to an airline, books the hotel with a second call, marks the trip as booked, and acknowledges. The job takes 45 s, and the queue hides a delivered message for 90 s. A worker receives a message at 0 s and crashes at 25 s, after the flight and before the hotel. A second worker is free the whole time. Trace what happens to the message.",
        judgeLooksFor: [
          "The message stays hidden after the crash, and is visible again at 90 s because nobody acknowledged it.",
          "The second worker receives it at about 90 s, which makes the delivery count 2, and acknowledges at about 135 s, when the queue deletes it.",
          "The flight call runs twice, because the second worker starts the job from the beginning.",
          "What makes the second flight call harmless, such as an idempotency key made from the trip ID, or a record of each finished step that is checked first.",
          "If every delivery fails, a limit on deliveries and then a dead-letter queue.",
        ],
      },
      {
        id: "emails-and-activity-log",
        form: "queue-or-stream",
        prompt:
          "An app has two needs. Each receipt email must be sent by any one free worker, and the number of workers changes through the day. Each entry in an activity log must reach three teams, security, analytics and support, and each team reads at its own pace. Choose a queue or a stream for each need.",
        judgeLooksFor: [
          "A queue for the emails, because any one worker sends each email.",
          "A stream for the activity log, because three teams each read every entry at their own pace.",
          "What goes wrong with a stream for the emails, such as the partition count limiting how many workers can help.",
          "What goes wrong with a queue for the log, such as each entry reaching one team only, or a copy of every entry for each team.",
          "One pool of workers on the queue, and one consumer group per team on the stream.",
        ],
      },
      {
        id: "ride-events",
        form: "partition-key",
        prompt:
          "A taxi app writes an event when a ride is requested, accepted, started and finished, and a ride can pass from one driver to another before it starts. One engineer suggests the driver ID as the partition key, and another suggests the city. Choose the partition key for ride events so that the events of each ride stay in order.",
        judgeLooksFor: [
          "The ride ID as the key, so that each ride's events share a partition.",
          "The driver ID splits a ride: it has no driver when it is requested, and it can change driver.",
          "The city keeps each ride together but puts a busy city's rides in one partition.",
          "Order kept within a ride, and not needed between rides.",
          "Consumers added to one group, up to the partition count.",
          "Little risk of a hot partition, because one ride has only a few events.",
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
