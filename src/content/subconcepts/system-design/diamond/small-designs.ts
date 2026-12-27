// SD-D4.4 Small Designs, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Hop = { from: string; to: string; text: string; lost?: boolean };
type Row = (string | number)[];
type Var = { name: string; value: string | number };

// Preset A: a short-link service. Code b8Rw is read twice: a cache miss, then a hit.

function links(opts: {
  cached: Row[];
  hits: number;
  misses: number;
  dbReads: number;
  cacheDown?: boolean;
  request: Hop | null;
}) {
  return {
    type: "system" as const,
    components: [
      { id: "reader1", label: "Reader 1", kind: "client" as const },
      { id: "reader2", label: "Reader 2", kind: "client" as const },
      { id: "api", label: "Redirect service", kind: "service" as const },
      {
        id: "cache",
        label: "Cache",
        kind: "cache" as const,
        status: opts.cacheDown ? ("down" as const) : ("up" as const),
        data: [
          {
            kind: "table" as const,
            name: "entries",
            columns: ["code", "target", "expires in"],
            rows: opts.cached,
          },
        ],
        counters: [
          { name: "hits", value: opts.hits },
          { name: "misses", value: opts.misses },
        ],
      },
      {
        id: "db",
        label: "Database",
        kind: "store" as const,
        data: [
          {
            kind: "table" as const,
            name: "links",
            columns: ["code", "target"],
            rows: [["b8Rw", "https://example.org/spring-programme"]],
          },
        ],
        counters: [{ name: "reads", value: opts.dbReads }],
      },
    ],
    links: [
      { from: "reader1", to: "api" },
      { from: "reader2", to: "api" },
      { from: "api", to: "cache" },
      { from: "api", to: "db" },
    ],
    request: opts.request,
  };
}

const b8Rw: Row = ["b8Rw", "https://example.org/spring-programme", "24 hours"];

// Preset B: a file storage service. A 12 MB file goes up in three 4 MB chunks. The store reports
// each chunk that arrives, and the service tracks it, so a failed one can be sent again on its own.

// `file` is the file row's status, or null before the row is inserted.
function drive(opts: { chunks: Row[]; stored: Row[]; file: string | null; request: Hop | null }) {
  return {
    type: "system" as const,
    components: [
      { id: "laptop", label: "Designer's laptop", kind: "client" as const },
      { id: "api", label: "File service", kind: "service" as const },
      {
        id: "db",
        label: "Database",
        kind: "store" as const,
        data: [
          {
            kind: "table" as const,
            name: "files",
            columns: ["id", "name", "status"],
            rows: opts.file === null ? [] : [[55, "plan.pdf", opts.file]],
          },
          {
            kind: "table" as const,
            name: "chunks of file 55",
            columns: ["chunk", "status"],
            rows: opts.chunks,
          },
        ],
      },
      {
        id: "bucket",
        label: "Object store",
        kind: "store" as const,
        data: [
          { kind: "table" as const, name: "objects", columns: ["key", "size"], rows: opts.stored },
        ],
      },
    ],
    links: [
      { from: "laptop", to: "api" },
      { from: "api", to: "db" },
      { from: "laptop", to: "bucket" },
      { from: "bucket", to: "api" },
    ],
    request: opts.request,
  };
}

const chunkRows = (states: string[]): Row[] => states.map((s, i) => [i + 1, s]);
const piece = (n: number): Row => [`files/55/chunk-${n}`, "4 MB"];

// Preset C: two buyers, Cleo and Dev, want the last signed copy of a book.

function lastCopy(opts: {
  stock: number;
  orders: Row[];
  apiNote: Var[];
  request: Hop | null;
  highlightStock?: boolean;
}) {
  return {
    type: "system" as const,
    components: [
      { id: "cleo", label: "Cleo", kind: "client" as const },
      { id: "dev", label: "Dev", kind: "client" as const },
      { id: "api", label: "Order service", kind: "service" as const, counters: opts.apiNote },
      {
        id: "db",
        label: "Database",
        kind: "store" as const,
        data: [
          {
            kind: "table" as const,
            name: "stock",
            columns: ["item", "left"],
            rows: [["signed copy", opts.stock]],
            highlight: opts.highlightStock ? [0] : [],
          },
          { kind: "table" as const, name: "orders", columns: ["buyer", "item"], rows: opts.orders },
        ],
      },
    ],
    links: [
      { from: "cleo", to: "api" },
      { from: "dev", to: "api" },
      { from: "api", to: "db" },
    ],
    request: opts.request,
  };
}

const read = (cleo: string, dev: string): Var[] => [
  { name: "Cleo read", value: cleo },
  { name: "Dev read", value: dev },
];

export default {
  id: "system-design.small-designs.small-designs",
  code: "SD-D4.4",
  track: "system-design",
  tier: "diamond",
  subtier: 3,
  pattern: "Small Designs",
  name: "Small Designs",
  summary:
    "Run the delivery framework end to end on a small product: find its one hard part, justify every building block from a requirement, make the common read fast, keep large files off the servers, and guard the one write that must be consistent.",
  buildsOn: [
    "system-design.delivery-framework.requirements-and-estimation",
    "system-design.core-concepts.caching",
    "system-design.building-blocks.blob-storage-and-cdn",
  ],
  followedBy: [],

  triggers: [
    "design a URL shortener",
    "design a file storage service",
    "design a local delivery service",
    "far more reads than writes",
    "must not sell the last item twice",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A small design runs the whole framework in one sitting: requirements, entities, API, a high-level design, then deep dives. Plan the clock before you start, and keep the largest share for the design and the deep dives, because that is where a small product is won or lost.",
      },
      {
        kind: "text",
        text: "Each product has one hard part, and the deep dive belongs there. For a flight-status board, storing flights is easy; telling thousands of watchers about a delay within seconds is the part worth the time.",
      },
      {
        kind: "text",
        text: "Every box in the diagram needs a requirement behind it. A queue, a cache or a shard that nothing asks for costs minutes and invites questions you cannot answer.",
      },
      {
        kind: "text",
        text: "Most small products read far more than they write. Make the common read a lookup by key, answered from a cache or an edge where it can be, and send writes to the database that owns the truth. Decide for each read how stale it may be.",
      },
      {
        kind: "text",
        text: "Large files follow the object-storage pattern of the building blocks. Anything sold in limited numbers needs its write guarded; how is left for the drills.",
      },
    ],
    links: [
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
        id: "framework-in-time",
        title: "Framework on the clock",
        statement:
          "Run the delivery framework from requirements to deep dives inside the time limit.",
        opening:
          '"You have 35 minutes to design a room-booking system for a community centre. Tell me how you will spend them, then start."',
        level4:
          '"About 4 minutes on requirements: members can search free rooms, book one, and cancel, with recurring bookings out of scope, and a non-functional need that a room is never booked twice. 2 minutes on entities: member, room, booking. 4 on the API, one endpoint per requirement. 12 on a high-level design that serves each endpoint in turn, and 10 on deep dives, with 3 to spare. The deep dive goes to the double-booking rule, because that is the hard part here, not search over a few dozen rooms. I keep an eye on the clock: if requirements run past 5 minutes I state the rest as out of scope and move on. The alternative, a long requirements list and a rushed design, scores worse even when every requirement is right."',
        belowLevel4:
          "The player spends half the time on requirements or the API and never reaches a deep dive.",
      },
      {
        id: "hard-part",
        title: "The hard part",
        statement: "Name the one hard part of the product and spend the deep dive on it.",
        opening:
          '"Design a service that texts every patient of a dental chain the day before their appointment. What is the hard part?"',
        level4:
          '"Storing appointments is easy. The hard part is sending each reminder once, at the right time, when there may be a hundred thousand due in the same hour: a scheduler that finds due reminders, a queue that spreads the sending over workers, and a sent marker keyed by appointment so a retry or a crash does not text a patient twice. That is where I would spend the deep dive. A cancelled or moved appointment is the edge case: the job checks the appointment again just before sending. The alternative of a cron job that loops over every appointment and sends in one process is simple, but it is slow at the peak and cannot tell after a crash who was already texted."',
        belowLevel4:
          "The player spreads the deep dive evenly over every component, or picks a part that any design would do the same way.",
      },
      {
        id: "justified-blocks",
        title: "Justified blocks",
        statement:
          "Choose each building block from a stated requirement, and leave out the ones that no requirement calls for.",
        opening:
          '"Here is a design for a school\'s lost-property board, with a cache, a queue, a CDN and three database shards. Which do you keep?"',
        level4:
          '"I ask what the requirements say. A school has perhaps 1,500 people and a few dozen items a week, so reads are a few a minute and the data fits in one small database many times over. Nothing calls for the shards or the cache. Photos of items justify an object store, but the users are in one building, so a CDN adds nothing. A queue would only make sense for slow work, such as resizing photos, and at this rate that can happen in the request. So the design is one service, one database and an object store. The edge case is growth: if the board became a product for a thousand schools, the numbers change and I would revisit, but I would not build for it now."',
        belowLevel4:
          "The player keeps every block because it might be needed later, or cannot name the requirement behind each one.",
      },
      {
        id: "fast-reads",
        title: "Fast common read",
        statement: "Make the common read path fast with a key lookup, a cache and a CDN.",
        opening:
          '"A link-in-bio page gets 40,000 views a second and changes about once a day. Make the read fast."',
        level4:
          '"The read is a lookup by the page\'s handle, so the database answers it by primary key. In front of that I put a cache: with a hit rate of 99 percent the database sees about 400 reads a second instead of 40,000. Because the page changes once a day and is the same for every visitor, I can also cache the rendered page at the CDN for a minute or so, so most views never reach my servers at all. When the owner edits the page, the write goes to the database and deletes the cache entry, and the CDN copy is gone within a minute. The edge case is a cache outage: 40,000 reads a second would hit a database sized for 400, so I keep replicas or a fallback that sheds load. The alternative, every view reading the database, works only at a hundredth of this traffic."',
        belowLevel4:
          "The player sends every read to the database, or adds a cache without saying what happens on a write or when it fails.",
      },
      {
        id: "large-files",
        title: "Large files",
        statement:
          "Keep large files out of the application servers with object storage, presigned URLs and chunked uploads.",
        opening: '"Design how a vet\'s tablet stores ultrasound videos of up to 3 GB."',
        level4:
          "\"The tablet asks the API to start an upload. The API creates a pending row and a multipart upload, and returns a signed URL per part. With 25 MB parts a 3 GB video is about 120 parts, sent a few at a time straight to the object store. If the clinic's Wi-Fi drops, the tablet asks which parts arrived and sends only the rest. When it completes, the store's event marks the row ready. The API servers handle a few small requests per video and never the bytes, so a deploy does not cut off a 3 GB upload, and the fleet is sized for requests, not bandwidth. Vets watch through short-lived signed URLs, since the videos are medical records. Streaming the video through the API is the alternative I reject: each upload would hold a server for minutes.\"",
        belowLevel4:
          "The player sends the file to the API, or restarts a failed upload from the beginning.",
      },
      {
        id: "read-vs-write",
        title: "Stale reads, firm writes",
        statement:
          "Separate the read path that can be stale from the write path that must be consistent.",
        opening:
          '"In a sleeper-train booking app, which reads can be stale, and which must not be?"',
        level4:
          '"Routes, timetables and the berth map while browsing can be a few seconds or minutes old, so they come from a cache or a replica. The write that books a berth must be consistent: it runs on the primary database as a conditional update that succeeds only if the berth is still free, so two people cannot both get it, and the loser is told at once. The confirmation page must read the customer\'s own booking from the primary, or they may see nothing and book again. So the berth map can say free when it is not, and that is fine, because the write catches it. Reading everything from the primary is the alternative: correct, but it gives up the cheap, scalable read path for data that never needed it."',
        belowLevel4:
          "The player either makes every read strongly consistent or lets the booking itself rely on a cached seat map.",
      },
    ],
  },

  drills: [
    {
      id: "menu-read-and-write",
      type: "trace",
      title: "A menu link: two scans and an update",
      subskills: ["fast-reads", "large-files", "read-vs-write"],
      prompt: [
        "A QR menu service: each restaurant table carries a QR code holding a short code, and scanning it opens the restaurant's current menu, a PDF.",
        "The design: the diner's phone calls the API servers. The API looks up the code in a cache (entries kept for a day), then in the database (`codes`: code, menu key). Menu PDFs sit in an object store under a new key for each version, and phones fetch them through a CDN. Restaurants upload a new menu with a signed URL, and a handler receives the store's upload events and updates the database and the cache.",
        "Restaurant 31's code `k7Qm` points at `menus/31-v4.pdf`. The cache is empty, and the CDN edge near the restaurant already holds version 4. Follow each step, and say what the cache does and what happens.",
      ],
      table: {
        promptLabel: "Step",
        columns: [
          { id: "hop", label: "Where it goes", marking: "judged" },
          {
            id: "cache",
            label: "Cache",
            marking: "choice",
            options: ["Hit", "Miss", "Not used", "Entry deleted"],
          },
          { id: "result", label: "What happens", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A diner scans `k7Qm`.",
            cells: {
              hop: "Phone to API, which asks the cache, then the database",
              cache: "Miss",
              result:
                "The database finds `k7Qm` by its key and returns `menus/31-v4.pdf`. The API stores that in the cache for a day.",
            },
          },
          {
            prompt: "The API answers the diner.",
            cells: {
              hop: "API to phone",
              cache: "Not used",
              result: "A redirect to the CDN address of `menus/31-v4.pdf`.",
            },
          },
          {
            prompt: "The phone follows the redirect.",
            cells: {
              hop: "Phone to the CDN edge",
              cache: "Not used",
              result:
                "The edge holds version 4 and serves it. Neither the API nor the store is touched.",
            },
          },
          {
            prompt: "A second diner scans `k7Qm` five minutes later.",
            cells: {
              hop: "Phone to API, which asks the cache",
              cache: "Hit",
              result: "The redirect comes straight from the cache, with no database read.",
            },
          },
          {
            prompt: "The restaurant asks to upload version 5 of its menu.",
            cells: {
              hop: "Restaurant to API",
              cache: "Not used",
              result:
                "The API records version 5 as pending under the new key `menus/31-v5.pdf` and returns a URL signed for one upload to that key.",
            },
          },
          {
            prompt: "The restaurant sends the PDF.",
            cells: {
              hop: "Restaurant to the object store, with the signed URL",
              cache: "Not used",
              result: "The store keeps the new PDF. The API servers never see its bytes.",
            },
          },
          {
            prompt: "The store reports the new object.",
            cells: {
              hop: "Object store to the API's handler, then the handler to the database and the cache",
              cache: "Entry deleted",
              result:
                "The handler points `k7Qm` at `menus/31-v5.pdf` in the database, then deletes the cache entry for `k7Qm`.",
            },
          },
          {
            prompt: "A third diner scans `k7Qm`.",
            cells: {
              hop: "Phone to API, cache, database; then phone to the CDN edge, which fetches from the store",
              cache: "Miss",
              result:
                "The database gives version 5, which is cached again. The edge has never seen the new key, so it fetches it once from the store. No diner sees the old menu after the update.",
            },
          },
        ],
      },
    },
    {
      id: "cache-outage",
      type: "predict",
      title: "A short-link service loses its cache",
      subskills: ["fast-reads"],
      prompt: [
        "A short-link service handles 30,000 redirects a second at its peak. Its cache answers 97 percent of them, and the rest read the database, which can serve 4,000 reads a second. A request the database cannot serve fails.",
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
            prompt: "With the cache healthy, how many reads a second reach the database?",
            cells: { answer: "900", how: "The 3 percent of 30,000 that miss." },
            calc: { answer: "30_000 * 3 / 100", how: "100 - 97" },
          },
          {
            prompt: "The cache goes down. How many reads a second does the database now receive?",
            cells: {
              answer: "30,000",
              how: "Every redirect, since nothing answers in front of it.",
            },
            calc: { answer: "30_000" },
          },
          {
            prompt: "How many times its capacity is that?",
            cells: { answer: "7.5", how: "30,000 against 4,000." },
            calc: { answer: "30_000 / 4_000" },
          },
          {
            prompt: "How many redirects a second fail while the cache is down?",
            cells: { answer: "26,000", how: "All but the 4,000 the database can serve." },
            calc: { answer: "30_000 - 4_000" },
          },
          {
            prompt: "What percentage of redirects fail, to one decimal place?",
            cells: { answer: "86.7", how: "26,000 of 30,000." },
            calc: { answer: "round((30_000 - 4_000) / 30_000 * 100, 1)", how: "30_000 - 4_000" },
          },
          {
            prompt:
              "The cache comes back empty, and in its first minute it answers only 40 percent of redirects. How many reads a second reach the database then?",
            cells: {
              answer: "18,000",
              how: "The 60 percent that miss: still over four times what the database can serve, so a cold cache needs warming or a limit on misses.",
            },
            calc: { answer: "30_000 * 60 / 100", how: "100 - 40" },
          },
        ],
      },
    },
    {
      id: "last-loaf",
      type: "predict",
      title: "Two orders for the last loaf",
      subskills: ["read-vs-write"],
      prompt: [
        "A bakery's site sells a limited rye loaf, and 1 is left. Ana and Ben press buy at the same moment. Each row describes how an order is written and the order in which their steps run.",
        "Give how many loaves are sold, the stock afterwards, and what each buyer is told.",
      ],
      table: {
        promptLabel: "How the order is written",
        columns: [
          { id: "sold", label: "Loaves sold", marking: "exact" },
          { id: "stock", label: "Stock afterwards", marking: "exact" },
          { id: "told", label: "What each buyer is told", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Each request reads the stock, checks it is at least 1, then writes `stock = (the value it read) - 1` and creates an order. Ana reads, Ben reads, Ana writes, Ben writes.",
            cells: {
              sold: "2",
              stock: "0",
              told: "Both are told they bought it. Each read 1 and wrote 0, so the stock hides the oversell: two orders, one loaf.",
            },
            calc: { sold: "1 + 1", stock: "1 - 1" },
          },
          {
            prompt: "As above, but the write is `stock = stock - 1`. Same order of steps.",
            cells: {
              sold: "2",
              stock: "-1",
              told: "Both are told they bought it. At least the negative stock shows the oversell.",
            },
            calc: { sold: "1 + 1", stock: "1 - 2" },
          },
          {
            prompt:
              "One statement, `UPDATE stock SET stock = stock - 1 WHERE item = 'rye' AND stock >= 1`, and an order is created only if it changed a row. Ana's runs first.",
            cells: {
              sold: "1",
              stock: "0",
              told: "Ana gets the loaf. Ben's update finds no row with stock of at least 1, changes nothing, and he is told it has sold out.",
            },
            calc: { sold: "1", stock: "1 - 1" },
          },
          {
            prompt:
              "Each request runs in a transaction: it reads the stock with `SELECT ... FOR UPDATE`, which locks the row, then writes and commits. Ana locks first, so Ben's read waits until she commits.",
            cells: {
              sold: "1",
              stock: "0",
              told: "Ana gets the loaf. Ben's read returns 0 once she commits, and he is told it has sold out.",
            },
            calc: { sold: "1", stock: "1 - 1" },
          },
          {
            prompt:
              "Each request reads the stock and its version, 8, then writes `... SET stock = 0, version = 9 WHERE version = 8`. Ana writes first. A request whose write changes no row reads again.",
            cells: {
              sold: "1",
              stock: "0",
              told: "Ana gets the loaf. Ben's write matches no row, because the version is now 9; he reads again, sees 0, and is told it has sold out.",
            },
            calc: { sold: "1", stock: "1 - 1", told: "8 + 1" },
          },
          {
            prompt:
              "No guard, as in the first row, but Ana's request finishes completely before Ben's starts.",
            cells: {
              sold: "1",
              stock: "0",
              told: "Ana gets it and Ben reads 0. The unguarded code only looks correct because the requests did not overlap; under load they will.",
            },
            calc: { sold: "1", stock: "1 - 1" },
          },
        ],
      },
    },
    {
      id: "short-codes",
      type: "implement",
      title: "Short codes on parcel labels",
      subskills: ["fast-reads", "hard-part"],
      prompt: [
        "A courier prints a short link on every parcel label; scanning it opens the parcel's tracking page. The courier ships 4 million parcels a day, and a link must work for 2 years. A code uses letters and digits, 62 symbols, and must not reveal how many parcels the courier ships.",
        "Write the short-code scheme: fill in each setting, with the numbers behind it.",
      ],
      answer: {
        promptLabel: "Setting",
        columns: [
          { id: "value", label: "Value", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Codes needed while links live",
            cells: {
              value: "2,920,000,000",
              why: "4 million a day for 2 years of 365 days.",
            },
            calc: { value: "4_000_000 * 365 * 2" },
          },
          {
            prompt: "Shortest length that could hold them",
            cells: {
              value: "6 characters",
              why: "5 characters give 916,132,832 codes, too few; 6 give 56,800,235,584.",
            },
            calc: {
              value: "min(n for n in range(1, 12) if 62 ** n >= 4_000_000 * 365 * 2)",
              why: ["62 ** 5", "62 ** 6"],
            },
          },
          {
            prompt: "Length chosen",
            cells: {
              value: "7 characters, 3,521,614,606,208 codes",
              why: "Random codes need room to spare, or new codes collide often.",
            },
            calc: { value: ["7", "62 ** 7"] },
          },
          {
            prompt: "Generation",
            cells: {
              value:
                "A random 7-character code, inserted with a uniqueness constraint on the code, and a new one drawn on a conflict.",
              why: "A counter in base 62 is shorter and never collides, but consecutive codes reveal the volume and let anyone guess other parcels' links.",
            },
          },
          {
            prompt: "Chance that a new code collides when all the codes are in use",
            cells: {
              value: "0.08 percent",
              why: "Used codes over possible codes. The constraint catches the rare collision, and one redraw almost always succeeds.",
            },
            calc: { value: "round(2_920_000_000 / 62 ** 7 * 100, 2)" },
          },
          {
            prompt: "Row and storage",
            cells: {
              value:
                "Code as the primary key, the parcel ID, the creation time and the expiry: about 100 bytes, so about 292 GB in all.",
              why: "One small table, read by its primary key.",
            },
            calc: { value: ["100", "2_920_000_000 * 100 / 1_000_000_000"] },
          },
          {
            prompt: "Read path",
            cells: {
              value:
                "Look up the code in a cache, then in the database by primary key, and redirect with 302 to the tracking page.",
              why: "Scans far outnumber new labels. 302 rather than 301, so browsers do not keep the target for ever and the courier can change it.",
            },
          },
          {
            prompt: "Expiry",
            cells: {
              value:
                "After 2 years the read path answers 410, and a nightly job deletes expired rows.",
              why: "Frees the codes and the space.",
            },
          },
        ],
      },
      markingNotes: [
        "Any length of 7 or more is accepted, and the collision chance is marked against the length the player chose. Any row size from about 50 to 500 bytes is accepted if the total follows from it.",
        "A hash of the parcel ID cut to 7 characters is accepted only with a uniqueness check and a rule for collisions; without one it fails, because cut hashes collide.",
        "A counter with base 62 encoding is accepted if the player scrambles it, for example with a reversible mix of the bits, so codes are not consecutive.",
        "A read path that always queries the database is marked down for subskill 4.",
      ],
    },
    {
      id: "homework-files",
      type: "implement",
      title: "File metadata for homework uploads",
      subskills: ["large-files"],
      prompt: [
        "A school's homework service lets pupils upload project files of up to 2,000 MB from home, such as videos, and resume an upload that breaks. Teachers list the submissions for an assignment and download them. Uploads go in 10 MB parts straight to an object store.",
        "Write the file metadata schema and the rules around it.",
      ],
      answer: {
        promptLabel: "Part of the schema",
        columns: [
          { id: "content", label: "Content", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`files` table",
            cells: {
              content:
                "id, owner, name, size in bytes, content type, object key, status (uploading, ready, failed), upload ID, created and completed times.",
              why: "Everything the app lists and checks. The key links to the bytes; the upload ID lets an upload resume.",
            },
          },
          {
            prompt: "`submissions` table",
            cells: {
              content:
                "assignment, pupil, file, submitted time, with one submission per pupil per assignment.",
              why: "Teachers list by assignment, so it gets an index; the unique pair stops a double submission.",
            },
          },
          {
            prompt: "Parts of the biggest file",
            cells: {
              content: "200 parts",
              why: "2,000 MB in 10 MB parts, well within a store's usual part limit.",
            },
            calc: { content: "2_000 / 10" },
          },
          {
            prompt: "Tracking parts",
            cells: {
              content:
                "No table of parts is needed: the store lists the parts it holds for an upload ID. A table of parts is accepted if the player wants progress shown on another device.",
              why: "Resume asks which parts arrived and sends the rest.",
            },
          },
          {
            prompt: "Becoming ready",
            cells: {
              content:
                "The store's completion event sets the status to ready, after checking the size against the row.",
              why: "The pupil may close the laptop the moment the last part lands.",
            },
          },
          {
            prompt: "Left out of the schema",
            cells: {
              content: "The bytes, and any signed URL.",
              why: "The bytes live in the store; signed URLs expire and are made per request.",
            },
          },
        ],
      },
      markingNotes: [
        "A schema with the bytes in a column fails subskill 5.",
        "A design with no status, so a half-uploaded file appears to teachers, is marked down.",
      ],
    },
    {
      id: "course-booking",
      type: "implement",
      title: "The booking transaction for climbing courses",
      subskills: ["read-vs-write"],
      prompt: [
        "A climbing wall sells places on its weekend courses. Each course is one row in `courses(id, places_left)`. One booking can take places on several courses, and it must get all of them or none. Customers pay at the desk on the day, so nothing is paid online. After booking, the customer gets a confirmation email.",
        "Write what runs at each stage of the booking, including where the transaction begins and ends, and say whether the stage runs inside the database transaction.",
      ],
      answer: {
        promptLabel: "Stage",
        columns: [
          { id: "what", label: "What runs", marking: "judged" },
          {
            id: "inside",
            label: "In the transaction",
            marking: "choice",
            options: ["Yes", "No"],
          },
        ],
        rows: [
          {
            prompt: "Showing the places left",
            cells: {
              what: "Show the courses and their places from a replica or a cache. The count may be a few seconds old.",
              inside: "No",
            },
          },
          {
            prompt: "Taking the places",
            cells: {
              what: "Begin the transaction on the primary. For each chosen course, in order of course ID: `UPDATE courses SET places_left = places_left - 1 WHERE id = :course AND places_left >= 1`.",
              inside: "Yes",
            },
          },
          {
            prompt: "Finding that one course is full",
            cells: {
              what: "If any update changed no row, roll back and tell the customer which course is full.",
              inside: "Yes",
            },
          },
          {
            prompt: "Recording the booking",
            cells: {
              what: "Insert the booking and one line per course, then commit.",
              inside: "Yes",
            },
          },
          {
            prompt: "Sending the confirmation",
            cells: { what: "Send the confirmation email.", inside: "No" },
          },
        ],
      },
      markingNotes: [
        "The guard that takes the places may instead be a row lock taken with `SELECT ... FOR UPDATE` before the update.",
        "Updating in course ID order earns credit: two bookings that update the same two courses in opposite orders can deadlock, and the database then aborts one of them.",
        "Deciding from the count shown before the booking, or reading the count in one request and writing it in another with no guard, fails subskill 6.",
        "Sending the email inside the transaction is marked down: it keeps the course rows locked while it waits, and a sent email cannot be rolled back.",
      ],
    },
    {
      id: "framework-clock",
      type: "predict",
      title: "Where a 45-minute interview went",
      subskills: ["framework-in-time"],
      prompt: [
        "A candidate designs a book club app in a 45-minute interview. They spend 14 minutes on requirements, 6 on core entities, 9 on the API and 13 on the high-level design, and the interview ends. In this interview all 45 minutes are design time, with no introductions and no questions at the end.",
        "Answer each question with a number, and say what it tells you.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "exact" },
          { id: "means", label: "What it tells you", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Minutes spent before the high-level design started",
            cells: {
              answer: "29",
              means: "Almost two thirds of the interview went before any design was drawn.",
            },
            calc: { answer: "14 + 6 + 9" },
          },
          {
            prompt: "Minutes left for deep dives",
            cells: {
              answer: "3",
              means:
                "Too few to go deep on anything, so the interviewer never sees the candidate reason about the hard part.",
            },
            calc: { answer: "45 - 14 - 6 - 9 - 13" },
          },
          {
            prompt: "Requirements as a percentage of the interview, to the nearest whole number",
            cells: {
              answer: "31",
              means: "A list that long usually means the candidate did not stop at the top three.",
            },
            calc: { answer: "round(14 / 45 * 100)" },
          },
          {
            prompt:
              "With requirements cut to 5 minutes, entities to 2 and the API to 5, how many minutes are left for the design and the deep dives?",
            cells: {
              answer: "33",
              means: "Enough for a full design and real deep dives.",
            },
            calc: { answer: "45 - 5 - 2 - 5" },
          },
          {
            prompt: "If the design then takes 15 minutes, how many are left for deep dives?",
            cells: {
              answer: "18",
              means: "Room for two deep dives, or one with a few minutes in hand.",
            },
            calc: { answer: "45 - 5 - 2 - 5 - 15" },
          },
        ],
      },
    },
    {
      id: "unjustified-blocks",
      type: "predict",
      title: "A costume-hire shop with too many boxes",
      subskills: ["justified-blocks"],
      prompt: [
        "A town's costume-hire shop has these requirements: 5,000 customers, each viewing about 20 pages a day; about 300 hires a day; a photo of each costume of up to 5 MB; all customers live in one town; a costume must never be hired to two people for the same dates; the site should stay up if one server fails.",
        "A proposed design has the parts below. Say whether to keep or cut each, and name the requirement that decides it.",
      ],
      table: {
        promptLabel: "Part",
        columns: [
          { id: "verdict", label: "Keep or cut", marking: "choice", options: ["Keep", "Cut"] },
          { id: "requirement", label: "Deciding requirement", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Two API servers behind a load balancer",
            cells: {
              verdict: "Keep",
              requirement:
                "Stay up if one server fails. One server could carry the load on its own.",
            },
          },
          {
            prompt: "A cache in front of the database",
            cells: {
              verdict: "Cut",
              requirement:
                "Page views come to about 1.2 a second, which one database serves easily.",
            },
            calc: { requirement: "round(5_000 * 20 / 86_400, 1)" },
          },
          {
            prompt: "A stream cluster for hire events",
            cells: {
              verdict: "Cut",
              requirement:
                "No requirement has several consumers of an event or slow work to move out of the request.",
            },
          },
          {
            prompt: "Four database shards",
            cells: {
              verdict: "Cut",
              requirement:
                "300 hires a day is 109,500 a year. Even at 1 KB a row that is about 0.1 GB a year, which one machine holds for decades.",
            },
            calc: { requirement: ["300 * 365", "round(300 * 365 * 1_000 / 1_000_000_000, 1)"] },
          },
          {
            prompt: "An object store with signed URLs for costume photos",
            cells: {
              verdict: "Keep",
              requirement:
                "A photo of each costume. Files belong in an object store, not the database.",
            },
          },
          {
            prompt: "A CDN in front of the photos",
            cells: {
              verdict: "Cut",
              requirement: "All customers live in one town, so there is no distance to remove.",
            },
          },
          {
            prompt:
              "A conditional update that books a costume for some dates only if they are free",
            cells: {
              verdict: "Keep",
              requirement: "A costume must never be hired to two people for the same dates.",
            },
          },
        ],
      },
    },
    {
      id: "find-the-hard-part",
      type: "implement",
      title: "The hard part of five products",
      subskills: ["hard-part"],
      prompt: [
        "For each product, name its one hard part, the deep dive you would run on it, and one part that looks hard but is not.",
      ],
      answer: {
        promptLabel: "Product",
        columns: [
          { id: "hard", label: "Hard part", marking: "judged" },
          { id: "dive", label: "Deep dive", marking: "judged" },
          { id: "not", label: "Looks hard, is not", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A presale for a stadium concert where fans pick seats on a map",
            cells: {
              hard: "Two fans grabbing the same seat at the same moment.",
              dive: "Holding a seat for a few minutes with a guarded write and an expiry.",
              not: "Showing the seat map, which may be a little stale.",
            },
          },
          {
            prompt: "A lecture-video library for one university",
            cells: {
              hard: "Uploading and playing large videos.",
              dive: "Resumable uploads to object storage, and playback through a CDN.",
              not: "Search over a few thousand lecture titles.",
            },
          },
          {
            prompt: "A status page for a cloud provider, read by millions during an outage",
            cells: {
              hard: "A sudden flood of reads of one page, at the moment the provider itself is failing.",
              dive: "Serving the page from a CDN with a short expiry, hosted apart from the provider's own systems.",
              not: "Editing the page, which a few staff do.",
            },
          },
          {
            prompt: "A vote button during a live television final, 2 million votes in 5 minutes",
            cells: {
              hard: "A burst of writes, with one vote per phone.",
              dive: "Accepting votes into a queue and counting them, with a unique key per phone and round.",
              not: "Showing the final result once.",
            },
          },
          {
            prompt: "A shared shopping list for one household",
            cells: {
              hard: "Edits from two phones, one of them offline, that must merge.",
              dive: "Ordering and merging changes when a phone reconnects.",
              not: "Scale: a household is a handful of users.",
            },
          },
        ],
      },
      markingNotes: [
        "The last column passes for any part that is ordinary for this product, with or without the recorded one.",
        "Each row passes on the hard part and the deep dive. A deep dive on a part that every design does the same way, such as the login, fails the row.",
      ],
    },
    {
      id: "stale-or-firm",
      type: "predict",
      title: "Reads in a campus bookshop",
      subskills: ["read-vs-write", "fast-reads"],
      prompt: [
        "A campus bookshop runs click and collect. Its database has a primary and a replica that can lag a few seconds, and a cache sits in front for product pages.",
        "For each read, say whether it may be stale, where it should come from, and why.",
      ],
      table: {
        promptLabel: "Read",
        columns: [
          { id: "stale", label: "May be stale", marking: "choice", options: ["Yes", "No"] },
          { id: "from", label: "Served from", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The list of books and prices while browsing",
            cells: {
              stale: "Yes",
              from: "The cache, filled from the replica",
              why: "A price a minute old is harmless while browsing; the order uses the current one.",
            },
          },
          {
            prompt: 'The "in stock" badge on a book page',
            cells: {
              stale: "Yes",
              from: "The cache",
              why: "The order's own write checks the stock, so a wrong badge costs a sold-out message, not an oversell.",
            },
          },
          {
            prompt: "The stock check when an order is placed",
            cells: {
              stale: "No",
              from: "The primary, inside the order's guarded write",
              why: "This is the read that stops the last copy being sold twice.",
            },
          },
          {
            prompt: "The price charged when an order is placed",
            cells: {
              stale: "No",
              from: "The primary, in the same transaction",
              why: "The customer pays the current price, not the cached one.",
            },
          },
          {
            prompt: "The confirmation page straight after the order",
            cells: {
              stale: "No",
              from: "The primary, for this customer's own order",
              why: "A lagging replica could show no order, and the customer might order again.",
            },
          },
          {
            prompt: "The staff's daily sales report",
            cells: {
              stale: "Yes",
              from: "The replica",
              why: "Seconds of lag do not matter, and it keeps heavy queries off the primary.",
            },
          },
        ],
      },
    },
    {
      id: "name-the-blocks",
      type: "trigger",
      title: "Nine unlabelled product statements",
      subskills: ["justified-blocks", "hard-part"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the earlier subconcepts it calls for, and the words that decided them.",
      ],
      statements: [
        {
          text: "Design a URL shortener for a newsletter tool, where each link in an issue is opened thousands of times.",
          answer:
            "A small design: a key lookup with Caching (SD-D2.1), on REST Resource Design (SD-G2.1)",
          subconcept: "system-design.small-designs.small-designs",
          why: '"Design a URL shortener": a read-heavy lookup by short code, with a cache in front.',
        },
        {
          text: "Design a file storage service for a small architecture practice, whose drawings run to several gigabytes.",
          answer: "A small design built on Blob Storage and CDN (SD-D3.1)",
          subconcept: "system-design.small-designs.small-designs",
          why: '"Design a file storage service": object storage, signed URLs and chunked uploads, with metadata in the database.',
        },
        {
          text: "Design a local delivery service for the pharmacies of one city, where customers see what is in stock nearby and order it.",
          answer:
            "A small design: stock reads that may be stale, and an order write guarded in a transaction (SD-G4.2)",
          subconcept: "system-design.small-designs.small-designs",
          why: '"Design a local delivery service": availability reads that can be cached, and orders that must be consistent.',
        },
        {
          text: "A restaurant's opening hours get far more reads than writes: about ten thousand reads for every edit.",
          answer: "A cache in front of the reads",
          subconcept: "system-design.small-designs.small-designs",
          why: '"Far more reads than writes": make the read path a cached lookup by key (SD-D2.1), with the edit going to the database.',
        },
        {
          text: "The shop must not sell the last item twice when two people check out together.",
          answer: "A guarded write in one transaction (SD-G4.2)",
          subconcept: "system-design.small-designs.small-designs",
          why: '"Must not sell the last item twice": a conditional update or a row lock on the stock.',
        },
        {
          text: "Users upload large files of up to 20 GB from slow connections and need to resume.",
          answer: "Blob storage with multipart upload",
          subconcept: "system-design.building-blocks.blob-storage-and-cdn",
          why: '"Large files" and "resume" name one building block, which SD-D3.1 covers, not a whole product.',
        },
        {
          text: "Buying a postage label from the courier's slow API takes too long to do in the request.",
          answer: "A queue",
          subconcept: "system-design.building-blocks.queues-and-streams",
          why: "One slow step that can leave the request, which SD-D3.2 covers.",
        },
        {
          text: "The catalogue is read-heavy, and every page view hits the database.",
          answer: "A cache in front of the reads",
          subconcept: "system-design.core-concepts.caching",
          why: '"Read-heavy" on one component, which SD-D2.1 covers.',
        },
        {
          text: "Five years of delivery records have become too much data for one machine, and they grow by 2 TB a month.",
          answer: "Sharding",
          subconcept: "system-design.core-concepts.sharding",
          why: '"Too much data for one machine": data outgrowing one database, which SD-D2.3 covers.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "system", type: "system" }],
    presets: [
      {
        id: "A",
        label: "Read path: one short code, a miss then a hit",
        steps: [
          {
            caption: "The cache is empty, and the database holds code `b8Rw`.",
            views: [links({ cached: [], hits: 0, misses: 0, dbReads: 0, request: null })],
          },
          {
            caption: "Reader 1 opens the short link.",
            views: [
              links({
                cached: [],
                hits: 0,
                misses: 0,
                dbReads: 0,
                request: { from: "reader1", to: "api", text: "GET /b8Rw" },
              }),
            ],
          },
          {
            caption: "The service asks the cache, which has no entry.",
            ask: {
              kind: "choice",
              prompt: "Will the cache answer?",
              options: ["Hit", "Miss"],
              answer: "Miss",
            },
            views: [
              links({
                cached: [],
                hits: 0,
                misses: 1,
                dbReads: 0,
                request: { from: "api", to: "cache", text: "Get b8Rw: miss" },
              }),
            ],
          },
          {
            caption: "The service reads the code from the database by its key.",
            views: [
              links({
                cached: [],
                hits: 0,
                misses: 1,
                dbReads: 1,
                request: { from: "api", to: "db", text: "Read code b8Rw" },
              }),
            ],
          },
          {
            caption: "The service stores the answer in the cache for 24 hours.",
            views: [
              links({
                cached: [b8Rw],
                hits: 0,
                misses: 1,
                dbReads: 1,
                request: { from: "api", to: "cache", text: "Set b8Rw for 24 hours" },
              }),
            ],
          },
          {
            caption: "Reader 1 is redirected to the long address.",
            views: [
              links({
                cached: [b8Rw],
                hits: 0,
                misses: 1,
                dbReads: 1,
                request: { from: "api", to: "reader1", text: "302 to the long address" },
              }),
            ],
          },
          {
            caption: "Reader 2 opens the same link.",
            views: [
              links({
                cached: [b8Rw],
                hits: 0,
                misses: 1,
                dbReads: 1,
                request: { from: "reader2", to: "api", text: "GET /b8Rw" },
              }),
            ],
          },
          {
            caption: "The cache has the entry.",
            ask: {
              kind: "value",
              prompt: "How many database reads will this second visit cost?",
              answer: "None. The cache answers.",
            },
            views: [
              links({
                cached: [b8Rw],
                hits: 1,
                misses: 1,
                dbReads: 1,
                request: { from: "api", to: "cache", text: "Get b8Rw: hit" },
              }),
            ],
          },
          {
            caption: "Reader 2 is redirected, and the database read count is still 1.",
            views: [
              links({
                cached: [b8Rw],
                hits: 1,
                misses: 1,
                dbReads: 1,
                request: { from: "api", to: "reader2", text: "302 to the long address" },
              }),
            ],
          },
        ],
        switches: [
          {
            id: "cache-down",
            label: "The cache is down",
            steps: [
              {
                caption: "The cache is down, and the database holds code `b8Rw`.",
                views: [
                  links({
                    cached: [],
                    hits: 0,
                    misses: 0,
                    dbReads: 0,
                    cacheDown: true,
                    request: null,
                  }),
                ],
              },
              {
                caption: "Reader 1 opens the short link.",
                views: [
                  links({
                    cached: [],
                    hits: 0,
                    misses: 0,
                    dbReads: 0,
                    cacheDown: true,
                    request: { from: "reader1", to: "api", text: "GET /b8Rw" },
                  }),
                ],
              },
              {
                caption: "With no cache to ask, the service reads the database.",
                views: [
                  links({
                    cached: [],
                    hits: 0,
                    misses: 0,
                    dbReads: 1,
                    cacheDown: true,
                    request: { from: "api", to: "db", text: "Read code b8Rw" },
                  }),
                ],
              },
              {
                caption: "Reader 1 is redirected.",
                views: [
                  links({
                    cached: [],
                    hits: 0,
                    misses: 0,
                    dbReads: 1,
                    cacheDown: true,
                    request: { from: "api", to: "reader1", text: "302 to the long address" },
                  }),
                ],
              },
              {
                caption: "Reader 2 opens the same link.",
                views: [
                  links({
                    cached: [],
                    hits: 0,
                    misses: 0,
                    dbReads: 1,
                    cacheDown: true,
                    request: { from: "reader2", to: "api", text: "GET /b8Rw" },
                  }),
                ],
              },
              {
                caption: "The database is read again for the same code.",
                ask: {
                  kind: "value",
                  prompt: "At peak traffic, what does this do to the database?",
                  answer:
                    "Every redirect becomes a database read, which a database sized for the misses alone cannot take.",
                },
                views: [
                  links({
                    cached: [],
                    hits: 0,
                    misses: 0,
                    dbReads: 2,
                    cacheDown: true,
                    request: { from: "api", to: "db", text: "Read code b8Rw" },
                  }),
                ],
              },
              {
                caption: "Reader 2 is redirected, at the cost of a second database read.",
                views: [
                  links({
                    cached: [],
                    hits: 0,
                    misses: 0,
                    dbReads: 2,
                    cacheDown: true,
                    request: { from: "api", to: "reader2", text: "302 to the long address" },
                  }),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Write path: a 12 MB file in three chunks",
        steps: [
          {
            caption: "The laptop is about to upload `plan.pdf`, 12 MB, in 4 MB chunks.",
            views: [drive({ chunks: [], stored: [], file: null, request: null })],
          },
          {
            caption: "The laptop asks the file service to start the upload.",
            views: [
              drive({
                chunks: [],
                stored: [],
                file: null,
                request: { from: "laptop", to: "api", text: "POST /files: plan.pdf, 12 MB" },
              }),
            ],
          },
          {
            caption: "The service records file 55 as uploading, with three pending chunks.",
            views: [
              drive({
                chunks: chunkRows(["pending", "pending", "pending"]),
                stored: [],
                file: "uploading",
                request: { from: "api", to: "db", text: "Insert file 55 and its 3 chunks" },
              }),
            ],
          },
          {
            caption: "The service returns a signed URL for each chunk.",
            views: [
              drive({
                chunks: chunkRows(["pending", "pending", "pending"]),
                stored: [],
                file: "uploading",
                request: { from: "api", to: "laptop", text: "3 signed chunk URLs" },
              }),
            ],
          },
          {
            caption: "Chunk 1 arrives at the store.",
            views: [
              drive({
                chunks: chunkRows(["pending", "pending", "pending"]),
                stored: [piece(1)],
                file: "uploading",
                request: { from: "laptop", to: "bucket", text: "PUT chunk 1, 4 MB" },
              }),
            ],
          },
          {
            caption: "The store reports that chunk 1 has arrived.",
            views: [
              drive({
                chunks: chunkRows(["pending", "pending", "pending"]),
                stored: [piece(1)],
                file: "uploading",
                request: { from: "bucket", to: "api", text: "Created: files/55/chunk-1" },
              }),
            ],
          },
          {
            caption: "The service marks chunk 1 stored.",
            views: [
              drive({
                chunks: chunkRows(["stored", "pending", "pending"]),
                stored: [piece(1)],
                file: "uploading",
                request: { from: "api", to: "db", text: "Set chunk 1 stored" },
              }),
            ],
          },
          {
            caption: "Chunk 2 is cut off on the way.",
            ask: {
              kind: "choice",
              prompt: "What will the laptop send next?",
              options: ["The whole file again", "Chunk 2 again", "Chunk 3 only"],
              answer: "Chunk 2 again",
            },
            views: [
              drive({
                chunks: chunkRows(["stored", "pending", "pending"]),
                stored: [piece(1)],
                file: "uploading",
                request: { from: "laptop", to: "bucket", text: "PUT chunk 2", lost: true },
              }),
            ],
          },
          {
            caption: "The laptop sends chunk 2 again, and it arrives.",
            views: [
              drive({
                chunks: chunkRows(["stored", "pending", "pending"]),
                stored: [piece(1), piece(2)],
                file: "uploading",
                request: { from: "laptop", to: "bucket", text: "PUT chunk 2, 4 MB" },
              }),
            ],
          },
          {
            caption: "The store reports that chunk 2 has arrived.",
            views: [
              drive({
                chunks: chunkRows(["stored", "pending", "pending"]),
                stored: [piece(1), piece(2)],
                file: "uploading",
                request: { from: "bucket", to: "api", text: "Created: files/55/chunk-2" },
              }),
            ],
          },
          {
            caption: "The service marks chunk 2 stored.",
            views: [
              drive({
                chunks: chunkRows(["stored", "stored", "pending"]),
                stored: [piece(1), piece(2)],
                file: "uploading",
                request: { from: "api", to: "db", text: "Set chunk 2 stored" },
              }),
            ],
          },
          {
            caption: "Chunk 3 arrives.",
            views: [
              drive({
                chunks: chunkRows(["stored", "stored", "pending"]),
                stored: [piece(1), piece(2), piece(3)],
                file: "uploading",
                request: { from: "laptop", to: "bucket", text: "PUT chunk 3, 4 MB" },
              }),
            ],
          },
          {
            caption: "The store reports that chunk 3 has arrived.",
            views: [
              drive({
                chunks: chunkRows(["stored", "stored", "pending"]),
                stored: [piece(1), piece(2), piece(3)],
                file: "uploading",
                request: { from: "bucket", to: "api", text: "Created: files/55/chunk-3" },
              }),
            ],
          },
          {
            caption: "The service marks chunk 3 stored.",
            views: [
              drive({
                chunks: chunkRows(["stored", "stored", "stored"]),
                stored: [piece(1), piece(2), piece(3)],
                file: "uploading",
                request: { from: "api", to: "db", text: "Set chunk 3 stored" },
              }),
            ],
          },
          {
            caption: "Every chunk is stored, so the service marks file 55 ready.",
            ask: {
              kind: "value",
              prompt: "How many MB of the file passed through the file service?",
              answer: "None. Every chunk went straight to the store.",
            },
            views: [
              drive({
                chunks: chunkRows(["stored", "stored", "stored"]),
                stored: [piece(1), piece(2), piece(3)],
                file: "ready",
                request: { from: "api", to: "db", text: "Set file 55 ready" },
              }),
            ],
          },
        ],
      },
      {
        id: "C",
        label: "Two buyers, one signed copy, a guarded write",
        steps: [
          {
            caption: "One signed copy is left. The order service writes with a condition.",
            views: [lastCopy({ stock: 1, orders: [], apiNote: [], request: null })],
          },
          {
            caption: "Cleo presses buy.",
            views: [
              lastCopy({
                stock: 1,
                orders: [],
                apiNote: [],
                request: { from: "cleo", to: "api", text: "POST /orders, signed copy" },
              }),
            ],
          },
          {
            caption: "Dev presses buy a moment later.",
            views: [
              lastCopy({
                stock: 1,
                orders: [],
                apiNote: [],
                request: { from: "dev", to: "api", text: "POST /orders, signed copy" },
              }),
            ],
          },
          {
            caption: "Cleo's update runs first: it takes 1 from a stock of at least 1.",
            views: [
              lastCopy({
                stock: 0,
                orders: [],
                apiNote: [{ name: "rows changed", value: "Cleo 1" }],
                request: { from: "api", to: "db", text: "Cleo: take 1 where left >= 1" },
                highlightStock: true,
              }),
            ],
          },
          {
            caption: "Dev's update runs the same statement.",
            ask: {
              kind: "value",
              prompt: "How many rows will Dev's update change?",
              answer: "None. No row has at least 1 left any more.",
            },
            views: [
              lastCopy({
                stock: 0,
                orders: [],
                apiNote: [{ name: "rows changed", value: "Cleo 1, Dev 0" }],
                request: { from: "api", to: "db", text: "Dev: take 1 where left >= 1" },
              }),
            ],
          },
          {
            caption: "Cleo's order is created, because her update changed a row.",
            views: [
              lastCopy({
                stock: 0,
                orders: [["Cleo", "signed copy"]],
                apiNote: [{ name: "rows changed", value: "Cleo 1, Dev 0" }],
                request: { from: "api", to: "db", text: "Insert Cleo's order" },
              }),
            ],
          },
          {
            caption: "Cleo is told she has it.",
            views: [
              lastCopy({
                stock: 0,
                orders: [["Cleo", "signed copy"]],
                apiNote: [{ name: "rows changed", value: "Cleo 1, Dev 0" }],
                request: { from: "api", to: "cleo", text: "201 Created" },
              }),
            ],
          },
          {
            caption: "Dev is told it has sold out, and one order exists for one copy.",
            views: [
              lastCopy({
                stock: 0,
                orders: [["Cleo", "signed copy"]],
                apiNote: [{ name: "rows changed", value: "Cleo 1, Dev 0" }],
                request: { from: "api", to: "dev", text: "409 Sold out" },
              }),
            ],
          },
        ],
        switches: [
          {
            id: "read-then-write",
            label: "Read the stock, then write it, with no guard",
            steps: [
              {
                caption: "One signed copy is left. Each request reads the stock, then writes it.",
                views: [lastCopy({ stock: 1, orders: [], apiNote: read("-", "-"), request: null })],
              },
              {
                caption: "Cleo's request reads the stock.",
                views: [
                  lastCopy({
                    stock: 1,
                    orders: [],
                    apiNote: read("1", "-"),
                    request: { from: "api", to: "db", text: "Cleo: read left" },
                  }),
                ],
              },
              {
                caption: "Dev's request reads the stock before Cleo writes.",
                ask: {
                  kind: "value",
                  prompt: "What will Dev's request read?",
                  answer: "1. Cleo has not written yet.",
                },
                views: [
                  lastCopy({
                    stock: 1,
                    orders: [],
                    apiNote: read("1", "1"),
                    request: { from: "api", to: "db", text: "Dev: read left" },
                  }),
                ],
              },
              {
                caption: "Cleo's request writes 0, from the 1 it read.",
                views: [
                  lastCopy({
                    stock: 0,
                    orders: [],
                    apiNote: read("1", "1"),
                    request: { from: "api", to: "db", text: "Cleo: set left = 0" },
                    highlightStock: true,
                  }),
                ],
              },
              {
                caption: "Dev's request also writes 0, from the 1 it read.",
                views: [
                  lastCopy({
                    stock: 0,
                    orders: [],
                    apiNote: read("1", "1"),
                    request: { from: "api", to: "db", text: "Dev: set left = 0" },
                    highlightStock: true,
                  }),
                ],
              },
              {
                caption: "Cleo's order is created.",
                views: [
                  lastCopy({
                    stock: 0,
                    orders: [["Cleo", "signed copy"]],
                    apiNote: read("1", "1"),
                    request: { from: "api", to: "db", text: "Insert Cleo's order" },
                  }),
                ],
              },
              {
                caption: "Dev's order is created too: two orders, one copy, and the stock says 0.",
                views: [
                  lastCopy({
                    stock: 0,
                    orders: [
                      ["Cleo", "signed copy"],
                      ["Dev", "signed copy"],
                    ],
                    apiNote: read("1", "1"),
                    request: { from: "api", to: "db", text: "Insert Dev's order" },
                  }),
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
        id: "where-time-goes",
        subskill: "framework-in-time",
        question: "In a small design interview, where should most of the time go?",
        options: [
          {
            correct: false,
            text: "Requirements, because a longer list is a better answer",
            wrongIdea: "A longer list of requirements is a better answer.",
          },
          { correct: true, text: "The high-level design and the deep dives" },
          {
            correct: false,
            text: "The API, listing every endpoint the product might ever need",
            wrongIdea: "Completeness of the API matters more than the design.",
          },
          {
            correct: false,
            text: "Estimating every number before choosing anything",
            wrongIdea: "Every estimate is worth making, whether or not it changes a decision.",
          },
        ],
      },
      {
        id: "stuck-on-requirements",
        subskill: "framework-in-time",
        question:
          "Twenty minutes into a 50-minute interview you are still on requirements. What do you do?",
        options: [
          {
            correct: true,
            text: "Fix the top three, say the rest are out of scope, and move on to the design",
          },
          {
            correct: false,
            text: "Finish the list, since missing a requirement fails the interview",
            wrongIdea: "A longer list of requirements is a better answer.",
          },
          {
            correct: false,
            text: "Skip the high-level design and go straight to a deep dive",
            wrongIdea: "Deep dives stand on their own without a design to hang on.",
          },
          {
            correct: false,
            text: "Ask the interviewer for more time",
            wrongIdea: "The time limit is negotiable.",
          },
        ],
      },
      {
        id: "shortener-hard-part",
        subskill: "hard-part",
        question: "For a URL shortener, which part deserves the deep dive?",
        options: [
          {
            correct: false,
            text: "Hashing each long URL to a short code, which needs no further thought",
            wrongIdea: "A hash of the URL needs no collision check.",
          },
          {
            correct: true,
            text: "Creating unique short codes and serving a very high rate of redirects fast",
          },
          {
            correct: false,
            text: "Making every redirect read the database, so none is ever stale",
            wrongIdea: "Every redirect must reach the database.",
          },
          {
            correct: false,
            text: "The layout of the page that creates links",
            wrongIdea: "Any part of the product will do for the deep dive.",
          },
        ],
      },
      {
        id: "cut-hash",
        subskill: "hard-part",
        question:
          "A shortener takes the start of a hash of each long URL as its code. Two different long URLs come out with the same code. What should the design have done?",
        options: [
          {
            correct: false,
            text: "Nothing: two different URLs never share the start of a hash",
            wrongIdea: "A hash of the URL needs no collision check.",
          },
          {
            correct: true,
            text: "Insert each code under a uniqueness constraint, and on a conflict change the input and hash again",
          },
          {
            correct: false,
            text: "Store the second link over the first, since the code is the same anyway",
            wrongIdea: "A hash of the URL needs no collision check.",
          },
          {
            correct: false,
            text: "Skip the cache and read the database on every redirect, so the right link is found",
            wrongIdea: "Every redirect must reach the database.",
          },
        ],
      },
      {
        id: "file-service-hard-part",
        subskill: "hard-part",
        question: "For a file storage service, what is the hard part?",
        options: [
          {
            correct: false,
            text: "Nothing in particular: a failed upload just starts again",
            wrongIdea: "A failed upload must restart from the beginning.",
          },
          {
            correct: true,
            text: "Moving large files reliably and keeping every device's copy in step",
          },
          {
            correct: false,
            text: "Storing each file's bytes in the database alongside its name",
            wrongIdea: "File bytes belong in the database.",
          },
          {
            correct: false,
            text: "The sign-up form",
            wrongIdea: "Any part of the product will do for the deep dive.",
          },
        ],
      },
      {
        id: "club-sign-up",
        subskill: "justified-blocks",
        question:
          "A sports club's sign-up sheet has 350 members and a few sign-ups a day. A proposed design has a cache, a queue and two shards. What fits?",
        options: [
          {
            correct: false,
            text: "Keep all three, because they will be needed eventually",
            wrongIdea: "The first design should already be scaled out.",
          },
          { correct: true, text: "One service and one database, with none of the three" },
          {
            correct: false,
            text: "Keep the cache, because every read must otherwise reach the database",
            wrongIdea: "Every read must be kept off the database, whatever the load.",
          },
          {
            correct: false,
            text: "Keep the shards, because sharding is the first answer to growth",
            wrongIdea: "The first design should already be scaled out.",
          },
        ],
      },
      {
        id: "cdn-reason",
        subskill: "justified-blocks",
        question: "Which reason justifies adding a CDN to a design?",
        options: [
          { correct: true, text: "Users on several continents download the same large files" },
          {
            correct: false,
            text: "Every design should have one",
            wrongIdea: "A block belongs in the design without a requirement behind it.",
          },
          {
            correct: false,
            text: "It makes orders consistent",
            wrongIdea: "A CDN helps the write path.",
          },
          {
            correct: false,
            text: "The database is too large for one machine",
            wrongIdea: "A CDN stores the primary data.",
          },
        ],
      },
      {
        id: "hit-rate-load",
        subskill: "fast-reads",
        question:
          "A redirect service serves 60,000 requests a second, and its cache answers 95 percent of them. How many reads a second reach the database?",
        options: [
          {
            correct: false,
            text: "60,000",
            wrongIdea: "Every redirect must reach the database.",
          },
          { correct: false, text: "57,000", wrongIdea: "Swaps hits and misses." },
          { correct: true, text: "3,000" },
          {
            correct: false,
            text: "0",
            wrongIdea: "A cache answers every request once it is warm.",
          },
        ],
      },
      {
        id: "fastest-redirect",
        subskill: "fast-reads",
        question: "Which read path is best for turning a short code into its long URL?",
        options: [
          {
            correct: true,
            text: "Look the code up in a cache, and on a miss read the database by primary key",
          },
          {
            correct: false,
            text: "Always read the database, because a cached entry could be stale",
            wrongIdea: "Every redirect must reach the database.",
          },
          {
            correct: false,
            text: "Put the code on a queue and redirect when a worker has looked it up",
            wrongIdea: "A queue makes a lookup faster.",
          },
          {
            correct: false,
            text: "Scan the links table for the code",
            wrongIdea: "A lookup by key needs no index.",
          },
        ],
      },
      {
        id: "upload-fails-late",
        subskill: "large-files",
        question: "A chunked upload of a 7 GB file fails at 90 percent. What is sent again?",
        options: [
          {
            correct: false,
            text: "The whole file",
            wrongIdea: "A failed upload must restart from the beginning.",
          },
          { correct: true, text: "Only the chunks that were not acknowledged" },
          {
            correct: false,
            text: "Nothing: the store keeps partial chunks and finishes them",
            wrongIdea: "A chunk cut off halfway is kept.",
          },
          {
            correct: false,
            text: "The file, through the API servers this time",
            wrongIdea: "Uploads must pass through the application servers.",
          },
        ],
      },
      {
        id: "chunks-sent",
        subskill: "large-files",
        question:
          "A 1,920 MB video goes up in 6 MB chunks. The connection drops twice: once after chunk 65 is acknowledged, partway through chunk 66, and once after chunk 210 is acknowledged, partway through chunk 211. Counting the two chunks that were cut off, how many chunk transfers start in all?",
        options: [
          {
            correct: false,
            text: "597",
            wrongIdea: "A failed upload must restart from the beginning.",
          },
          { correct: true, text: "322" },
          {
            correct: false,
            text: "320",
            wrongIdea: "A chunk that was cut off is kept, so it is never sent again.",
          },
          {
            correct: false,
            text: "110",
            wrongIdea: "Counts only the chunks sent after the last drop.",
          },
        ],
      },
      {
        id: "last-item-overlap",
        subskill: "read-vs-write",
        question:
          "Two shoppers buy the last item at the same moment. Each request reads the stock and then, in a separate statement, writes it. What can happen?",
        options: [
          {
            correct: false,
            text: "Nothing goes wrong: two orders for the last item never overlap in time",
            wrongIdea: "Two orders for the last item cannot overlap.",
          },
          { correct: true, text: "Both read 1, and both orders go through" },
          {
            correct: false,
            text: "The database always runs one request after the other, so the second sees 0",
            wrongIdea: "Two orders for the last item cannot overlap.",
          },
          {
            correct: false,
            text: "The cache in front of the product page stops the second order",
            wrongIdea: "A cache protects the write path.",
          },
        ],
      },
      {
        id: "must-be-current",
        subskill: "read-vs-write",
        question: "In a shop, which read must come from the primary database rather than a cache?",
        options: [
          {
            correct: false,
            text: "The product listing while browsing",
            wrongIdea: "Every read must be fully up to date.",
          },
          { correct: true, text: "The stock check inside the order's write" },
          {
            correct: false,
            text: "None, because checkout requests for one item never overlap",
            wrongIdea: "Two orders for the last item cannot overlap.",
          },
          {
            correct: false,
            text: 'The "only 3 left" badge',
            wrongIdea: "Every read must be fully up to date.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "design",
        fields: [
          {
            id: "requirements",
            label: "Requirements",
            asks: "The top three functional requirements, what is out of scope, and the non-functional requirements with numbers.",
            subskills: ["framework-in-time", "justified-blocks"],
          },
          {
            id: "entities",
            label: "Core entities",
            asks: "The core entities.",
            subskills: ["framework-in-time"],
          },
          {
            id: "api",
            label: "API",
            asks: "One endpoint per functional requirement.",
            subskills: ["framework-in-time"],
          },
          {
            id: "components",
            label: "Components and calls",
            asks: "The components, the calls between them, and the requirement behind each one.",
            subskills: ["justified-blocks", "fast-reads", "large-files"],
          },
          {
            id: "data-flow",
            label: "Data flow",
            asks: "The main read and the main write as numbered steps.",
            subskills: ["fast-reads", "large-files", "read-vs-write"],
          },
          {
            id: "deep-dives",
            label: "Deep dives",
            asks: "The hard part of the product, and how the design handles it.",
            subskills: ["hard-part", "read-vs-write"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "paste-sharing",
        form: "design",
        prompt: "Design a paste-sharing service with expiring links.",
        judgeLooksFor: [
          "Requirements: create a paste, read it by link, choose an expiry; read-heavy, with numbers.",
          "A short unique key per paste, with how it is made and how collisions are handled.",
          "Paste text in an object store or the database by size, with metadata and expiry in the database.",
          "A read path that fits the stated read rate, with a cache or CDN only if the numbers call for one.",
          "Expiry enforced on read and cleaned up by a background job.",
        ],
      },
      {
        id: "photo-backup",
        form: "design",
        prompt: "Design a photo backup service for a phone, upload only and resumable.",
        judgeLooksFor: [
          "Uploads straight to object storage with signed URLs; no bytes through the API.",
          "Chunked or multipart upload, resumed by finding which parts arrived.",
          "A metadata row per photo with status, marked ready from the completion event.",
          "A retry does not store a photo twice, for example through a content hash or a client-made ID.",
          "No download path or CDN in the design; it need not be mentioned.",
        ],
      },
      {
        id: "last-item-order",
        form: "design",
        prompt: "Design order placement so that the last item cannot be sold twice.",
        judgeLooksFor: [
          "The rule stated: stock never goes below zero, and each unit is sold once.",
          "A conditional update, a row lock or a version check inside one transaction.",
          "Payment kept outside the transaction, with a hold that expires and returns the stock.",
          "Stale stock reads allowed for browsing, and the guarded write as the only source of truth.",
          "What the losing buyer is told.",
        ],
      },
    ],
    design: [
      {
        id: "bitly",
        form: "design",
        prompt:
          "Design a URL shortener. Before you start, list the building blocks you expect to need, then answer in the six fields.",
        judgeLooksFor: [
          "Requirements: users can shorten a long URL and are redirected when they open the short one, with something named as out of scope and numbers such as links created, redirects a second and redirect time.",
          "Entities and API: a link with its code and long URL, an endpoint that creates one and returns the short URL, and an endpoint that takes the code and answers with a redirect (301, 302 or similar).",
          "Short codes that never point to two URLs, such as a counter written in base 62, or a hash or random code with a uniqueness check and a retry.",
          "A redirect that finds the long URL by code in one indexed lookup, with a cache or CDN only if the stated read rate calls for one.",
          "The create and the redirect as numbered steps that use the components named.",
          "A deep dive on one hard part with a working answer, such as unique codes across several servers, redirect speed, or expiry.",
          "Each component tied to a requirement, with none that no requirement needs.",
        ],
        link: {
          title: "Design a URL Shortener Like Bitly",
          url: "https://www.hellointerview.com/learn/system-design/problem-breakdowns/bitly",
        },
      },
      {
        id: "dropbox",
        form: "design",
        prompt:
          "Design a file storage service that keeps files in step across a user's devices. Before you start, list the building blocks you expect to need.",
        judgeLooksFor: [
          "Requirements: users can upload a file, download it, and have changes appear on their other devices, with something named as out of scope and numbers such as the largest file and how soon a change must sync.",
          "Entities and API: file metadata kept apart from the bytes, with endpoints to start an upload, download a file and get the changes since a point.",
          "File bytes going straight between the device and an object store, such as through signed URLs, with metadata in a database.",
          "Large files sent in chunks, so an interrupted upload resumes with only the missing chunks.",
          "A way for other devices to learn of a change, such as polling for changes, a push, or both, and then fetch only what they lack.",
          "The upload and the download or sync as numbered steps, with the file shown as ready only once its bytes are stored.",
          "A deep dive on one hard part with a working answer, such as two devices editing one file, resuming uploads, or sending only changed chunks.",
        ],
        link: {
          title: "Design a File Storage Service Like Dropbox",
          url: "https://www.hellointerview.com/learn/system-design/problem-breakdowns/dropbox",
        },
      },
      {
        id: "gopuff",
        form: "design",
        prompt:
          "Design a local delivery service that shows customers what they can have delivered from nearby warehouses and takes their orders. Before you start, list the building blocks you expect to need.",
        judgeLooksFor: [
          "Requirements: customers can see what is available near them and place an order, with something named as out of scope and numbers such as availability reads a second, orders a day or response time.",
          "Entities and API: items, warehouses, stock per item and warehouse, and orders, with an endpoint for availability by location and one that places an order.",
          "The warehouses that can deliver to the customer found from the location, such as by distance or travel time, and their stock combined.",
          "An availability read fast enough for the stated rate, such as an indexed query, replicas or a short cache, with slightly stale stock allowed when browsing.",
          "Order placement that checks and takes the stock atomically, such as a transaction or a conditional update, so the last item is not sold twice.",
          "The availability read and the order as numbered steps that use the components named.",
          "What happens when an item runs out between browsing and ordering, or when payment fails after the stock is taken.",
        ],
        link: {
          title: "Design a Local Delivery Service like Gopuff",
          url: "https://www.hellointerview.com/learn/system-design/problem-breakdowns/gopuff",
        },
      },
    ],
  },

  defence: [
    '"What is the one hard part of this product, and where in your design is it handled?"',
    '"Point at one box and tell me which requirement put it there."',
    '"Your cache goes down at peak. What happens to the database?"',
    '"Two people order the last one at the same moment. Walk me through both requests."',
  ],
} satisfies SubconceptInput;
