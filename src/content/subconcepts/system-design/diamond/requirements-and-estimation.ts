// SD-D1.1 Delivery Framework, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Hop = { from: string; to: string; text: string; lost?: boolean };
type Row = (string | number)[];
type Status = "up" | "down" | "unhealthy";

// The visualisation's book-swap app. The system view has no panel beside the diagram, so the
// requirements panel is drawn as a table inside the client, the one part every step shows.

const f1: Row = ["F1", "Users can list a book they will swap."];
const f2: Row = ["F2", "Users can search listed books by title."];
const f3: Row = ["F3", "Users can ask another user to swap books."];
const out: Row = ["Out", "Postage, payment and ratings."];
const n1: Row = ["N1", "Search answers within 300 ms for 99 percent of requests."];
const n2: Row = ["N2", "Listing and search stay up when a swap service crashes."];
const allA = [f1, f2, f3, out, n1];
const allB = [...allA, n2];

const dune: Row = [1, "Dune", "amara"];
const swap1: Row = [1, 1, "kofi", "requested"];

function panel(rows: Row[], highlight: number[] = []) {
  return {
    id: "client",
    label: "Client",
    kind: "client" as const,
    data: [
      {
        kind: "table" as const,
        name: "requirements",
        columns: ["id", "requirement"],
        rows,
        highlight,
      },
    ],
  };
}

function database(
  books: Row[],
  swaps: Row[] | null,
  indexed: boolean,
  highlight: { books?: number[]; swaps?: number[] } = {},
) {
  const tables = [
    {
      kind: "table" as const,
      name: indexed ? "books, indexed by title" : "books",
      columns: ["id", "title", "owner"],
      rows: books,
      highlight: highlight.books ?? [],
    },
  ];
  if (swaps) {
    tables.push({
      kind: "table" as const,
      name: "swaps",
      columns: ["id", "book", "asker", "status"],
      rows: swaps,
      highlight: highlight.swaps ?? [],
    });
  }
  return { id: "db", label: "Database", kind: "store" as const, data: tables };
}

/** Preset A: the diagram grows one endpoint at a time. */
function swapApp(
  reqs: Row[],
  db: ReturnType<typeof database> | null,
  request: Hop | null,
  reqHighlight: number[] = [],
) {
  if (!db) {
    return { type: "system" as const, components: [panel(reqs, reqHighlight)], links: [], request };
  }
  return {
    type: "system" as const,
    components: [
      panel(reqs, reqHighlight),
      { id: "swap", label: "Swap service", kind: "service" as const },
      db,
    ],
    links: [
      { from: "client", to: "swap" },
      { from: "swap", to: "db" },
    ],
    request,
  };
}

const dbA = (highlight: { books?: number[]; swaps?: number[] } = {}) =>
  database([dune], [swap1], true, highlight);

/** Preset B: the same app behind a load balancer with two instances. */
function twoInstances(
  reqs: Row[],
  first: Status,
  request: Hop | null,
  reqHighlight: number[] = [],
) {
  return {
    type: "system" as const,
    components: [
      panel(reqs, reqHighlight),
      { id: "lb", label: "Load balancer", kind: "balancer" as const },
      { id: "swap-1", label: "Swap service 1", kind: "service" as const, status: first },
      { id: "swap-2", label: "Swap service 2", kind: "service" as const },
      dbA(),
    ],
    links: [
      { from: "client", to: "lb" },
      { from: "lb", to: "swap-1" },
      { from: "lb", to: "swap-2" },
      { from: "swap-1", to: "db" },
      { from: "swap-2", to: "db" },
    ],
    request,
  };
}

export default {
  id: "system-design.delivery-framework.requirements-and-estimation",
  code: "SD-D1.1",
  track: "system-design",
  tier: "diamond",
  subtier: 1,
  pattern: "Delivery Framework",
  name: "Delivery Framework",
  summary:
    "Run a design interview in a fixed order: a short list of requirements with numbers, estimates only where they decide something, entities and an API derived from the requirements, the simplest design that serves each endpoint, and deep dives chosen from the hardest requirements.",
  buildsOn: [
    "system-design.api-design.rest-resource-design",
    "system-design.storage-fundamentals.data-model-options",
    "system-design.scaling-a-service.load-balancing",
  ],
  followedBy: ["system-design.small-designs.small-designs", "system-design.core-concepts.caching"],

  triggers: [
    "design a system like",
    "what should it do",
    "how many users",
    "give me the high-level design",
    "walk me through a request",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A design interview runs in a fixed order: requirements, core entities, API, high-level design, then deep dives. Each step feeds the next, so a gap early on shows up later as a part nobody can explain.",
      },
      {
        kind: "text",
        text: 'Functional requirements say what users can do. Write them as "users can" statements, keep the top three, and say out loud what you are leaving out. For a plant-watering app: users can add a plant with its watering schedule, and sharing plants with a housemate is out of scope.',
      },
      {
        kind: "text",
        text: 'Non-functional requirements say how well the system must do it. Each needs a number and a reason this system needs it. "Reminders are sent on time" is a wish; "a reminder goes out within one minute of its due time" is a requirement.',
      },
      {
        kind: "text",
        text: "Estimate only when the answer could change the design. A day has 86,400 seconds, which rounds to 100,000, so a million actions a day is about ten a second. Rough numbers are enough.",
      },
      {
        kind: "text",
        text: "Name the core entities, then write one endpoint for each need in the functional requirements. Draw the simplest design that serves the endpoints one at a time, and walk each request across it. Deep dives come from the non-functional requirements. How to split the time is yours to work out from the drills.",
      },
    ],
    links: [
      {
        title: "System Design in a Hurry",
        url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction",
      },
      {
        title: "How to Prepare for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/how-to-prepare",
      },
      {
        title: "System Design Delivery Framework",
        url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "functional",
        title: "Functional requirements",
        statement:
          'Write the top three functional requirements as "users can" statements and say what is out of scope.',
        opening: '"Design a system like a ferry booking app. What should it do?"',
        level4:
          '"Users can search sailings between two ports on a date. Users can book seats on a sailing and pay. Users can see and cancel their bookings. I am leaving out vehicle space, loyalty points and the crew rota, and I would check that with you, because each one adds entities and endpoints to every later step. I stop at three because each requirement costs time in the API, the design and the deep dives, and three served well beat ten sketched. One edge case I would raise now: the operator can cancel a sailing, which changes what a booking can be."',
        belowLevel4:
          'The player lists ten features, writes design choices such as "store bookings in Postgres" as requirements, or never says what is out of scope.',
        followUps: [
          {
            when: "The player lists more than three requirements.",
            ask: '"If I took all but three away, which three would you defend, and why those?"',
          },
        ],
      },
      {
        id: "non-functional",
        title: "Non-functional requirements",
        statement:
          "Write non-functional requirements that are specific to this system and carry a number.",
        opening:
          '"A ferry company says its booking app must be fast and always up. Turn that into requirements."',
        level4:
          '"Fast becomes: sailing search answers within 500 ms for 99 percent of requests. Always up becomes: search stays available when one server fails, 99.9 percent of minutes in a month. I would add one that only this system has: a seat is never sold twice, because two passengers on one seat is worse than a slow page. And I say which way the trade goes: search may show availability a few seconds old, but the booking itself must be exact. A requirement without a number cannot pick a deep dive, and one that fits every system, such as secure, tells you nothing about this one."',
        belowLevel4:
          'The player writes "scalable, fast, reliable" with no numbers, or numbers copied from a template that do not depend on this system.',
      },
      {
        id: "estimation",
        title: "Estimation",
        statement:
          "Estimate only when the result would change a decision, using rough capacity numbers.",
        opening:
          '"A ferry operator sells about 30,000 tickets a day through its booking app. What, if anything, would you estimate?"',
        level4:
          '"Bookings are 30,000 over about 100,000 seconds, so roughly 0.3 writes a second, and even ten times that at a summer peak is 3 a second. One relational database takes that with ease, so the write rate decides nothing, and I say that in one sentence. If each booking follows about 20 searches, reads are 6 a second on average, still small. Storage is about 11 GB a year at a kilobyte a booking. So I would not shard and would not cache for load. I would estimate again only if a requirement put a sharp peak on the table, such as a whole season going on sale at once."',
        belowLevel4:
          "The player computes every number in sight without saying what any of them decides, or is out by a factor of ten.",
      },
      {
        id: "entities-and-api",
        title: "Entities and the API",
        statement: "List the core entities, then derive the API from the functional requirements.",
        opening:
          '"List the core entities of a ferry booking app, then give me an endpoint for each of its functional requirements."',
        level4:
          '"Port, sailing, booking and passenger, with the user taken from the token. Search is GET /sailings with from, to and date in the query string. Booking is POST /bookings with the sailing and the passengers in the body and an idempotency key, returning 201. My bookings is GET /bookings, with the user from the token, and cancelling is PATCH /bookings/{id} to status cancelled. Each endpoint traces to one requirement, and no requirement is left without one. I list entities first because the API\'s nouns come from them, and I keep columns out of the list until the design needs them."',
        belowLevel4:
          "The endpoints are verbs, or include endpoints no requirement asked for, or the entity list is a full schema with every column.",
      },
      {
        id: "high-level-design",
        title: "High-level design",
        statement:
          "Describe a design, as a list of components and the calls between them, that serves each endpoint in turn.",
        opening:
          '"In a ferry booking app, walk me through your design for booking a seat on a sailing."',
        level4:
          '"The client sends POST /bookings to a load balancer, which passes it to one of two booking service instances, two because booking must stay up when a server fails. The service starts a transaction: it checks that the sailing has a free seat, inserts the booking, lowers the free count and commits, so two passengers cannot take the last seat. It calls the payment provider with a timeout and the idempotency key, then returns 201. Search is a separate path: GET /sailings reads sailings by route and date through an index. I draw one endpoint at a time and add a part only when an endpoint needs it, so my first design is a balancer, one service tier and one database with a standby. Starting with queues and caches would leave me unable to say what each one is for."',
        belowLevel4:
          "The player draws every box at once, or cannot say which components a given request passes through.",
      },
      {
        id: "deep-dives",
        title: "Deep dives and the clock",
        statement: "Pick deep dives from the non-functional requirements and manage the clock.",
        opening:
          '"Your ferry booking design is drawn and we have 12 minutes left. Where do you go deeper, how long do you give each topic, and why those?"',
        level4:
          '"I go back to the non-functional requirements and take the two that are hardest to meet. Never selling a seat twice comes first: I show the transaction or a conditional update, and what happens when two requests race for the last seat. Then search within 500 ms at the summer peak, where an index on route and date is the first answer, before any cache. About seven minutes on the first, four on the second, and one to sum up. I would not spend the time on microservices or a message bus, because no requirement asks for them, and I would ask whether you would rather I took a different one."',
        belowLevel4:
          "The player talks about a favourite technology, or runs out of time before any deep dive.",
        followUps: [
          {
            when: "The player names a technology, such as a cache or a message bus, and no requirement.",
            ask: '"Suppose you spend those minutes on that. Which requirement does it help you meet?"',
          },
        ],
      },
    ],
  },

  drills: [
    {
      id: "trim-the-list",
      type: "predict",
      title: "A wish list for a running club's app",
      subskills: ["functional"],
      prompt: [
        "The interviewer says: design a system like an app for a running club. You ask what goes wrong today, and hear that runs are arranged in a chat group. Details scroll out of sight, and whoever leads a run never knows how many people will turn up.",
        "For each item, say whether it belongs in the top three functional requirements, is out of scope, or is not a functional requirement at all. Write each top-three item as a users-can statement. For each of the others, give the reason it is not in the top three.",
      ],
      table: {
        promptLabel: "Item",
        columns: [
          {
            id: "verdict",
            label: "Verdict",
            marking: "choice",
            options: ["Top three", "Out of scope", "Not functional"],
          },
          { id: "why", label: "Statement or reason", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Chat with the others going on the same run",
            cells: {
              verdict: "Out of scope",
              why: "The club has a chat group already, and chatting is not what goes wrong.",
            },
          },
          {
            prompt: "Post a run with its meeting point, start time and pace",
            cells: {
              verdict: "Top three",
              why: "Members can post a run with its meeting point, start time and pace.",
            },
          },
          {
            prompt: "A posted run shows on every member's phone within 10 seconds",
            cells: {
              verdict: "Not functional",
              why: "It says how quickly the app works, not what a user can do.",
            },
          },
          {
            prompt: "Say whether you are coming to a run, and see who else is",
            cells: {
              verdict: "Top three",
              why: "Members can say that they are coming to a run, and see who else is.",
            },
          },
          {
            prompt: "Record your route by GPS during a run",
            cells: {
              verdict: "Out of scope",
              why: "Runs can be arranged without it.",
            },
          },
          {
            prompt: "A `runs` table with a column for the meeting point",
            cells: {
              verdict: "Not functional",
              why: "It is a design choice. It comes later, once a requirement needs it.",
            },
          },
          {
            prompt: "See the runs coming up",
            cells: { verdict: "Top three", why: "Members can see the runs coming up." },
          },
          {
            prompt: "See a weekly table of who ran furthest",
            cells: {
              verdict: "Out of scope",
              why: "It does not help anyone arrange a run.",
            },
          },
        ],
      },
      markingNotes: [
        "The two things that go wrong today choose the top three: a run has to be posted where it can be found again, and its leader has to know who is coming.",
        "Any reason that ties an out-of-scope item to those two problems is right.",
      ],
    },
    {
      id: "make-it-measurable",
      type: "predict",
      title: "Quality words for parcel tracking",
      subskills: ["non-functional"],
      prompt: [
        "A courier company wants a parcel-tracking service. Drivers scan each parcel at every stop, and senders and recipients look a parcel up by its tracking number. On a busy day 2,000,000 parcels are on the move and each is scanned 5 times. Use 100,000 seconds for a day, and assume the busiest hour runs at five times the day's average rate.",
        "For each word the company used, write a requirement that fits this system and can be checked, with a number wherever one makes sense. Then name one thing it will decide in the design.",
      ],
      table: {
        promptLabel: "The company said",
        columns: [
          { id: "requirement", label: "Requirement", marking: "judged" },
          { id: "decides", label: "One thing it decides", marking: "judged" },
        ],
        rows: [
          {
            prompt: '"Fast"',
            cells: {
              requirement: "A tracking lookup answers within 300 ms for 99 percent of requests.",
              decides:
                "A lookup must be one read by tracking number through an index, with no work across tables.",
            },
          },
          {
            prompt: '"Up to date"',
            cells: {
              requirement: "A scan shows on the tracking page within 30 seconds.",
              decides:
                "Pages can read the database when they load. Nobody needs a push channel for half a minute.",
            },
          },
          {
            prompt: '"Reliable"',
            cells: {
              requirement: "A scan the driver's device has seen confirmed is never lost.",
              decides:
                "The scan is written to durable storage before the confirmation, and the device resends it with the same scan ID until it is confirmed.",
            },
          },
          {
            prompt: '"Scalable"',
            cells: {
              requirement:
                "Take 10,000,000 scans a day: 100 a second on average and 500 a second in the busiest hour.",
              decides:
                "Whether one database takes the writes, which is the first decision this number can change.",
            },
            calc: {
              requirement: [
                "2_000_000 * 5",
                "2_000_000 * 5 / 100_000",
                "2_000_000 * 5 / 100_000 * 5",
              ],
            },
          },
          {
            prompt: '"Secure"',
            cells: {
              requirement:
                "Anyone with a tracking number sees only the status; only the sender, the recipient and staff see the address.",
              decides: "Two views of a parcel, and an ownership check on the one with the address.",
            },
          },
          {
            prompt: '"Always available"',
            cells: {
              requirement:
                "Lookups keep working when one server fails, for 99.9 percent of minutes in a month.",
              decides:
                "No machine may be the only one of its kind: at least two instances behind a load balancer.",
            },
          },
        ],
      },
      markingNotes: [
        "Any number that suits parcel tracking is right, and what it decides follows from your number. Only the number of scans has one right figure: 100 a second on average, and 500 in the busiest hour.",
      ],
    },
    {
      id: "daily-users",
      type: "trace",
      title: "From daily users to requests a second",
      subskills: ["estimation"],
      prompt: [
        "A recipe-sharing site has 24,000,000 daily users. Each user views 10 recipes a day, and one user in 60 posts a recipe each day. A view is one simple read, and a post is one write. A recipe's text and details take 5 KB; photos are stored elsewhere and do not count.",
        "Use 100,000 seconds for a day and 1,000,000 KB for a GB. The busiest hour runs at three times the day's average rate. One database server handles about 5,000 simple reads and 1,000 writes a second, and has 4,000 GB of disk.",
        "Work through the estimate one step at a time, and say how you got each answer: the calculation for a number, and the two figures you compared for a yes or no.",
      ],
      table: {
        promptLabel: "Step",
        columns: [
          { id: "result", label: "Result", marking: "exact" },
          { id: "how", label: "How you got it", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Recipe views a day",
            cells: { result: "240,000,000", how: "24,000,000 users times 10 views." },
            calc: { result: "24_000_000 * 10" },
          },
          {
            prompt: "Views a second, on average",
            cells: { result: "2,400", how: "The day's views over 100,000 seconds." },
            calc: { result: "24_000_000 * 10 / 100_000" },
          },
          {
            prompt: "Views a second in the busiest hour",
            cells: { result: "7,200", how: "Three times the average." },
            calc: { result: "24_000_000 * 10 / 100_000 * 3" },
          },
          {
            prompt: "Recipes posted a day",
            cells: { result: "400,000", how: "24,000,000 users over 60." },
            calc: { result: "24_000_000 / 60" },
          },
          {
            prompt: "Recipe writes a second, on average",
            cells: { result: "4", how: "The day's recipes over 100,000 seconds." },
            calc: { result: "24_000_000 / 60 / 100_000" },
          },
          {
            prompt: "New recipe text in a year, in GB",
            cells: { result: "730", how: "The day's recipes at 5 KB each, for 365 days." },
            calc: { result: "24_000_000 / 60 * 5 * 365 / 1_000_000" },
          },
          {
            prompt: "Views for each recipe posted",
            cells: { result: "600", how: "The day's views over the day's recipes." },
            accept: { result: ["600:1", "600 to 1"] },
            calc: { result: "240_000_000 / 400_000" },
          },
          {
            prompt: "Does the write rate change the design? Answer yes or no.",
            cells: {
              result: "No",
              how: "4 writes a second, against the 1,000 that one server takes.",
            },
            calc: { how: "24_000_000 / 60 / 100_000" },
          },
          {
            prompt: "Does the read rate change the design? Answer yes or no.",
            cells: {
              result: "Yes",
              how: "7,200 reads a second at the peak, against the 5,000 that one server takes.",
            },
            calc: { how: "24_000_000 * 10 / 100_000 * 3" },
          },
          {
            prompt: "Does storage change the design? Answer yes or no.",
            cells: {
              result: "No",
              how: "730 GB a year, against a disk of 4,000 GB, which lasts more than 5 years.",
            },
            calc: { how: ["24_000_000 / 60 * 5 * 365 / 1_000_000", "4_000 // 730"] },
          },
        ],
      },
      markingNotes: [
        "With so many views for each recipe posted, the reads are the side to design for. How to help them is a deep dive.",
        "In an interview, the write rate and the storage deserve one sentence each, because neither changes anything.",
      ],
    },
    {
      id: "request-paths",
      type: "trace",
      title: "Eight calls across a noticeboard design",
      subskills: ["high-level-design", "entities-and-api"],
      prompt: [
        "A community noticeboard has this first design. The client calls a load balancer, which sends each request to one of two instances of the notice service. It picks only instances that pass their health checks. The service checks the caller's token first, because every endpoint needs one, and then checks the body, where every field is required. After that it reads and writes one relational database with two tables: `notices` (id, author, area, title, body, created_at), indexed on (area, created_at), and `replies` (id, notice_id, author, body, created_at), indexed on (notice_id, created_at). Only a notice's author may delete it.",
        "Notice 88 exists and was posted by member 4. Both instances are healthy, and each call carries a valid token for member 4, unless the row says otherwise.",
        "For each call, give the furthest part of the design it reaches, the work the database does, and the status code.",
      ],
      table: {
        promptLabel: "Call",
        columns: [
          {
            id: "reaches",
            label: "Furthest part reached",
            marking: "choice",
            options: ["Load balancer", "Notice service", "Database"],
          },
          { id: "database", label: "Database work", marking: "judged" },
          { id: "status", label: "Status", marking: "exact" },
        ],
        rows: [
          {
            prompt: "`POST /notices` with an area, a title and a body",
            cells: {
              reaches: "Database",
              database: "One insert into `notices`.",
              status: "201",
            },
          },
          {
            prompt: "`GET /notices?area=riverside`",
            cells: {
              reaches: "Database",
              database: "A range read on the (area, created_at) index.",
              status: "200",
            },
          },
          {
            prompt: "`POST /notices` with an area and a body but no title",
            cells: { reaches: "Notice service", database: "None.", status: "400" },
            accept: { status: ["422"] },
          },
          {
            prompt: "`GET /notices/88`",
            cells: {
              reaches: "Database",
              database: "One read by primary key.",
              status: "200",
            },
          },
          {
            prompt: "`GET /notices/88` with no token",
            cells: { reaches: "Notice service", database: "None.", status: "401" },
          },
          {
            prompt: "`POST /notices/88/replies` with a body",
            cells: {
              reaches: "Database",
              database: "A check that notice 88 exists, then one insert into `replies`.",
              status: "201",
            },
          },
          {
            prompt: "`DELETE /notices/88` with a valid token for member 9",
            cells: {
              reaches: "Database",
              database: "A read of notice 88, to learn its author. Nothing is deleted.",
              status: "403",
            },
          },
          {
            prompt: "`GET /notices/88` while both instances fail their health checks",
            cells: { reaches: "Load balancer", database: "None.", status: "503" },
            accept: { status: ["502"] },
          },
        ],
      },
      markingNotes: [
        "For a reply, a foreign key on `notice_id` can make the check for notice 88, in place of a separate read.",
        "When no instance is healthy the load balancer answers by itself, usually with 503.",
      ],
    },
    {
      id: "unserved-requirement",
      type: "predict",
      title: "The requirement a diagram misses",
      subskills: ["high-level-design", "functional", "non-functional"],
      prompt: [
        "Each row gives a short requirement list and a first diagram.",
        "Say which requirement the diagram cannot serve, and why. Where it serves them all, say how. Then give the smallest change that would serve the one it misses, or write none.",
      ],
      table: {
        promptLabel: "Requirements and diagram",
        columns: [
          {
            id: "missed",
            label: "Not served",
            marking: "choice",
            options: ["R1", "R2", "R3", "None"],
          },
          { id: "why", label: "Why", marking: "judged" },
          { id: "change", label: "Smallest change", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A sports club chat. R1: users can send a message to a group. R2: users can read a group's history. R3: a new message appears on every open screen in the group within 2 seconds, without a refresh. Diagram: client, load balancer, chat service with REST endpoints, database. The client calls the service only when the user opens a group or sends a message.",
            cells: {
              missed: "R3",
              why: "Every call starts at the client, so nothing can tell an open screen that a message has arrived.",
              change:
                "A WebSocket or server-sent events connection from the chat service to open screens.",
            },
          },
          {
            prompt:
              "A job board. R1: employers can post a job. R2: seekers can search 3 million jobs by any words in the description and get results within half a second. R3: seekers can apply to a job. Diagram: client, job service, one relational database with a B-tree index on (city, posted_at).",
            cells: {
              missed: "R2",
              why: "A B-tree on city and date cannot find a word in the middle of free text, so every search reads all 3 million descriptions.",
              change:
                "A full-text index on the description, in the database or in a search store fed from it.",
            },
          },
          {
            prompt:
              "A museum ticket kiosk. R1: visitors can pay for a ticket. R2: a visitor is never charged twice, even when the kiosk retries after a timeout. R3: staff can see the day's sales. Diagram: kiosk, ticket service, payment provider, database. The kiosk resends `POST /payments` as it is after a timeout.",
            cells: {
              missed: "R2",
              why: "A resent create after a timeout can charge again, because nothing tells the server it is the same payment.",
              change:
                "A key the kiosk generates once per payment and sends with every try; the server stores it with the result and returns that result to a repeat.",
            },
          },
          {
            prompt:
              "A photo club gallery. R1: members can list a member's albums. R2: the gallery stays up when one server fails. R3: members can add a caption to a photo. Diagram: client, one gallery server, and a database with a standby that takes over if it fails.",
            cells: {
              missed: "R2",
              why: "There is one gallery server, and when it fails nothing answers.",
              change: "A second gallery server, with a load balancer in front of the two.",
            },
          },
          {
            prompt:
              "An expenses tool. R1: staff can submit an expense. R2: managers can approve or reject it. R3: finance can see each team's total for a month. Diagram: client, load balancer, two expense service instances, one relational database with an `expenses` table (id, person, team, amount, status, month).",
            cells: {
              missed: "None",
              why: "Every requirement has a path. The team totals are one grouped query on `expenses`.",
              change: "None.",
            },
          },
        ],
      },
    },
    {
      id: "unjustified-parts",
      type: "predict",
      title: "Eight parts of a squash club's app",
      subskills: ["high-level-design", "deep-dives"],
      prompt: [
        "A squash club's booking app has these requirements. R1: members can renew their membership online. R2: members can book a court for a slot, and learn at once whether they have it. R3: staff can see today's bookings. R4: a member gets a text message about each booking, even if the text-message company is down for an hour. N1: a court slot is never booked twice. N2: the app stays up when one server fails. The club has 3,000 members and takes about 2,000 bookings a week.",
        "The proposed first diagram has the parts below. A cache keeps copies of recent reads in memory. A shard is one of several databases that each hold part of the data. A queue holds work to be done later. A standby is a copy of the database that can take over from it.",
        "For each part, say whether a requirement justifies it, and which one or why not.",
      ],
      table: {
        promptLabel: "Part",
        columns: [
          {
            id: "verdict",
            label: "Verdict",
            marking: "choice",
            options: ["Justified", "Not justified"],
          },
          { id: "reason", label: "By which requirement, or why not", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A load balancer in front of two instances of the club service",
            cells: { verdict: "Justified", reason: "N2: one server must be able to fail." },
          },
          {
            prompt: "A queue between the club service and the database",
            cells: {
              verdict: "Not justified",
              reason: "A member must learn at once whether they have the court, as R2 says.",
            },
          },
          {
            prompt: "One relational database with a unique constraint on (court, slot)",
            cells: {
              verdict: "Justified",
              reason: "N1: the constraint refuses a second booking of the same slot.",
            },
          },
          {
            prompt: "A cache in front of the database",
            cells: {
              verdict: "Not justified",
              reason: "No requirement mentions read speed, and the load is light for one database.",
            },
          },
          {
            prompt: "A queue between the club service and the text-message company",
            cells: {
              verdict: "Justified",
              reason: "R4: a message waits in it, and is tried again once the company is back.",
            },
          },
          {
            prompt: "A call to a payment provider",
            cells: {
              verdict: "Justified",
              reason: "R1: renewing online means taking a payment.",
            },
          },
          {
            prompt: "Four database shards split by member",
            cells: {
              verdict: "Not justified",
              reason: "The data of 3,000 members fits on one machine.",
            },
          },
          {
            prompt: "A standby for the database",
            cells: {
              verdict: "Justified",
              reason: "N2: the database server can be the one that fails.",
            },
          },
        ],
      },
      markingNotes: [
        "The two queues show that no kind of part is right or wrong by itself. It depends on whether the work can wait.",
        "The light load is also a good reason against the queue in front of the database.",
        "Shards split by member would put the bookings for one court on different machines, which makes N1 harder to keep.",
      ],
    },
    {
      id: "clock",
      type: "predict",
      title: "Five plans for one interview",
      subskills: ["deep-dives"],
      prompt: [
        "The interview lasts 45 minutes. The first 5 go on introductions and the last 5 on your questions, so 35 are yours.",
        "Each plan gives the minutes it spends on each step before the deep dives. Give the minutes left for deep dives, and say what goes wrong, or nothing.",
      ],
      table: {
        promptLabel: "Plan",
        columns: [
          { id: "left", label: "Minutes left", marking: "exact" },
          { id: "verdict", label: "What goes wrong", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Requirements 5, core entities 2, API 5, high-level design 10, with one estimate inside the requirements.",
            cells: { left: "13", verdict: "Nothing." },
            calc: { left: "35 - (5 + 2 + 5 + 10)" },
          },
          {
            prompt: "Requirements 10, estimation 8, core entities 2, API 5, high-level design 10.",
            cells: {
              left: "0",
              verdict:
                "There is no time for a deep dive, because the requirements and the estimates took too long.",
            },
            calc: { left: "35 - (10 + 8 + 2 + 5 + 10)" },
          },
          {
            prompt:
              "Requirements 4, core entities 1, API 3, high-level design 22, drawing caches, queues and shards from the start.",
            cells: {
              left: "5",
              verdict: "The design took most of the time, on parts that no requirement asked for.",
            },
            calc: { left: "35 - (4 + 1 + 3 + 22)" },
          },
          {
            prompt: "Requirements 5, estimation 2, core entities 2, API 4, high-level design 8.",
            cells: {
              left: "14",
              verdict: "Nothing.",
            },
            calc: { left: "35 - (5 + 2 + 2 + 4 + 8)" },
          },
          {
            prompt: "No requirements, API 5, high-level design 10.",
            cells: {
              left: "20",
              verdict:
                "Plenty of time and nothing to spend it on: with no non-functional requirements there is no way to choose the deep dives.",
            },
            calc: { left: "35 - (5 + 10)" },
          },
        ],
      },
      markingNotes: [
        "13 or 14 minutes is room for two deep dives.",
        "A short estimate costs little when it decides something. A design built one endpoint at a time takes about ten minutes.",
      ],
    },
    {
      id: "pick-deep-dives",
      type: "predict",
      title: "Deep dives for a cinema booking site",
      subskills: ["deep-dives", "non-functional"],
      prompt: [
        "A cinema chain's booking site has these requirements. R1: users can see the showings of a film at a chosen cinema. R2: users can pick seats and book them. R3: users can see their tickets. N1: a seat is never sold to two people. N2: the seat map loads within 300 ms during the Friday-evening rush of 3,000 seat-map views a second. N3: ticket emails arrive within 5 minutes.",
        "The first design is done and 15 minutes remain. For each candidate deep dive, say whether to take it first, second or skip it, and why.",
      ],
      table: {
        promptLabel: "Candidate",
        columns: [
          {
            id: "order",
            label: "Order",
            marking: "choice",
            options: ["First", "Second", "Skip"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Two users pressing book on the same seat at the same moment",
            cells: {
              order: "First",
              why: "N1 is the hardest requirement and the costliest to get wrong.",
            },
          },
          {
            prompt: "Serving the seat map at 3,000 views a second",
            cells: { order: "Second", why: "N2 has a number the first design may not meet." },
          },
          {
            prompt: "Splitting the service into one microservice per cinema",
            cells: { order: "Skip", why: "No requirement asks for it." },
          },
          {
            prompt: "Retrying ticket emails that fail",
            cells: {
              order: "Skip",
              why: "N3 allows 5 minutes, which a plain retry already meets. Mention it in a sentence.",
            },
          },
          {
            prompt: "Sharding the bookings table",
            cells: {
              order: "Skip",
              why: "No number says the data or the write rate outgrows one database.",
            },
          },
          {
            prompt: "Which web framework the service uses",
            cells: { order: "Skip", why: "It changes no requirement's outcome." },
          },
        ],
      },
    },
    {
      id: "poll-app",
      type: "implement",
      title: "Requirements to components for a poll app",
      subskills: [
        "functional",
        "non-functional",
        "estimation",
        "entities-and-api",
        "high-level-design",
      ],
      prompt: [
        "Design a system like a poll app for teams at work. Anyone on a team can create a poll with up to ten options. The people on the team vote and can see the results, often while they sit in the same meeting. A company has up to 5,000 staff, and a busy poll gets a few hundred votes in an hour.",
        "Write the requirements, any estimate worth making, the core entities, the API, and the components of a first design with the calls behind a vote.",
      ],
      answer: {
        promptLabel: "Part",
        columns: [{ id: "answer", label: "Answer", marking: "judged" }],
        rows: [
          {
            prompt: "Functional requirement 1, as a users-can statement",
            cells: { answer: "Users can create a poll with a question and up to ten options." },
          },
          {
            prompt: "Functional requirement 2, as a users-can statement",
            cells: { answer: "Users can vote on a poll." },
          },
          {
            prompt: "Functional requirement 3, as a users-can statement",
            cells: { answer: "Users can see a poll's results." },
          },
          {
            prompt: "Two or more things you leave out of scope",
            cells: { answer: "Comments on a poll, and exporting its results." },
          },
          {
            prompt: "A non-functional requirement with a number, and why this app needs it",
            cells: {
              answer:
                "Each person has at most one vote in a poll, even when the client retries, because a double vote changes the result.",
            },
          },
          {
            prompt: "A second non-functional requirement with a number, and why this app needs it",
            cells: {
              answer:
                "A vote shows in the results within 2 seconds, because a team watches them come in during a meeting.",
            },
          },
          {
            prompt: "An estimate, and what it decides",
            cells: {
              answer:
                "A few hundred votes an hour is well under one a second, so one database is plenty.",
            },
          },
          {
            prompt: "The core entities",
            cells: { answer: "Poll, option, vote and user." },
          },
          {
            prompt: "The API: method, path and success status of one endpoint per requirement",
            cells: {
              answer:
                "`POST /polls`, 201. `PUT /polls/{pollId}/votes/me`, 200. `GET /polls/{pollId}/results`, 200.",
            },
          },
          {
            prompt:
              "The components of a first design, and what in it keeps your first non-functional requirement",
            cells: {
              answer:
                "A client, one poll service and one relational database. A unique key on (poll, user) in the votes table keeps one vote per person.",
            },
          },
          {
            prompt: "The calls behind a vote, as numbered steps",
            cells: {
              answer:
                "1. The client sends the vote to the poll service. 2. The service takes the user from the token and checks that they are on the poll's team. 3. It inserts or replaces that user's row for the poll in the database. 4. It answers 200.",
            },
          },
        ],
      },
      markingNotes: [
        "The three functional requirements may come in any order, and so may the two non-functional ones. The components then answer for whichever non-functional one you put first. Any delay up to about 10 seconds suits a meeting.",
        "`POST /polls/{pollId}/votes` with 201 is also right.",
        "A cache, a queue, a WebSocket or shards belong in this design only if you tie each one to a requirement you wrote.",
        "One sentence is enough for the estimate. A page of arithmetic about vote rates decides nothing more.",
      ],
    },
    {
      id: "api-from-requirements",
      type: "implement",
      title: "An API from three requirements",
      subskills: ["entities-and-api"],
      prompt: [
        "A neighbourhood tool library has three functional requirements. F1: members can list a tool they will lend. F2: members can browse available tools by category. F3: members can ask to borrow a tool for a range of dates, and the owner accepts or declines.",
        "The calling member comes from the token. List the core entities, then write an endpoint for each need, with its method, its path and its success status, and say which requirement it serves. Where no requirement asks for an endpoint, write none.",
      ],
      answer: {
        promptLabel: "Need",
        columns: [
          { id: "answer", label: "Answer", marking: "judged" },
          { id: "serves", label: "Requirement served", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Core entities",
            cells: { answer: "Member, tool and borrow request.", serves: "F1, F2 and F3" },
          },
          {
            prompt: "List a tool",
            cells: { answer: "`POST /tools`, 201.", serves: "F1" },
          },
          {
            prompt: "Browse by category",
            cells: { answer: "`GET /tools?category=garden`, 200.", serves: "F2" },
          },
          {
            prompt: "Ask to borrow",
            cells: { answer: "`POST /borrow-requests`, 201.", serves: "F3" },
          },
          {
            prompt: "Accept or decline",
            cells: {
              answer: "`PATCH /borrow-requests/{requestId}` with the new status in the body, 200.",
              serves: "F3",
            },
          },
          {
            prompt: "Rate a member",
            cells: { answer: "None.", serves: "None" },
          },
        ],
      },
      markingNotes: [
        "`POST /tools/{toolId}/borrow-requests` is also right for asking to borrow, and 204 for accepting or declining.",
        "An endpoint named after a verb, such as `POST /acceptRequest`, hides the thing it changes.",
        "Category is a field of a tool, unless categories carry data of their own.",
        "The full API would also refuse a member who does not own the tool, with 403, and dates that clash with an accepted request, with 409.",
      ],
    },
  ],

  visualisation: {
    views: [{ id: "system", type: "system" }],
    presets: [
      {
        id: "A",
        label: "A book-swap app, one endpoint at a time",
        steps: [
          { caption: "The panel is empty and nothing is drawn.", views: [swapApp([], null, null)] },
          {
            caption: "The first functional requirement goes in the panel.",
            views: [swapApp([f1], null, null, [0])],
          },
          {
            caption: "The second functional requirement goes in.",
            views: [swapApp([f1, f2], null, null, [1])],
          },
          {
            caption: "The third functional requirement goes in.",
            views: [swapApp([f1, f2, f3], null, null, [2])],
          },
          {
            caption: "What is out of scope is written down too.",
            views: [swapApp([f1, f2, f3, out], null, null, [3])],
          },
          {
            caption: "One non-functional requirement, with a number.",
            ask: {
              kind: "value",
              prompt: "What makes this a requirement rather than a wish?",
              answer: "It has a number, and it is about this system's search.",
            },
            views: [swapApp(allA, null, null, [4])],
          },
          {
            caption:
              "Endpoint 1, `POST /books`, needs a service and a database with a books table.",
            ask: {
              kind: "choice",
              prompt: "Does `POST /books` need a load balancer yet?",
              options: ["Yes", "No"],
              answer: "No",
            },
            views: [swapApp(allA, database([], null, false), null, [0])],
          },
          {
            caption: "The client lists a copy of Dune.",
            views: [
              swapApp(allA, database([], null, false), {
                from: "client",
                to: "swap",
                text: "POST /books, title Dune",
              }),
            ],
          },
          {
            caption: "The service inserts book 1.",
            views: [
              swapApp(allA, database([dune], null, false, { books: [0] }), {
                from: "swap",
                to: "db",
                text: "insert book",
              }),
            ],
          },
          {
            caption: "The service answers 201, and F1 has its path.",
            views: [
              swapApp(allA, database([dune], null, false), {
                from: "swap",
                to: "client",
                text: "201, book 1",
              }),
            ],
          },
          {
            caption:
              "Endpoint 2, `GET /books?title=...`, needs no new component, only an index on title.",
            ask: {
              kind: "value",
              prompt: "Which requirement asks for the index?",
              answer: "N1: search within 300 ms.",
            },
            views: [swapApp(allA, database([dune], null, true), null, [1, 4])],
          },
          {
            caption: "The client searches for Dune.",
            views: [
              swapApp(allA, database([dune], null, true), {
                from: "client",
                to: "swap",
                text: "GET /books?title=dune",
              }),
            ],
          },
          {
            caption: "The service reads the index by title.",
            views: [
              swapApp(allA, database([dune], null, true, { books: [0] }), {
                from: "swap",
                to: "db",
                text: "index read, title = dune",
              }),
            ],
          },
          {
            caption: "The service answers 200 with book 1, and F2 has its path.",
            views: [
              swapApp(allA, database([dune], null, true), {
                from: "swap",
                to: "client",
                text: "200, [book 1]",
              }),
            ],
          },
          {
            caption: "Endpoint 3, `POST /swaps`, needs a swaps table in the same database.",
            views: [swapApp(allA, database([dune], [], true), null, [2])],
          },
          {
            caption: "Kofi asks to swap for book 1.",
            views: [
              swapApp(allA, database([dune], [], true), {
                from: "client",
                to: "swap",
                text: "POST /swaps, book 1",
              }),
            ],
          },
          {
            caption: "The service checks book 1 exists and inserts swap 1.",
            views: [
              swapApp(allA, dbA({ swaps: [0] }), {
                from: "swap",
                to: "db",
                text: "read book 1, insert swap",
              }),
            ],
          },
          {
            caption: "The service answers 201, and F3 has its path.",
            views: [swapApp(allA, dbA(), { from: "swap", to: "client", text: "201, swap 1" })],
          },
          {
            caption: "Every requirement has a path, and every part has a requirement.",
            ask: {
              kind: "value",
              prompt: "Which part of this diagram could you remove?",
              answer: "None. Each one serves at least one endpoint.",
            },
            views: [swapApp(allA, dbA(), null)],
          },
        ],
      },
      {
        id: "B",
        label: "A requirement that adds parts",
        steps: [
          { caption: "The book-swap design from preset A.", views: [swapApp(allA, dbA(), null)] },
          {
            caption: "A new non-functional requirement: survive a crash of the service.",
            ask: {
              kind: "value",
              prompt: "Which part of the diagram does N2 rule out?",
              answer: "A single swap service: if it crashes, nothing answers.",
            },
            views: [swapApp(allB, dbA(), null, [5])],
          },
          {
            caption: "A load balancer and a second instance join the design.",
            ask: {
              kind: "value",
              prompt: "What must the instances not keep in their own memory?",
              answer: "Anything a later request needs, such as a session. It goes in the database.",
            },
            views: [twoInstances(allB, "up", null, [5])],
          },
          { caption: "Instance 1 crashes.", views: [twoInstances(allB, "down", null)] },
          {
            caption: "Its health checks fail, and the balancer takes it out.",
            views: [twoInstances(allB, "unhealthy", null)],
          },
          {
            caption: "A user searches for Dune.",
            views: [
              twoInstances(allB, "unhealthy", {
                from: "client",
                to: "lb",
                text: "GET /books?title=dune",
              }),
            ],
          },
          {
            caption: "The balancer sends it to instance 2.",
            ask: {
              kind: "choice",
              prompt: "Where will the balancer send the request?",
              options: ["Swap service 1", "Swap service 2"],
              answer: "Swap service 2",
            },
            views: [
              twoInstances(allB, "unhealthy", {
                from: "lb",
                to: "swap-2",
                text: "GET /books?title=dune",
              }),
            ],
          },
          {
            caption: "Instance 2 reads the index.",
            views: [
              twoInstances(allB, "unhealthy", {
                from: "swap-2",
                to: "db",
                text: "index read, title = dune",
              }),
            ],
          },
          {
            caption: "The answer goes back through the balancer.",
            views: [
              twoInstances(allB, "unhealthy", { from: "swap-2", to: "lb", text: "200, [book 1]" }),
            ],
          },
          {
            caption: "The user never sees the crash, and N2 is met.",
            views: [
              twoInstances(allB, "unhealthy", { from: "lb", to: "client", text: "200, [book 1]" }),
            ],
          },
        ],
      },
    ],
  },

  questions: {
    multipleChoice: [
      {
        id: "bike-hire-requirements",
        subskill: "functional",
        question:
          "An interviewer asks what a bike-hire app should do. Which answer gives the best three functional requirements?",
        options: [
          {
            correct: false,
            text: "Users can find a free bike, get a map that loads fast, and trust the app to stay up",
            wrongIdea: '"Fast" and "always up" are things a user can do.',
          },
          {
            correct: false,
            text: "Users can see their past rides, rate a bike, and invite a friend for credit",
            wrongIdea: "Any three features will do, even if nobody can hire a bike with them.",
          },
          {
            correct: true,
            text: "Users can find a free bike, unlock it, and end the ride and pay",
          },
          {
            correct: false,
            text: "Users can open a map service, call a payment provider, and read rides from a database",
            wrongIdea: "The parts of a design are its requirements.",
          },
        ],
      },
      {
        id: "food-order-nfr",
        subskill: "non-functional",
        question:
          "Which of these is a non-functional requirement that the design of a food-ordering app can be tested against?",
        options: [
          {
            correct: false,
            text: "The system scales to 100 times its load with no change to the design",
            wrongIdea:
              '"Scalable" is a requirement once it has a multiple, even if nobody says what load it multiplies.',
          },
          {
            correct: true,
            text: "An order reaches the restaurant within 6 seconds, 95 percent of the time",
          },
          {
            correct: false,
            text: "Customers can order any of their last 8 meals again in 2 taps",
            wrongIdea: "A feature with numbers in it is a non-functional requirement.",
          },
          {
            correct: false,
            text: "Orders are kept on 3 database replicas and served from 2 regions",
            wrongIdea: "The number of machines is a requirement, and not a way to meet one.",
          },
        ],
      },
      {
        id: "messages-a-second",
        subskill: "estimation",
        question:
          "An app has 6 million daily users who each send 7 messages a day. Taking a day as about 100,000 seconds, roughly how many messages a second is that on average?",
        options: [
          { correct: false, text: "42", wrongIdea: "Drops a factor of ten." },
          { correct: true, text: "420" },
          { correct: false, text: "4,200", wrongIdea: "Adds a factor of ten." },
          {
            correct: false,
            text: "42,000,000",
            wrongIdea: "Gives the daily total instead of the rate.",
          },
        ],
      },
      {
        id: "when-to-estimate",
        subskill: "estimation",
        question:
          "A candidate is designing a photo-sharing app. Which estimate is the best use of a minute?",
        options: [
          {
            correct: true,
            text: "The size of a year's photos, to see whether one server's disks can hold them",
          },
          {
            correct: false,
            text: "The reads, writes, bandwidth and memory, to have every number on the board",
            wrongIdea: "More estimates show more rigour, whether or not they change a decision.",
          },
          {
            correct: false,
            text: "The peak traffic once the sharded design is drawn, to show that it copes",
            wrongIdea: "An estimate is there to confirm a design that is already scaled out.",
          },
          {
            correct: false,
            text: "The exact bytes in a row of the users table, to make later sums more accurate",
            wrongIdea: "An estimate has to be exact to be useful.",
          },
        ],
      },
      {
        id: "pet-sitting-entities",
        subskill: "entities-and-api",
        question:
          "Owners post a pet-sitting job, sitters apply, and an owner accepts one sitter. Which list is the core entities?",
        options: [
          {
            correct: false,
            text: "User, database, server",
            wrongIdea: "Names parts of the system, not things in the domain.",
          },
          { correct: true, text: "Owner, sitter, job, application" },
          {
            correct: false,
            text: "Post job, apply, accept",
            wrongIdea: "Names actions, not things.",
          },
          {
            correct: false,
            text: "Owner, sitter, job, application, review, message, payment, badge, referral",
            wrongIdea: "A longer list of requirements is a better answer.",
          },
        ],
      },
      {
        id: "where-the-api-comes-from",
        subskill: "entities-and-api",
        question:
          "A choir library has two requirements: singers can add a score, and anyone can search scores by composer. Its database has the tables `scores`, `composers` and `score_composers`. Which API fits the requirements?",
        options: [
          {
            correct: false,
            text: "`POST /scores`, `POST /composers` and `POST /score-composers`",
            wrongIdea: "An API has a set of endpoints for each database table.",
          },
          {
            correct: false,
            text: "`POST /upload-service` and `GET /search-service`",
            wrongIdea: "An API has an endpoint for each service in the design.",
          },
          {
            correct: false,
            text: "`POST /scores`, `GET /scores/{id}`, `PUT /scores/{id}` and `DELETE /scores/{id}`",
            wrongIdea: "Every resource needs the full set of endpoints, whatever was asked for.",
          },
          { correct: true, text: "`POST /scores` and `GET /scores?composer=holst`" },
        ],
      },
      {
        id: "first-design",
        subskill: "high-level-design",
        question:
          "A parking app's API has three endpoints: find a space, start a session, and pay. What should the candidate draw first?",
        options: [
          {
            correct: false,
            text: "A load balancer, a cache and database replicas, with the three endpoints behind them",
            wrongIdea: "The first design should already be scaled out.",
          },
          {
            correct: true,
            text: "A client, a service and a database that can find a space, before the other two endpoints",
          },
          {
            correct: false,
            text: "A service and a database for each endpoint, with a queue between each pair of services",
            wrongIdea: "Each endpoint needs a service of its own.",
          },
          {
            correct: false,
            text: "The whole payment path, with its retries and refunds, before the other two endpoints",
            wrongIdea: "The hardest part comes first, before there is a design to put it in.",
          },
        ],
      },
      {
        id: "choosing-deep-dives",
        subskill: "deep-dives",
        question:
          "The first design serves every endpoint, and there is time to go deeper on one thing. What should the candidate pick?",
        options: [
          {
            correct: false,
            text: "The component that the most requests pass through",
            wrongIdea:
              "The busiest part is the one most in need of work, whatever the requirements say.",
          },
          {
            correct: false,
            text: "The part of the design that the candidate knows best",
            wrongIdea: "Deep dives are chosen without reference to the requirements.",
          },
          { correct: true, text: "The requirement that the design is furthest from meeting" },
          {
            correct: false,
            text: "The component that has been described in the least detail",
            wrongIdea: "Deep dives are there to cover every component evenly.",
          },
        ],
      },
      {
        id: "note-deep-dive",
        subskill: "deep-dives",
        question:
          'A note-taking app requires that a note is never lost once the user sees "saved", and that a note opens within 1 second. In the first design the service keeps each save in memory, answers "saved", and writes to the database every few seconds. A note opens in 0.2 seconds. Which deep dive comes first?',
        options: [
          {
            correct: false,
            text: "Caching the notes people open most, so that they open sooner",
            wrongIdea: "A requirement that is already met deserves the next deep dive.",
          },
          {
            correct: true,
            text: "Writing each save to the database first, so that a crash loses none",
          },
          {
            correct: false,
            text: "Sharding the notes table, so that more people can save at once",
            wrongIdea: "The first design should already be scaled out.",
          },
          {
            correct: false,
            text: "Keeping each version of a note, so that a save can be undone",
            wrongIdea: "A deep dive is the place to add a feature nobody asked for.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "requirements",
        fields: [
          {
            id: "functional",
            label: "Functional requirements",
            asks: 'The top three, as "users can" statements that say what, not how.',
            subskills: ["functional"],
          },
          {
            id: "out-of-scope",
            label: "Out of scope",
            asks: "What is left out, named.",
            subskills: ["functional"],
          },
          {
            id: "non-functional",
            label: "Non-functional requirements",
            asks: "Each with a number and the reason this system needs it.",
            subskills: ["non-functional"],
          },
          {
            id: "estimates",
            label: "Estimates",
            asks: "Any estimate that would change a decision, or a sentence saying none is needed.",
            subskills: ["estimation"],
          },
        ],
      },
      {
        id: "estimate",
        fields: [
          {
            id: "assumptions",
            label: "Assumptions",
            asks: "The rounded figures used, such as seconds in a day and the size of one item.",
            subskills: ["estimation"],
          },
          {
            id: "arithmetic",
            label: "Arithmetic",
            asks: "Each step of the calculation.",
            subskills: ["estimation"],
          },
          {
            id: "results",
            label: "Results",
            asks: "The rates and sizes, with units, including a peak.",
            subskills: ["estimation"],
          },
          {
            id: "decision",
            label: "Decision",
            asks: "What the numbers change in the design, and what they do not.",
            subskills: ["estimation", "deep-dives"],
          },
        ],
      },
      {
        id: "first-design",
        fields: [
          {
            id: "entities",
            label: "Core entities",
            asks: "The things the system stores, by name.",
            subskills: ["entities-and-api"],
          },
          {
            id: "api",
            label: "API",
            asks: "One line per endpoint: method, path, success status and the requirement it serves.",
            subskills: ["entities-and-api"],
          },
          {
            id: "components",
            label: "Components",
            asks: "Every component of the first design and the calls between them.",
            subskills: ["high-level-design"],
          },
          {
            id: "data-flow",
            label: "Data flow",
            asks: "Numbered steps for each endpoint as it crosses the components.",
            subskills: ["high-level-design"],
          },
        ],
      },
      {
        id: "critique",
        fields: [
          {
            id: "unjustified",
            label: "Unjustified parts",
            asks: "Each part no requirement calls for.",
            subskills: ["high-level-design", "deep-dives"],
          },
          {
            id: "reasons",
            label: "Reasons",
            asks: "For each, the number or requirement that shows it is not needed, and any harm it does.",
            subskills: ["high-level-design", "estimation"],
          },
          {
            id: "keep",
            label: "What stays",
            asks: "The parts that stay, each with the requirement behind it.",
            subskills: ["high-level-design"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "url-shortener-requirements",
        form: "requirements",
        prompt: "Write the requirements for a URL shortener in five minutes.",
        judgeLooksFor: [
          "Three users-can statements with no design in them: create a short link for a long URL, open a short link and land on the long URL, and one more such as a custom alias or an expiry.",
          "Named out-of-scope items, such as accounts or click analytics.",
          "Non-functional requirements with a number and a reason, such as a redirect within about 100 ms because it delays every page it leads to.",
          "An estimate that would change a decision, such as how many redirects there are for each new link, or a sentence saying that none is needed.",
        ],
      },
      {
        id: "posts-a-second",
        form: "estimate",
        prompt:
          "Turn 100 million daily users who each post twice into writes per second and storage per year.",
        judgeLooksFor: [
          "200 million posts a day.",
          "About 2,000 writes a second on average, from 100,000 seconds a day, or about 2,300 with 86,400.",
          "A peak, such as two or three times the average.",
          "A stated size per post, such as 1 KB, giving 200 GB a day and about 73 TB a year.",
          "What the numbers change and what they do not, such as whether one database takes the writes and whether the data outgrows one machine within a year.",
        ],
      },
      {
        id: "paste-sharing",
        form: "first-design",
        prompt:
          "A paste-sharing service has these requirements: users can save a block of text and get a link to it; anyone with the link can read the text; a paste can be set to expire after a chosen time. List the entities, write the API, list the components of a first design with the calls between them, and follow each endpoint across them.",
        judgeLooksFor: [
          "A paste as the core entity, and a user only if the answer adds accounts.",
          "`POST /pastes` returning 201 and `GET /pastes/{code}` returning 200, each with the requirement it serves.",
          "A client, one service and one database, with no cache, queue or shards unless a stated requirement calls for one.",
          "The steps of a save: the service makes a code, stores the text with its expiry under that code, and returns the link.",
          "The steps of a read: the service looks the paste up by its code, checks that it has not expired, and returns the text.",
        ],
      },
      {
        id: "over-built-diagram",
        form: "critique",
        prompt:
          "A team holiday-booking tool has these requirements: staff can request days off; managers can approve or decline; everyone can see the team calendar. The company has 400 staff, and the tool may be down for an hour at a time. The proposed diagram has a client, a load balancer, two app instances, three caches (one each for requests, approvals and calendar reads), and a database split into four shards by staff ID. Name the parts that the requirements do not justify.",
        judgeLooksFor: [
          "All three caches: 400 staff make a tiny read load, and a cache can show an approval that has since changed.",
          "The shards: the data of 400 staff fits on one database, and splitting it by staff ID turns the team calendar into a query across every shard.",
          "The load balancer and the second instance: the tool may be down for an hour, so nothing asks for a spare.",
          "What stays is the client, one app instance and one database, which together serve all three requirements.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Which of your requirements did you leave out, and why those?"',
    '"Which number in your estimate changed a decision, and what was the decision?"',
    '"Point to one part of your diagram and tell me which requirement needs it."',
    '"Why did you pick those deep dives over the others?"',
  ],
} satisfies SubconceptInput;
