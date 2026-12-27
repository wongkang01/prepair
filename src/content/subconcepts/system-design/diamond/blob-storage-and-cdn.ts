// SD-D3.1 Blob Storage and CDN, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Hop = { from: string; to: string; text: string; lost?: boolean };
type Row = (string | number)[];

// Preset A: a hiking app. A member uploads a 6 MB summit photo with a signed URL, then two
// viewers near the same edge open it.

function hiking(opts: {
  photos: Row[];
  objects: Row[];
  cached: Row[];
  apiBytes: string;
  storeReads: number;
  request: Hop | null;
  photoHighlight?: number[];
}) {
  return {
    type: "system" as const,
    components: [
      { id: "phone", label: "Hiker's phone", kind: "client" as const },
      {
        id: "api",
        label: "API server",
        kind: "service" as const,
        counters: [{ name: "file bytes handled", value: opts.apiBytes }],
      },
      {
        id: "db",
        label: "Database",
        kind: "store" as const,
        data: [
          {
            kind: "table" as const,
            name: "photos",
            columns: ["id", "key", "size", "status"],
            rows: opts.photos,
            highlight: opts.photoHighlight ?? [],
          },
        ],
      },
      {
        id: "bucket",
        label: "Object store",
        kind: "store" as const,
        data: [
          { kind: "table" as const, name: "objects", columns: ["key", "size"], rows: opts.objects },
        ],
        counters: [{ name: "reads", value: opts.storeReads }],
      },
      {
        id: "edge",
        label: "Dublin edge",
        kind: "cdn" as const,
        data: [
          {
            kind: "table" as const,
            name: "copies",
            columns: ["key", "kept for"],
            rows: opts.cached,
          },
        ],
      },
      { id: "viewer1", label: "Viewer 1", kind: "client" as const },
      { id: "viewer2", label: "Viewer 2", kind: "client" as const },
    ],
    links: [
      { from: "phone", to: "api" },
      { from: "api", to: "db" },
      { from: "phone", to: "bucket" },
      { from: "bucket", to: "api" },
      { from: "viewer1", to: "edge" },
      { from: "viewer2", to: "edge" },
      { from: "edge", to: "bucket" },
    ],
    request: opts.request,
  };
}

const pending318: Row = [318, "photos/318.jpg", "6 MB", "pending"];
const ready318: Row = [318, "photos/318.jpg", "6 MB", "ready"];
const object318: Row = ["photos/318.jpg", "6 MB"];
const copy318: Row = ["photos/318.jpg", "12 hours"];

// Preset B: a surveyor uploads a 350 MB scan in seven 50 MB parts and loses the connection.

function survey(opts: { scans: Row[]; parts: Row[]; objects: Row[]; request: Hop | null }) {
  return {
    type: "system" as const,
    components: [
      { id: "laptop", label: "Surveyor's laptop", kind: "client" as const },
      { id: "api", label: "API server", kind: "service" as const },
      {
        id: "db",
        label: "Database",
        kind: "store" as const,
        data: [
          {
            kind: "table" as const,
            name: "scans",
            columns: ["id", "upload", "status"],
            rows: opts.scans,
          },
        ],
      },
      {
        id: "bucket",
        label: "Object store",
        kind: "store" as const,
        data: [
          {
            kind: "table" as const,
            name: "parts of u-5",
            columns: ["part", "size"],
            rows: opts.parts,
          },
          { kind: "table" as const, name: "objects", columns: ["key", "size"], rows: opts.objects },
        ],
      },
    ],
    links: [
      { from: "laptop", to: "api" },
      { from: "api", to: "db" },
      { from: "laptop", to: "bucket" },
      { from: "api", to: "bucket" },
    ],
    request: opts.request,
  };
}

const parts = (n: number): Row[] => Array.from({ length: n }, (_, i) => [i + 1, "50 MB"]);
const scanPending: Row[] = [[77, "u-5", "pending"]];

// Preset C: a shop overwrites its banner while an edge holds a copy for 4 hours.

function banner(opts: { stored: Row[]; cached: Row[]; request: Hop | null }) {
  return {
    type: "system" as const,
    components: [
      { id: "shopper", label: "Shopper", kind: "client" as const },
      {
        id: "edge",
        label: "Nearest edge",
        kind: "cdn" as const,
        data: [
          {
            kind: "table" as const,
            name: "copies",
            columns: ["key", "picture", "fresh until"],
            rows: opts.cached,
          },
        ],
      },
      {
        id: "bucket",
        label: "Object store",
        kind: "store" as const,
        data: [
          {
            kind: "table" as const,
            name: "objects",
            columns: ["key", "picture"],
            rows: opts.stored,
          },
        ],
      },
      { id: "admin", label: "Shop admin", kind: "client" as const },
    ],
    links: [
      { from: "shopper", to: "edge" },
      { from: "edge", to: "bucket" },
      { from: "admin", to: "bucket" },
    ],
    request: opts.request,
  };
}

const autumn: Row = ["banner.png", "autumn"];
const winter: Row = ["banner.png", "winter"];
const autumnCopy: Row = ["banner.png", "autumn", "13:00"];

export default {
  id: "system-design.building-blocks.blob-storage-and-cdn",
  code: "SD-D3.1",
  track: "system-design",
  tier: "diamond",
  subtier: 3,
  pattern: "Building Blocks",
  name: "Blob Storage and CDN",
  summary:
    "Keep file bytes in an object store and their details in the database, let clients move the bytes directly with signed URLs, serve them from edges near the user, and make large uploads resumable.",
  buildsOn: [
    "system-design.scaling-a-service.load-balancing",
    "system-design.core-concepts.caching",
    "system-design.storage-fundamentals.data-model-options",
  ],
  followedBy: ["system-design.small-designs.small-designs"],

  triggers: ["images or video", "large files", "upload", "resume", "users around the world"],

  primer: {
    body: [
      {
        kind: "text",
        text: "Photos, audio and backups belong in an object store: keys mapped to objects of any size, cheap per gigabyte and replicated for you. The database keeps a small row per file: owner, name, size, type, status and the object's key. A podcast host keeps each episode's audio under a key and lists episodes from its table.",
      },
      {
        kind: "text",
        text: "The service checks who is asking, then signs a URL that allows one operation on one key until a near expiry. The client sends or fetches the bytes with that URL, straight to the store. What breaks when bytes pass through the service is for you to work out.",
      },
      {
        kind: "text",
        text: "A CDN keeps copies at edge locations close to users. A request goes to a nearby edge. With a fresh copy, the edge answers; without one, it fetches the file from the origin, keeps it for a set time, and answers.",
      },
      {
        kind: "text",
        text: "Large uploads go in numbered parts, each sent and acknowledged on its own. After a dropped connection the client resends only the parts that were not acknowledged, then asks the store to join them in order.",
      },
      {
        kind: "text",
        text: "The upload ends at the store, so the row has to be told. The store emits an event when an object is created, and a handler marks the row ready. Until then the file stays pending and hidden.",
      },
    ],
    links: [
      {
        title: "Key Technologies",
        url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/key-technologies",
      },
      {
        title: "Amazon S3 User Guide: Download and upload objects with presigned URLs",
        url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html",
      },
      {
        title: "Amazon S3 User Guide: Uploading and copying objects using multipart upload",
        url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "bytes-and-metadata",
        title: "Bytes and metadata",
        statement: "Store the bytes in object storage and the metadata in the database.",
        opening:
          '"A recipe app lets cooks attach a short cooking video to each recipe. Where does the video go, and what goes in the database?"',
        level4:
          '"The video goes in an object store under a key the service chooses, such as one built from a new ID, never the user\'s file name. The database gets one row per video: the recipe it belongs to, the uploader, the key, size, content type, duration, a status of pending, ready or failed, and timestamps. The app lists and filters from that row and only touches the store to fetch bytes. Putting the bytes in a database column is the alternative I reject: rows of tens of megabytes bloat the table, slow its backups and replicas, and make every play a database read. The edge case is deletion: the row and the object can drift apart, so I mark the row deleted first, delete the object, and run a sweep for keys with no live row."',
        belowLevel4:
          "The player puts the file in a database column, or keeps no row at all and lists files by scanning the store.",
      },
      {
        id: "presigned-urls",
        title: "Signed URLs",
        statement: "Use a presigned URL so that the client uploads and downloads directly.",
        opening:
          '"Patients of a clinic upload photos of their letters from their phones. Walk me through how a photo gets stored without your servers touching it."',
        level4:
          "\"The phone asks the API for an upload, with the file's size and type. The API checks the patient's token and the limits, inserts a pending row with a new key, and signs a URL for one PUT to that key, valid for a few minutes and, where the store supports it, limited to that size and type. The phone sends the bytes straight to the store with it. Downloads work the same way: the API checks that the caller may see the file and signs a short GET URL. So each upload costs the API two small requests, and the store carries the bandwidth. The edge case is expiry: a slow phone may outlive the URL, and then it asks for a fresh one rather than me making URLs last for days. Handing the client the store's own credentials is the alternative I rule out, because they would allow any key.\"",
        belowLevel4:
          "The player has the file sent to the API first, or gives the client credentials for the whole bucket.",
      },
      {
        id: "cdn",
        title: "CDN hits and misses",
        statement:
          "Explain how a CDN serves from a location near the user and when it goes back to the origin.",
        opening:
          '"A fashion brand in Milan serves product photos to shoppers in Sydney. Trace the first and the second shopper\'s request for one photo."',
        level4:
          '"The first shopper\'s request goes to the CDN edge nearest Sydney. It has no copy, so it is a miss: the edge fetches the photo from the origin, the object store in Europe, keeps it for the time the cache headers allow, and returns it. That first request pays the long trip. The second shopper hits the same edge, which answers from its copy in a few milliseconds, and the origin sees nothing. The edge goes back to the origin when it has no copy, when its copy has expired, or when it was purged. The edge case is a change: if the brand overwrites the photo under the same key, edges keep serving the old one until it expires, so I put a version in the key and cache it for a long time. Serving every shopper from the origin is the alternative, and it costs each of them the round trip to Europe."',
        belowLevel4:
          "The player thinks every edge holds every file from the start, or that the CDN always serves the newest version.",
      },
      {
        id: "multipart",
        title: "Parts and resume",
        statement: "Split a large upload into parts and resume it by tracking the parts.",
        opening:
          '"A drone survey company uploads 26 GB flight recordings over site Wi-Fi that drops every few minutes. How do you make the upload survive that?"',
        level4:
          '"I use a multipart upload. The API starts one, gets an upload ID, and signs a URL per part. With 250 MB parts that is 104 parts, sent a few at a time. Each part is acknowledged on its own, and the client records which ones were. When the Wi-Fi drops, it reconnects, asks the store which parts it holds, and sends only the rest, so a drop costs at most the parts in flight instead of the whole file. When every part is in, a complete call joins them in order. I check the store\'s limit on the number of parts, which sets the smallest part size for the biggest file. The edge case is an upload that is never finished: its parts stay and are billed, so a lifecycle rule aborts uploads older than a few days. Restarting from the beginning is the alternative, and on this Wi-Fi it might never finish."',
        belowLevel4:
          "The player restarts a failed upload from the beginning, or cannot say how the client learns which parts arrived.",
      },
      {
        id: "completion-event",
        title: "Completion event",
        statement:
          "Keep the metadata row in step with object storage by acting on the completion event.",
        opening:
          '"Uploads finish in the store, but some files still show as processing in the app hours later. What went wrong, and how should the row learn?"',
        level4:
          '"Probably the row is marked ready by a call from the client after its upload, and some clients never make that call: the app was closed or the network dropped right after the last byte. The store is the one party that knows for certain that an object exists, so a handler acts on its object-created event and marks the matching row ready, checking the size and type against the row. The row must exist before the URL is signed, or an early event finds nothing. The handler must also cope with an event that arrives twice, which setting a status already does. A sweep that compares pending rows with the store catches any event that is lost. Trusting the client\'s call is the alternative I reject, because it fails exactly when the client fails."',
        belowLevel4:
          "The player relies on the client to report completion, or writes the row only after the upload.",
      },
      {
        id: "keep-bytes-out",
        title: "Bytes skip the servers",
        statement: "Say why file bytes should not pass through the application servers.",
        opening:
          '"A colleague wants every upload to stream through the API servers so they can check the file type. What do you say?"',
        level4:
          '"Through the servers, each upload holds a connection and its bandwidth for as long as the client takes to send it, so the fleet has to be sized for file traffic instead of requests, every byte crosses the network twice, and a deploy or a crashed server cuts off every upload in flight. With signed URLs the API handles two small requests per file and the store, which is built for this, carries the bytes. The type check still happens: the signed URL can often fix the declared type and size, and the completion handler can inspect the object, or a background job can scan it before the row is marked ready. The edge case is a tiny file, such as a 2 KB avatar crop, where passing through costs little, but I would still keep one path for all files."',
        belowLevel4:
          "The player thinks the servers must see the bytes to authorise or validate the upload.",
      },
    ],
  },

  drills: [
    {
      id: "upload-and-plays",
      type: "trace",
      title: "A demo track: upload, then four plays",
      subskills: ["presigned-urls", "cdn", "completion-event"],
      prompt: [
        "A music app lets bands upload demo tracks. It has API servers, a database, an object store, and a CDN whose edges keep a copy for 24 hours after fetching it; on a miss, an edge fetches straight from the object store. The API signs upload URLs that are valid for 15 minutes, and the store sends an event to the API's handler when an object is created.",
        "A band in Leeds uploads a 40 MB track. Listeners in Manchester reach the London edge, and listeners in Osaka reach the Tokyo edge.",
        "For each step, say where the message goes, whether it carries the track's bytes, what happens at the edge, and the state afterwards.",
      ],
      table: {
        promptLabel: "Step",
        columns: [
          { id: "hop", label: "From and to", marking: "judged" },
          { id: "bytes", label: "Carries the bytes", marking: "choice", options: ["Yes", "No"] },
          {
            id: "edge",
            label: "At the edge",
            marking: "choice",
            options: ["Hit", "Miss", "No edge"],
          },
          { id: "state", label: "State afterwards", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The band's app asks to upload `demo.mp3`, 40 MB.",
            cells: {
              hop: "App to API server, and back",
              bytes: "No",
              edge: "No edge",
              state:
                "The API checks the band's token, inserts track 812 as pending with the key `tracks/812.mp3`, and returns a URL signed for one `PUT` to that key.",
            },
          },
          {
            prompt: "The app sends the track.",
            cells: {
              hop: "App to object store, with the signed URL",
              bytes: "Yes",
              edge: "No edge",
              state:
                "The store checks the signature and the expiry and keeps the track at `tracks/812.mp3`. No API server saw a byte of it.",
            },
          },
          {
            prompt: "The store finishes writing the object.",
            cells: {
              hop: "Object store to the API's event handler",
              bytes: "No",
              edge: "No edge",
              state:
                "The created event names the key and the size. The handler marks track 812 ready, so it now appears in the band's list.",
            },
          },
          {
            prompt: "A listener in Manchester presses play.",
            cells: {
              hop: "Player to the London edge, then the edge to the object store",
              bytes: "Yes",
              edge: "Miss",
              state:
                "The edge has no copy, so it fetches the track from the origin, keeps it, and streams it to the player.",
            },
          },
          {
            prompt: "A second Manchester listener presses play ten minutes later.",
            cells: {
              hop: "Player to the London edge",
              bytes: "Yes",
              edge: "Hit",
              state: "The edge answers from its copy. The object store gets no request.",
            },
          },
          {
            prompt: "A listener in Osaka presses play.",
            cells: {
              hop: "Player to the Tokyo edge, then the edge to the object store",
              bytes: "Yes",
              edge: "Miss",
              state:
                "Each edge keeps its own copies, and the Tokyo edge has none yet, so this listener pays the trip to the origin.",
            },
          },
          {
            prompt: "A Manchester listener presses play 30 hours after the first play.",
            cells: {
              hop: "Player to the London edge, then the edge to the object store",
              bytes: "Yes",
              edge: "Miss",
              state:
                "The London copy expired 24 hours after it was fetched, 6 hours ago, so the edge goes back to the origin and keeps a fresh copy.",
            },
            calc: { state: "30 - 24" },
          },
          {
            prompt:
              "The band's app retries the upload with the same signed URL 20 minutes after it was issued.",
            cells: {
              hop: "App to object store",
              bytes: "Yes",
              edge: "No edge",
              state:
                "The store refuses it, because the URL expired 5 minutes earlier. The app must ask the API for a new one.",
            },
            calc: { state: "20 - 15" },
          },
        ],
      },
    },
    {
      id: "what-the-row-holds",
      type: "predict",
      title: "The row for a lecture recording",
      subskills: ["bytes-and-metadata"],
      prompt: [
        "A university app stores lecture recordings. A 1.2 GB recording of a chemistry lecture has just finished uploading.",
        "For each item, say where it is kept: in the database row for the recording, in the object store, or neither. Say why.",
      ],
      table: {
        promptLabel: "Item",
        columns: [
          {
            id: "where",
            label: "Kept in",
            marking: "choice",
            options: ["The row", "The object store", "Neither"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The recording's bytes",
            cells: {
              where: "The object store",
              why: "They are large and always read whole. In the database they would bloat the table, slow its backups, and make every play a database read.",
            },
          },
          {
            prompt: "The object key, such as `recordings/9f3c.mp4`",
            cells: {
              where: "The row",
              why: "It is the link from the row to the bytes.",
            },
          },
          {
            prompt: "The course and the lecture number",
            cells: {
              where: "The row",
              why: "The app lists and filters recordings by them, which a database does well and an object store does not.",
            },
          },
          {
            prompt: "The size and the content type",
            cells: {
              where: "The row",
              why: "The app shows them, and the completion handler checks them against what arrived.",
            },
          },
          {
            prompt: "A status of pending, ready or failed",
            cells: {
              where: "The row",
              why: "The app hides a recording until its upload is confirmed.",
            },
          },
          {
            prompt: "The signed URL the lecturer's laptop used for the upload",
            cells: {
              where: "Neither",
              why: "It expired minutes after it was issued. A new URL is signed for each request.",
            },
          },
          {
            prompt: "The checksum of the bytes",
            cells: {
              where: "The row",
              why: "Copied from the completion event, so the app can check integrity without asking the store. The store keeps its own copy as well.",
            },
            accept: { where: ["The object store"] },
          },
          {
            prompt: "The full CDN address students use to play it",
            cells: {
              where: "Neither",
              why: "It is built from the key when a page is served. Stored, it breaks the day the CDN's domain changes.",
            },
          },
        ],
      },
    },
    {
      id: "edge-or-origin",
      type: "predict",
      title: "A shoe photo changes colour",
      subskills: ["cdn"],
      prompt: [
        "A shoe shop's product page shows `shoe-41.jpg`, a photo of a blue shoe. Its CDN edges keep a copy for 60 minutes after fetching it, and the page itself is not cached. Shoppers in France reach the Paris edge, and shoppers in Brazil reach the São Paulo edge. On a miss, an edge fetches straight from the object store. No edge has a copy at minute 0.",
        "At minute 25 the shop overwrites `shoe-41.jpg` in the object store with a photo of the red version.",
        "For each request, say who answers, which colour the shopper sees, and why.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          {
            id: "served",
            label: "Served from",
            marking: "choice",
            options: ["The edge's copy", "The origin, through the edge"],
          },
          { id: "colour", label: "Colour seen", marking: "choice", options: ["Blue", "Red"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Minute 0: a shopper in Lyon",
            cells: {
              served: "The origin, through the edge",
              colour: "Blue",
              why: "The Paris edge has no copy. It fetches one, fresh until minute 60.",
            },
            calc: { why: "0 + 60" },
          },
          {
            prompt: "Minute 10: a shopper in Paris",
            cells: {
              served: "The edge's copy",
              colour: "Blue",
              why: "The Paris copy is still fresh.",
            },
          },
          {
            prompt: "Minute 20: a shopper in Recife",
            cells: {
              served: "The origin, through the edge",
              colour: "Blue",
              why: "The São Paulo edge has its own empty cache. It fetches a copy, fresh until minute 80.",
            },
            calc: { why: "20 + 60" },
          },
          {
            prompt: "Minute 30: a shopper in Lille",
            cells: {
              served: "The edge's copy",
              colour: "Blue",
              why: "The Paris copy is fresh, and nothing tells the edge that the store changed.",
            },
          },
          {
            prompt: "Minute 61: a shopper in Nantes",
            cells: {
              served: "The origin, through the edge",
              colour: "Red",
              why: "The Paris copy expired at minute 60, so the edge fetches the red photo.",
            },
            calc: { why: "0 + 60" },
          },
          {
            prompt: "Minute 70: a shopper in Recife",
            cells: {
              served: "The edge's copy",
              colour: "Blue",
              why: "The São Paulo copy was fetched at minute 20 and stays fresh until minute 80, after the Paris edge has already turned red.",
            },
            calc: { why: "20 + 60" },
          },
          {
            prompt:
              "Minute 70: a shopper in Recife, if at minute 25 the shop had instead stored the red photo as `shoe-41-v2.jpg` and pointed the page at it",
            cells: {
              served: "The origin, through the edge",
              colour: "Red",
              why: "A new key is a new object to every edge, so its first request anywhere is a miss, and nobody sees blue once the page changes.",
            },
          },
        ],
      },
    },
    {
      id: "upload-flow",
      type: "implement",
      title: "Repair photos, step by step",
      subskills: ["presigned-urls", "completion-event", "bytes-and-metadata"],
      prompt: [
        "A housing association's app lets a tenant report a repair with up to five photos, each up to 15 MB. Staff open the photos from a web page. The photos are private to the tenant and staff.",
        "Write the upload flow, from the tenant pressing send to staff seeing the photos. For each stage, say who sends what to whom, and why.",
      ],
      answer: {
        promptLabel: "Stage",
        columns: [
          { id: "who", label: "Who sends what to whom", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Before anything is stored",
            cells: {
              who: "The app sends the API `POST /repairs/{repairId}/photos` with the name, size and type of each photo.",
              why: "The API checks that the tenant owns the repair and that each size and type is allowed before anything is stored.",
            },
          },
          {
            prompt: "What the API records",
            cells: {
              who: "The API inserts one row per photo into the database, with a new key and the status pending.",
              why: "The row exists before the bytes, so the completion event always finds it.",
            },
          },
          {
            prompt: "What the API returns",
            cells: {
              who: "The API returns one signed `PUT` URL per photo, each for its own key, valid for a few minutes, and, where the store supports it, limited to the declared size and type.",
              why: "Each URL allows exactly one upload and nothing else.",
            },
          },
          {
            prompt: "The photos travel",
            cells: {
              who: "The app sends each photo straight to the object store with its URL, several at once.",
              why: "The bytes never touch the API servers.",
            },
          },
          {
            prompt: "Learning that an upload finished",
            cells: {
              who: "The object store sends an object-created event for each photo to a handler.",
              why: "The store knows for certain that the upload finished, even if the tenant has closed the app.",
            },
          },
          {
            prompt: "Updating the row",
            cells: {
              who: "The handler sets the matching row to ready, after checking the size and type in the event against the row.",
              why: "The row now matches the store. Setting a status twice is harmless if the event repeats.",
            },
          },
          {
            prompt: "Staff open the photos",
            cells: {
              who: "The staff page asks the API for the repair's photos. The API returns the ready rows, each with a signed `GET` URL valid for a few minutes.",
              why: "The photos are private, so they get short-lived URLs instead of a public CDN address.",
            },
          },
          {
            prompt: "Uploads that were abandoned",
            cells: {
              who: "A scheduled job deletes rows still pending after a day, and their objects if any.",
              why: "It clears uploads that were started and abandoned.",
            },
          },
        ],
      },
      markingNotes: [
        "Every stage up to updating the row is required. A flow in which the app sends the photos to the API fails subskill 2.",
        "A flow in which the app calls the API to say the upload is done is marked down for subskill 5 unless the event, or a sweep, also covers an app that never calls.",
        "Opening the photos through a public CDN address is marked down: the photos are private.",
      ],
    },
    {
      id: "resume-parts",
      type: "trace",
      title: "A 900 MB upload on a train",
      subskills: ["multipart"],
      prompt: [
        "A film editor uploads a 900 MB cut in 100 MB parts over a train's Wi-Fi. The store accepts at most 10,000 parts per upload. It keeps acknowledged parts until the upload is completed or aborted, and it keeps nothing of a part whose transfer was cut off.",
        "The connection drops when parts 1 to 5 have been acknowledged and 60 MB of part 6 has been sent.",
        "Answer each question with a number, and say how you got it. Sizes are in MB.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "exact" },
          { id: "how", label: "How", marking: "judged" },
        ],
        rows: [
          {
            prompt: "How many parts does the file have?",
            cells: { answer: "9", how: "900 MB in parts of 100 MB." },
            calc: { answer: "900 / 100" },
          },
          {
            prompt: "How many MB had been sent when the connection dropped?",
            cells: { answer: "560", how: "Five whole parts and 60 MB of the sixth." },
            calc: { answer: "5 * 100 + 60" },
          },
          {
            prompt: "After reconnecting, how many parts must the app send?",
            cells: {
              answer: "4",
              how: "It asks the store which parts it holds, gets 1 to 5, and sends 6 to 9. Part 6 starts again from its first byte.",
            },
            calc: { answer: "9 - 5" },
          },
          {
            prompt: "How many MB cross the network in total, with the resume?",
            cells: { answer: "960", how: "560 before the drop and four parts of 100 MB after it." },
            calc: { answer: "560 + 4 * 100", how: "5 * 100 + 60" },
          },
          {
            prompt:
              "How many MB cross the network in total if the upload restarts from the beginning?",
            cells: { answer: "1,460", how: "560 wasted, then the whole 900 again." },
            calc: { answer: "560 + 900", how: "5 * 100 + 60" },
          },
          {
            prompt:
              "The editor gives up and never completes or aborts the upload. How many MB does the store go on keeping, and billing, for it?",
            cells: {
              answer: "500",
              how: "Parts 1 to 5 stay until the upload is aborted. A lifecycle rule should abort stale uploads.",
            },
            calc: { answer: "5 * 100" },
          },
          {
            prompt:
              "The same tool must also upload a 2,000,000 MB archive. What is the smallest part size, in MB, that stays within the part limit?",
            cells: { answer: "200", how: "The archive divided by the 10,000-part limit." },
            calc: { answer: "2_000_000 / 10_000" },
          },
        ],
      },
    },
    {
      id: "row-in-step",
      type: "predict",
      title: "When the row and the store disagree",
      subskills: ["completion-event"],
      prompt: [
        "A design studio's app stores files. In design A, the API inserts a pending row, returns a signed URL, and marks the row ready when the app calls `POST /files/{fileId}/complete` after its upload. In design B, a handler marks the row ready when the object store sends its object-created event. Unless a row says otherwise, the row is inserted before the URL is returned.",
        "For each case, give what the row says once things settle, whether the file is in the store, and the problem, if any.",
      ],
      table: {
        promptLabel: "Case",
        columns: [
          {
            id: "row",
            label: "Row says",
            marking: "choice",
            options: ["Pending", "Ready", "No row"],
          },
          { id: "stored", label: "File in the store", marking: "choice", options: ["Yes", "No"] },
          { id: "problem", label: "Problem", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Design A: the upload finishes, and the phone's battery dies before the complete call.",
            cells: {
              row: "Pending",
              stored: "Yes",
              problem:
                "The file exists but is never shown. It is billed and invisible until a sweep finds it.",
            },
          },
          {
            prompt:
              "Design A: the upload fails halfway, and a bug in the app sends the complete call anyway.",
            cells: {
              row: "Ready",
              stored: "No",
              problem:
                "The app lists a file that fails to open, because nothing checked the store.",
            },
          },
          {
            prompt: "Design B: the upload finishes, and the phone's battery dies.",
            cells: {
              row: "Ready",
              stored: "Yes",
              problem: "None. The store sent the event, whatever happened to the phone.",
            },
          },
          {
            prompt: "Design B: the store delivers the same created event twice.",
            cells: {
              row: "Ready",
              stored: "Yes",
              problem:
                "None, because the handler sets a status, which gives the same row the second time.",
            },
          },
          {
            prompt:
              "Design B, but the API inserts the row after returning the URL, and a small file finishes uploading before the insert.",
            cells: {
              row: "Pending",
              stored: "Yes",
              problem:
                "The event found no row and was dropped. The row arrived later as pending, and nothing will mark it ready.",
            },
          },
          {
            prompt:
              "Design B: a user deletes a file. The API deletes the row, then its delete call to the store times out and is not retried.",
            cells: {
              row: "No row",
              stored: "Yes",
              problem:
                "The bytes stay, billed, with nothing pointing at them. Mark the row deleted, delete the object with retries, then remove the row, or sweep for orphan keys.",
            },
          },
        ],
      },
    },
    {
      id: "through-the-servers",
      type: "predict",
      title: "The cost of bytes through the API",
      subskills: ["keep-bytes-out"],
      prompt: [
        "A photo app peaks at 600 uploads a minute, each 12 MB. A phone takes 40 seconds to send one upload. Each API server can hold 100 uploads open at once, and uploads are spread evenly over the servers.",
        "Compare sending the photos through the API servers with signed URLs that send them straight to the object store. Answer each question with a number.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "answer", label: "Answer", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Through the servers: how many uploads are open at once at the peak?",
            cells: {
              answer: "400",
              why: "10 uploads start each second, and each stays open for 40 seconds.",
            },
            calc: { answer: "600 / 60 * 40", why: "600 / 60" },
          },
          {
            prompt: "Through the servers: how many API servers does it take just to hold them?",
            cells: { answer: "4", why: "400 open uploads at 100 a server." },
            calc: { answer: "400 / 100", why: "600 / 60 * 40" },
          },
          {
            prompt:
              "Through the servers: how many MB a second do the API servers receive from phones?",
            cells: {
              answer: "120",
              why: "And the same 120 MB a second again, sent on to the store.",
            },
            calc: { answer: "600 * 12 / 60", why: "600 * 12 / 60" },
          },
          {
            prompt:
              "Through the servers: a deploy restarts one of those servers at the peak. How many uploads fail?",
            cells: {
              answer: "100",
              why: "Every upload it was holding, and each phone starts again.",
            },
            calc: { answer: "400 / 4" },
          },
          {
            prompt:
              "With signed URLs: how many requests a second reach the API, counting one to start each upload and one completion event?",
            cells: { answer: "20", why: "Two small requests per photo, at 10 photos a second." },
            calc: { answer: "600 / 60 * 2", why: "600 / 60" },
          },
          {
            prompt: "With signed URLs: how many MB a second of photo data cross the API servers?",
            cells: { answer: "0", why: "The bytes go from the phone to the store." },
            calc: { answer: "0" },
          },
          {
            prompt: "With signed URLs: the same deploy happens. How many uploads fail?",
            cells: {
              answer: "0",
              why: "The uploads are between the phones and the store. At worst a few start requests are retried.",
            },
            calc: { answer: "0" },
          },
        ],
      },
    },
    {
      id: "cache-rules",
      type: "implement",
      title: "Which files go through the CDN",
      subskills: ["cdn", "presigned-urls"],
      prompt: [
        "A banking app's website serves the files below.",
        "For each, say how it is served, how long a copy may be kept at the edge, and how a change reaches users.",
      ],
      answer: {
        promptLabel: "File",
        columns: [
          {
            id: "served",
            label: "Served",
            marking: "choice",
            options: ["Public CDN", "Signed URL, no shared copy", "Through the API servers"],
          },
          { id: "keep", label: "Edge keeps a copy for", marking: "judged" },
          { id: "change", label: "How a change reaches users", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "The site's script bundle, named after a hash of its contents, such as `app.3f9a1c.js`",
            cells: {
              served: "Public CDN",
              keep: "A year",
              change: "A new build has new contents, so a new name. Nothing has to be purged.",
            },
          },
          {
            prompt: "A customer's monthly statement as a PDF",
            cells: {
              served: "Signed URL, no shared copy",
              keep: "Nothing at a shared edge",
              change: "Each download gets a fresh short-lived URL after a permission check.",
            },
          },
          {
            prompt: "The branch finder's map tiles, which change a few times a year",
            cells: {
              served: "Public CDN",
              keep: "Days, under versioned keys",
              change: "A new set of tiles goes under new keys, and the page points at them.",
            },
          },
          {
            prompt: "A notice that must be withdrawn everywhere within minutes if the lawyers ask",
            cells: {
              served: "Public CDN",
              keep: "A few minutes",
              change: "A purge on change, with the short expiry as the backstop.",
            },
          },
          {
            prompt:
              "A branch manager's photo on the branch's public page, which can be replaced at any time",
            cells: {
              served: "Public CDN",
              keep: "Long, if the key changes with each new photo",
              change:
                "Store each new photo under a new key, such as one with a version, and point the branch row at it.",
            },
          },
        ],
      },
      markingNotes: [
        "A long expiry on a file that keeps its name across changes, such as the notice, fails subskill 3: edges would serve the old version.",
        "Putting the statement on a public CDN fails: anyone with the address could read it.",
        "For the manager's photo, a short expiry on a fixed key is accepted with a note that it costs more trips to the origin.",
      ],
    },
    {
      id: "spot-object-storage",
      type: "trigger",
      title: "Eight unlabelled requirements",
      subskills: ["bytes-and-metadata", "multipart", "cdn"],
      prompt: [
        "Each requirement is shown without a label.",
        "Name the building block it calls for and the words that decided it.",
      ],
      statements: [
        {
          text: "Climbers post images or video of their routes, and a clip can run to 300 MB.",
          answer: "Object storage for the bytes, with the details in the database",
          subconcept: "system-design.building-blocks.blob-storage-and-cdn",
          why: '"Images or video" of that size are files, not rows.',
        },
        {
          text: "Architects share large files, building models of up to 8 GB, with their clients.",
          answer: "Object storage for the bytes, with the details in the database",
          subconcept: "system-design.building-blocks.blob-storage-and-cdn",
          why: '"Large files": the bytes go straight to an object store, through signed URLs and in parts.',
        },
        {
          text: "Engineers upload inspection reports from sites where the signal comes and goes, and an upload must resume where it stopped.",
          answer: "Multipart upload that tracks which parts arrived",
          subconcept: "system-design.building-blocks.blob-storage-and-cdn",
          why: '"Upload" with "resume": parts acknowledged one by one, and only the missing ones sent again.',
        },
        {
          text: "Our course videos are watched by users around the world, and viewers in Asia wait seconds for playback to start.",
          answer: "A CDN in front of the object store",
          subconcept: "system-design.building-blocks.blob-storage-and-cdn",
          why: '"Users around the world" waiting on distance: serve from edges near them.',
        },
        {
          text: "The same data is requested again and again: every visitor loads the same top-ten list, and the database is struggling.",
          answer: "A cache",
          subconcept: "system-design.core-concepts.caching",
          why: "Repeated reads of a small value from the database, which SD-D2.1 covers.",
        },
        {
          text: "The product reviews table no longer fits on one database server: too much data for one machine.",
          answer: "Sharding",
          subconcept: "system-design.core-concepts.sharding",
          why: "Rows, not files, outgrowing one database, which SD-D2.3 covers.",
        },
        {
          text: "Making three resolutions of each uploaded video takes too long to do in the request.",
          answer: "A queue and background workers",
          subconcept: "system-design.building-blocks.queues-and-streams",
          why: "The bytes are already stored; the slow part is work that can leave the request, which SD-D3.2 covers.",
        },
        {
          text: "Profiles are served across regions, and a user who edits theirs must see the edit straight away.",
          answer: "Replication with read-your-own-writes",
          subconcept: "system-design.core-concepts.replication-and-cap",
          why: '"Across regions" with a consistency need on small rows, which SD-D2.2 covers.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "system", type: "system" }],
    presets: [
      {
        id: "A",
        label: "A summit photo: signed upload, then two views",
        steps: [
          {
            caption: "The hiking app has an API, a database, an object store and a Dublin edge.",
            views: [
              hiking({
                photos: [],
                objects: [],
                cached: [],
                apiBytes: "0 MB",
                storeReads: 0,
                request: null,
              }),
            ],
          },
          {
            caption: "The phone asks to upload a 6 MB photo.",
            views: [
              hiking({
                photos: [],
                objects: [],
                cached: [],
                apiBytes: "0 MB",
                storeReads: 0,
                request: { from: "phone", to: "api", text: "POST /photos, 6 MB, image/jpeg" },
              }),
            ],
          },
          {
            caption: "The API inserts photo 318 as pending, with a key it chose.",
            views: [
              hiking({
                photos: [pending318],
                objects: [],
                cached: [],
                apiBytes: "0 MB",
                storeReads: 0,
                request: { from: "api", to: "db", text: "Insert photo 318, pending" },
                photoHighlight: [0],
              }),
            ],
          },
          {
            caption: "The API returns a URL signed for one PUT to that key, valid 10 minutes.",
            ask: {
              kind: "choice",
              prompt: "Where will the photo's bytes go next?",
              options: ["To the API server", "Straight to the object store", "To the database"],
              answer: "Straight to the object store",
            },
            views: [
              hiking({
                photos: [pending318],
                objects: [],
                cached: [],
                apiBytes: "0 MB",
                storeReads: 0,
                request: { from: "api", to: "phone", text: "201 with a signed PUT URL" },
              }),
            ],
          },
          {
            caption: "The phone sends the photo straight to the store.",
            views: [
              hiking({
                photos: [pending318],
                objects: [object318],
                cached: [],
                apiBytes: "0 MB",
                storeReads: 0,
                request: { from: "phone", to: "bucket", text: "PUT photos/318.jpg, 6 MB" },
              }),
            ],
          },
          {
            caption: "The store reports that the object now exists.",
            views: [
              hiking({
                photos: [pending318],
                objects: [object318],
                cached: [],
                apiBytes: "0 MB",
                storeReads: 0,
                request: { from: "bucket", to: "api", text: "Created: photos/318.jpg, 6 MB" },
              }),
            ],
          },
          {
            caption: "The handler marks photo 318 ready.",
            views: [
              hiking({
                photos: [ready318],
                objects: [object318],
                cached: [],
                apiBytes: "0 MB",
                storeReads: 0,
                request: { from: "api", to: "db", text: "Set photo 318 ready" },
                photoHighlight: [0],
              }),
            ],
          },
          {
            caption: "Viewer 1 opens the photo through the Dublin edge.",
            ask: {
              kind: "choice",
              prompt: "Will the edge answer from a copy?",
              options: ["Yes", "No"],
              answer: "No",
            },
            views: [
              hiking({
                photos: [ready318],
                objects: [object318],
                cached: [],
                apiBytes: "0 MB",
                storeReads: 0,
                request: { from: "viewer1", to: "edge", text: "GET photos/318.jpg" },
              }),
            ],
          },
          {
            caption: "The edge has no copy, so it fetches the photo from the store.",
            views: [
              hiking({
                photos: [ready318],
                objects: [object318],
                cached: [],
                apiBytes: "0 MB",
                storeReads: 1,
                request: { from: "edge", to: "bucket", text: "Miss: fetch photos/318.jpg" },
              }),
            ],
          },
          {
            caption: "The edge keeps a copy for 12 hours and sends the photo to viewer 1.",
            views: [
              hiking({
                photos: [ready318],
                objects: [object318],
                cached: [copy318],
                apiBytes: "0 MB",
                storeReads: 1,
                request: { from: "edge", to: "viewer1", text: "200, 6 MB" },
              }),
            ],
          },
          {
            caption: "Viewer 2, near the same edge, opens the photo.",
            ask: {
              kind: "value",
              prompt: "How many reads will the object store have served after this request?",
              answer: "Still 1. The edge answers from its copy.",
            },
            views: [
              hiking({
                photos: [ready318],
                objects: [object318],
                cached: [copy318],
                apiBytes: "0 MB",
                storeReads: 1,
                request: { from: "viewer2", to: "edge", text: "GET photos/318.jpg" },
              }),
            ],
          },
          {
            caption: "The edge answers from its copy, and the store sees nothing.",
            views: [
              hiking({
                photos: [ready318],
                objects: [object318],
                cached: [copy318],
                apiBytes: "0 MB",
                storeReads: 1,
                request: { from: "edge", to: "viewer2", text: "200 from the copy, 6 MB" },
              }),
            ],
          },
        ],
        switches: [
          {
            id: "through-the-api",
            label: "Send the photo through the API server",
            steps: [
              {
                caption: "The same app, but uploads go to the API server.",
                views: [
                  hiking({
                    photos: [],
                    objects: [],
                    cached: [],
                    apiBytes: "0 MB",
                    storeReads: 0,
                    request: null,
                  }),
                ],
              },
              {
                caption:
                  "The phone sends the whole photo to the API, which holds the connection until the last byte.",
                views: [
                  hiking({
                    photos: [],
                    objects: [],
                    cached: [],
                    apiBytes: "6 MB",
                    storeReads: 0,
                    request: { from: "phone", to: "api", text: "POST /photos with a 6 MB body" },
                  }),
                ],
              },
              {
                caption: "The API sends the same bytes on to the store.",
                ask: {
                  kind: "value",
                  prompt: "How many MB will have crossed the API server after this hop?",
                  answer: "12: 6 in from the phone and 6 out to the store.",
                },
                views: [
                  hiking({
                    photos: [],
                    objects: [object318],
                    cached: [],
                    apiBytes: "12 MB",
                    storeReads: 0,
                    request: { from: "api", to: "bucket", text: "PUT photos/318.jpg, 6 MB" },
                  }),
                ],
              },
              {
                caption: "The API inserts the row as ready.",
                views: [
                  hiking({
                    photos: [ready318],
                    objects: [object318],
                    cached: [],
                    apiBytes: "12 MB",
                    storeReads: 0,
                    request: { from: "api", to: "db", text: "Insert photo 318, ready" },
                    photoHighlight: [0],
                  }),
                ],
              },
              {
                caption:
                  "The phone gets its answer, after the API carried every byte twice for one small row.",
                views: [
                  hiking({
                    photos: [ready318],
                    objects: [object318],
                    cached: [],
                    apiBytes: "12 MB",
                    storeReads: 0,
                    request: { from: "api", to: "phone", text: "201 Created" },
                  }),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "A 350 MB scan in seven parts, with a dropped connection",
        steps: [
          {
            caption: "A surveyor's laptop is about to upload a 350 MB scan in 50 MB parts.",
            views: [survey({ scans: [], parts: [], objects: [], request: null })],
          },
          {
            caption: "The laptop asks the API to start the upload.",
            views: [
              survey({
                scans: [],
                parts: [],
                objects: [],
                request: { from: "laptop", to: "api", text: "POST /scans, 350 MB" },
              }),
            ],
          },
          {
            caption: "The API opens a multipart upload in the store and gets the ID u-5.",
            views: [
              survey({
                scans: [],
                parts: [],
                objects: [],
                request: { from: "api", to: "bucket", text: "Start a multipart upload: u-5" },
              }),
            ],
          },
          {
            caption: "The API inserts scan 77 as pending, with its upload ID.",
            views: [
              survey({
                scans: scanPending,
                parts: [],
                objects: [],
                request: { from: "api", to: "db", text: "Insert scan 77, pending" },
              }),
            ],
          },
          {
            caption: "The API returns the upload ID and one signed URL per part.",
            ask: {
              kind: "value",
              prompt: "How many part URLs does the laptop need?",
              answer: "7: 350 MB in parts of 50 MB.",
            },
            views: [
              survey({
                scans: scanPending,
                parts: [],
                objects: [],
                request: { from: "api", to: "laptop", text: "u-5 and 7 signed part URLs" },
              }),
            ],
          },
          {
            caption: "Part 1 arrives and is acknowledged.",
            views: [
              survey({
                scans: scanPending,
                parts: parts(1),
                objects: [],
                request: { from: "laptop", to: "bucket", text: "Part 1, 50 MB" },
              }),
            ],
          },
          {
            caption: "Part 2 arrives.",
            views: [
              survey({
                scans: scanPending,
                parts: parts(2),
                objects: [],
                request: { from: "laptop", to: "bucket", text: "Part 2, 50 MB" },
              }),
            ],
          },
          {
            caption: "Part 3 arrives.",
            views: [
              survey({
                scans: scanPending,
                parts: parts(3),
                objects: [],
                request: { from: "laptop", to: "bucket", text: "Part 3, 50 MB" },
              }),
            ],
          },
          {
            caption: "The connection drops halfway through part 4.",
            ask: {
              kind: "choice",
              prompt: "What will the store keep of part 4?",
              options: ["The half that arrived", "Nothing", "The whole part"],
              answer: "Nothing",
            },
            views: [
              survey({
                scans: scanPending,
                parts: parts(3),
                objects: [],
                request: { from: "laptop", to: "bucket", text: "Part 4, cut off", lost: true },
              }),
            ],
          },
          {
            caption: "Back online, the laptop asks which parts of u-5 arrived.",
            views: [
              survey({
                scans: scanPending,
                parts: parts(3),
                objects: [],
                request: { from: "laptop", to: "api", text: "GET /scans/77/parts" },
              }),
            ],
          },
          {
            caption: "The API asks the store to list the parts it holds.",
            views: [
              survey({
                scans: scanPending,
                parts: parts(3),
                objects: [],
                request: { from: "api", to: "bucket", text: "List parts of u-5" },
              }),
            ],
          },
          {
            caption: "The answer is parts 1, 2 and 3.",
            ask: {
              kind: "value",
              prompt: "How many parts are left to send?",
              answer: "4: parts 4 to 7.",
            },
            views: [
              survey({
                scans: scanPending,
                parts: parts(3),
                objects: [],
                request: { from: "api", to: "laptop", text: "Parts 1, 2 and 3" },
              }),
            ],
          },
          {
            caption: "Part 4 is sent again from its start, and arrives.",
            views: [
              survey({
                scans: scanPending,
                parts: parts(4),
                objects: [],
                request: { from: "laptop", to: "bucket", text: "Part 4, 50 MB" },
              }),
            ],
          },
          {
            caption: "Part 5 arrives.",
            views: [
              survey({
                scans: scanPending,
                parts: parts(5),
                objects: [],
                request: { from: "laptop", to: "bucket", text: "Part 5, 50 MB" },
              }),
            ],
          },
          {
            caption: "Part 6 arrives.",
            views: [
              survey({
                scans: scanPending,
                parts: parts(6),
                objects: [],
                request: { from: "laptop", to: "bucket", text: "Part 6, 50 MB" },
              }),
            ],
          },
          {
            caption: "Part 7 arrives.",
            views: [
              survey({
                scans: scanPending,
                parts: parts(7),
                objects: [],
                request: { from: "laptop", to: "bucket", text: "Part 7, 50 MB" },
              }),
            ],
          },
          {
            caption: "The laptop tells the API that every part is in.",
            views: [
              survey({
                scans: scanPending,
                parts: parts(7),
                objects: [],
                request: { from: "laptop", to: "api", text: "POST /scans/77/complete" },
              }),
            ],
          },
          {
            caption: "The API asks the store to join parts 1 to 7 into one object.",
            views: [
              survey({
                scans: scanPending,
                parts: [],
                objects: [["scans/77.bin", "350 MB"]],
                request: { from: "api", to: "bucket", text: "Complete u-5 with parts 1 to 7" },
              }),
            ],
          },
          {
            caption: "The store reports the new object.",
            views: [
              survey({
                scans: scanPending,
                parts: [],
                objects: [["scans/77.bin", "350 MB"]],
                request: { from: "bucket", to: "api", text: "Created: scans/77.bin, 350 MB" },
              }),
            ],
          },
          {
            caption: "The handler marks scan 77 ready.",
            views: [
              survey({
                scans: [[77, "u-5", "ready"]],
                parts: [],
                objects: [["scans/77.bin", "350 MB"]],
                request: { from: "api", to: "db", text: "Set scan 77 ready" },
              }),
            ],
          },
        ],
      },
      {
        id: "C",
        label: "A banner overwritten while an edge holds a copy",
        steps: [
          {
            caption: "The store holds the autumn banner. Edges keep a copy for 4 hours.",
            views: [banner({ stored: [autumn], cached: [], request: null })],
          },
          {
            caption: "At 09:00 a shopper asks the nearest edge for the banner.",
            views: [
              banner({
                stored: [autumn],
                cached: [],
                request: { from: "shopper", to: "edge", text: "GET banner.png" },
              }),
            ],
          },
          {
            caption: "The edge has no copy and fetches one from the store.",
            views: [
              banner({
                stored: [autumn],
                cached: [autumnCopy],
                request: { from: "edge", to: "bucket", text: "Miss: fetch banner.png" },
              }),
            ],
          },
          {
            caption: "The shopper sees the autumn banner.",
            views: [
              banner({
                stored: [autumn],
                cached: [autumnCopy],
                request: { from: "edge", to: "shopper", text: "200, autumn" },
              }),
            ],
          },
          {
            caption: "At 10:00 the admin overwrites `banner.png` with the winter banner.",
            views: [
              banner({
                stored: [winter],
                cached: [autumnCopy],
                request: { from: "admin", to: "bucket", text: "PUT banner.png, winter" },
              }),
            ],
          },
          {
            caption: "At 10:30 another shopper asks the same edge for the banner.",
            ask: {
              kind: "choice",
              prompt: "Which banner will this shopper see?",
              options: ["Autumn", "Winter"],
              answer: "Autumn",
            },
            views: [
              banner({
                stored: [winter],
                cached: [autumnCopy],
                request: { from: "shopper", to: "edge", text: "GET banner.png" },
              }),
            ],
          },
          {
            caption: "The edge's copy is fresh until 13:00, so it serves autumn.",
            views: [
              banner({
                stored: [winter],
                cached: [autumnCopy],
                request: { from: "edge", to: "shopper", text: "200, autumn, from the copy" },
              }),
            ],
          },
        ],
        switches: [
          {
            id: "new-key",
            label: "Store the winter banner under a new key",
            steps: [
              {
                caption: "The store holds the autumn banner. Edges keep a copy for 4 hours.",
                views: [banner({ stored: [autumn], cached: [], request: null })],
              },
              {
                caption: "At 09:00 a shopper asks the nearest edge for the banner.",
                views: [
                  banner({
                    stored: [autumn],
                    cached: [],
                    request: { from: "shopper", to: "edge", text: "GET banner.png" },
                  }),
                ],
              },
              {
                caption: "The edge has no copy and fetches one from the store.",
                views: [
                  banner({
                    stored: [autumn],
                    cached: [autumnCopy],
                    request: { from: "edge", to: "bucket", text: "Miss: fetch banner.png" },
                  }),
                ],
              },
              {
                caption: "The shopper sees the autumn banner.",
                views: [
                  banner({
                    stored: [autumn],
                    cached: [autumnCopy],
                    request: { from: "edge", to: "shopper", text: "200, autumn" },
                  }),
                ],
              },
              {
                caption:
                  "At 10:00 the admin stores the winter banner as `banner-2.png`, and the page now points at it.",
                views: [
                  banner({
                    stored: [autumn, ["banner-2.png", "winter"]],
                    cached: [autumnCopy],
                    request: { from: "admin", to: "bucket", text: "PUT banner-2.png, winter" },
                  }),
                ],
              },
              {
                caption: "At 10:30 another shopper's page asks for `banner-2.png`.",
                ask: {
                  kind: "choice",
                  prompt: "Will the edge answer from a copy?",
                  options: ["Yes", "No"],
                  answer: "No",
                },
                views: [
                  banner({
                    stored: [autumn, ["banner-2.png", "winter"]],
                    cached: [autumnCopy],
                    request: { from: "shopper", to: "edge", text: "GET banner-2.png" },
                  }),
                ],
              },
              {
                caption: "The edge has never seen this key, so it fetches it.",
                views: [
                  banner({
                    stored: [autumn, ["banner-2.png", "winter"]],
                    cached: [autumnCopy, ["banner-2.png", "winter", "14:30"]],
                    request: { from: "edge", to: "bucket", text: "Miss: fetch banner-2.png" },
                  }),
                ],
              },
              {
                caption: "The shopper sees winter at once, with no purge.",
                views: [
                  banner({
                    stored: [autumn, ["banner-2.png", "winter"]],
                    cached: [autumnCopy, ["banner-2.png", "winter", "14:30"]],
                    request: { from: "edge", to: "shopper", text: "200, winter" },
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
        id: "x-ray-images",
        subskill: "bytes-and-metadata",
        question:
          "A dental practice keeps X-ray images of about 35 MB each, and staff search them by patient and date. Where should the images and their details go?",
        options: [
          {
            correct: false,
            text: "Both in the database, the image in a binary column next to its details",
            wrongIdea: "File bytes belong in the database.",
          },
          {
            correct: true,
            text: "The images in an object store, and a row per image in the database with its key, patient and date",
          },
          {
            correct: false,
            text: "The images on the API server's disk, and the details in the database",
            wrongIdea: "Uploads must pass through the application servers, and stay on them.",
          },
          {
            correct: false,
            text: "Both in the object store, with patient and date as tags on each object",
            wrongIdea: "An object store can search by any field.",
          },
        ],
      },
      {
        id: "clip-row",
        subskill: "bytes-and-metadata",
        question:
          "A clip-sharing app's clips table has an ID, owner, title and duration. What else does each row need so the app can play the clip?",
        options: [
          {
            correct: false,
            text: "The clip's bytes, so one query returns everything",
            wrongIdea: "File bytes belong in the database.",
          },
          {
            correct: false,
            text: "The name of the API server that received the upload",
            wrongIdea: "Uploads must pass through the application servers, and stay on them.",
          },
          { correct: true, text: "The key of the clip's object in the store, and its status" },
          {
            correct: false,
            text: "The signed URL that was used to upload it",
            wrongIdea: "A signed URL can be stored and reused later.",
          },
        ],
      },
      {
        id: "what-a-url-allows",
        subskill: "presigned-urls",
        question: "What does a presigned upload URL allow its holder to do?",
        options: [
          { correct: true, text: "Send one object to one key, until the URL expires" },
          {
            correct: false,
            text: "Read and write any object in the bucket",
            wrongIdea: "A signed URL hands the client the store's credentials.",
          },
          {
            correct: false,
            text: "Send the file to the API server, which forwards it to the store",
            wrongIdea: "Uploads must pass through the application servers.",
          },
          {
            correct: false,
            text: "Upload a file and replace every cached copy of it at once",
            wrongIdea: "A CDN always holds the newest version.",
          },
        ],
      },
      {
        id: "stale-url",
        subskill: "presigned-urls",
        question:
          "A phone was given an upload URL that expires after 18 minutes. It goes offline and tries the URL 55 minutes later. What should happen?",
        options: [
          {
            correct: false,
            text: "The store accepts it, because the signature itself is still correct",
            wrongIdea: "A signed URL works for ever once signed.",
          },
          {
            correct: true,
            text: "The store refuses it, and the phone asks the API for a new URL",
          },
          {
            correct: false,
            text: "The phone sends the file to the API server instead",
            wrongIdea: "Uploads must pass through the application servers.",
          },
          {
            correct: false,
            text: "The API should have signed the URL for a week to avoid this",
            wrongIdea: "A longer-lived URL is safer for the user.",
          },
        ],
      },
      {
        id: "first-request-lima",
        subskill: "cdn",
        question:
          "A shopper in Lima asks for an image that no edge near Lima holds yet. What happens?",
        options: [
          {
            correct: true,
            text: "The nearest edge fetches it from the origin, keeps a copy, and returns it",
          },
          {
            correct: false,
            text: "It is a hit, because every edge holds every file",
            wrongIdea: "A CDN holds every file, and always the newest version.",
          },
          {
            correct: false,
            text: "The edge sends the shopper to the API server, which streams the image",
            wrongIdea: "Downloads must pass through the application servers.",
          },
          {
            correct: false,
            text: "The request fails until someone pushes the image to that edge",
            wrongIdea: "An edge cannot fetch on demand.",
          },
        ],
      },
      {
        id: "overwritten-banner",
        subskill: "cdn",
        question:
          "A company overwrites `header.png` in its object store. Its edges keep copies for 11 hours. What is true during the next 11 hours?",
        options: [
          {
            correct: false,
            text: "Everyone sees the new header at once",
            wrongIdea: "A CDN always holds the newest version.",
          },
          {
            correct: false,
            text: "The edges notice the change and refresh their copies",
            wrongIdea: "A CDN always holds the newest version.",
          },
          {
            correct: true,
            text: "Users whose edge already holds a copy may still see the old header",
          },
          {
            correct: false,
            text: "No one can see any header until the edges fetch again",
            wrongIdea: "An overwrite removes the copies at the edges.",
          },
        ],
      },
      {
        id: "parts-after-drop",
        subskill: "multipart",
        question:
          "A 7,040 MB file is uploaded in 64 MB parts. The connection drops after part 37 is acknowledged, partway through part 38. How many parts are sent after reconnecting?",
        options: [
          {
            correct: false,
            text: "110",
            wrongIdea: "A failed upload restarts from the beginning.",
          },
          {
            correct: false,
            text: "72",
            wrongIdea: "The part that was cut off arrived in full.",
          },
          { correct: true, text: "73" },
          {
            correct: false,
            text: "37",
            wrongIdea: "Counts the parts already sent, not the ones left.",
          },
        ],
      },
      {
        id: "which-parts",
        subskill: "multipart",
        question:
          "The uploading app crashes and loses its own record of which parts it sent. How does it find out what to send next?",
        options: [
          {
            correct: false,
            text: "It cannot, so it streams the whole file through the API server instead",
            wrongIdea: "Uploads must pass through the application servers.",
          },
          {
            correct: true,
            text: "It asks the store to list the parts it holds for that upload ID",
          },
          {
            correct: false,
            text: "It reads the parts back from the file's database row",
            wrongIdea: "File bytes belong in the database.",
          },
          {
            correct: false,
            text: "It sends every part again, because the store discards parts on a crash",
            wrongIdea: "A failed upload restarts from the beginning.",
          },
        ],
      },
      {
        id: "app-closed",
        subskill: "completion-event",
        question:
          "Users often close the app the moment an upload ends. Which design still marks the file's row ready?",
        options: [
          {
            correct: false,
            text: "The app calls the API to say the upload is done",
            wrongIdea: "The client can be trusted to report completion.",
          },
          {
            correct: true,
            text: "A handler acts on the store's object-created event",
          },
          {
            correct: false,
            text: "The API receives the upload itself and marks the row as it writes the file",
            wrongIdea: "Uploads must pass through the application servers.",
          },
          {
            correct: false,
            text: "The row is marked when an edge first serves the file",
            wrongIdea: "Ties the row to a download that may never happen.",
          },
        ],
      },
      {
        id: "event-twice",
        subskill: "completion-event",
        question:
          "The store delivers the object-created event for one file twice. What should the handler do with the second one?",
        options: [
          {
            correct: false,
            text: "Insert a new row for the file",
            wrongIdea: "Each event means a new file.",
          },
          { correct: true, text: "Set the row to ready again, which changes nothing" },
          {
            correct: false,
            text: "Copy the bytes into the row so the two events can be compared",
            wrongIdea: "File bytes belong in the database.",
          },
          {
            correct: false,
            text: "Delete the object, because a repeated event means the upload failed",
            wrongIdea: "A repeated event signals a failure.",
          },
        ],
      },
      {
        id: "why-not-through",
        subskill: "keep-bytes-out",
        question: "Why should a 2 GB video upload not pass through the application servers?",
        options: [
          {
            correct: false,
            text: "It must, so the servers can check that the user may upload",
            wrongIdea: "Uploads must pass through the application servers.",
          },
          {
            correct: true,
            text: "Each upload would hold a server connection and its bandwidth for minutes, so the fleet would grow with file traffic and a deploy would cut uploads off",
          },
          {
            correct: false,
            text: "It should go into the database instead, which handles large values well",
            wrongIdea: "File bytes belong in the database.",
          },
          {
            correct: false,
            text: "It is fine as long as each server is large enough",
            wrongIdea: "A bigger machine removes the cost.",
          },
        ],
      },
      {
        id: "bandwidth-sum",
        subskill: "keep-bytes-out",
        question:
          "Uploads of 45 MB arrive at 1,800 a minute. If they passed through the API servers on their way to the store, how many MB a second would cross the servers' network links, counting in and out?",
        options: [
          { correct: false, text: "1,350", wrongIdea: "Counts only the bytes coming in." },
          { correct: true, text: "2,700" },
          { correct: false, text: "162,000", wrongIdea: "Forgets to turn a minute into seconds." },
          {
            correct: false,
            text: "0",
            wrongIdea: "Assumes the bytes already skip the servers.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "upload-design",
        fields: [
          {
            id: "flow",
            label: "Flow",
            asks: "The upload as numbered steps, each naming who sends what to whom.",
            subskills: ["presigned-urls", "keep-bytes-out"],
          },
          {
            id: "url",
            label: "Signed URL",
            asks: "What the URL allows, for how long, and who signs it after which check.",
            subskills: ["presigned-urls"],
          },
          {
            id: "row",
            label: "Metadata row",
            asks: "The columns of the row, and where the bytes go.",
            subskills: ["bytes-and-metadata"],
          },
          {
            id: "completion",
            label: "Completion",
            asks: "How the row learns that the upload finished.",
            subskills: ["completion-event"],
          },
          {
            id: "failure",
            label: "Failure",
            asks: "What happens when the connection drops, and when an upload is abandoned.",
            subskills: ["multipart", "completion-event"],
          },
        ],
      },
      {
        id: "cdn-trace",
        fields: [
          {
            id: "first",
            label: "First request",
            asks: "Each hop of the first request, and what each edge or store holds afterwards.",
            subskills: ["cdn"],
          },
          {
            id: "second",
            label: "Second request",
            asks: "Each hop of the second request, and who answers.",
            subskills: ["cdn"],
          },
          {
            id: "origin",
            label: "Back to the origin",
            asks: "When the edge goes back to the origin.",
            subskills: ["cdn"],
          },
          {
            id: "change",
            label: "A new version",
            asks: "How a changed file reaches users who are served from an edge.",
            subskills: ["cdn"],
          },
        ],
      },
      {
        id: "file-row",
        fields: [
          {
            id: "columns",
            label: "Columns",
            asks: "Each column of the row and why the app needs it.",
            subskills: ["bytes-and-metadata"],
          },
          {
            id: "store",
            label: "In the store",
            asks: "What goes in the object store, and under which key.",
            subskills: ["bytes-and-metadata"],
          },
          {
            id: "status",
            label: "Status",
            asks: "The states of the row and what moves it between them.",
            subskills: ["completion-event"],
          },
          {
            id: "left-out",
            label: "Left out",
            asks: "What is deliberately not stored in the row, and why.",
            subskills: ["bytes-and-metadata", "presigned-urls"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "profile-photos",
        form: "upload-design",
        prompt:
          "Design the upload path for profile photos so that the bytes never pass through the application servers.",
        judgeLooksFor: [
          "A request to the API that checks the user and the declared size and type, and creates a pending row.",
          "A signed URL for one key, short-lived, bound to size and type.",
          "The phone uploading straight to the object store.",
          "The row marked ready from the store's completion event, not only from the client.",
        ],
      },
      {
        id: "another-continent",
        form: "cdn-trace",
        prompt: "Trace the first and the second request for one image from another continent.",
        judgeLooksFor: [
          "The first request going to the nearest edge, missing, and fetching from the distant origin.",
          "The edge keeping a copy for its time to live.",
          "The second request answered by that edge without reaching the origin.",
          "Expiry, a purge, or a missing copy as the reasons to go back to the origin.",
        ],
      },
      {
        id: "video-row",
        form: "file-row",
        prompt: "Say what is stored in the database row for an uploaded video.",
        judgeLooksFor: [
          "The object key, owner, title, size, content type, duration and timestamps.",
          "A status such as pending, processing, ready or failed.",
          "The bytes in the object store, not in the row.",
          "Names something deliberately not stored in the row, such as the bytes or a signed URL, with the reason.",
        ],
      },
      {
        id: "ten-gigabytes",
        form: "upload-design",
        prompt: "Design resumable upload for 10 GB files.",
        judgeLooksFor: [
          "A multipart upload started by the API, with an upload ID and a signed URL per part.",
          "A part size that respects the store's part limit, with the arithmetic.",
          "Parts acknowledged one by one, and a resume that lists the parts held and sends the rest.",
          "A complete call that joins the parts, and the row marked ready from the completion event.",
          "A lifecycle rule that aborts uploads that were never finished.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Which of your requests carry file bytes, and which servers do they touch?"',
    '"Your user closes the app the moment the upload ends. What does the row say an hour later?"',
    '"A file changes. When does a user served from an edge see the new version?"',
    '"The connection drops at 90 percent. How much is sent again?"',
  ],
} satisfies SubconceptInput;
