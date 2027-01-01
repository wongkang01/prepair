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
          "\"A podcast host runs each show's own transcription plugin on the episodes it uploads, and uploads come in waves. What decides how many workers run, and where does a plugin's code run?\"",
        level4:
          "\"The queue decides. I scale on its depth, or better on the age of the oldest message, because transcription workers may sit waiting on storage at low CPU and a CPU rule would never add one. If a wave leaves 4,800 jobs of 90 seconds each and I want it gone in 24 minutes, that is 432,000 worker-seconds over 1,440, so 300 workers. I set a maximum, because the speech model or the database behind the workers has its own limit, and a minimum so the first job of the morning does not wait for a cold start. A plugin is someone else's code, so it runs in its own sandbox per job, a microVM or a locked-down container, with no network, no credentials, a read-only image and limits on CPU, memory and wall-clock time, and the sandbox is thrown away afterwards. Running it inside the worker process is the alternative I reject: it could read every other host's audio and the worker's cloud keys.\"",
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
        "A photo-book shop renders a print-ready PDF of an album, which takes 250 s of work. The API stores a job row as queued with attempt 0, puts a message on a queue and answers at once. A worker that takes a message marks the job running and adds one to the attempt. It must acknowledge the message within 600 s of taking it, or the queue makes it visible to other workers again. When the PDF is written, the worker marks the job done.",
        "Workers W1 and W2 are idle. W1 takes the message 40 s after the request, and crashes after 190 s of work. W2 takes any visible message at once. The phone app polls the job every 30 s, starting at 0 s, and shows the status in the last answer it got.",
        "For each event, give when it happens, in seconds after the request, the job row just afterwards, and what the app shows at that moment.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "when", label: "When (s)", marking: "exact" },
          { id: "row", label: "Job row: status and attempt", marking: "judged" },
          {
            id: "app",
            label: "The app shows",
            marking: "choice",
            options: ["Queued", "Running", "Done"],
          },
        ],
        rows: [
          {
            prompt: "The API answers the request.",
            cells: { when: "0", row: "Queued, attempt 0.", app: "Queued" },
            calc: { when: "0", row: "0" },
          },
          {
            prompt: "W1 takes the message.",
            cells: { when: "40", row: "Running, attempt 1.", app: "Queued" },
            calc: { when: "0 + 40", row: "0 + 1" },
          },
          {
            prompt: "W1 crashes.",
            cells: {
              when: "230",
              row: "Still running, attempt 1: nothing has told the table that W1 is gone.",
              app: "Running",
            },
            calc: { when: "40 + 190", row: "0 + 1" },
          },
          {
            prompt: "The message becomes visible again, and W2 takes it.",
            cells: { when: "640", row: "Running, attempt 2.", app: "Running" },
            calc: { when: "40 + 600", row: "1 + 1" },
          },
          {
            prompt: "W2 finishes the PDF and marks the job done.",
            cells: { when: "890", row: "Done, attempt 2.", app: "Running" },
            calc: { when: "640 + 250", row: "1 + 1" },
          },
          {
            prompt: "The app first shows the book as done.",
            cells: { when: "900", row: "Done, attempt 2.", app: "Done" },
            calc: { when: "-(-890 // 30) * 30", row: "1 + 1" },
          },
          {
            prompt: "If W1 had not crashed: the app first shows the book as done.",
            cells: { when: "300", row: "Done, attempt 1.", app: "Done" },
            calc: { when: "-(-(40 + 250) // 30) * 30", row: "0 + 1" },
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
        "A language app builds a personal audio course for each learner in the background. `POST /course-jobs` starts a job and `GET /course-jobs/{id}` reports it. A job is retried after a failure, at most 3 attempts in all, and after the third failure it is marked failed. The app polls while it is open.",
        "For each moment, give the HTTP status the app receives, the job's status field, and what the app should show the learner.",
      ],
      table: {
        promptLabel: "Moment",
        columns: [
          { id: "status", label: "HTTP status", marking: "exact" },
          { id: "field", label: "Job status field", marking: "judged" },
          { id: "sees", label: "What the app should show", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The response to `POST /course-jobs`",
            cells: {
              status: "202",
              field: "queued",
              sees: "That the course is on its way, on a screen they can leave.",
            },
          },
          {
            prompt:
              "A poll while 40 jobs are ahead of it. 8 workers share them, and each job takes 5 minutes. The app shows a waiting time: give it.",
            cells: {
              status: "200",
              field: "queued",
              sees: "That it should start in about 25 minutes.",
            },
            calc: { sees: "40 / 8 * 5" },
          },
          {
            prompt: "A poll during attempt 1",
            cells: { status: "200", field: "running", sees: "That the course is being built." },
          },
          {
            prompt: "A poll after attempt 1 failed on a timeout from the voice service",
            cells: {
              status: "200",
              field: "queued, or retrying",
              sees: "That the course is still in progress: the job will be tried again.",
            },
          },
          {
            prompt: "A poll after the third attempt failed",
            cells: {
              status: "200",
              field: "failed",
              sees: "That the course could not be built, with a way to try again.",
            },
          },
          {
            prompt:
              "The first poll after the app is reopened. The job succeeded while the app was closed.",
            cells: {
              status: "200",
              field: "done",
              sees: "The course, or a link to it.",
            },
          },
          {
            prompt: "A poll for a job ID that does not exist. There is no job: write none.",
            cells: {
              status: "404",
              field: "None",
              sees: "An error that says the course was not found.",
            },
          },
        ],
      },
      markingNotes: [
        "Any name for a status is right when its meaning is clear, such as `pending` for queued or `succeeded` for done.",
      ],
    },
    {
      id: "queue-depth-autoscaler",
      type: "predict",
      title: "An autoscaler that reads the queue",
      subskills: ["workers"],
      prompt: [
        "A mapping firm turns survey uploads into map tiles. Each worker finishes 25 jobs a minute. Once a minute the autoscaler sets the number of workers to one per 100 jobs waiting, rounded up, with at least 2 and at most 10. New workers start at once, and no new jobs arrive during these rows.",
        "At the start, after a large survey upload, the queue holds 1,800 jobs.",
        "Answer each row with a number, and say why.",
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
              "Later the queue holds only 60 jobs, but the oldest has waited 14 minutes. How many workers does the rule give? In Why, say what so old a job suggests.",
            cells: {
              answer: "2",
              why: "A job that old in so short a queue suggests stuck workers, or a job that keeps failing.",
            },
            calc: { answer: "max(2, -(-60 // 100))" },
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
        "A continuous-integration service runs each customer's build script on its workers. One customer submits a hostile script that tries to read other customers' files, read the worker's cloud credentials, and use up the machine. Assume that the container software itself has no bugs.",
        "For each setup, say whether the script can reach other customers' data or credentials, and whether it can take CPU or memory from another customer's build, either at the same time or later. Then say why.",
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
            label: "Takes CPU or memory from a build now or later",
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
              why: "The script runs with everything the worker has: its files, its memory and its credentials.",
            },
          },
          {
            prompt:
              "A separate process per build on the same machine, as the same user, with no limits.",
            cells: {
              data: "Yes",
              others: "Yes",
              why: "The same user can read the same files and credentials, and nothing stops the script from taking all the memory.",
            },
          },
          {
            prompt:
              "A fresh container per build, with no network, a read-only base image, and limits on CPU, memory and run time, deleted afterwards.",
            cells: {
              data: "No",
              others: "No",
              why: "It sees only its own files, cannot call out, and is stopped at its limits.",
            },
          },
          {
            prompt:
              "As the row above, but the container is reused for the next customer's build, with any files and processes the last one left.",
            cells: {
              data: "Yes",
              others: "Yes",
              why: "A process the script leaves running can read the next customer's files, and it uses up part of the next build's CPU and memory.",
            },
          },
          {
            prompt:
              "A fresh container per build with limits, but with the network open and the worker's cloud credentials in its environment.",
            cells: {
              data: "Yes",
              others: "No",
              why: "The limits protect other builds, but the script can read the credentials and use them over the network.",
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
        "Say whether the second run does harm. If it does, give one way to make the job safe to run twice; if it does not, say why not.",
      ],
      table: {
        promptLabel: "Job",
        columns: [
          { id: "harm", label: "Harm on a second run", marking: "choice", options: ["Yes", "No"] },
          { id: "fix", label: "A fix, or why none is needed", marking: "judged" },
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
              fix: "Give the line the job ID, with a unique constraint on it, so the second insert is refused.",
            },
          },
          {
            prompt: "Send a text message reminding a patient of an appointment.",
            cells: {
              harm: "Yes",
              fix: "Record the send against the job ID and check for it first, or pass the job ID to the provider as an idempotency key.",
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
              fix: "Store each award as a row keyed on the job ID and sum the rows, or skip the update when that job ID is already recorded.",
            },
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
        "A document-conversion service keeps one row per job with a status (queued, running, succeeded, failed or cancelled) and an attempt count. A job gets at most 3 attempts. A user can cancel a job.",
        "For each state and event, give the next state, and answer the question in brackets.",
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
          { id: "does", label: "Answer to the question", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "queued: a worker takes the message (what else changes in the job row before the work starts?)",
            cells: { next: "running", does: "The attempt count goes up by one." },
          },
          {
            prompt:
              "running: the work finishes (in what order does the worker store the output, acknowledge the message and mark the row?)",
            cells: {
              next: "succeeded",
              does: "Store the output, mark the row, and only then acknowledge the message.",
            },
          },
          {
            prompt:
              "running: a timeout from a dependency on attempt 1 (when should the next attempt start?)",
            cells: {
              next: "queued",
              does: "After a delay, and a longer one after each failure.",
            },
          },
          {
            prompt: "running: the same timeout on attempt 3 (where does the message go?)",
            cells: {
              next: "failed",
              does: "To a dead-letter queue, where a person can look at it.",
            },
          },
          {
            prompt:
              "running: on attempt 1 the worker finds that the uploaded file is not a document at all (should it be tried again, and why?)",
            cells: {
              next: "failed",
              does: "No: the file will be just as wrong on the next attempt.",
            },
          },
          {
            prompt:
              "running: the worker dies, the message becomes visible again, and a second worker takes it (where does the second worker start?)",
            cells: {
              next: "running",
              does: "From the beginning, as a new attempt.",
            },
          },
          {
            prompt:
              "succeeded: the same message is delivered again (what does the worker do with it?)",
            cells: { next: "succeeded", does: "Acknowledges it without doing the work again." },
          },
          {
            prompt:
              "queued: the user cancels, and the message is still in the queue (what happens when a worker takes it?)",
            cells: {
              next: "cancelled",
              does: "The worker reads the row, sees that the job is cancelled, and acknowledges the message without doing the work.",
            },
          },
          {
            prompt:
              "failed: after 3 attempts the user presses Retry (what else must change, so that the job can run?)",
            cells: {
              next: "queued",
              does: "The attempt count goes back to zero, and a new message goes on the queue.",
            },
          },
        ],
      },
      markingNotes: [
        "Acknowledging before the output is stored and the row is marked loses the job if the worker crashes in between.",
        "For the second worker, starting from saved progress is right too, if the answer says where the progress was saved.",
        "For Retry, either change is enough: the count starting again, or the new message.",
      ],
    },
    {
      id: "one-transaction-proposals",
      type: "predict",
      title: "Proposals for one big transaction",
      subskills: ["sagas"],
      prompt: [
        "A furniture shop's checkout calls three services, each with its own database: Stock reserves the sofa, Payments charges the card, and Delivery books a van slot. A developer wants the three to succeed or fail together.",
        "For each proposal, say how it gets all or nothing across the three services, if it does. Then say why it fails or, if it works, one thing it costs.",
      ],
      table: {
        promptLabel: "Proposal",
        columns: [
          {
            id: "works",
            label: "How it gets all or nothing",
            marking: "choice",
            options: ["One atomic commit", "Later, by compensating", "It does not"],
          },
          { id: "why", label: "Why it fails, or one cost", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Begin a transaction in the checkout service's database, make the three HTTP calls, and commit or roll back at the end.",
            cells: {
              works: "It does not",
              why: "It fails because the transaction covers only checkout's own tables: a rollback does not reach what the three calls changed.",
            },
          },
          {
            prompt: "Run all three with the strictest isolation level in each service's database.",
            cells: {
              works: "It does not",
              why: "It fails because isolation works inside one database: it does not tie three commits together.",
            },
          },
          {
            prompt:
              "Two-phase commit: a coordinator asks all three to prepare, then tells all three to commit.",
            cells: {
              works: "One atomic commit",
              why: "A cost: each service holds its locks while it waits for the coordinator, and stays blocked if the coordinator dies.",
            },
          },
          {
            prompt:
              "Put the three services' tables in one shared database and use one transaction. Assume the card charge is a row in that database too.",
            cells: {
              works: "One atomic commit",
              why: "A cost: the services share a schema and a database, so they can no longer change or fail separately.",
            },
          },
          {
            prompt:
              "Run the three as steps of a saga, with a compensation for each step that might need undoing.",
            cells: {
              works: "Later, by compensating",
              why: "A cost: for a while others can see a half-finished order, such as a sofa reserved for a payment that will fail.",
            },
          },
        ],
      },
      markingNotes: [
        "Any real cost is right. For two-phase commit, that every service has to support it is another; for the saga, that each compensation has to be written and must succeed in the end.",
      ],
    },
    {
      id: "trip-saga",
      type: "trace",
      title: "A trip saga that fails at step three",
      subskills: ["sagas"],
      prompt: [
        "A travel site books a trip with an orchestrator. Step 1 reserves two flight seats with Flights, step 2 books a hotel room with Hotels, and step 3 hires a car with Cars. Each service has its own database. Flights' compensation cancels the reservation, and Hotels' compensation cancels the room. Cancelling twice has the same effect as cancelling once.",
        "Cars answers step 3 with no cars left. The first cancel call to Flights times out.",
        "For each event in order, name the service it reaches, what the orchestrator does, and the state of that booking afterwards, as far as the orchestrator knows.",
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
          { id: "action", label: "What the orchestrator does", marking: "judged" },
          { id: "state", label: "State afterwards", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Event 1, step 1",
            cells: {
              service: "Flights",
              action: "Reserves two seats.",
              state: "The seats are reserved.",
            },
          },
          {
            prompt: "Event 2, step 2",
            cells: {
              service: "Hotels",
              action: "Books the room.",
              state: "The room is booked.",
            },
          },
          {
            prompt: "Event 3, step 3",
            cells: {
              service: "Cars",
              action: "Tries to hire a car.",
              state: "No car is hired, and Cars has changed nothing.",
            },
          },
          {
            prompt: "Event 4, the first compensation",
            cells: {
              service: "Hotels",
              action: "Cancels the room.",
              state: "The room is free again.",
            },
          },
          {
            prompt: "Event 5, the second compensation",
            cells: {
              service: "Flights",
              action: "Sends the cancel for the seats.",
              state: "Unknown: the call timed out, so the cancel may or may not have happened.",
            },
          },
          {
            prompt: "Event 6, after the timeout",
            cells: {
              service: "Flights",
              action: "Sends the same cancel again.",
              state: "The seats are free again.",
            },
          },
          {
            prompt: "Event 7, after the last call to a service",
            cells: {
              service: "None",
              action: "Tells the customer that the trip is not booked.",
              state: "Nothing is reserved or booked.",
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
        "Give the compensation. Then say whether, once it has run, anyone outside the service could still tell that the step happened, and why.",
      ],
      table: {
        promptLabel: "Completed step",
        columns: [
          { id: "compensation", label: "Compensation", marking: "judged" },
          {
            id: "visible",
            label: "Someone outside can still tell",
            marking: "choice",
            options: ["Yes", "No"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Put a flat on the public letting site, where it stayed for an hour.",
            cells: {
              compensation: "Take the listing down.",
              visible: "Yes",
              why: "People may have seen it, saved it or asked about it in that hour.",
            },
          },
          {
            prompt: 'Emailed the customer "Your booking is confirmed".',
            cells: {
              compensation: "Send a second email saying that it was cancelled.",
              visible: "Yes",
              why: "The customer has the first email, and it cannot be unsent.",
            },
          },
          {
            prompt:
              "Wrote a draft order in the service's own table. No customer and no other service can see drafts.",
            cells: {
              compensation: "Delete the draft.",
              visible: "No",
              why: "Nobody outside ever saw the draft, and now it is gone.",
            },
          },
          {
            prompt:
              "Took the last morning slot in a clinic's public diary, and kept it for ten minutes.",
            cells: {
              compensation: "Free the slot.",
              visible: "Yes",
              why: "Anyone who looked in those ten minutes saw no morning slot, and may have gone elsewhere.",
            },
          },
          {
            prompt: "Added 200 points to a loyalty balance, which the member can see and spend.",
            cells: {
              compensation: "Subtract 200 points.",
              visible: "Yes",
              why: "The member may have seen the higher balance, or already spent from it.",
            },
          },
          {
            prompt:
              "Gave a job a place in a printer's internal queue, and nothing was printed for it. Only the print service reads that queue.",
            cells: {
              compensation: "Take the job out of the queue.",
              visible: "No",
              why: "Nothing came out of the service, so there is nothing to notice.",
            },
          },
          {
            prompt: "Handed a parcel to the courier.",
            cells: {
              compensation: "Ask the courier to bring it back.",
              visible: "Yes",
              why: "The parcel has left, and no change to a database brings it back.",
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
        "A bank opens a business account in five steps, each owned by the service in brackets: check the owner's identity (Checks), create the account (Ledger), credit a £50 opening bonus (Ledger), issue a debit card (Cards), and post a welcome pack (Mail). An orchestrator runs them. The identity check is the step that fails most often, a card needs an account number, and the ledger never deletes a record.",
        "Write the steps in the order you would run them, with the compensation for each, or none and why, and the reason for its place.",
      ],
      answer: {
        promptLabel: "Order",
        columns: [
          { id: "step", label: "Step", marking: "judged" },
          { id: "compensation", label: "Compensation, or why there is none", marking: "judged" },
          { id: "why", label: "Why here", marking: "judged" },
        ],
        rows: [
          {
            prompt: "1",
            cells: {
              step: "Check identity",
              compensation: "None: a check changes nothing that needs undoing.",
              why: "It is the step most likely to fail, and failing first means nothing needs undoing.",
            },
          },
          {
            prompt: "2",
            cells: {
              step: "Create the account",
              compensation: "Close the account.",
              why: "The card and the bonus both need the account.",
            },
          },
          {
            prompt: "3",
            cells: {
              step: "Issue the debit card",
              compensation: "Cancel the card.",
              why: "It can fail, so it runs before the steps that are harder to take back.",
            },
          },
          {
            prompt: "4",
            cells: {
              step: "Credit the £50 bonus",
              compensation: "Post a debit of £50 that reverses it.",
              why: "After the card, so a failed card does not leave money to take back.",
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
        "A step is right in whichever row it stands, as long as the reason for its place holds.",
        "The bonus may come before the card, because a reversing debit can undo it.",
        "The welcome pack belongs after every step that can fail.",
        "Deleting the account or the credit is not a compensation here: the ledger keeps every record, so a new action has to reverse the old one.",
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
        "A bike-share sign-up has three steps: create the account (Accounts), take a £50 deposit (Payments), and issue a key fob (Fobs). Payments takes a new deposit every time it is called. The process running the flow crashes after step 2 and before step 3, unless a row says otherwise.",
        "For each design, say what any stored record shows about the flow's progress just after the crash, and what happens next to the sign-up.",
      ],
      table: {
        promptLabel: "Design",
        columns: [
          { id: "state", label: "What the record shows", marking: "judged" },
          { id: "next", label: "What happens next", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The flow runs as plain code in one process, with its progress held in memory.",
            cells: {
              state: "Nothing: the progress was lost with the process.",
              next: "Nothing. The rider has an account and has paid, but gets no fob.",
            },
          },
          {
            prompt:
              "The orchestrator writes the step reached to its own table after each step, and a sweeper resumes any sign-up untouched for 5 minutes.",
            cells: {
              state: "That step 2 is done.",
              next: "The sweeper resumes it at step 3 after about 5 minutes, and the fob is issued.",
            },
          },
          {
            prompt: "The flow is a workflow on a workflow engine.",
            cells: {
              state: "The results of steps 1 and 2.",
              next: "Another worker replays the code. Steps 1 and 2 return their recorded results without a call, and step 3 runs.",
            },
          },
          {
            prompt:
              "A workflow engine, but the crash came after Payments took the deposit and before the engine recorded the result.",
            cells: {
              state: "That step 1 is done, and that step 2 has no result yet.",
              next: "The engine runs step 2 again, so the rider pays a second deposit, and then step 3 runs.",
            },
          },
          {
            prompt:
              'No orchestrator: each service reacts to the previous service\'s event on a durable stream. Fobs crashes after reading "deposit taken" and before it issues the fob or records that it read the event.',
            cells: {
              state: "That Fobs has not yet read the event.",
              next: "Fobs restarts, reads the event again and issues the fob.",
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
        "A gym's joining workflow runs on a workflow engine. Its code calls four things in order: the activity `check_id(member)`, the activity `charge_joining_fee(member)`, a durable `sleep` of 7 days, and the activity `send_survey(member)`, which sends an email every time it runs.",
        'On day 0 worker W1 ran it as far as the sleep. The history holds: workflow started; `check_id` completed with `"verified"`; `charge_joining_fee` completed with `"payment p-4410"`; a 7-day timer started. On day 2 W1\'s machine is replaced. On day 7 the timer fires, the engine adds that to the history, and worker W2 takes the workflow.',
        "For each point in W2's run, say whether an activity runs, a stored result is used, or neither, and answer the row's question.",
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
          { id: "effect", label: "Answer to the question", marking: "judged" },
        ],
        rows: [
          {
            prompt: "W2 reaches `check_id`. What does the call return?",
            cells: { runs: "Uses the stored result", effect: '`"verified"`' },
          },
          {
            prompt: "W2 reaches `charge_joining_fee`. What happens to the member's card?",
            cells: {
              runs: "Uses the stored result",
              effect: "Nothing: it was charged once, on day 0.",
            },
          },
          {
            prompt: "W2 reaches the `sleep`. How long does it wait, and why?",
            cells: {
              runs: "Neither",
              effect:
                "It does not wait: the history shows that the timer has already started and fired.",
            },
          },
          {
            prompt: "W2 reaches `send_survey`. What does the engine do when it returns?",
            cells: {
              runs: "Runs",
              effect: "It adds the activity's completion and result to the history.",
            },
          },
          {
            prompt:
              "Suppose the worker running `send_survey` dies after the email left but before the engine recorded the completion. The engine hands the activity out again. How many surveys does the member get?",
            cells: { runs: "Runs", effect: "2: each run of the activity sends one." },
            calc: { effect: "1 + 1" },
          },
          {
            prompt:
              "Suppose the code had read `if random() < 0.5: send_coupon(member)` between the charge and the sleep, and W1 had sent the coupon. On W2 `random()` gives 0.8. What happens to `send_coupon` on W2, and why is that a problem for the engine?",
            cells: {
              runs: "Neither",
              effect:
                "W2 skips it, so its run no longer matches the history, which has a coupon at that point.",
            },
          },
        ],
      },
      markingNotes: [
        "An engine such as Temporal stops a run that does not match its history and reports an error.",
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
          "Building a sales report takes about seven minutes. The page polls for its progress as soon as `POST /reports` answers, and a deploy may restart any API server at any time. What should `POST /reports` do?",
        options: [
          {
            correct: false,
            text: "Insert a job row, answer 202 with a status URL, and build the report in a background thread.",
            wrongIdea: "Work in a background thread outlives the server it runs on.",
          },
          {
            correct: false,
            text: "Put the request on a queue, answer 202 with a status URL, and let the worker insert the job row.",
            wrongIdea: "Nobody asks about a job before a worker has started it.",
          },
          {
            correct: false,
            text: "Send a byte every few seconds so that the connection stays open, then answer 200 with the report.",
            wrongIdea: "A long task should hold the request open until it finishes.",
          },
          {
            correct: true,
            text: "Insert a job row, put the job's ID on a queue, and then answer 202 with a status URL.",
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
          "A photo-editing site runs filters that its users write in Python. Each run gets a fresh container with limits on CPU, memory and time, which fetches a photo from the site's storage and saves the result there. One filter has been copying other people's photos to a server of its author's. Which change stops it?",
        options: [
          {
            correct: false,
            text: "Search each filter's source for network calls before it is accepted.",
            wrongIdea: "Reading the source finds every hostile program.",
          },
          {
            correct: true,
            text: "Let the worker fetch and save each photo, and give the container no network.",
          },
          {
            correct: false,
            text: "Run each filter in the container as a user with no admin rights.",
            wrongIdea: "Only an admin can read storage or open a connection.",
          },
          {
            correct: false,
            text: "Encrypt the photos in storage, and give each container the key.",
            wrongIdea: "Encryption hides data from code that holds the key.",
          },
        ],
      },
      {
        id: "credits-twice",
        subskill: "job-failure",
        question:
          "A job adds 35 credits to an account, and its queue delivers at least once. The worker first checks whether the job is marked done. If not, it adds the credits in one transaction, marks the job done in a second one, and then acknowledges. When can the account still gain the credits twice?",
        options: [
          {
            correct: false,
            text: "When the worker crashes before the first transaction commits",
            wrongIdea: "A transaction that never committed leaves its changes behind.",
          },
          {
            correct: false,
            text: "When the acknowledgement is lost after both have committed",
            wrongIdea: "Only the acknowledgement keeps a job from taking effect twice.",
          },
          {
            correct: true,
            text: "When the worker crashes between the two transactions",
          },
          {
            correct: false,
            text: "When the queue delivers the message again a day later",
            wrongIdea: "A record that a job is done protects it only for a while.",
          },
        ],
      },
      {
        id: "last-attempt",
        subskill: "job-failure",
        question:
          "The map service that a job calls has been down for an hour. The job has used up its attempts, and its message is now in the dead-letter queue. What should happen next?",
        options: [
          {
            correct: false,
            text: "Keep the job as running, so that the user does not see a failure that will pass.",
            wrongIdea: "A failure that may pass need not be reported.",
          },
          {
            correct: false,
            text: "Leave it there, since the dead-letter queue goes on retrying until the job works.",
            wrongIdea: "A dead-letter queue retries its messages by itself.",
          },
          {
            correct: false,
            text: "Raise the attempt limit for every job, so that an outage no longer uses it up.",
            wrongIdea: "Enough quick attempts outlast any outage.",
          },
          {
            correct: true,
            text: "Show the job as failed, and send the message back once the map service works.",
          },
        ],
      },
      {
        id: "stock-and-payments",
        subskill: "sagas",
        question:
          "An order is a saga: it reserves stock in one service and takes payment in another, and each service has its own PostgreSQL database. A shopper sees the last lamp as sold out, and a minute later it is on sale again. Nobody restocked it. What happened?",
        options: [
          {
            correct: true,
            text: "Another order reserved the lamp, its payment was refused, and the lamp was released.",
          },
          {
            correct: false,
            text: "Another order's transaction spanned both services, and it was rolled back at the end.",
            wrongIdea: "A database transaction can span several services.",
          },
          {
            correct: false,
            text: "The stock database undid its own commit when it learnt that the payment had failed.",
            wrongIdea: "A compensating action is the same as a rollback.",
          },
          {
            correct: false,
            text: "The page had read a reservation that the stock service had not committed yet.",
            wrongIdea: "Other readers see a change before it is committed.",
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
          "An order flow has no orchestrator: each service listens for the event of the one before it. Compared with an orchestrator, what is harder?",
        options: [
          {
            correct: false,
            text: "Adding a service that reacts to every paid order",
            wrongIdea: "A new listener means a change to the service it listens to.",
          },
          {
            correct: false,
            text: "Taking orders while one of the later services is down",
            wrongIdea: "Every service must be up when an event is sent.",
          },
          {
            correct: true,
            text: "Finding out how far a given customer's order has got",
          },
          {
            correct: false,
            text: "Releasing a new version of one service on its own",
            wrongIdea: "Services that share events must be released together.",
          },
        ],
      },
      {
        id: "account-closed-event",
        subskill: "orchestration",
        question:
          "When an account is closed, several services hear one account-closed event and each does its own clean-up. Billing must now send its final bill only after the usage service has finished counting. Nothing else has an order. What is the smallest change that is sound?",
        options: [
          {
            correct: false,
            text: "The account service sends the event to usage first, and to billing straight after.",
            wrongIdea: "Services finish their work in the order the events are sent.",
          },
          {
            correct: true,
            text: "Usage sends an event of its own when it has finished, and billing waits for that one.",
          },
          {
            correct: false,
            text: "Billing still hears account-closed, and waits an hour before it sends the bill.",
            wrongIdea: "A long enough wait is as good as knowing that the work is done.",
          },
          {
            correct: false,
            text: "All the services move under an orchestrator, which calls them one after another.",
            wrongIdea: "Any order between two services calls for a central coordinator.",
          },
        ],
      },
      {
        id: "engine-after-crash",
        subskill: "workflow-engine",
        question:
          "A workflow on a workflow engine handles one meter reading after another in a loop, and has now completed 90,000 activities. When its worker crashes, it takes longer every month to get going again, although each activity is as fast as ever. Why?",
        options: [
          {
            correct: false,
            text: "The engine runs every finished activity again before it goes on to the next.",
            wrongIdea: "A crash makes the engine repeat the activities that have completed.",
          },
          {
            correct: false,
            text: "The engine copies the old worker's memory to a new one, and it has grown.",
            wrongIdea: "The engine keeps a copy of each worker's memory.",
          },
          {
            correct: false,
            text: "The engine waits longer after each crash, and the waits have added up.",
            wrongIdea: "Carrying on after a crash is a retry with a growing delay.",
          },
          {
            correct: true,
            text: "The next worker runs the code from the top, through a history that has grown.",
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
            text: "A replay must take the same path as the first run, or it will not match the history.",
          },
          {
            correct: false,
            text: "The next worker's clock may be wrong, and its timers would then fire at the wrong time.",
            wrongIdea: "The rule is about clocks that disagree.",
          },
          {
            correct: false,
            text: "The workflow runs in one database transaction, where such values are not allowed.",
            wrongIdea: "A workflow is one long database transaction.",
          },
          {
            correct: false,
            text: "An activity could then not be retried, because its inputs would be different each time.",
            wrongIdea: "A retried activity works out its inputs again.",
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
            asks: "The endpoint, what it checks, what it stores and enqueues and in which order, what it returns, and what a second request does while the first is running.",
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
            asks: "What the workers do, where they put the result, and what decides how many of them run.",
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
            asks: "How the user learns the status, including when they have left the page, and how the result reaches them and nobody else.",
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
            asks: "Why the rerun leaves no duplicate effect, both in what the job stores and in what it sends to other systems.",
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
            asks: "The compensation for each step, or why it needs none, and what happens when a compensation itself fails.",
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
            asks: "What the customer is told on success and when a step fails.",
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
        prompt:
          'Design "export my data", which takes ten minutes. The file is private to the user.',
        judgeLooksFor: [
          "A request that returns at once with a job ID, such as a 202, instead of waiting ten minutes.",
          "A job row with states, written before the message is enqueued, and a second request that returns the job already running.",
          "The export written to a store that outlives the worker, such as object storage, and given to its owner alone, such as by a link that expires.",
          "A way to learn the status while the page is open, such as polling, and one for a user who has left, such as an email or a push.",
          "Workers added and removed by the work that is waiting, such as the queue's depth or the age of its oldest job.",
          "Retries with a limit, then a dead-letter queue, and a rerun that does no harm, such as one that overwrites the same file.",
        ],
      },
      {
        id: "worker-dies",
        form: "recovery",
        prompt:
          "A worker dies halfway through a job. Show how the job still completes once from the user's point of view.",
        judgeLooksFor: [
          "How the loss is noticed and after how long, such as a missing acknowledgement and a message that becomes visible again after its hidden period.",
          "Another worker running the job from the start, or from saved progress.",
          "Outputs keyed on the job ID, or checks of what was already done, so the rerun has no second effect.",
          "Calls to other systems, such as emails or charges, guarded by an idempotency key or a record of what was sent.",
          "A user who sees one job in progress and one result.",
        ],
      },
      {
        id: "order-saga",
        form: "saga",
        prompt:
          "Placing an order touches inventory, payment and shipping, each a service with its own database. Say why one transaction will not do, then write the saga and its compensations.",
        judgeLooksFor: [
          "Steps in an order that puts the irreversible step last, such as reserve stock, charge, then ship.",
          "A compensation for each step that can need one: release the stock, refund the charge.",
          "Why one transaction will not do: it ends at the edge of one database, and there are three.",
          "A compensation that fails is tried again until it succeeds, and repeating it does no harm.",
          "A choice between an orchestrator and events with a reason, and progress that survives a crash of whatever runs the saga.",
          "A customer who is told that the order went through or, when a step fails, that it did not and what happens to their money.",
        ],
      },
      {
        id: "price-tracker",
        form: "design",
        prompt:
          "Design a price tracker that checks a million products every hour and alerts users when a price drops. Work out the checks a second, and say how you spread them without overloading the shops' sites, what happens when a check fails, how you spot a drop, and how a user gets one alert for it even if a check runs twice.",
        judgeLooksFor: [
          "The rate: a million checks an hour is about 280 a second, spread across the hour.",
          "Something that enqueues the checks, such as a scheduler, and separate workers that run them, with enough workers to keep up.",
          "A limit on how fast each shop's site is called.",
          "A failed check tried again after a growing wait, a limited number of times, and then put aside, such as in a dead-letter queue.",
          "A drop found by comparing the new price with the last one stored.",
          "One alert per user and drop, such as by recording each alert under a unique key before it is sent.",
        ],
      },
      {
        id: "job-scheduler",
        form: "design",
        prompt:
          "Design a job scheduler that runs tasks at a set time, with retries. Say how you find the tasks that are due, how you keep two machines from taking the same task, what happens when a task fails or a machine crashes, and what you promise about how many times a task runs.",
        judgeLooksFor: [
          "Tasks stored with their due time, and an index or time buckets to find the ones due.",
          "A dispatcher that moves due tasks onto a queue, without two dispatchers taking the same task.",
          "A failed task tried again after a growing wait, up to a limit, and then put aside, such as in a dead-letter queue.",
          "A promise that a due task runs at least once, so a task must be safe to run twice.",
          "Recovery when a worker or the dispatcher crashes, so no due task is lost.",
        ],
      },
    ],
    design: [
      {
        id: "coding-platform",
        form: "design",
        prompt:
          "Design a coding practice platform where users submit solutions that are run against hidden tests and scored. Say how you run code you cannot trust, what happens when a run is lost or happens twice, and how you cope with the peak of a contest, with an estimate of how long a submission then waits.",
        judgeLooksFor: [
          "Requirements: users can read a problem, submit a solution and see its result, with numbers such as submissions at a contest peak and how soon a result must appear.",
          "Entities and API: problems with their tests, and submissions with a status, with a submit call that returns a submission ID at once and a way to get the result.",
          "Submissions handed to separate workers through a queue, so running code does not hold up the API.",
          "Untrusted code run in isolation, such as a container or microVM, with limits on time and memory and no network access.",
          "The submission as numbered steps, from the request to a stored verdict that the user sees by polling or a push.",
          "A worker crash or a job delivered twice handled, such as by a retry after a timeout and a verdict stored once per submission.",
          "A plan for the peak of a contest, such as workers added by queue length, with an estimate of the wait.",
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
          "Design a video platform where creators upload videos that are processed and then streamed to viewers. Say how a large upload survives a dropped connection, what processing produces and how the creator follows it, how playback copes with fast and slow connections, and what happens when a processing step fails or runs twice.",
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
