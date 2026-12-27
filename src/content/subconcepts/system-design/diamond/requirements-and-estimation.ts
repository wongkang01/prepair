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
const n2: Row = ["N2", "Listing and search stay up when one server fails."];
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
          '"The ferry company says the app must be fast and always up. Turn that into requirements."',
        level4:
          '"Fast becomes: sailing search answers within 500 ms for 99 percent of requests. Always up becomes: search stays available when one server fails, 99.9 percent of minutes in a month. I would add one that only this system has: a seat is never sold twice, because two passengers on one seat is worse than a slow page. And I say which way the trade goes: search may show availability a few seconds old, but the booking itself must be exact. A requirement without a number cannot pick a deep dive, and one that fits every system, such as secure, tells you nothing about this one."',
        belowLevel4:
          'The player writes "scalable, fast, reliable" with no numbers, or numbers copied from a template that do not depend on this system.',
      },
      {
        id: "estimation",
        title: "Estimates that decide",
        statement:
          "Estimate only when the result would change a decision, using rough capacity numbers.",
        opening:
          '"The operator sells about 30,000 tickets a day. What, if anything, would you estimate?"',
        level4:
          '"Bookings are 30,000 over about 100,000 seconds, so roughly 0.3 writes a second, and even ten times that at a summer peak is 3 a second. One relational database takes that with ease, so the write rate decides nothing, and I say that in one sentence. If each booking follows about 20 searches, reads are 6 a second on average, still small. Storage is about 11 GB a year at a kilobyte a booking. So I would not shard and would not cache for load. I would estimate again only if a requirement put a sharp peak on the table, such as a whole season going on sale at once."',
        belowLevel4:
          "The player computes every number in sight without saying what any of them decides, or is out by a factor of ten.",
      },
      {
        id: "entities-and-api",
        title: "Entities, then API",
        statement: "List the core entities, then derive the API from the functional requirements.",
        opening:
          '"List the core entities of the ferry app, then give me the API for its requirements."',
        level4:
          '"Port, sailing, booking and passenger, with the user taken from the token. Search is GET /sailings with from, to and date in the query string. Booking is POST /bookings with the sailing and the passengers in the body and an idempotency key, returning 201. My bookings is GET /bookings, with the user from the token, and cancelling is PATCH /bookings/{id} to status cancelled. Each endpoint traces to one requirement, and no requirement is left without one. I list entities first because the API\'s nouns come from them, and I keep columns out of the list until the design needs them."',
        belowLevel4:
          "The endpoints are verbs, or include endpoints no requirement asked for, or the entity list is a full schema with every column.",
      },
      {
        id: "high-level-design",
        title: "Design per endpoint",
        statement:
          "Describe a design, as a list of components and the calls between them, that serves each endpoint in turn.",
        opening: '"Walk me through your design for booking a seat on a sailing."',
        level4:
          '"The client sends POST /bookings to a load balancer, which passes it to one of two booking service instances, two because search must stay up when a server fails. The service starts a transaction: it checks that the sailing has a free seat, inserts the booking, lowers the free count and commits, so two passengers cannot take the last seat. It calls the payment provider with a timeout and the idempotency key, then returns 201. Search is a separate path: GET /sailings reads sailings by route and date through an index. I draw one endpoint at a time and add a part only when an endpoint needs it, so my first design is a balancer, one service tier and one database. Starting with queues and caches would leave me unable to say what each one is for."',
        belowLevel4:
          "The player draws every box at once, or cannot say which components a given request passes through.",
      },
      {
        id: "deep-dives",
        title: "Deep dives and the clock",
        statement: "Pick deep dives from the non-functional requirements and manage the clock.",
        opening: '"We have 12 minutes left. Where do you go deeper?"',
        level4:
          '"I go back to the non-functional requirements and take the two that are hardest to meet. Never selling a seat twice comes first: I show the transaction or a conditional update, and what happens when two requests race for the last seat. Then search within 500 ms at the summer peak, where an index on route and date is the first answer, before any cache. About seven minutes on the first, four on the second, and one to sum up. I would not spend the time on microservices or a message bus, because no requirement asks for them, and I would ask whether you would rather I took a different one."',
        belowLevel4:
          "The player talks about a favourite technology, or runs out of time before any deep dive.",
      },
    ],
  },

  drills: [
    {
      id: "trim-the-list",
      type: "predict",
      title: "Eight features for a running club",
      subskills: ["functional"],
      prompt: [
        "The interviewer says: design a system like an app for a running club. The core is organisers posting group runs and members finding and joining them.",
        "For each item, say whether it belongs in the top three functional requirements, is out of scope, or is not a functional requirement at all. Write each top-three item as a users-can statement.",
      ],
      table: {
        promptLabel: "Item",
        columns: [
          {
            id: "verdict",
            label: "Verdict",
            marking: "choice",
            options: ["Top three", "Out of scope", "Not a functional requirement"],
          },
          { id: "why", label: "Statement or reason", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Organisers post a run with a meeting point, a start time and a pace.",
            cells: {
              verdict: "Top three",
              why: "Organisers can post a run with a place, a time and a pace. Without it there is nothing to join.",
            },
          },
          {
            prompt: "Members browse the runs coming up.",
            cells: {
              verdict: "Top three",
              why: "Members can see upcoming runs. Finding a run is half of the core the interviewer named.",
            },
          },
          {
            prompt: "Members join a run.",
            cells: {
              verdict: "Top three",
              why: "Members can join a run. It is the other half of the core.",
            },
          },
          {
            prompt: "Members record their route with GPS during the run.",
            cells: {
              verdict: "Out of scope",
              why: "A different product with a stream of positions. Name it and leave it.",
            },
          },
          {
            prompt: "Members chat with the others who joined the same run.",
            cells: {
              verdict: "Out of scope",
              why: "Useful, but live messaging is a design of its own and the core works without it.",
            },
          },
          {
            prompt: "A weekly leaderboard of distance run.",
            cells: {
              verdict: "Out of scope",
              why: "It needs distance data the core never collects.",
            },
          },
          {
            prompt: "Runs are stored in a relational database.",
            cells: {
              verdict: "Not a functional requirement",
              why: "It is a design choice. It belongs in the high-level design, where a requirement can justify it.",
            },
          },
          {
            prompt: "The app is fast and scalable.",
            cells: {
              verdict: "Not a functional requirement",
              why: "It is a quality, not something users do. It becomes a non-functional requirement once it has a number.",
            },
          },
        ],
      },
    },
    {
      id: "make-it-measurable",
      type: "predict",
      title: "Quality words for parcel tracking",
      subskills: ["non-functional"],
      prompt: [
        "A courier company wants a parcel-tracking service. Drivers scan each parcel at every stop, and senders and recipients look a parcel up by its tracking number. On a busy day 2,000,000 parcels are on the move and each is scanned 5 times. Use 100,000 seconds for a day, and assume the busiest hour runs at five times the day's average rate.",
        "For each word the company used, write a requirement with a number that fits this system, and say what it will decide in the design.",
      ],
      table: {
        promptLabel: "The company said",
        columns: [
          { id: "requirement", label: "Requirement", marking: "judged" },
          { id: "decides", label: "What it decides", marking: "judged" },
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
              decides: "At least two stateless instances behind a load balancer.",
            },
          },
        ],
      },
      markingNotes: [
        "Any number that suits parcel tracking passes, and What it decides is marked against the player's number. Only the scans row has one right figure: 100 a second on average and 500 in the busiest hour.",
      ],
    },
    {
      id: "daily-users",
      type: "trace",
      title: "From daily users to requests a second",
      subskills: ["estimation"],
      prompt: [
        "A recipe-sharing site has 20,000,000 daily users. Each user views 10 recipes a day, and one user in 50 posts a recipe each day. A view is one simple read, and a post is one write. A recipe's text and details take 5 KB; photos are stored elsewhere and do not count.",
        "Use 100,000 seconds for a day and 1,000,000 KB for a GB. The busiest hour runs at three times the day's average rate. One database server handles about 5,000 simple reads and 1,000 writes a second, and has 4,000 GB of disk.",
        "Work through the estimate one step at a time, then say whether each result changes the design.",
      ],
      table: {
        promptLabel: "Step",
        columns: [
          { id: "result", label: "Result", marking: "exact" },
          { id: "meaning", label: "What it means", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Recipe views a day",
            cells: { result: "200,000,000", meaning: "Users times views per user." },
            calc: { result: "20_000_000 * 10" },
          },
          {
            prompt: "Views a second, on average",
            cells: { result: "2,000", meaning: "The daily total over about 100,000 seconds." },
            calc: { result: "20_000_000 * 10 / 100_000" },
          },
          {
            prompt: "Views a second in the busiest hour",
            cells: { result: "6,000", meaning: "Three times the average." },
            calc: { result: "20_000_000 * 10 / 100_000 * 3" },
          },
          {
            prompt: "Recipes posted a day",
            cells: { result: "400,000", meaning: "One user in 50." },
            calc: { result: "20_000_000 / 50" },
          },
          {
            prompt: "Recipe writes a second, on average",
            cells: { result: "4", meaning: "Tiny next to the reads." },
            calc: { result: "20_000_000 / 50 / 100_000" },
          },
          {
            prompt: "New recipe text in a year, in GB",
            cells: { result: "730", meaning: "400,000 recipes a day at 5 KB, for 365 days." },
            calc: {
              result: "20_000_000 / 50 * 5 * 365 / 1_000_000",
              meaning: "20_000_000 / 50",
            },
          },
          {
            prompt: "Views for each recipe posted",
            cells: {
              result: "500",
              meaning: "A read-heavy site: reads are the side to design for.",
            },
            accept: { result: ["500:1", "500 to 1"] },
            calc: { result: "200_000_000 / 400_000" },
          },
          {
            prompt: "Does the write rate change the design? Answer yes or no.",
            cells: {
              result: "No",
              meaning:
                "4 writes a second is 0.4 percent of what one server takes. Say so in one sentence and move on.",
            },
            calc: { meaning: ["20_000_000 / 50 / 100_000", "4 / 1_000 * 100"] },
          },
          {
            prompt: "Does the read rate change the design? Answer yes or no.",
            cells: {
              result: "Yes",
              meaning:
                "6,000 reads a second at peak is 1,000 more than one server handles, so reads need help. Which help is a deep dive.",
            },
            calc: { meaning: ["20_000_000 * 10 / 100_000 * 3", "6_000 - 5_000"] },
          },
          {
            prompt: "Does storage change the design? Answer yes or no.",
            cells: {
              result: "No",
              meaning: "730 GB a year fills 4,000 GB in more than 5 years.",
            },
            calc: { meaning: ["20_000_000 / 50 * 5 * 365 / 1_000_000", "4_000 // 730"] },
          },
        ],
      },
    },
    {
      id: "request-paths",
      type: "trace",
      title: "Seven calls across a noticeboard design",
      subskills: ["high-level-design", "entities-and-api"],
      prompt: [
        "A community noticeboard has this first design. The client calls a load balancer, which sends each request to one of two instances of the notice service. The service checks the caller's token itself, and every endpoint needs a token. It reads and writes one relational database with two tables: `notices` (id, author, area, title, body, created_at), indexed on (area, created_at), and `replies` (id, notice_id, author, body, created_at), indexed on (notice_id, created_at). Only a notice's author may delete it.",
        "Notice 88 exists and was posted by member 4. Each call carries a valid token for member 4 unless the row says otherwise.",
        "For each call give the path it takes, the work the database does, and the status code.",
      ],
      table: {
        promptLabel: "Call",
        columns: [
          { id: "path", label: "Path", marking: "judged" },
          { id: "database", label: "Database work", marking: "judged" },
          { id: "status", label: "Status", marking: "exact" },
        ],
        rows: [
          {
            prompt: "`POST /notices` with an area, a title and a body",
            cells: {
              path: "Client, load balancer, one notice instance, database, and back the same way.",
              database: "One insert into `notices`, which also adds an entry to its index.",
              status: "201",
            },
          },
          {
            prompt: "`GET /notices?area=riverside`",
            cells: {
              path: "Client, load balancer, either instance, database, and back.",
              database:
                "A range read on the (area, created_at) index, newest first, stopping after one page.",
              status: "200",
            },
          },
          {
            prompt: "`GET /notices/88`",
            cells: {
              path: "Client, load balancer, either instance, database, and back.",
              database: "One read by primary key.",
              status: "200",
            },
          },
          {
            prompt: "`POST /notices/88/replies` with a body",
            cells: {
              path: "Client, load balancer, either instance, database, and back.",
              database: "A read to check notice 88 exists, then one insert into `replies`.",
              status: "201",
            },
          },
          {
            prompt: "`GET /notices/88/replies`",
            cells: {
              path: "Client, load balancer, either instance, database, and back.",
              database: "A range read on the (notice_id, created_at) index.",
              status: "200",
            },
          },
          {
            prompt: "`GET /notices/88` with no token",
            cells: {
              path: "Client, load balancer, an instance, which refuses it. The database is never reached.",
              database: "None.",
              status: "401",
            },
          },
          {
            prompt: "`DELETE /notices/88` with a valid token for member 9",
            cells: {
              path: "Client, load balancer, an instance, database, and back.",
              database:
                "A read of notice 88 to learn its author. Member 9 is not the author, so nothing is deleted.",
              status: "403",
            },
          },
        ],
      },
    },
    {
      id: "unserved-requirement",
      type: "predict",
      title: "The requirement a diagram misses",
      subskills: ["high-level-design", "functional", "non-functional"],
      prompt: [
        "Each row gives a short requirement list and a first diagram.",
        "Say which requirement the diagram cannot serve, if any, why, and the smallest change that serves it.",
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
              "A photo club gallery. R1: members can list a member's albums. R2: the gallery stays up when one server fails. R3: members can add a caption to a photo. Diagram: client, one gallery server, database.",
            cells: {
              missed: "R2",
              why: "One server is a single point of failure.",
              change:
                "A second instance behind a load balancer, with nothing kept in either instance's memory.",
            },
          },
          {
            prompt:
              "An expenses tool. R1: staff can submit an expense. R2: managers can approve or reject it. R3: finance can see each team's total for a month. Diagram: client, load balancer, two expense service instances, one relational database with an `expenses` table (id, person, team, amount, status, month).",
            cells: {
              missed: "None",
              why: "Every requirement has a path. The team totals are one grouped query on `expenses`.",
              change: "Nothing. Adding parts here would be parts no requirement asks for.",
            },
          },
        ],
      },
    },
    {
      id: "unjustified-parts",
      type: "predict",
      title: "Parts no requirement asks for",
      subskills: ["high-level-design", "deep-dives"],
      prompt: [
        "A squash club's booking app has these requirements. R1: members can renew their membership online. R2: members can book a court for a slot. R3: staff can see today's bookings. N1: a court slot is never booked twice. N2: the app stays up when one server fails. The club has 3,000 members and takes about 2,000 bookings a week.",
        "The proposed first diagram has the parts below. A cache keeps copies of recent reads in memory. A shard is one of several databases that each hold part of the data. A queue holds work to be done later. A CDN serves files from servers near the user.",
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
            prompt: "One relational database with a unique constraint on (court, slot)",
            cells: {
              verdict: "Justified",
              reason: "R2 and N1: the constraint refuses a second booking of the same slot.",
            },
          },
          {
            prompt: "A call to a payment provider",
            cells: { verdict: "Justified", reason: "R1: renewing online means taking payment." },
          },
          {
            prompt: "A cache in front of the database",
            cells: {
              verdict: "Not justified",
              reason:
                "A few thousand bookings a week is a light load for one database, and no requirement mentions read speed.",
            },
          },
          {
            prompt: "Four database shards split by member",
            cells: {
              verdict: "Not justified",
              reason:
                "3,000 members' data fits on one machine many times over. Splitting would also put the bookings for one court on different shards, which makes N1 harder to keep.",
            },
          },
          {
            prompt: "A queue between the club service and the database",
            cells: {
              verdict: "Not justified",
              reason:
                "Nothing is slow or bursty, and a member booking a court wants the answer now, not later.",
            },
          },
          {
            prompt: "A CDN for the club's pages",
            cells: {
              verdict: "Not justified",
              reason: "No requirement mentions members far away or heavy traffic to static files.",
            },
          },
        ],
      },
    },
    {
      id: "clock",
      type: "predict",
      title: "Five plans for one interview",
      subskills: ["deep-dives"],
      prompt: [
        "The interview lasts 45 minutes. The first 5 go on introductions and the last 5 on your questions, so 35 are yours.",
        "Each plan gives the minutes it spends on each step before the deep dives. Give the minutes left for deep dives and say what goes wrong, if anything.",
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
            cells: { left: "13", verdict: "Nothing: room for two deep dives." },
            calc: { left: "35 - (5 + 2 + 5 + 10)" },
          },
          {
            prompt: "Requirements 10, estimation 8, core entities 2, API 5, high-level design 10.",
            cells: {
              left: "0",
              verdict:
                "No deep dive at all. Eight minutes of arithmetic that changed nothing ate the time the requirements were meant to earn.",
            },
            calc: { left: "35 - (10 + 8 + 2 + 5 + 10)" },
          },
          {
            prompt:
              "Requirements 4, core entities 1, API 3, high-level design 22, drawing caches, queues and shards from the start.",
            cells: {
              left: "5",
              verdict:
                "The design ate the time, and the parts it added are ones no requirement asked for. A design built per endpoint takes about ten.",
            },
            calc: { left: "35 - (4 + 1 + 3 + 22)" },
          },
          {
            prompt: "Requirements 5, estimation 2, core entities 2, API 4, high-level design 8.",
            cells: {
              left: "14",
              verdict: "Nothing: a short estimate is fine when it decides something.",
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
        "Design a system like a poll app for teams at work. Anyone on a team can create a poll with up to ten options and share it in the team's chat. Team members vote and see the results. A company has up to 5,000 staff, and a busy poll gets a few hundred votes in an hour.",
        "Write the requirements, any estimate worth making, the core entities, the API, and the components of a first design, with the calls behind a vote.",
      ],
      answer: {
        promptLabel: "Part",
        columns: [
          { id: "answer", label: "Answer", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Functional requirement 1",
            cells: {
              answer: "Users can create a poll with a question and up to ten options.",
              why: "Without it there is nothing to vote on.",
            },
          },
          {
            prompt: "Functional requirement 2",
            cells: { answer: "Users can vote on a poll.", why: "The point of the product." },
          },
          {
            prompt: "Functional requirement 3",
            cells: {
              answer: "Users can see a poll's results.",
              why: "Voting without results is half a product.",
            },
          },
          {
            prompt: "Out of scope",
            cells: {
              answer:
                "Polls open outside the company, comments, scheduled polls, exporting results.",
              why: "Named so the interviewer can object; none is in the core.",
            },
          },
          {
            prompt: "Non-functional requirement 1",
            cells: {
              answer: "A person's vote counts at most once per poll, even when the client retries.",
              why: "Specific to a poll: a double vote changes the result.",
            },
          },
          {
            prompt: "Non-functional requirement 2",
            cells: {
              answer: "A vote shows in the results within 2 seconds of being cast.",
              why: "Teams watch results come in during a meeting, but seconds are fine.",
            },
          },
          {
            prompt: "Estimate",
            cells: {
              answer: "One sentence: a few hundred votes an hour is well under one a second.",
              why: "It shows one database is plenty, and nothing more needs working out.",
            },
          },
          {
            prompt: "Core entities",
            cells: {
              answer: "Poll, option, vote, and the user, who comes from the token.",
              why: "The nouns in the functional requirements.",
            },
          },
          {
            prompt: "API",
            cells: {
              answer:
                "`POST /polls`, 201. `PUT /polls/{pollId}/votes/me` with the option in the body, 200. `GET /polls/{pollId}/results`, 200.",
              why: "One endpoint per functional requirement. The `PUT` names the caller's one vote, so a retry changes nothing.",
            },
          },
          {
            prompt: "Components",
            cells: {
              answer:
                "Client, one poll service, one relational database with `polls`, `options` and `votes`, where `votes` has a unique key on (poll, user).",
              why: "Each endpoint needs only these. The unique key enforces one vote per person.",
            },
          },
          {
            prompt: "Calls behind a vote",
            cells: {
              answer:
                "1. The client sends the `PUT` to the poll service. 2. The service takes the user from the token and checks they belong to the poll's team. 3. It inserts or replaces the vote row for (poll, user). 4. It returns 200. Results are a count of votes per option for the poll.",
              why: "Walks the endpoint across every component it touches.",
            },
          },
        ],
      },
      markingNotes: [
        "The three functional requirements may come in any order, and so may the two non-functional ones. Any delay up to about 10 seconds is accepted.",
        "`POST /polls/{pollId}/votes` is accepted when the player says that a unique key on (poll, user) makes a repeat fail safely and what the repeat returns.",
        "A cache, a queue, a WebSocket or shards in the first design are marked down unless the player ties each one to a stated requirement.",
        "More than three functional requirements, or quality words without numbers, do not pass subskills 1 and 2.",
        "A page of arithmetic about vote rates does not pass subskill 3: the estimate is worth one sentence here.",
      ],
    },
    {
      id: "api-from-requirements",
      type: "implement",
      title: "An API from three requirements",
      subskills: ["entities-and-api"],
      prompt: [
        "A neighbourhood tool library has three functional requirements. F1: members can list a tool they will lend. F2: members can browse available tools by category. F3: members can ask to borrow a tool for a range of dates, and the owner accepts or declines.",
        "The calling member comes from the token. List the core entities, then write one endpoint per need, and say which requirement each serves.",
      ],
      answer: {
        promptLabel: "Need",
        columns: [
          { id: "answer", label: "Answer", marking: "judged" },
          { id: "serves", label: "Serves", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Core entities",
            cells: {
              answer: "Member, tool, and borrow request with its dates and status.",
              serves:
                "The nouns in F1 to F3. Category is a field of a tool unless categories carry their own data.",
            },
          },
          {
            prompt: "List a tool",
            cells: { answer: "`POST /tools`, 201, with the owner from the token.", serves: "F1" },
          },
          {
            prompt: "Browse by category",
            cells: { answer: "`GET /tools?category=garden`, 200.", serves: "F2" },
          },
          {
            prompt: "Ask to borrow",
            cells: {
              answer: "`POST /borrow-requests` with the tool and the dates in the body, 201.",
              serves: "F3",
            },
          },
          {
            prompt: "Accept or decline",
            cells: {
              answer:
                '`PATCH /borrow-requests/{requestId}` with `{"status": "accepted"}` or `"declined"`, 200. 403 when the caller does not own the tool; 409 when the dates clash with an accepted request.',
              serves: "F3",
            },
          },
          {
            prompt: "Sign-up, ratings, messages",
            cells: {
              answer: "No endpoint.",
              serves:
                "No requirement asks for them, and identity arrives in the token from outside this API.",
            },
          },
        ],
      },
      markingNotes: [
        "`POST /tools/{toolId}/borrow-requests` is accepted for asking to borrow.",
        "Endpoints named after verbs, such as `POST /acceptRequest`, fail the row.",
        "An endpoint with no requirement behind it, such as `GET /members/{id}/ratings`, is marked down for subskill 4.",
      ],
    },
    {
      id: "interviewer-lines",
      type: "trigger",
      title: "Eight things an interviewer says",
      subskills: ["functional", "non-functional", "estimation", "high-level-design"],
      prompt: [
        "Each line is shown without a label.",
        "Say what you do next, or name the building block it calls for, and the words that decided it.",
      ],
      statements: [
        {
          text: "Design a system like a shared family calendar. It should be fast.",
          answer: 'Start with requirements, and turn "fast" into a number',
          subconcept: "system-design.delivery-framework.requirements-and-estimation",
          why: '"Design a system like" opens the framework at requirements. "Fast" is a wish until it reads like "a new event shows on the family\'s other phones within 5 seconds".',
        },
        {
          text: "How many users will it have? Loads. It is going to be huge.",
          answer: "Agree a number, then estimate only what could change a decision",
          subconcept: "system-design.delivery-framework.requirements-and-estimation",
          why: '"How many users" asks for scale. Pin a figure with the interviewer and work out only the rate that decides the design.',
        },
        {
          text: "What should it do? Everything a calendar does, really.",
          answer: 'Pick the top three "users can" statements and name what is out of scope',
          subconcept: "system-design.delivery-framework.requirements-and-estimation",
          why: '"What should it do" asks for functional requirements, and "everything" is the cue to cut.',
        },
        {
          text: "Give me the high-level design, and make it scalable.",
          answer:
            'Draw the simplest design that serves each endpoint, and ask what "scalable" means in numbers',
          subconcept: "system-design.delivery-framework.requirements-and-estimation",
          why: '"Give me the high-level design" means components and calls per endpoint; "scalable" is not yet a requirement.',
        },
        {
          text: "Walk me through a request: what happens when I add an event for my son?",
          answer: "Follow `POST /events` across each component in order",
          subconcept: "system-design.delivery-framework.requirements-and-estimation",
          why: '"Walk me through a request" asks for one call, hop by hop.',
        },
        {
          text: "Sending reminder emails takes too long to do in the request: adding an event hangs for four seconds.",
          answer: "A queue, with the email sent in the background",
          subconcept: "system-design.building-blocks.queues-and-streams",
          why: '"Takes too long to do in the request" means the work leaves the request, which SD-D3.2 covers.',
        },
        {
          text: "The calendar is read-heavy: each family opens it dozens of times a day and adds an event twice a week.",
          answer: "A cache in front of the reads, once a number says one is needed",
          subconcept: "system-design.core-concepts.caching",
          why: '"Read-heavy" points at a cache, which SD-D2.1 covers.',
        },
        {
          text: "The calendar must stay up during a failure of the machine that holds its data.",
          answer: "A replica of the database that can take over",
          subconcept: "system-design.core-concepts.replication-and-cap",
          why: '"Must stay up during a failure" of the data machine means a second copy, which SD-D2.2 covers.',
        },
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
            caption: "A new non-functional requirement: survive one server failing.",
            ask: {
              kind: "value",
              prompt: "Which part of the diagram does N2 rule out?",
              answer: "A single swap service, which is a single point of failure.",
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
          "An interviewer asks for the requirements of a bike-hire app. Which answer is best?",
        options: [
          {
            correct: false,
            text: "Twelve features, from ride history to referral codes, so that nothing is missed.",
            wrongIdea: "A longer list of requirements is a better answer.",
          },
          {
            correct: true,
            text: "Users can find a bike at a dock, unlock it, and end the ride and pay. Repairs and promotions are out of scope.",
          },
          {
            correct: false,
            text: "The system is scalable, fast and secure.",
            wrongIdea: '"Scalable" and "fast" are requirements.',
          },
          {
            correct: false,
            text: "Rides go in a relational database, with one service per city.",
            wrongIdea: "A design choice is a requirement.",
          },
        ],
      },
      {
        id: "why-out-of-scope",
        subskill: "functional",
        question: "Why say out loud what is out of scope?",
        options: [
          {
            correct: false,
            text: "To show breadth: the more features named, the stronger the answer.",
            wrongIdea: "A longer list of requirements is a better answer.",
          },
          {
            correct: true,
            text: "It agrees the boundary with the interviewer, so the time goes on the core and nothing is missed by surprise.",
          },
          {
            correct: false,
            text: "So that every out-of-scope item can get a simpler endpoint later in the interview.",
            wrongIdea: "A longer list of requirements is a better answer.",
          },
          {
            correct: false,
            text: "It is not needed: a good answer covers every feature anyway.",
            wrongIdea: "A longer list of requirements is a better answer.",
          },
        ],
      },
      {
        id: "food-order-nfr",
        subskill: "non-functional",
        question:
          "Which non-functional requirement for a food-ordering app is precise enough to test a design against?",
        options: [
          {
            correct: false,
            text: "The system is scalable.",
            wrongIdea: '"Scalable" and "fast" are requirements.',
          },
          {
            correct: true,
            text: "An order reaches the restaurant's screen within 6 seconds for 95 percent of orders.",
          },
          {
            correct: false,
            text: "The app is fast.",
            wrongIdea: '"Scalable" and "fast" are requirements.',
          },
          {
            correct: false,
            text: "Users can track their order.",
            wrongIdea: "Something users can do is a functional requirement.",
          },
        ],
      },
      {
        id: "same-nfrs-everywhere",
        subskill: "non-functional",
        question:
          'A candidate writes "highly available and low latency" as the requirements of every design. What is wrong?',
        options: [
          {
            correct: false,
            text: "Nothing: these are the standard requirements.",
            wrongIdea: '"Scalable" and "fast" are requirements.',
          },
          {
            correct: true,
            text: "Neither has a number or a reason particular to the system, so neither can drive a decision.",
          },
          {
            correct: false,
            text: "The list is too short: secure, robust and elastic belong there too.",
            wrongIdea: "A longer list of requirements is a better answer.",
          },
          {
            correct: false,
            text: "Availability need not be stated, because the first design already runs on many replicas.",
            wrongIdea: "The first design should already be scaled out.",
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
        question: "When is an estimate worth making in the interview?",
        options: [
          {
            correct: true,
            text: "When its result could change a decision, such as whether one database can take the writes.",
          },
          {
            correct: false,
            text: "Always, for every number available: more estimates show more rigour.",
            wrongIdea: "Every estimate is worth making, whether or not it changes a decision.",
          },
          {
            correct: false,
            text: "Never: the first design should be scaled out anyway, so the numbers do not matter.",
            wrongIdea: "The first design should already be scaled out.",
          },
          {
            correct: false,
            text: "Only at the end, to show the design was big enough.",
            wrongIdea: "Estimates decorate a finished design instead of shaping it.",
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
        question: "Where should the endpoints of the API come from?",
        options: [
          {
            correct: false,
            text: "From the database tables, one set of endpoints per table.",
            wrongIdea: "Exposes the storage instead of what users need.",
          },
          {
            correct: false,
            text: "From the components of the design, one endpoint per service.",
            wrongIdea: "Puts the design before the API.",
          },
          {
            correct: true,
            text: "From the functional requirements, with the core entities as the nouns.",
          },
          {
            correct: false,
            text: "As many endpoints as possible, so that the API is complete.",
            wrongIdea: "A longer list of requirements is a better answer.",
          },
        ],
      },
      {
        id: "first-design",
        subskill: "high-level-design",
        question: "What should the first high-level design look like?",
        options: [
          {
            correct: false,
            text: "The final design, with caches, queues and shards from the start.",
            wrongIdea: "The first design should already be scaled out.",
          },
          {
            correct: true,
            text: "The fewest components that serve each endpoint, drawn one endpoint at a time.",
          },
          {
            correct: false,
            text: "Every component the candidate knows, to show breadth.",
            wrongIdea: "The first design should already be scaled out.",
          },
          {
            correct: false,
            text: "The parts the candidate wants to discuss in the deep dives, drawn before the API.",
            wrongIdea: "Deep dives are chosen without reference to the requirements.",
          },
        ],
      },
      {
        id: "walk-through",
        subskill: "high-level-design",
        question:
          "A design shows a client, a load balancer, an order service and a database. Which answer walks through `GET /orders/{orderId}`?",
        options: [
          {
            correct: true,
            text: "The balancer picks an instance; the service checks the token, reads the order by primary key, checks the caller owns it, and returns 200.",
          },
          {
            correct: false,
            text: "The system uses microservices and a message bus so that it scales.",
            wrongIdea: "The first design should already be scaled out.",
          },
          {
            correct: false,
            text: "The read is fast and highly available.",
            wrongIdea: '"Scalable" and "fast" are requirements.',
          },
          {
            correct: false,
            text: "There is an orders table in the database.",
            wrongIdea: "Names a part without following the call.",
          },
        ],
      },
      {
        id: "choosing-deep-dives",
        subskill: "deep-dives",
        question: "Near the end of the interview, how should the deep dives be chosen?",
        options: [
          {
            correct: false,
            text: "Talk about the technology the candidate knows best.",
            wrongIdea: "Deep dives are chosen without reference to the requirements.",
          },
          {
            correct: true,
            text: "Take the non-functional requirements that are hardest to meet and go deeper on those.",
          },
          {
            correct: false,
            text: "Add sharding and caching, since every system needs them in the end.",
            wrongIdea: "The first design should already be scaled out.",
          },
          {
            correct: false,
            text: "Touch every component for a minute each.",
            wrongIdea: "Deep dives are chosen without reference to the requirements.",
          },
        ],
      },
      {
        id: "note-deep-dive",
        subskill: "deep-dives",
        question:
          'A note-taking app\'s requirements say a note is never lost once the user sees "saved", and a note opens within 1 second. Which deep dive fits best?',
        options: [
          {
            correct: false,
            text: "Which programming language the service is written in",
            wrongIdea: "Deep dives are chosen without reference to the requirements.",
          },
          { correct: true, text: 'How a save is made durable before "saved" is shown' },
          {
            correct: false,
            text: "Splitting the service into microservices",
            wrongIdea: "Deep dives are chosen without reference to the requirements.",
          },
          {
            correct: false,
            text: "Sharding the notes table on day one",
            wrongIdea: "The first design should already be scaled out.",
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
            asks: 'The top three, as "users can" statements.',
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
          "Three users-can statements: create a short link for a long URL, open a short link and land on the long URL, and one more such as a custom alias or an expiry.",
          "Named out-of-scope items, such as accounts or click analytics.",
          "Non-functional requirements with numbers: a redirect within about 100 ms, redirects that stay up, and short codes that never collide.",
          "Reads far outnumber writes, stated as a ratio and kept as the reason for a later deep dive.",
          "No design inside the requirements.",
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
          "A decision drawn from the numbers, such as whether one database takes the writes and whether the data outgrows one machine within a year.",
        ],
      },
      {
        id: "paste-sharing",
        form: "first-design",
        prompt:
          "A paste-sharing service has these requirements: users can save a block of text and get a link to it; anyone with the link can read the text; a paste can be set to expire after a chosen time. List the entities, write the API, and list the components of a first design with the calls between them.",
        judgeLooksFor: [
          "A paste as the core entity, with its code, text, creation time and expiry; a user only if the player adds accounts.",
          "`POST /pastes` returning 201 with the code or link, and `GET /pastes/{code}` returning 200, or 404 or 410 once it has expired.",
          "A client, one service and one database keyed by the paste's code.",
          "Expiry checked on read, with old pastes removed later by a job.",
          "No cache, queue or shards unless a stated requirement calls for one.",
        ],
      },
      {
        id: "over-built-diagram",
        form: "critique",
        prompt:
          "A team holiday-booking tool has these requirements: staff can request days off, managers can approve or decline, everyone can see the team calendar; the company has 400 staff; the tool stays up when one server fails. The proposed diagram has a client, a load balancer, two app instances, three caches (one each for requests, approvals and calendar reads), and a database split into four shards by staff ID. Name the parts that the requirements do not justify.",
        judgeLooksFor: [
          "All three caches: 400 staff make a tiny read load, and caches add staleness to approvals.",
          "The shards: the data of 400 staff fits on one database, and sharding by staff ID turns the team calendar into a query across every shard.",
          "The load balancer and two instances stay, justified by the failure requirement.",
          "A first design of one service tier and one database, with each part tied to a requirement.",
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
