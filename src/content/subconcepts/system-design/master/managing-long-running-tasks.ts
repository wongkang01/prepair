// SD-M2.2 Long-Running and Multi-Step Work, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Entry =
  | { kind: "action"; lane: string; text: string; time?: number }
  | { kind: "message"; from: string; to: string; text: string; lost?: boolean; time?: number };
type Hop = { from: string; to: string; text: string; lost?: boolean };
type Var = { name: string; value: string | number };

const act = (lane: string, text: string): Entry => ({ kind: "action", lane, text });
const msg = (from: string, to: string, text: string): Entry => ({
  kind: "message",
  from,
  to,
  text,
});

/** The same entry, at a time on the lanes' time axis. */
const at = (time: number, entry: Entry): Entry => ({ ...entry, time });

// Preset A: a payroll admin asks for November's payslips. The job takes 120 s of work, the queue
// hides a taken message for 300 s, and worker W1 crashes 80 s into the job.

const payrollLanes = [
  { id: "admin", label: "Admin", vars: [] },
  { id: "api", label: "API", vars: [] },
  { id: "queue", label: "Queue", vars: [] },
  { id: "w1", label: "Worker W1", vars: [] },
  { id: "w2", label: "Worker W2", vars: [] },
];

const aTimeline: Entry[] = [
  at(0, msg("admin", "api", "POST /payroll-runs/nov/payslips")),
  at(0, act("api", "Inserts job p-62: queued, attempt 0")),
  at(0, msg("api", "queue", "Message for p-62")),
  at(0, msg("api", "admin", "202 with job p-62")),
  at(5, msg("queue", "w1", "p-62, hidden from other workers for 300 s")),
  at(5, act("w1", "Marks p-62 running, attempt 1")),
  at(85, act("w1", "Crashes")),
  at(305, act("queue", "No ack in 300 s, so p-62 is visible again")),
  at(305, msg("queue", "w2", "p-62, hidden for 300 s")),
  at(305, act("w2", "Marks p-62 running, attempt 2")),
  at(425, act("w2", "Writes payslips/p-62.zip")),
  at(425, act("w2", "Marks p-62 done")),
  at(425, msg("w2", "queue", "Ack p-62")),
  at(430, msg("admin", "api", "GET /jobs/p-62")),
  at(430, msg("api", "admin", "200: done, with a link to the file")),
];

function payrollTimeline(timeline: Entry[], n: number, withDeadLetters = false) {
  return {
    type: "lanes" as const,
    lanes: withDeadLetters
      ? [...payrollLanes, { id: "dlq", label: "Dead-letter queue", vars: [] }]
      : payrollLanes,
    timeUnit: "s" as const,
    timeline: timeline.slice(0, n),
  };
}

type Job = { status: string; attempt: number } | null;

/** The payroll system: admin, API, jobs table, queue, two workers and a file store. */
function payroll(
  job: Job,
  queue: { waiting: number; inFlight: number; dead?: number },
  w1Down: boolean,
  files: string[],
  request: Hop | null,
  withDeadLetters = false,
) {
  const components = [
    { id: "admin", label: "Admin", kind: "client" as const },
    { id: "api", label: "API", kind: "service" as const },
    {
      id: "jobs",
      label: "Jobs table",
      kind: "store" as const,
      data: [
        {
          kind: "table" as const,
          name: "jobs",
          columns: ["id", "status", "attempt"],
          rows: job ? [["p-62", job.status, job.attempt]] : [],
        },
      ],
    },
    {
      id: "queue",
      label: "Queue",
      kind: "queue" as const,
      counters: [
        { name: "waiting", value: queue.waiting },
        { name: "in flight", value: queue.inFlight },
      ],
    },
    {
      id: "w1",
      label: "Worker W1",
      kind: "worker" as const,
      status: w1Down ? ("down" as const) : ("up" as const),
    },
    { id: "w2", label: "Worker W2", kind: "worker" as const },
    {
      id: "files",
      label: "File store",
      kind: "store" as const,
      data: [{ kind: "set" as const, name: "files", items: files }],
    },
  ];
  const links = [
    { from: "admin", to: "api" },
    { from: "api", to: "jobs" },
    { from: "api", to: "queue" },
    { from: "queue", to: "w1" },
    { from: "queue", to: "w2" },
    { from: "w1", to: "jobs" },
    { from: "w2", to: "jobs" },
    { from: "w2", to: "files" },
  ];
  if (withDeadLetters) {
    components.push({
      id: "dlq",
      label: "Dead-letter queue",
      kind: "queue" as const,
      counters: [{ name: "messages", value: queue.dead ?? 0 }],
    });
    links.push(
      { from: "queue", to: "dlq" },
      { from: "w1", to: "queue" },
      { from: "w2", to: "queue" },
    );
  }
  return { type: "system" as const, components, links, request };
}

const running = (attempt: number): Job => ({ status: "running", attempt });

// The switch of preset A: the tax-table service the job needs is down, every attempt fails, and
// the job is retried after 30 s, at most 3 attempts in all.

const failTimeline: Entry[] = [
  at(0, msg("admin", "api", "POST /payroll-runs/nov/payslips")),
  at(0, act("api", "Inserts job p-62: queued, attempt 0")),
  at(0, msg("api", "queue", "Message for p-62")),
  at(0, msg("api", "admin", "202 with job p-62")),
  at(5, msg("queue", "w1", "p-62, delivery 1")),
  at(5, act("w1", "Marks p-62 running, attempt 1")),
  at(15, msg("w1", "queue", "Fail: tax tables answered 500. Retry in 30 s")),
  at(45, msg("queue", "w2", "p-62, delivery 2")),
  at(45, act("w2", "Marks p-62 running, attempt 2")),
  at(55, msg("w2", "queue", "Fail: tax tables answered 500. Retry in 30 s")),
  at(85, msg("queue", "w1", "p-62, delivery 3")),
  at(85, act("w1", "Marks p-62 running, attempt 3")),
  at(95, act("w1", "Fails on the last attempt and marks p-62 failed")),
  at(95, msg("queue", "dlq", "p-62, after 3 failed deliveries")),
  at(100, msg("admin", "api", "GET /jobs/p-62")),
  at(100, msg("api", "admin", "200: failed, tax tables unavailable")),
];

// Preset B: booking a wedding needs the venue, a deposit and the caterer. The caterer is full.

type SagaState = { venue: string; deposit: string; catering: string };

function sagaSystem(s: SagaState, request: Hop | null, orchDown = false) {
  return {
    type: "system" as const,
    components: [
      { id: "couple", label: "Couple", kind: "client" as const },
      {
        id: "orch",
        label: "Orchestrator",
        kind: "service" as const,
        status: orchDown ? ("down" as const) : ("up" as const),
      },
      {
        id: "venue",
        label: "Venue",
        kind: "service" as const,
        counters: [{ name: "14 June", value: s.venue }],
      },
      {
        id: "payments",
        label: "Payments",
        kind: "service" as const,
        counters: [{ name: "deposit", value: s.deposit }],
      },
      {
        id: "catering",
        label: "Catering",
        kind: "service" as const,
        counters: [{ name: "14 June", value: s.catering }],
      },
    ],
    links: [
      { from: "couple", to: "orch" },
      { from: "orch", to: "venue" },
      { from: "orch", to: "payments" },
      { from: "orch", to: "catering" },
    ],
    request,
  };
}

const free: SagaState = { venue: "free", deposit: "none", catering: "full" };
const held: SagaState = { ...free, venue: "held" };
const paid: SagaState = { ...held, deposit: "£800 taken" };
const refunded: SagaState = { ...held, deposit: "£800 taken, £800 refunded" };
const released: SagaState = { ...refunded, venue: "free" };

const sagaTimeline: Entry[] = [
  msg("couple", "orch", "Book 14 June for 120 guests"),
  msg("orch", "venue", "Step 1: hold 14 June"),
  msg("orch", "payments", "Step 2: take the £800 deposit"),
  msg("orch", "catering", "Step 3: book 120 guests on 14 June"),
  msg("catering", "orch", "Refused: fully booked"),
  msg("orch", "payments", "Undo step 2: refund £800"),
  msg("orch", "venue", "Undo step 1: release 14 June"),
  msg("orch", "couple", "Catering is full. Nothing is booked, and the deposit is refunded."),
];

function sagaLanes(timeline: Entry[], n: number, orch: Var[] = []) {
  return {
    type: "lanes" as const,
    lanes: [
      { id: "couple", label: "Couple", vars: [] },
      { id: "orch", label: "Orchestrator", vars: orch },
      { id: "venue", label: "Venue", vars: [] },
      { id: "payments", label: "Payments", vars: [] },
      { id: "catering", label: "Catering", vars: [] },
    ],
    timeline: timeline.slice(0, n),
  };
}

// The switch of preset B: the orchestrator is a workflow on a workflow engine, and its worker
// crashes after step 2.

const replayTimeline: Entry[] = [
  msg("couple", "orch", "Book 14 June for 120 guests"),
  msg("orch", "venue", "Step 1: hold 14 June"),
  msg("orch", "payments", "Step 2: take the £800 deposit"),
  act("orch", "Worker W1 crashes"),
  act("orch", "Worker W2 takes the workflow and runs its code from the top"),
  act("orch", "Step 1: the history holds its result, so no call is made"),
  act("orch", "Step 2: the history holds its result, so no call is made"),
  msg("orch", "catering", "Step 3: book 120 guests on 14 June"),
  msg("catering", "orch", "Refused: fully booked"),
  msg("orch", "payments", "Undo step 2: refund £800"),
  msg("orch", "venue", "Undo step 1: release 14 June"),
  msg("orch", "couple", "Catering is full. Nothing is booked, and the deposit is refunded."),
];

const engine = (worker: string, history: number): Var[] => [
  { name: "worker", value: worker },
  { name: "events in history", value: history },
];

export default {
  id: "system-design.realtime-and-asynchronous-patterns.managing-long-running-tasks",
  code: "SD-M2.2",
  track: "system-design",
  tier: "master",
  subtier: 2,
  pattern: "Realtime and Asynchronous Patterns",
  name: "Long-Running and Multi-Step Work",
  summary:
    "Take slow work out of the request: accept it, queue a job, and report its status, with workers that scale and survive failure. When one operation spans several services, run it as a saga with compensations, coordinated by an orchestrator, by events, or by a workflow engine that survives crashes.",
  buildsOn: [
    "system-design.building-blocks.queues-and-streams",
    "system-design.relational-data.transactions-and-acid",
    "system-design.scaling-a-service.timeouts-retries-and-circuit-breakers",
  ],
  followedBy: [],

  triggers: [
    "takes minutes",
    "run the user's code",
    "in the background",
    "several services must all succeed",
    "resume after a crash",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "Work that takes longer than a user will wait, such as captioning a recorded lecture, leaves the request. The API stores a job row, puts a message on a queue, and answers at once with a job ID. A worker updates the row, and the client polls the job or gets a push.",
      },
      {
        kind: "text",
        text: "Add workers as the queue grows and remove them as it drains. Customers' code runs in a sandbox with no network and hard limits, never inside the worker.",
      },
      {
        kind: "text",
        text: "A queue delivers at least once, so a job can run twice. Retry a failed job a few times with backoff, then park it in a dead-letter queue. Make each job idempotent, for example by naming its output after the job ID.",
      },
      {
        kind: "text",
        text: "A transaction ends at the edge of one database. A flow across services runs as a saga: local steps, each with a compensation that undoes its effect by a new action, such as cancelling a library hold. When a step fails, earlier steps are compensated in reverse order. An orchestrator can call each step, or each service can react to the previous one's event.",
      },
      {
        kind: "text",
        text: "A workflow engine records each finished step's result. After a crash another worker reruns the code from the top, and recorded steps return their results instead of running again.",
      },
    ],
    links: [],
    references: [
      {
        title: "Common Patterns",
        url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/patterns",
      },
      {
        title: "Key Technologies",
        url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/key-technologies",
      },
      {
        title: "Temporal Deep Dive",
        url: "https://www.hellointerview.com/learn/system-design/deep-dives/temporal",
      },
    ],
  },

  rubric: {
    subskills: [
      {
        id: "job-handoff",
        title: "Accept, enqueue, report",
        statement:
          "Accept the request, enqueue a job, return a job identifier, and report status by polling or by push.",
        opening:
          '"An accountancy firm\'s clients can generate a year-end statement, which takes about six minutes. Walk me from the button press to the moment the client has the PDF."',
        level4:
          '"Six minutes is far past any HTTP timeout and far past what a user will stare at, so the request only accepts the work. The API checks the client may ask for that year, inserts a job row as queued, puts a message carrying the job ID on a queue, and returns 202 with the job ID and a status URL. I write the row before the message, so a worker never sees a job the table does not know. A worker sets the row to running, builds the PDF into object storage under a key made from the job ID, sets the row to done with the file\'s location, and only then acknowledges the message. The page polls the status URL every few seconds, which is simple and fine for one user waiting; because they may close the tab, I also send an email or a push when it ends. Holding the request open for six minutes is the alternative I reject: a load balancer or a phone network cuts it, a deploy kills it, and the work is lost with the connection. The edge case is a double click: I key the job on client and year so a second request returns the existing job instead of a second one."',
        belowLevel4:
          "The player keeps the request open until the work ends, or returns a job ID with no way to learn the outcome.",
        followUps: [
          {
            when: "The player holds the request open and raises the timeout.",
            ask: '"The client\'s phone switches from Wi-Fi to mobile data at minute four. What happens to the statement?"',
          },
        ],
      },
      {
        id: "workers",
        title: "Scaling and isolating workers",
        statement: "Scale workers on queue depth, and isolate untrusted work.",
        opening:
          '"A podcast host transcribes uploaded episodes. The queue holds 4,800 jobs, each takes 90 seconds on one worker, and the backlog must clear in 24 minutes. How many workers, and what changes if hosts can upload their own transcription plugins?"',
        level4:
          "\"4,800 jobs at 90 seconds is 432,000 worker-seconds, and 24 minutes is 1,440 seconds, so I need 300 workers, before any new uploads. I scale on queue depth, or better on the age of the oldest message, because transcription workers may sit waiting on storage at low CPU and a CPU rule would never add one. I set a maximum, because the speech model or the database behind the workers has its own limit, and a minimum so the first job of the morning does not wait for a cold start. Plugins change everything: a plugin is someone else's code, so it runs in its own sandbox per job, a microVM or a locked-down container, with no network, no credentials, a read-only image and limits on CPU, memory and wall-clock time, and the sandbox is thrown away afterwards. Running it inside the worker process is the alternative I reject: it could read every other host's audio and the worker's cloud keys.\"",
        belowLevel4:
          "The player scales on CPU or request rate, or runs customer code in the worker process with only a try block around it.",
      },
      {
        id: "job-failure",
        title: "Failure and idempotency",
        statement: "Handle failure with retries, a dead-letter queue and idempotent jobs.",
        opening:
          '"The job that emails a monthly invoice crashes after the email has gone but before the job is marked done. What happens next, and how do you stop the customer getting two emails?"',
        level4:
          "\"The queue never got an acknowledgement, so once the message's hidden period ends it delivers it again, and a second worker runs the job from the start. That is at-least-once delivery, so the job must be idempotent. I keep a sent-invoices table keyed on invoice ID and month with a unique constraint, and the job records the send there; a rerun finds the row and stops. There is still a gap between the provider accepting the email and my row being written, so I also pass the invoice ID as the provider's idempotency key where it has one. Failures that might pass, such as a provider timeout, get a few retries with growing waits; after the last one the message goes to a dead-letter queue, the job is marked failed and someone is alerted, instead of retrying for ever and blocking others. A bad input, such as a customer with no email address, fails at once with no retries, because it will fail the same way every time.\"",
        belowLevel4:
          "The player assumes a job runs exactly once, or retries every failure without limit.",
        followUps: [
          {
            when: "The player says the queue will not deliver a finished job again.",
            ask: '"How would the queue know the job finished, if the worker died before acknowledging it?"',
          },
        ],
      },
      {
        id: "sagas",
        title: "Sagas and compensation",
        statement:
          "Explain why one transaction cannot span several services, and write a saga with a compensating action for each step.",
        opening:
          '"A hospital moves a patient between wards: it frees the old bed, reserves a bed on the new ward, and books a porter, and each lives in a different service. How do you make the move all or nothing?"',
        level4:
          '"Each service owns its own database, and a transaction cannot reach past the database it runs in, so there is no single commit to wrap round the three. Two-phase commit could, but it holds locks while waiting on every service and stalls if the coordinator dies, and most services do not offer it. So I write a saga. I order the steps so that the one hardest to undo comes last: reserve the new bed first, then book the porter, and free the old bed only after the patient has moved. Reserving the bed is undone by releasing it, and booking the porter by cancelling the booking. If the porter cannot be booked, the orchestrator releases the new bed, and the old bed was never freed. A compensation is not a rollback: for a while another ward could see the new bed as taken, so it is a new action that reverses the effect, and it must be retried until it succeeds and be safe to run twice."',
        belowLevel4:
          "The player wraps calls to several services in one database transaction, or describes compensation as the database undoing the step.",
        followUps: [
          {
            when: "The player says each service rolls back on failure.",
            ask: '"The new ward\'s service committed the reservation ten seconds ago. What does it roll back?"',
          },
        ],
      },
      {
        id: "orchestration",
        title: "Orchestrator or events",
        statement: "Compare a central orchestrator with services reacting to each other's events.",
        opening:
          '"Returning a hire car touches inspection, billing, loyalty points and the fleet planner. Would you run that with an orchestrator or with events, and why?"',
        level4:
          '"Billing depends on the inspection, because damage changes the bill, and a failed charge has to stop the loyalty points, so the order and the failure handling matter. That makes it an orchestrator: one component holds the steps, calls each service, records how far each return has got and runs the compensations, so support can look up one return and see where it stopped. The fleet planner only needs to know the car is back and nothing waits on it, so it subscribes to a car-returned event instead of being a step. With events alone each service would have to know what comes after it and what to undo, the flow would live in four codebases, and nobody could answer where a return is stuck without a tracing tool. The cost of the orchestrator is one more service to run and keep available, and a risk that it grows business logic that belongs in the services."',
        belowLevel4: "The player picks one style for everything, or cannot say what each costs.",
      },
      {
        id: "workflow-engine",
        title: "Workflow engines",
        statement: "Explain how a workflow engine persists progress and replays after a crash.",
        opening:
          '"Your loan-application workflow has completed the credit check and is waiting three days for documents when its worker is killed. What does the workflow engine do, and what must your workflow code avoid?"',
        level4:
          '"The engine has an event history for the workflow: started, credit check scheduled and completed with its result, a three-day timer started. No worker holds the workflow while it waits. When the timer fires or the documents arrive, any worker picks it up and runs the workflow code from the top; when the code reaches the credit check, the engine returns the recorded result instead of calling the bureau again, and the timer is already in the history, so it is not restarted. That replay only works if the code makes the same decisions every time, so it must not read the clock, draw random numbers or call services directly; those go through the engine or into activities. Activities themselves can run more than once, for example if a worker dies after the bureau answered but before the result was recorded, so they must be idempotent. The alternative is a hand-built state table and a sweeper, which works for three steps but becomes the engine badly once there are timers and compensations."',
        belowLevel4:
          "The player thinks the engine reruns every step after a crash, or that it makes activities exactly once.",
      },
    ],
  },

  drills: [
    {
      id: "render-job-crash",
      type: "trace",
      title: "A photo-book render with a worker crash",
      subskills: ["job-handoff", "job-failure"],
      prompt: [
        "A photo-book shop renders a print-ready PDF of an album. A render takes 250 s of work. The API stores a job row with a status and an attempt count, puts a message on a queue and answers at once. A worker that takes a message must acknowledge it within 600 s, or the queue makes it visible to other workers again. A worker writes the PDF under a name made from the job ID, marks the job done, and then acknowledges.",
        "Workers W1 and W2 are idle. W1 takes the message 40 s after the request, and crashes after 190 s of work. W2 takes any visible message at once. The phone app polls the job every 30 s, starting at 0 s.",
        "For each event, give when it happens, in seconds after the request, the job row afterwards, and what the app shows.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "when", label: "When (s)", marking: "exact" },
          { id: "row", label: "Job row afterwards", marking: "judged" },
          { id: "app", label: "The app shows", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The API answers the request.",
            cells: {
              when: "0",
              row: "Job b-17: queued, attempt 0.",
              app: '202 with job b-17. "Your book is in the queue."',
            },
            calc: { when: "0" },
          },
          {
            prompt: "W1 takes the message.",
            cells: {
              when: "40",
              row: "Running, attempt 1.",
              app: '"Your book is in the queue." The app last polled at 30 s and learns of the change only at the poll at 60 s.',
            },
            calc: { when: "0 + 40", app: ["30", "-(-40 // 30) * 30"] },
          },
          {
            prompt: "W1 crashes.",
            cells: {
              when: "230",
              row: "Still running, attempt 1. Nothing has told the table that W1 is gone.",
              app: '"Rendering your book." The row is now wrong, and the app cannot tell.',
            },
            calc: { when: "40 + 190" },
          },
          {
            prompt: "The message becomes visible again.",
            cells: {
              when: "640",
              row: "Still running, attempt 1. Nobody has retried for 410 s, which a heartbeat or a shorter hidden period with extensions would cut.",
              app: '"Rendering your book."',
            },
            calc: { when: "40 + 600", row: "640 - 230" },
          },
          {
            prompt: "W2 takes the message.",
            cells: {
              when: "640",
              row: "Running, attempt 2.",
              app: '"Rendering your book."',
            },
            calc: { when: "40 + 600" },
          },
          {
            prompt: "W2 writes the PDF and marks the job done.",
            cells: {
              when: "890",
              row: "Done, with the PDF's location. The file is named after the job ID, so any partial file from W1 is overwritten, not doubled.",
              app: '"Rendering your book." The app has not polled since the change.',
            },
            calc: { when: "640 + 250" },
          },
          {
            prompt: "W2 acknowledges the message.",
            cells: {
              when: "890",
              row: "No change. The queue deletes the message.",
              app: '"Rendering your book."',
            },
            calc: { when: "640 + 250" },
          },
          {
            prompt: "The app shows the finished book.",
            cells: {
              when: "900",
              row: "No change.",
              app: "The next poll after 890 s is at 900 s, and it returns done with the PDF's link. Without the crash the customer would have waited 300 s.",
            },
            calc: { when: "-(-890 // 30) * 30", app: ["890", "900", "-(-(40 + 250) // 30) * 30"] },
          },
        ],
      },
    },
    {
      id: "course-job-stages",
      type: "predict",
      title: "What the user sees while a course is built",
      subskills: ["job-handoff"],
      prompt: [
        "A language app builds a personal audio course for each learner. `POST /course-jobs` creates the job and `GET /course-jobs/{id}` reports it. A job is retried after a failure, at most 3 attempts in all, and after the third failure it goes to a dead-letter queue and the job is marked failed. The app polls while it is open and gets a push notification when a job ends.",
        "For each moment, give the HTTP status the app receives, the job's status field, and what the learner sees.",
      ],
      table: {
        promptLabel: "Moment",
        columns: [
          { id: "status", label: "HTTP status", marking: "exact" },
          { id: "field", label: "Job status field", marking: "judged" },
          { id: "sees", label: "The learner sees", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The response to `POST /course-jobs`",
            cells: {
              status: "202",
              field: "queued",
              sees: "A progress screen they can leave, not a spinner that must stay open.",
            },
          },
          {
            prompt:
              "A poll while 40 jobs are ahead of it, 8 workers are busy, and each job takes 5 minutes",
            cells: {
              status: "200",
              field: "queued",
              sees: "An estimate: it should start in about 25 minutes, when the 40 jobs ahead have gone through 8 workers.",
            },
            calc: { sees: "40 / 8 * 5" },
          },
          {
            prompt: "A poll during attempt 1",
            cells: { status: "200", field: "running", sees: '"Building your course."' },
          },
          {
            prompt: "A poll after attempt 1 failed on a timeout from the voice service",
            cells: {
              status: "200",
              field: "queued or retrying, attempt 1 of 3 used",
              sees: "Still in progress. A failure that will be retried is not news for the learner.",
            },
          },
          {
            prompt: "A poll after the third attempt failed",
            cells: {
              status: "200",
              field: "failed",
              sees: "A clear message that the course could not be built, and a button to try again. The poll itself worked, so it is still 200; the failure is in the body.",
            },
          },
          {
            prompt:
              "The first poll after the app is reopened. The job succeeded while the app was closed.",
            cells: {
              status: "200",
              field: "done, with a link to the course",
              sees: "The course. A push notification had already said it was ready.",
            },
          },
          {
            prompt: "A poll for a job ID that does not exist",
            cells: { status: "404", field: "None", sees: "An error, not an endless spinner." },
          },
        ],
      },
    },
    {
      id: "queue-depth-autoscaler",
      type: "predict",
      title: "An autoscaler that reads the queue",
      subskills: ["workers"],
      prompt: [
        "A mapping firm turns survey uploads into map tiles. Each worker finishes 25 jobs a minute. Once a minute the autoscaler sets the number of workers to one per 100 jobs waiting, rounded up, with at least 2 and at most 10. New workers start at once, and no new jobs arrive during these rows.",
        "At the start, after a large survey upload, the queue holds 1,800 jobs.",
        "Answer each row, and say why.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "How many workers run in the first minute?",
            cells: {
              answer: "10",
              why: "The rule asks for 18, and the cap allows 10.",
            },
            calc: { answer: "min(10, -(-1800 // 100))", why: "-(-1800 // 100)" },
          },
          {
            prompt: "How many jobs are waiting after the first minute?",
            cells: { answer: "1,550", why: "Ten workers finish 250 jobs." },
            calc: { answer: "1800 - 10 * 25", why: "10 * 25" },
          },
          {
            prompt: "How many workers run in the fifth minute?",
            cells: {
              answer: "8",
              why: "After four full minutes at 250 jobs a minute, 800 are waiting, so the rule asks for 8, under the cap.",
            },
            calc: { answer: "-(-(1800 - 4 * 250) // 100)", why: ["10 * 25", "1800 - 4 * 250"] },
          },
          {
            prompt:
              "If the cap were 20 instead, how many minutes would the whole backlog take at the first minute's worker count?",
            cells: {
              answer: "4",
              why: "18 workers finish 450 jobs a minute, and 1,800 / 450 is 4.",
            },
            calc: { answer: "1800 / (18 * 25)", why: ["-(-1800 // 100)", "18 * 25"] },
          },
          {
            prompt:
              "The jobs spend most of their time waiting on an elevation service, so workers sit at 10% CPU. An autoscaler that adds workers above 70% CPU starts at its minimum of 2. How many minutes does the backlog take?",
            cells: {
              answer: "36",
              why: "It never scales up, because waiting uses no CPU. Two workers finish 50 jobs a minute.",
            },
            calc: { answer: "1800 / (2 * 25)", why: "2 * 25" },
          },
          {
            prompt:
              "Later the queue holds only 60 jobs, but the oldest has waited 14 minutes. Does the depth rule add workers? Answer yes or no here, and say in Why what the old job suggests.",
            cells: {
              answer: "No",
              why: "60 waiting jobs need 1 worker by the rule, so the minimum of 2 stands. A job that old with a short queue points at stuck workers or a job that keeps failing, so alert on the age of the oldest message as well as on depth.",
            },
            calc: { why: "-(-60 // 100)" },
          },
        ],
      },
    },
    {
      id: "build-script-sandbox",
      type: "predict",
      title: "Where a customer's build script runs",
      subskills: ["workers"],
      prompt: [
        "A continuous-integration service runs each customer's build script on its workers. One customer submits a hostile script that tries to read other customers' files, read the worker's cloud credentials, and use up the machine.",
        "For each setup, say whether the script can reach other customers' data or credentials, whether it can use up CPU or memory that other customers' builds need, and why.",
      ],
      table: {
        promptLabel: "Setup",
        columns: [
          {
            id: "data",
            label: "Reaches data or credentials",
            marking: "choice",
            options: ["Yes", "No"],
          },
          {
            id: "others",
            label: "Takes CPU or memory from other builds",
            marking: "choice",
            options: ["Yes", "No"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The worker runs the script inside its own process, with errors caught.",
            cells: {
              data: "Yes",
              others: "Yes",
              why: "The script runs with everything the worker has: its files, its memory and its credentials. Catching errors stops nothing deliberate.",
            },
          },
          {
            prompt:
              "A separate process per build on the same machine, as the same user, with no limits.",
            cells: {
              data: "Yes",
              others: "Yes",
              why: "Same user, same files and the same metadata endpoint, and nothing stops it eating all the memory or starting endless processes.",
            },
          },
          {
            prompt:
              "A fresh container per build, with no network, a read-only base image, and limits on CPU, memory and run time, deleted afterwards.",
            cells: {
              data: "No",
              others: "No",
              why: "It sees only its own files and cannot call out. The remaining risk is an escape through the shared kernel, which a microVM per build closes at the cost of a slower start.",
            },
          },
          {
            prompt:
              "As the row above, but the container is reused for the next customer's build, with any files and processes the last one left.",
            cells: {
              data: "Yes",
              others: "Yes",
              why: "Files left behind reach the next customer, and a process left running eats into the next build's CPU and memory. A sandbox is thrown away after each job.",
            },
          },
          {
            prompt:
              "A fresh container per build with limits, but with the network open and the worker's cloud credentials in its environment.",
            cells: {
              data: "Yes",
              others: "No",
              why: "The limits protect other builds, but the script can read the credentials and use them over the network. Untrusted work gets no credentials and no network it does not need.",
            },
          },
        ],
      },
    },
    {
      id: "second-delivery",
      type: "predict",
      title: "Jobs that run twice",
      subskills: ["job-failure"],
      prompt: [
        "Each job below finished its work, and then its worker crashed before acknowledging the message. The queue delivers it again and another worker runs it from the start.",
        "Say whether the second run does harm, and how to make the job safe to run twice.",
      ],
      table: {
        promptLabel: "Job",
        columns: [
          { id: "harm", label: "Harm on a second run", marking: "choice", options: ["Yes", "No"] },
          { id: "fix", label: "Fix, or why none is needed", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Resize a photo and write it to `thumbs/{photoId}-200.jpg`.",
            cells: {
              harm: "No",
              fix: "The second run writes the same file to the same name.",
            },
          },
          {
            prompt: 'Append a line "paid £40" to a customer\'s ledger table.',
            cells: {
              harm: "Yes",
              fix: "The ledger shows two payments. Give the line the job ID and a unique constraint on it, so the second insert is refused.",
            },
          },
          {
            prompt: "Send a text message reminding a patient of an appointment.",
            cells: {
              harm: "Yes",
              fix: "Two texts. Record the send against the job ID and check it first, and pass the job ID as the provider's idempotency key to cover the gap between sending and recording.",
            },
          },
          {
            prompt: "Set order 512's status to `shipped`.",
            cells: { harm: "No", fix: "Setting a value it already has changes nothing." },
          },
          {
            prompt: "Add 10 loyalty points to a member's balance.",
            cells: {
              harm: "Yes",
              fix: "20 points. Store each award as a row keyed on the job ID, and sum the rows, or skip the update when that key is already recorded.",
            },
            calc: { fix: "10 + 10" },
          },
          {
            prompt:
              "Charge a card through a payment provider, passing the job ID as the idempotency key.",
            cells: {
              harm: "No",
              fix: "The provider sees the same key and returns the first charge instead of making a second.",
            },
          },
        ],
      },
    },
    {
      id: "job-state-machine",
      type: "implement",
      title: "The state machine of a job",
      subskills: ["job-handoff", "job-failure"],
      prompt: [
        "A document-conversion service keeps one row per job with a status: queued, running, succeeded, failed or cancelled. A job gets at most 3 attempts. A user can cancel a job.",
        "For each state and event, give the next state and what the system does.",
      ],
      answer: {
        promptLabel: "State and event",
        columns: [
          {
            id: "next",
            label: "Next state",
            marking: "choice",
            options: ["queued", "running", "succeeded", "failed", "cancelled"],
          },
          { id: "does", label: "What the system does", marking: "judged" },
        ],
        rows: [
          {
            prompt: "queued: a worker takes the message",
            cells: {
              next: "running",
              does: "Add one to the attempt count and record which worker has it and when it started.",
            },
          },
          {
            prompt: "running: the work finishes",
            cells: {
              next: "succeeded",
              does: "Store the output under the job ID, mark the row succeeded, then acknowledge the message, in that order.",
            },
          },
          {
            prompt: "running: a timeout from a dependency on attempt 1",
            cells: {
              next: "queued",
              does: "Record the error and put the job back with a delay that grows each attempt.",
            },
          },
          {
            prompt: "running: the same timeout on attempt 3",
            cells: {
              next: "failed",
              does: "Move the message to the dead-letter queue, record the error, tell the user and alert the team.",
            },
          },
          {
            prompt: "running: the uploaded file is not a document at all",
            cells: {
              next: "failed",
              does: "Fail at once with no retries, because it will fail the same way every time, and tell the user what to fix.",
            },
          },
          {
            prompt: "running: the worker dies and the message's hidden period ends",
            cells: {
              next: "running",
              does: "The queue delivers again, and the next worker sees a run that has gone quiet, counts a new attempt and starts over. The output named after the job ID keeps the rerun harmless.",
            },
            accept: { next: ["queued"] },
          },
          {
            prompt: "succeeded: the same message is delivered again",
            cells: {
              next: "succeeded",
              does: "Acknowledge it and do nothing. This happens when a worker crashed after marking the row but before acknowledging.",
            },
          },
          {
            prompt: "queued: the user cancels",
            cells: {
              next: "cancelled",
              does: "Mark it cancelled. The message stays in the queue, and the worker that takes it sees the status, acknowledges and skips it.",
            },
          },
          {
            prompt: "failed: the user presses Retry",
            cells: {
              next: "queued",
              does: "Reset the attempt count and enqueue a new message for the same job.",
            },
          },
        ],
      },
      markingNotes: [
        "For the dead worker, `queued` is accepted when the player says that the next worker starts a new attempt.",
        "A separate `retrying` state is accepted in place of `queued` after a failed attempt.",
        "Acknowledging before storing the output and marking the row fails subskill 3: a crash in between loses the job.",
        "Retrying the not-a-document case fails subskill 3.",
        "Answers that move a running job to cancelled at once must say how the worker learns of it, such as checking the row between steps.",
      ],
    },
    {
      id: "one-transaction-proposals",
      type: "predict",
      title: "Proposals for one big transaction",
      subskills: ["sagas"],
      prompt: [
        "A furniture shop's checkout calls three services, each with its own database: Stock reserves the sofa, Payments charges the card, and Delivery books a van slot. A developer wants the three to succeed or fail together.",
        "For each proposal, say how it gets all or nothing across the three services, if it does, and why.",
      ],
      table: {
        promptLabel: "Proposal",
        columns: [
          {
            id: "works",
            label: "How it gets all or nothing",
            marking: "choice",
            options: ["One atomic commit", "Only in the end, by compensating", "It does not"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Begin a transaction in the checkout service's database, make the three HTTP calls, and commit or roll back at the end.",
            cells: {
              works: "It does not",
              why: "The transaction covers only checkout's own tables. The three calls have already changed the other databases, and a rollback here does not reach them.",
            },
          },
          {
            prompt: "Run all three with the strictest isolation level in each service's database.",
            cells: {
              works: "It does not",
              why: "Isolation controls how transactions inside one database see each other. It does nothing to tie three databases' commits together.",
            },
          },
          {
            prompt:
              "Two-phase commit: a coordinator asks all three to prepare, then tells all three to commit.",
            cells: {
              works: "One atomic commit",
              why: "All three commit or none does, at a cost: every service must support it, which a card provider does not, and each holds its locks while it waits; if the coordinator dies after prepare, they stay blocked.",
            },
          },
          {
            prompt:
              "Put the three services' tables in one shared database and use one transaction. Assume the card charge is a row in that database too.",
            cells: {
              works: "One atomic commit",
              why: "It works, but the services are no longer separate: they share a schema and a database. In practice the card provider would still sit outside it.",
            },
          },
          {
            prompt:
              "Run the three as steps of a saga, with a compensation for each step that might need undoing.",
            cells: {
              works: "Only in the end, by compensating",
              why: "All or nothing in the end, not at every moment: in between, others can see the sofa reserved, and each compensation must succeed eventually.",
            },
          },
        ],
      },
    },
    {
      id: "trip-saga",
      type: "trace",
      title: "A trip saga that fails at step three",
      subskills: ["sagas"],
      prompt: [
        "A travel site books a trip with an orchestrator. Step 1 reserves two flight seats with Flights, step 2 books a hotel room with Hotels, and step 3 hires a car with Cars. Each service has its own database. Flights' compensation cancels the reservation, and Hotels' compensation cancels the room.",
        "Cars answers step 3 with no cars left. The first cancel call to Flights times out.",
        "For each event in order, name the service it reaches, the action, and the state afterwards.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          {
            id: "service",
            label: "Service",
            marking: "choice",
            options: ["Flights", "Hotels", "Cars", "None"],
          },
          { id: "action", label: "Action", marking: "judged" },
          { id: "state", label: "State afterwards", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Event 1, step 1",
            cells: {
              service: "Flights",
              action: "Reserve two seats.",
              state: "Flight reservation F-208 is held.",
            },
          },
          {
            prompt: "Event 2, step 2",
            cells: {
              service: "Hotels",
              action: "Book the room.",
              state: "Room booking H-55 is confirmed. Other customers now see one room fewer.",
            },
          },
          {
            prompt: "Event 3, step 3",
            cells: {
              service: "Cars",
              action: "Hire a car.",
              state: "Refused. Cars changed nothing, so it needs no compensation.",
            },
          },
          {
            prompt: "Event 4, the first compensation",
            cells: {
              service: "Hotels",
              action: "Cancel H-55, the compensation for step 2.",
              state:
                "The room is free again. The compensations run in reverse order, latest step first.",
            },
          },
          {
            prompt: "Event 5, the second compensation",
            cells: {
              service: "Flights",
              action: "Cancel F-208, the compensation for step 1.",
              state:
                "Unknown: the call timed out, so the orchestrator cannot tell whether the cancel happened.",
            },
          },
          {
            prompt: "Event 6, after the timeout",
            cells: {
              service: "Flights",
              action: "Send the same cancel for F-208 again, after a wait.",
              state:
                "F-208 is cancelled. Cancelling a reservation that is already cancelled changes nothing, which is why the retry is safe.",
            },
          },
          {
            prompt: "Event 7, after the last call to a service",
            cells: {
              service: "None",
              action: "Tell the customer.",
              state:
                "The trip is not booked because no car was available, and nothing is held. A compensation that keeps failing goes to a person, never silently dropped.",
            },
          },
        ],
      },
    },
    {
      id: "undo-is-not-rollback",
      type: "predict",
      title: "What a compensation leaves behind",
      subskills: ["sagas"],
      prompt: [
        "Each row is one step of some saga that has already completed. A later step has failed, so this step must be compensated.",
        "Give the compensation, say whether the world afterwards looks as if the step never happened, and why.",
      ],
      table: {
        promptLabel: "Completed step",
        columns: [
          { id: "compensation", label: "Compensation", marking: "judged" },
          {
            id: "no-trace",
            label: "Leaves no trace",
            marking: "choice",
            options: ["Yes", "No"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Charged £65 to a card.",
            cells: {
              compensation: "Refund £65.",
              "no-trace": "No",
              why: "The statement shows a charge and a refund, and the refund may take days to arrive.",
            },
          },
          {
            prompt: 'Emailed the customer "Your booking is confirmed".',
            cells: {
              compensation: "Send a second email saying it was cancelled.",
              "no-trace": "No",
              why: "An email cannot be unsent. Better to send it only after every step that can fail.",
            },
          },
          {
            prompt:
              "Reserved the last three units of stock for ten minutes, while other shoppers saw it as sold out.",
            cells: {
              compensation: "Release the three units.",
              "no-trace": "No",
              why: "The count ends where it began, but while they were reserved other shoppers saw none left and some may have gone elsewhere.",
            },
          },
          {
            prompt: "Added 200 points to a loyalty balance.",
            cells: {
              compensation: "Subtract 200 points.",
              "no-trace": "No",
              why: "The member may have spent the points in between, so the balance can go negative, and the business needs a rule for that.",
            },
          },
          {
            prompt: "Handed a parcel to the courier.",
            cells: {
              compensation: "None that software can run: arrange a return.",
              "no-trace": "No",
              why: "A step that cannot be undone belongs last, after every step that can fail.",
            },
          },
        ],
      },
    },
    {
      id: "account-opening-saga",
      type: "implement",
      title: "The saga for a business account",
      subskills: ["sagas", "orchestration"],
      prompt: [
        "A bank opens a business account in five steps, each owned by a different service: check the owner's identity (Checks), create the account (Ledger), credit a £50 opening bonus (Ledger), issue a debit card (Cards), and post a welcome pack (Mail). An orchestrator runs them.",
        "Write the steps in the order you would run them, with the compensation for each and the reason for its place.",
      ],
      answer: {
        promptLabel: "Order",
        columns: [
          { id: "step", label: "Step", marking: "judged" },
          { id: "compensation", label: "Compensation", marking: "judged" },
          { id: "why", label: "Why here", marking: "judged" },
        ],
        rows: [
          {
            prompt: "1",
            cells: {
              step: "Check identity",
              compensation:
                "None: it changes nothing, though the result is kept for the audit trail.",
              why: "It is the step most likely to fail, and failing first means nothing needs undoing.",
            },
          },
          {
            prompt: "2",
            cells: {
              step: "Create the account",
              compensation:
                "Close the account and mark why. A bank keeps the record, so it is closed, not deleted.",
              why: "Every later step needs the account number.",
            },
          },
          {
            prompt: "3",
            cells: {
              step: "Issue the debit card",
              compensation: "Cancel the card so it can never be used.",
              why: "It can fail, for example when the card supplier is down, so it runs before the bonus and the letter.",
            },
          },
          {
            prompt: "4",
            cells: {
              step: "Credit the £50 bonus",
              compensation: "Post a reversing debit of £50, never delete the credit.",
              why: "After the card, so a failed card does not leave money to claw back.",
            },
          },
          {
            prompt: "5",
            cells: {
              step: "Post the welcome pack",
              compensation: "None: a letter cannot be recalled.",
              why: "The step that cannot be undone goes last, once nothing else can fail.",
            },
          },
        ],
      },
      markingNotes: [
        "Mark the rows as one sequence: a step counts in whichever row it appears, and its place is right when it follows the rule in the notes below.",
        "Bonus before card is accepted if the player says the bonus is reversed when the card fails.",
        "Any answer that puts the welcome pack before a step that can fail is marked down.",
        "A compensation that deletes the account or the credit fails subskill 4: ledgers record a reversal, which is the point that a compensation is a new action and not a rollback.",
        "Each compensation must be safe to run twice, because the orchestrator retries it until it succeeds; credit the player who says so.",
      ],
    },
    {
      id: "orchestrate-or-react",
      type: "predict",
      title: "Orchestrator or events",
      subskills: ["orchestration"],
      prompt: [
        "For each situation, say whether a central orchestrator or services reacting to each other's events fits better, and why.",
      ],
      table: {
        promptLabel: "Situation",
        columns: [
          {
            id: "fits",
            label: "Fits better",
            marking: "choice",
            options: ["Orchestrator", "Events"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A seven-step insurance claim with a compensation for four of the steps, where support must say where any claim is stuck.",
            cells: {
              fits: "Orchestrator",
              why: "The order, the compensations and the progress of each claim live in one place that can be queried.",
            },
          },
          {
            prompt:
              "When a user deletes their account, six teams each have their own clean-up to do, and none depends on another.",
            cells: {
              fits: "Events",
              why: "One account-deleted event, and each team subscribes. Nothing has an order, and new teams join without changing anyone else.",
            },
          },
          {
            prompt:
              "The business adds a fraud check between payment and dispatch in an order flow.",
            cells: {
              fits: "Orchestrator",
              why: "One change in the orchestrator. With events, dispatch must stop listening for payment and start listening for the fraud result, so two services change together.",
            },
          },
          {
            prompt:
              "The search index must catch up with each new product, and a delay of a few seconds is fine.",
            cells: {
              fits: "Events",
              why: "A single reaction with nothing to undo. An orchestrator would add a component for no benefit.",
            },
          },
          {
            prompt:
              "Three teams run their services on separate release schedules, and the payments team will not let another service decide when payments is called.",
            cells: {
              fits: "Events",
              why: "Each service owns when it acts, at the cost that the flow as a whole is written down nowhere and needs tracing to follow.",
            },
          },
        ],
      },
    },
    {
      id: "crash-between-steps",
      type: "predict",
      title: "A crash between step two and step three",
      subskills: ["workflow-engine", "sagas"],
      prompt: [
        "A bike-share sign-up has three steps: create the account (Accounts), take a £50 deposit (Payments), and issue a key fob (Fobs). The process running the flow crashes after step 2 and before step 3, unless a row says otherwise.",
        "For each design, give the state straight after the crash and what happens next.",
      ],
      table: {
        promptLabel: "Design",
        columns: [
          { id: "state", label: "State after the crash", marking: "judged" },
          { id: "next", label: "What happens next", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The flow runs as plain code in one process, with its progress held in memory.",
            cells: {
              state: "An account and a £50 deposit, no fob.",
              next: "Nothing. No record says the flow was unfinished, so the rider has paid and has no fob until they complain.",
            },
          },
          {
            prompt:
              "The orchestrator writes the step reached to its own table after each step, and a sweeper resumes any sign-up untouched for 5 minutes.",
            cells: {
              state: "The same, and the table says step 2 is done.",
              next: "Within about 5 minutes the sweeper resumes it at step 3 and the fob is issued. The team has built a small workflow engine by hand.",
            },
          },
          {
            prompt: "The flow is a workflow on a workflow engine.",
            cells: {
              state: "The same, and the engine's history holds the results of steps 1 and 2.",
              next: "Another worker replays the code. Steps 1 and 2 return their recorded results without calling Accounts or Payments, and step 3 runs.",
            },
          },
          {
            prompt:
              "A workflow engine, but the crash came after Payments took the deposit and before the engine recorded the result.",
            cells: {
              state:
                "An account and a deposit, and a history that shows step 2 started but not finished.",
              next: "The engine runs step 2 again. Without an idempotency key, such as the workflow ID, the rider pays twice.",
            },
          },
          {
            prompt:
              'No orchestrator: each service reacts to the previous service\'s event on a durable stream. Fobs crashes after reading "deposit taken" and before recording that it read it.',
            cells: {
              state:
                "An account and a deposit, no fob, and the event is still unread as far as the stream knows.",
              next: "Fobs restarts and reads the event again, then issues the fob. Fobs must also be idempotent, in case it had issued one before crashing.",
            },
          },
        ],
      },
    },
    {
      id: "replay-from-history",
      type: "trace",
      title: "A worker replays a gym workflow",
      subskills: ["workflow-engine"],
      prompt: [
        "A gym's joining workflow runs on a workflow engine. Its code calls four things in order: the activity `check_id(member)`, the activity `charge_joining_fee(member)`, a durable `sleep` of 7 days, and the activity `send_survey(member)`.",
        'On day 0 worker W1 ran it as far as the sleep. The history holds: workflow started; `check_id` completed with `"verified"`; `charge_joining_fee` completed with `"payment p-4410"`; a 7-day timer started. On day 2 W1\'s machine is replaced. On day 7 the timer fires, the engine adds that to the history, and worker W2 takes the workflow.',
        "For each point in W2's run, say whether the activity runs, uses the stored result, or neither, and what follows.",
      ],
      table: {
        promptLabel: "Point in the run",
        columns: [
          {
            id: "runs",
            label: "Activity",
            marking: "choice",
            options: ["Runs", "Uses the stored result", "Neither"],
          },
          { id: "effect", label: "Result or effect", marking: "judged" },
        ],
        rows: [
          {
            prompt: "W2 reaches `check_id`.",
            cells: {
              runs: "Uses the stored result",
              effect: '`"verified"`, with no call to the ID service.',
            },
          },
          {
            prompt: "W2 reaches `charge_joining_fee`.",
            cells: {
              runs: "Uses the stored result",
              effect: '`"payment p-4410"`. The card is not charged again.',
            },
          },
          {
            prompt: "W2 reaches the `sleep`.",
            cells: {
              runs: "Neither",
              effect:
                "The history shows the timer started and fired, so the code moves straight past it without sleeping again. The crash on day 2 cost nothing, because no worker held the workflow while it slept.",
            },
          },
          {
            prompt: "W2 reaches `send_survey`.",
            cells: {
              runs: "Runs",
              effect:
                "The survey is sent for the first time, and its completion is added to the history.",
            },
          },
          {
            prompt:
              "Suppose the worker running `send_survey` dies after the email left but before the engine recorded the completion.",
            cells: {
              runs: "Runs",
              effect:
                "The engine retries the activity, so the member gets two surveys unless the activity checks a sent record keyed on the workflow ID.",
            },
          },
          {
            prompt:
              "Suppose the code had read `if random() < 0.5: send_coupon(member)` between the charge and the sleep, and W1 had sent the coupon. On W2 `random()` gives 0.8. What happens to `send_coupon`?",
            cells: {
              runs: "Neither",
              effect:
                "On replay `random()` gives a different value, so the code skips the coupon and no longer matches the history. An engine such as Temporal then reports a nondeterminism error, and the workflow cannot go on until the code is fixed. Random values and the time must come through the engine.",
            },
          },
        ],
      },
    },
    {
      id: "leave-the-request",
      type: "trigger",
      title: "Eight unlabelled requirements",
      subskills: ["job-handoff", "workers", "sagas", "workflow-engine"],
      prompt: [
        "Each requirement is shown without a label.",
        "Say whether the work stays in the request, leaves it as a job, needs a saga or a workflow engine, or fits one database transaction, and the words that decided it.",
      ],
      statements: [
        {
          text: "Customers upload a spreadsheet of contacts to import, and on a large file the import takes minutes.",
          answer: "Leaves the request: a background job",
          subconcept:
            "system-design.realtime-and-asynchronous-patterns.managing-long-running-tasks",
          why: '"Takes minutes" is past any request timeout, so accept, enqueue, and give the client a status to poll.',
        },
        {
          text: "Teachers write their own marking scripts, and the platform has to run the user's code against every pupil's answer.",
          answer: "Leaves the request, on isolated workers in a sandbox per job",
          subconcept:
            "system-design.realtime-and-asynchronous-patterns.managing-long-running-tasks",
          why: '"Run the user\'s code" means untrusted work, which runs away from the request and away from everything else.',
        },
        {
          text: "After a purchase the receipt PDF can be produced in the background; the buyer only needs the order number straight away.",
          answer: "Leaves the request: a background job",
          subconcept:
            "system-design.realtime-and-asynchronous-patterns.managing-long-running-tasks",
          why: '"In the background" and an answer that needs only the order number: return now, do the rest in a job.',
        },
        {
          text: "A pharmacy order needs the prescription service, the payment service and the courier service, and several services must all succeed for the order to count.",
          answer: "A saga with compensations",
          subconcept:
            "system-design.realtime-and-asynchronous-patterns.managing-long-running-tasks",
          why: '"Several services must all succeed": no single transaction reaches across them.',
        },
        {
          text: "A nightly billing run over 30,000 accounts takes two hours, and if its machine dies it must resume after a crash from the account it had reached.",
          answer: "A workflow engine, or durable recorded progress",
          subconcept:
            "system-design.realtime-and-asynchronous-patterns.managing-long-running-tasks",
          why: '"Resume after a crash" means progress must be stored outside the process that is doing the work.',
        },
        {
          text: "Moving credit between two wallets in the same database must be all or nothing: both balances change or neither does.",
          answer: "One database transaction",
          subconcept: "system-design.relational-data.transactions-and-acid",
          why: '"All or nothing" inside one database is a plain transaction, SD-G4.2. A saga would be needless here.',
        },
        {
          text: "Clients need to create, read, update and delete their saved delivery addresses, and each change is a single row.",
          answer: "Stays in the request: a plain endpoint",
          subconcept: "system-design.api-design.rest-resource-design",
          why: "Fast single-row changes on a resource, SD-G2.1. Nothing is slow and nothing spans services.",
        },
        {
          text: "Players in an online card game must see it instantly when the dealer turns a card.",
          answer: "Not a job: push to the clients",
          subconcept: "system-design.realtime-and-asynchronous-patterns.real-time-updates",
          why: '"See it instantly" asks for delivery to open connections, which SD-M2.1 covers.',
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
        label: "A payslip job survives a worker crash",
        steps: [
          {
            caption:
              "The job takes 120 s of work, and a taken message is hidden from other workers for 300 s.",
            views: [
              payroll(null, { waiting: 0, inFlight: 0 }, false, [], null),
              payrollTimeline(aTimeline, 0),
            ],
          },
          {
            caption: "The admin asks for November's payslips.",
            views: [
              payroll(null, { waiting: 0, inFlight: 0 }, false, [], {
                from: "admin",
                to: "api",
                text: "POST /payroll-runs/nov/payslips",
              }),
              payrollTimeline(aTimeline, 1),
            ],
          },
          {
            caption: "The API stores job p-62 as queued.",
            views: [
              payroll({ status: "queued", attempt: 0 }, { waiting: 0, inFlight: 0 }, false, [], {
                from: "api",
                to: "jobs",
                text: "Insert p-62",
              }),
              payrollTimeline(aTimeline, 2),
            ],
          },
          {
            caption: "The API puts a message for p-62 on the queue.",
            views: [
              payroll({ status: "queued", attempt: 0 }, { waiting: 1, inFlight: 0 }, false, [], {
                from: "api",
                to: "queue",
                text: "p-62",
              }),
              payrollTimeline(aTimeline, 3),
            ],
          },
          {
            caption: "The API answers at once with the job ID.",
            ask: {
              kind: "value",
              prompt: "What status code does the API send?",
              answer: "202: the work is accepted, not done.",
            },
            views: [
              payroll({ status: "queued", attempt: 0 }, { waiting: 1, inFlight: 0 }, false, [], {
                from: "api",
                to: "admin",
                text: "202 with job p-62",
              }),
              payrollTimeline(aTimeline, 4),
            ],
          },
          {
            caption: "W1 takes the message, which is now hidden from W2.",
            views: [
              payroll({ status: "queued", attempt: 0 }, { waiting: 0, inFlight: 1 }, false, [], {
                from: "queue",
                to: "w1",
                text: "p-62",
              }),
              payrollTimeline(aTimeline, 5),
            ],
          },
          {
            caption: "W1 marks the job running.",
            views: [
              payroll(running(1), { waiting: 0, inFlight: 1 }, false, [], {
                from: "w1",
                to: "jobs",
                text: "running, attempt 1",
              }),
              payrollTimeline(aTimeline, 6),
            ],
          },
          {
            caption: "W1 crashes 80 s into the job.",
            ask: {
              kind: "value",
              prompt: "What does the job row say now?",
              answer: "Running, attempt 1. Nothing has told it that W1 is gone.",
            },
            views: [
              payroll(running(1), { waiting: 0, inFlight: 1 }, true, [], null),
              payrollTimeline(aTimeline, 7),
            ],
          },
          {
            caption: "300 s after W1 took it, the message is visible again.",
            views: [
              payroll(running(1), { waiting: 1, inFlight: 0 }, true, [], null),
              payrollTimeline(aTimeline, 8),
            ],
          },
          {
            caption: "W2 takes the message.",
            views: [
              payroll(running(1), { waiting: 0, inFlight: 1 }, true, [], {
                from: "queue",
                to: "w2",
                text: "p-62",
              }),
              payrollTimeline(aTimeline, 9),
            ],
          },
          {
            caption: "W2 marks the job running again, as attempt 2.",
            views: [
              payroll(running(2), { waiting: 0, inFlight: 1 }, true, [], {
                from: "w2",
                to: "jobs",
                text: "running, attempt 2",
              }),
              payrollTimeline(aTimeline, 10),
            ],
          },
          {
            caption: "W2 writes the payslips under a name made from the job ID.",
            ask: {
              kind: "value",
              prompt: "If the job ran a third time, how many payslip files would there be?",
              answer: "Still one. A rerun writes the same name and overwrites it.",
            },
            views: [
              payroll(running(2), { waiting: 0, inFlight: 1 }, true, ["payslips/p-62.zip"], {
                from: "w2",
                to: "files",
                text: "payslips/p-62.zip",
              }),
              payrollTimeline(aTimeline, 11),
            ],
          },
          {
            caption: "W2 marks the job done.",
            views: [
              payroll(
                { status: "done", attempt: 2 },
                { waiting: 0, inFlight: 1 },
                true,
                ["payslips/p-62.zip"],
                { from: "w2", to: "jobs", text: "done" },
              ),
              payrollTimeline(aTimeline, 12),
            ],
          },
          {
            caption: "W2 acknowledges, and the queue deletes the message.",
            ask: {
              kind: "value",
              prompt: "If W2 crashed just before this step, what would the next worker do?",
              answer:
                "Take the message again, see the job is done, and acknowledge it without redoing the work.",
            },
            views: [
              payroll(
                { status: "done", attempt: 2 },
                { waiting: 0, inFlight: 0 },
                true,
                ["payslips/p-62.zip"],
                { from: "w2", to: "queue", text: "ack p-62" },
              ),
              payrollTimeline(aTimeline, 13),
            ],
          },
          {
            caption: "The admin's page polls the job.",
            views: [
              payroll(
                { status: "done", attempt: 2 },
                { waiting: 0, inFlight: 0 },
                true,
                ["payslips/p-62.zip"],
                { from: "admin", to: "api", text: "GET /jobs/p-62" },
              ),
              payrollTimeline(aTimeline, 14),
            ],
          },
          {
            caption: "The poll returns done, with the file's link.",
            views: [
              payroll(
                { status: "done", attempt: 2 },
                { waiting: 0, inFlight: 0 },
                true,
                ["payslips/p-62.zip"],
                { from: "api", to: "admin", text: "200: done" },
              ),
              payrollTimeline(aTimeline, 15),
            ],
          },
        ],
        switches: [
          {
            id: "every-attempt-fails",
            label: "The tax-table service is down for every attempt",
            steps: [
              {
                caption:
                  "A failed attempt is retried after 30 s, at most 3 attempts, and then the message goes to the dead-letter queue.",
                views: [
                  payroll(null, { waiting: 0, inFlight: 0 }, false, [], null, true),
                  payrollTimeline(failTimeline, 0, true),
                ],
              },
              {
                caption: "The admin asks for November's payslips.",
                views: [
                  payroll(
                    null,
                    { waiting: 0, inFlight: 0 },
                    false,
                    [],
                    { from: "admin", to: "api", text: "POST /payroll-runs/nov/payslips" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 1, true),
                ],
              },
              {
                caption: "The API stores job p-62 as queued.",
                views: [
                  payroll(
                    { status: "queued", attempt: 0 },
                    { waiting: 0, inFlight: 0 },
                    false,
                    [],
                    { from: "api", to: "jobs", text: "Insert p-62" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 2, true),
                ],
              },
              {
                caption: "The API enqueues the message.",
                views: [
                  payroll(
                    { status: "queued", attempt: 0 },
                    { waiting: 1, inFlight: 0 },
                    false,
                    [],
                    { from: "api", to: "queue", text: "p-62" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 3, true),
                ],
              },
              {
                caption: "The API answers with the job ID.",
                views: [
                  payroll(
                    { status: "queued", attempt: 0 },
                    { waiting: 1, inFlight: 0 },
                    false,
                    [],
                    { from: "api", to: "admin", text: "202 with job p-62" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 4, true),
                ],
              },
              {
                caption: "W1 takes the message.",
                views: [
                  payroll(
                    { status: "queued", attempt: 0 },
                    { waiting: 0, inFlight: 1 },
                    false,
                    [],
                    { from: "queue", to: "w1", text: "p-62, delivery 1" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 5, true),
                ],
              },
              {
                caption: "W1 marks attempt 1 running.",
                views: [
                  payroll(
                    running(1),
                    { waiting: 0, inFlight: 1 },
                    false,
                    [],
                    { from: "w1", to: "jobs", text: "running, attempt 1" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 6, true),
                ],
              },
              {
                caption:
                  "The tax tables answer 500, so W1 hands the message back for a retry in 30 s.",
                views: [
                  payroll(
                    running(1),
                    { waiting: 1, inFlight: 0 },
                    false,
                    [],
                    { from: "w1", to: "queue", text: "fail, retry in 30 s" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 7, true),
                ],
              },
              {
                caption: "After the wait, W2 takes the message.",
                views: [
                  payroll(
                    running(1),
                    { waiting: 0, inFlight: 1 },
                    false,
                    [],
                    { from: "queue", to: "w2", text: "p-62, delivery 2" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 8, true),
                ],
              },
              {
                caption: "W2 marks attempt 2 running.",
                views: [
                  payroll(
                    running(2),
                    { waiting: 0, inFlight: 1 },
                    false,
                    [],
                    { from: "w2", to: "jobs", text: "running, attempt 2" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 9, true),
                ],
              },
              {
                caption:
                  "Attempt 2 fails the same way, and the message goes back for another 30 s.",
                views: [
                  payroll(
                    running(2),
                    { waiting: 1, inFlight: 0 },
                    false,
                    [],
                    { from: "w2", to: "queue", text: "fail, retry in 30 s" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 10, true),
                ],
              },
              {
                caption: "W1 takes the message for the third time.",
                views: [
                  payroll(
                    running(2),
                    { waiting: 0, inFlight: 1 },
                    false,
                    [],
                    { from: "queue", to: "w1", text: "p-62, delivery 3" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 11, true),
                ],
              },
              {
                caption: "W1 marks attempt 3 running.",
                views: [
                  payroll(
                    running(3),
                    { waiting: 0, inFlight: 1 },
                    false,
                    [],
                    { from: "w1", to: "jobs", text: "running, attempt 3" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 12, true),
                ],
              },
              {
                caption: "The last attempt fails, so W1 marks the job failed.",
                ask: {
                  kind: "choice",
                  prompt: "Should W1 hand the message back for another retry?",
                  options: ["Yes", "No"],
                  answer: "No",
                },
                views: [
                  payroll(
                    { status: "failed", attempt: 3 },
                    { waiting: 0, inFlight: 1 },
                    false,
                    [],
                    { from: "w1", to: "jobs", text: "failed" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 13, true),
                ],
              },
              {
                caption:
                  "The queue moves the message to the dead-letter queue for a person to inspect.",
                views: [
                  payroll(
                    { status: "failed", attempt: 3 },
                    { waiting: 0, inFlight: 0, dead: 1 },
                    false,
                    [],
                    { from: "queue", to: "dlq", text: "p-62" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 14, true),
                ],
              },
              {
                caption: "The admin's page polls the job.",
                views: [
                  payroll(
                    { status: "failed", attempt: 3 },
                    { waiting: 0, inFlight: 0, dead: 1 },
                    false,
                    [],
                    { from: "admin", to: "api", text: "GET /jobs/p-62" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 15, true),
                ],
              },
              {
                caption: "The poll returns failed, with the reason, instead of spinning for ever.",
                views: [
                  payroll(
                    { status: "failed", attempt: 3 },
                    { waiting: 0, inFlight: 0, dead: 1 },
                    false,
                    [],
                    { from: "api", to: "admin", text: "200: failed" },
                    true,
                  ),
                  payrollTimeline(failTimeline, 16, true),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "A wedding booking saga that fails at the caterer",
        steps: [
          {
            caption: "The orchestrator runs three steps, each in a different service.",
            views: [sagaSystem(free, null), sagaLanes(sagaTimeline, 0)],
          },
          {
            caption: "The couple asks to book 14 June.",
            views: [
              sagaSystem(free, { from: "couple", to: "orch", text: "Book 14 June" }),
              sagaLanes(sagaTimeline, 1),
            ],
          },
          {
            caption: "Step 1: the venue holds the date.",
            ask: {
              kind: "choice",
              prompt: "Can another couple book 14 June at the venue now?",
              options: ["Yes", "No"],
              answer: "No",
            },
            views: [
              sagaSystem(held, { from: "orch", to: "venue", text: "Hold 14 June" }),
              sagaLanes(sagaTimeline, 2),
            ],
          },
          {
            caption: "Step 2: payments takes the deposit.",
            views: [
              sagaSystem(paid, { from: "orch", to: "payments", text: "Take £800" }),
              sagaLanes(sagaTimeline, 3),
            ],
          },
          {
            caption: "Step 3: the orchestrator asks the caterer.",
            views: [
              sagaSystem(paid, { from: "orch", to: "catering", text: "Book 120 guests" }),
              sagaLanes(sagaTimeline, 4),
            ],
          },
          {
            caption: "The caterer is fully booked and refuses.",
            ask: {
              kind: "choice",
              prompt: "Which compensation runs first?",
              options: ["Refund the deposit", "Release the date", "Both at once"],
              answer: "Refund the deposit",
            },
            views: [
              sagaSystem(paid, { from: "catering", to: "orch", text: "Refused: full" }),
              sagaLanes(sagaTimeline, 5),
            ],
          },
          {
            caption: "Undo step 2: payments refunds the deposit.",
            ask: {
              kind: "value",
              prompt: "Does the couple's bank statement look as if nothing happened?",
              answer: "No. It shows a charge of £800 and a refund of £800.",
            },
            views: [
              sagaSystem(refunded, { from: "orch", to: "payments", text: "Refund £800" }),
              sagaLanes(sagaTimeline, 6),
            ],
          },
          {
            caption: "Undo step 1: the venue releases the date.",
            views: [
              sagaSystem(released, { from: "orch", to: "venue", text: "Release 14 June" }),
              sagaLanes(sagaTimeline, 7),
            ],
          },
          {
            caption: "The couple hears why nothing is booked.",
            views: [
              sagaSystem(released, {
                from: "orch",
                to: "couple",
                text: "Not booked: catering full",
              }),
              sagaLanes(sagaTimeline, 8),
            ],
          },
        ],
        switches: [
          {
            id: "crash-and-replay",
            label: "Run it on a workflow engine, and crash the worker after step 2",
            steps: [
              {
                caption: "The orchestrator is now a workflow, and the engine keeps its history.",
                views: [sagaSystem(free, null), sagaLanes(replayTimeline, 0, engine("W1", 0))],
              },
              {
                caption: "The couple asks to book 14 June.",
                views: [
                  sagaSystem(free, { from: "couple", to: "orch", text: "Book 14 June" }),
                  sagaLanes(replayTimeline, 1, engine("W1", 1)),
                ],
              },
              {
                caption: "Step 1 holds the date, and the history records its result.",
                views: [
                  sagaSystem(held, { from: "orch", to: "venue", text: "Hold 14 June" }),
                  sagaLanes(replayTimeline, 2, engine("W1", 2)),
                ],
              },
              {
                caption: "Step 2 takes the deposit, and the history records it.",
                views: [
                  sagaSystem(paid, { from: "orch", to: "payments", text: "Take £800" }),
                  sagaLanes(replayTimeline, 3, engine("W1", 3)),
                ],
              },
              {
                caption: "W1 crashes before step 3.",
                views: [
                  sagaSystem(paid, null, true),
                  sagaLanes(replayTimeline, 4, engine("none", 3)),
                ],
              },
              {
                caption: "W2 takes the workflow and starts its code from the top.",
                views: [sagaSystem(paid, null), sagaLanes(replayTimeline, 5, engine("W2", 3))],
              },
              {
                caption: "Step 1 comes back from the history.",
                ask: {
                  kind: "choice",
                  prompt: "Does the venue receive a second hold request?",
                  options: ["Yes", "No"],
                  answer: "No",
                },
                views: [sagaSystem(paid, null), sagaLanes(replayTimeline, 6, engine("W2", 3))],
              },
              {
                caption: "Step 2 comes back from the history, so no second deposit is taken.",
                views: [sagaSystem(paid, null), sagaLanes(replayTimeline, 7, engine("W2", 3))],
              },
              {
                caption: "Step 3 has no recorded result, so it runs for real.",
                views: [
                  sagaSystem(paid, { from: "orch", to: "catering", text: "Book 120 guests" }),
                  sagaLanes(replayTimeline, 8, engine("W2", 4)),
                ],
              },
              {
                caption: "The caterer refuses, and the history records it.",
                views: [
                  sagaSystem(paid, { from: "catering", to: "orch", text: "Refused: full" }),
                  sagaLanes(replayTimeline, 9, engine("W2", 5)),
                ],
              },
              {
                caption: "Undo step 2: the deposit is refunded.",
                views: [
                  sagaSystem(refunded, { from: "orch", to: "payments", text: "Refund £800" }),
                  sagaLanes(replayTimeline, 10, engine("W2", 6)),
                ],
              },
              {
                caption: "Undo step 1: the date is released.",
                views: [
                  sagaSystem(released, { from: "orch", to: "venue", text: "Release 14 June" }),
                  sagaLanes(replayTimeline, 11, engine("W2", 7)),
                ],
              },
              {
                caption: "The couple hears the outcome, after one crash they never saw.",
                views: [
                  sagaSystem(released, {
                    from: "orch",
                    to: "couple",
                    text: "Not booked: catering full",
                  }),
                  sagaLanes(replayTimeline, 12, engine("W2", 8)),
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
        id: "report-response",
        subskill: "job-handoff",
        question:
          "Building a sales report takes about seven minutes. What should `POST /reports` do?",
        options: [
          {
            correct: false,
            text: "Keep the connection open and answer 201 when the report exists.",
            wrongIdea: "A long task should hold the request open until it finishes.",
          },
          {
            correct: true,
            text: "Store a job, enqueue it, and answer 202 at once with the job ID and a status URL.",
          },
          {
            correct: false,
            text: "Build the report in a thread of the web server and answer 200 when it is done.",
            wrongIdea: "A long task should hold the request open until it finishes.",
          },
          {
            correct: false,
            text: "Answer 504 and ask the client to try again later.",
            wrongIdea: "A timeout response tells the client how the work went.",
          },
        ],
      },
      {
        id: "closed-tab",
        subskill: "job-handoff",
        question:
          "A user starts a twelve-minute video export and closes the browser tab. How do they learn it finished?",
        options: [
          {
            correct: false,
            text: "They cannot: the export stopped when the connection closed.",
            wrongIdea: "A long task should hold the request open until it finishes.",
          },
          {
            correct: true,
            text: "The job row keeps the result, a notification tells them, and the page reads the job's status when it reopens.",
          },
          {
            correct: false,
            text: "They start the export again, which is harmless because it is the same video.",
            wrongIdea: "A retried job is safe without idempotency.",
          },
          {
            correct: false,
            text: "The server holds the finished response until the same tab reconnects.",
            wrongIdea: "A long task should hold the request open until it finishes.",
          },
        ],
      },
      {
        id: "scaling-signal",
        subskill: "workers",
        question:
          "Workers take jobs from a queue, and each job mostly waits on a slow outside API. Which signal should decide how many workers run?",
        options: [
          { correct: true, text: "The queue's depth, or the age of its oldest message" },
          {
            correct: false,
            text: "The workers' CPU use",
            wrongIdea: "Busy workers always show high CPU.",
          },
          {
            correct: false,
            text: "The number of HTTP requests the API is holding open",
            wrongIdea: "A long task should hold the request open until it finishes.",
          },
          {
            correct: false,
            text: "A fixed number, sized for the busiest day of the year",
            wrongIdea: "Capacity never needs to follow the load.",
          },
        ],
      },
      {
        id: "plugin-placement",
        subskill: "workers",
        question:
          "A photo-editing site lets users upload filters written in Python, which it runs on their images. Where should a filter run?",
        options: [
          {
            correct: false,
            text: "Inside the worker process, with every error caught",
            wrongIdea: "Catching errors makes untrusted code safe.",
          },
          {
            correct: true,
            text: "In a sandbox per job with no network, no credentials, and limits on CPU, memory and time",
          },
          {
            correct: false,
            text: "In the web server during the upload request, so the user sees the result",
            wrongIdea: "A long task should hold the request open until it finishes.",
          },
          {
            correct: false,
            text: "In one long-lived container shared by all users, to save start-up time",
            wrongIdea: "One customer's leftovers cannot reach the next.",
          },
        ],
      },
      {
        id: "credits-twice",
        subskill: "job-failure",
        question:
          "A queue delivers at least once. A worker finishes a job that adds 35 credits to an account, then crashes before acknowledging. With no further care, what happens?",
        options: [
          { correct: true, text: "The job runs again and the account gains 35 more credits." },
          {
            correct: false,
            text: "Nothing: the queue knows the work was done and drops the message.",
            wrongIdea: "A retried job is safe without idempotency.",
          },
          {
            correct: false,
            text: "The job runs again, which is fine because it is the same job.",
            wrongIdea: "A retried job is safe without idempotency.",
          },
          {
            correct: false,
            text: "The database rolls back the first run when the worker crashes.",
            wrongIdea: "A compensating action is the same as a rollback.",
          },
        ],
      },
      {
        id: "last-attempt",
        subskill: "job-failure",
        question:
          "A job has failed its final attempt because the map service it calls has been down for an hour. What should happen to it?",
        options: [
          {
            correct: false,
            text: "Retry it with backoff until it succeeds.",
            wrongIdea: "Every failure will pass if retried often enough.",
          },
          {
            correct: true,
            text: "Move it to a dead-letter queue, mark the job failed, tell the user and alert the team.",
          },
          {
            correct: false,
            text: "Retry it at once on three workers in parallel, since retries are harmless.",
            wrongIdea: "A retried job is safe without idempotency.",
          },
          {
            correct: false,
            text: "Acknowledge it and delete the job row, so the queue stays clean.",
            wrongIdea: "A failure nobody records is a failure nobody has.",
          },
        ],
      },
      {
        id: "stock-and-payments",
        subskill: "sagas",
        question:
          "An order touches a stock service and a payments service, each with its own database. How can the order end all or nothing?",
        options: [
          {
            correct: false,
            text: "Open a transaction in the stock database and make the payments call inside it.",
            wrongIdea: "A database transaction can span several services.",
          },
          {
            correct: false,
            text: "Use the strictest isolation level in both databases.",
            wrongIdea: "A database transaction can span several services.",
          },
          {
            correct: true,
            text: "Run the steps as a saga, with a compensating action for each step that may need undoing.",
          },
          {
            correct: false,
            text: "Let each database roll back its own commit when the other fails.",
            wrongIdea: "A compensating action is the same as a rollback.",
          },
        ],
      },
      {
        id: "compensate-a-charge",
        subskill: "sagas",
        question:
          "Step 2 of a saga charged a card, and step 3 has failed. What does the compensation for step 2 do?",
        options: [
          {
            correct: false,
            text: "Rolls back the charge, so no record of it exists.",
            wrongIdea: "A compensating action is the same as a rollback.",
          },
          {
            correct: true,
            text: "Issues a refund: a new payment the customer may see beside the charge.",
          },
          {
            correct: false,
            text: "Nothing: the transaction that wrapped the saga undoes it.",
            wrongIdea: "A database transaction can span several services.",
          },
          {
            correct: false,
            text: "Retries step 3 until it succeeds, so step 2 never needs undoing.",
            wrongIdea: "Every failure will pass if retried often enough.",
          },
        ],
      },
      {
        id: "stuck-claims",
        subskill: "orchestration",
        question:
          "A six-step flow has compensations for three of its steps, and support must be able to say where any case is stuck. Which fits best?",
        options: [
          { correct: true, text: "A central orchestrator that records each case's progress" },
          {
            correct: false,
            text: "Services reacting to each other's events, with no record of progress",
            wrongIdea: "The flow is easy to follow when it lives in every service.",
          },
          {
            correct: false,
            text: "One database transaction across the six services",
            wrongIdea: "A database transaction can span several services.",
          },
          {
            correct: false,
            text: "Each service rolls back its own work when it hears of a failure",
            wrongIdea: "A compensating action is the same as a rollback.",
          },
        ],
      },
      {
        id: "account-closed-event",
        subskill: "orchestration",
        question:
          "When an account is closed, five teams each need to react, and none depends on another. Which fits best?",
        options: [
          {
            correct: false,
            text: "An orchestrator that calls the five services in a fixed order",
            wrongIdea: "Every flow needs a central coordinator.",
          },
          { correct: true, text: "Publish an account-closed event and let each service react" },
          {
            correct: false,
            text: "One transaction that commits in all five services together",
            wrongIdea: "A database transaction can span several services.",
          },
          {
            correct: false,
            text: "Keep the closing request open until all five teams have finished",
            wrongIdea: "A long task should hold the request open until it finishes.",
          },
        ],
      },
      {
        id: "engine-after-crash",
        subskill: "workflow-engine",
        question:
          "A workflow's worker crashes after two of its four activities completed. What does a workflow engine do?",
        options: [
          {
            correct: false,
            text: "Runs all four activities again from the start.",
            wrongIdea: "A retried job is safe without idempotency.",
          },
          {
            correct: false,
            text: "Rolls back the two completed activities and fails the workflow.",
            wrongIdea: "A compensating action is the same as a rollback.",
          },
          {
            correct: true,
            text: "Another worker replays the code; the two completed activities return their recorded results, and the third runs.",
          },
          {
            correct: false,
            text: "Waits for the same worker to come back, since only it knows the state.",
            wrongIdea: "Progress lives in the memory of the process running it.",
          },
        ],
      },
      {
        id: "deterministic-code",
        subskill: "workflow-engine",
        question:
          "Why must workflow code avoid reading the clock or drawing random numbers directly?",
        options: [
          {
            correct: true,
            text: "A replay must make the same decisions as the first run, or it will not match the recorded history.",
          },
          {
            correct: false,
            text: "The engine runs the whole workflow inside one database transaction.",
            wrongIdea: "A database transaction can span several services.",
          },
          {
            correct: false,
            text: "Reading the clock is slow, and workflows must be fast.",
            wrongIdea: "The rule is about speed.",
          },
          {
            correct: false,
            text: "So that activities can be retried without idempotency.",
            wrongIdea: "A retried job is safe without idempotency.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "async-job",
        fields: [
          {
            id: "accept",
            label: "Accepting the request",
            asks: "The endpoint, what it checks, what it stores and enqueues, and what it returns.",
            subskills: ["job-handoff"],
          },
          {
            id: "job-record",
            label: "Job record",
            asks: "The job's fields and the states it moves through.",
            subskills: ["job-handoff", "job-failure"],
          },
          {
            id: "workers",
            label: "Workers",
            asks: "What the workers do, how many run, what they scale on, and how they are isolated.",
            subskills: ["workers"],
          },
          {
            id: "failure",
            label: "Failure",
            asks: "Retries, the dead-letter queue, and what makes a rerun harmless.",
            subskills: ["job-failure"],
          },
          {
            id: "user",
            label: "What the user sees",
            asks: "How the user learns the status and the result, by polling or push.",
            subskills: ["job-handoff"],
          },
        ],
      },
      {
        id: "recovery",
        fields: [
          {
            id: "detection",
            label: "Detection",
            asks: "How the system notices the worker is gone, and how long that takes.",
            subskills: ["job-failure"],
          },
          {
            id: "rerun",
            label: "Rerun",
            asks: "What runs again, from where, and on which worker.",
            subskills: ["job-failure", "workflow-engine"],
          },
          {
            id: "idempotency",
            label: "Idempotency",
            asks: "Why the rerun leaves no duplicate effect, step by step.",
            subskills: ["job-failure"],
          },
          {
            id: "user",
            label: "What the user sees",
            asks: "The status and the result the user sees throughout.",
            subskills: ["job-handoff"],
          },
        ],
      },
      {
        id: "saga",
        fields: [
          {
            id: "steps",
            label: "Steps",
            asks: "The steps in order, with the service that owns each, and why that order.",
            subskills: ["sagas"],
          },
          {
            id: "compensations",
            label: "Compensations",
            asks: "The compensation for each step, or why it needs none.",
            subskills: ["sagas"],
          },
          {
            id: "coordination",
            label: "Coordination",
            asks: "Orchestrator or events, and why.",
            subskills: ["orchestration"],
          },
          {
            id: "crashes",
            label: "Crashes and retries",
            asks: "What happens if the coordinator crashes mid-way, and what keeps retries harmless.",
            subskills: ["workflow-engine", "job-failure"],
          },
          {
            id: "customer",
            label: "What the customer sees",
            asks: "What the customer sees on success and on each failure.",
            subskills: ["sagas"],
          },
        ],
      },
      {
        id: "design",
        fields: [
          {
            id: "requirements",
            label: "Requirements",
            asks: 'Functional requirements as "users can" statements, and non-functional ones with numbers.',
            subskills: ["job-handoff"],
          },
          {
            id: "entities",
            label: "Core entities",
            asks: "The things the system stores.",
            subskills: ["job-handoff"],
          },
          {
            id: "api",
            label: "API",
            asks: "The endpoints, with what each returns.",
            subskills: ["job-handoff"],
          },
          {
            id: "components",
            label: "Components",
            asks: "The components and the calls between them.",
            subskills: ["workers", "orchestration"],
          },
          {
            id: "data-flow",
            label: "Data flow",
            asks: "The main request as numbered steps, from the client to the result.",
            subskills: ["job-handoff", "job-failure"],
          },
          {
            id: "deep-dives",
            label: "Deep dives",
            asks: "Two or three hard parts and how the design handles them.",
            subskills: ["workers", "job-failure", "workflow-engine"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "export-my-data",
        form: "async-job",
        prompt: 'Design "export my data", which takes ten minutes.',
        judgeLooksFor: [
          "A request that returns 202 with a job ID instead of waiting ten minutes.",
          "A job row with states, written before the message is enqueued.",
          "The export written to object storage under a name made from the job ID, with a link that expires.",
          "Polling for the status, and an email or push when it is ready, since the user will leave.",
          "Retries with a limit, a dead-letter queue, and a second request returning the existing job.",
        ],
      },
      {
        id: "worker-dies",
        form: "recovery",
        prompt:
          "A worker dies halfway through a job. Show how the job still completes once from the user's point of view.",
        judgeLooksFor: [
          "The missing acknowledgement, and the message becoming visible again after its hidden period.",
          "Another worker running the job from the start, or from saved progress.",
          "Outputs keyed on the job ID, or checks of what was already done, so the rerun has no second effect.",
          "Side effects outside the system, such as emails or charges, guarded by an idempotency key or a sent record.",
          "A user who sees one job in progress and one result.",
        ],
      },
      {
        id: "order-saga",
        form: "saga",
        prompt:
          "Placing an order touches inventory, payment and shipping. Write the saga and its compensations.",
        judgeLooksFor: [
          "Steps in an order that puts the irreversible step last, such as reserve stock, charge, then ship.",
          "A compensation for each step that can need one: release the stock, refund the charge.",
          "The point that no one transaction spans the three services.",
          "Compensations as new actions that are retried until they succeed and are safe to repeat.",
          "A reasoned choice between an orchestrator and events.",
        ],
      },
      {
        id: "price-tracker",
        form: "design",
        prompt:
          "Design a price tracker that checks a million products every hour and alerts users when a price drops.",
        judgeLooksFor: [
          "The rate: a million checks an hour is about 280 a second, spread across the hour.",
          "A scheduler that enqueues check jobs, and workers that scale on queue depth.",
          "Retries with backoff for failed fetches, a dead-letter queue, and politeness limits per site.",
          "Idempotent alerts, so a rerun of a check does not alert twice.",
          "A comparison against the last stored price, and alerts sent through a separate queue.",
        ],
      },
      {
        id: "job-scheduler",
        form: "design",
        prompt: "Design a job scheduler that runs tasks at a set time, with retries.",
        judgeLooksFor: [
          "Tasks stored with their due time, and an index or time buckets to find the ones due.",
          "A dispatcher that moves due tasks onto a queue, without two dispatchers taking the same task.",
          "Workers with retries, backoff, a limit and a dead-letter queue.",
          "Tasks treated as at-least-once, so each must be idempotent.",
          "Recovery when a worker or the dispatcher crashes, so no due task is lost.",
        ],
      },
    ],
    design: [
      {
        id: "coding-platform",
        form: "design",
        prompt:
          "Design a coding practice platform where users submit solutions that are run against hidden tests and scored.",
        judgeLooksFor: [
          "Requirements: users can read a problem, submit a solution and see its result, with numbers such as submissions at a contest peak and how soon a result must appear.",
          "Entities and API: problems with their tests, and submissions with a status, with a submit call that returns a submission ID at once and a way to get the result.",
          "Submissions handed to separate workers through a queue, so running code does not hold up the API.",
          "Untrusted code run in isolation, such as a container or microVM, with limits on time and memory and no network access.",
          "The submission as numbered steps, from the request to a stored verdict that the user sees by polling or a push.",
          "A worker crash or a job delivered twice handled, such as by a retry after a timeout and a verdict stored once per submission.",
          "A plan for a burst of submissions, such as workers added by queue length, with the wait estimated or bounded.",
        ],
        link: {
          title: "Design a Coding Platform Like LeetCode",
          url: "https://www.hellointerview.com/learn/system-design/problem-breakdowns/leetcode",
        },
      },
      {
        id: "video-platform",
        form: "design",
        prompt:
          "Design a video platform where creators upload videos that are processed and then streamed to viewers.",
        judgeLooksFor: [
          "Requirements: creators can upload a video and viewers can watch it, with numbers such as uploads a day, video size, views, or how soon playback starts.",
          "Entities and API: video metadata with a status, kept apart from the bytes, with endpoints to start an upload and to get what a player needs to play the video.",
          "The video uploaded straight to an object store in parts, so a dropped connection resumes rather than starting again.",
          "Processing done by background workers after the upload, which make several qualities cut into short segments, with a status the creator can see.",
          "The upload as numbered steps, from the first request to a video marked ready only when processing has finished.",
          "Playback by fetching a manifest and then segments, from a CDN or a similar cache near the viewer, with the quality adapting to the connection.",
          "A processing step that fails or runs twice handled, such as by retrying that step alone and writing its output to the same key.",
        ],
        link: {
          title: "Design a Video Streaming Platform Like YouTube",
          url: "https://www.hellointerview.com/learn/system-design/problem-breakdowns/youtube",
        },
      },
    ],
  },

  defence: [
    '"What does your API return the moment the request arrives, and how does the user learn the outcome?"',
    '"A worker dies halfway through. Walk me through what runs again and why nothing happens twice."',
    '"Which step of your flow cannot be undone, and where did you put it?"',
    '"Your coordinator crashes between two steps. Where is the progress stored, and who resumes it?"',
  ],
} satisfies SubconceptInput;
