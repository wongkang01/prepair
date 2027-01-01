// SD-G2.2 API Patterns and Security, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Hop = { from: string; to: string; text: string; lost?: boolean };
type Row = (string | number)[];

// The last two links are the return paths of a refusal from the permission check and of the
// API's answer.
const links = [
  { from: "app", to: "authn" },
  { from: "authn", to: "authz" },
  { from: "authz", to: "api" },
  { from: "authz", to: "db" },
  { from: "api", to: "db" },
  { from: "authz", to: "app" },
  { from: "api", to: "app" },
];

/**
 * Preset A: a phone app, the two checks, the orders API and its database, which holds the
 * idempotency table and the orders table.
 */
function ordering(keys: Row[], orders: Row[], request: Hop | null, keyLit: number[] = []) {
  return {
    type: "system" as const,
    components: [
      { id: "app", label: "Phone app", kind: "client" as const },
      { id: "authn", label: "Authentication check", kind: "gateway" as const },
      { id: "authz", label: "Permission check", kind: "service" as const },
      { id: "api", label: "Orders API", kind: "service" as const },
      {
        id: "db",
        label: "Database",
        kind: "store" as const,
        data: [
          {
            kind: "table" as const,
            name: "idempotency_keys",
            columns: ["key", "caller", "status", "response"],
            rows: keys,
            highlight: keyLit,
          },
          {
            kind: "table" as const,
            name: "orders",
            columns: ["id", "caller", "total"],
            rows: orders,
          },
        ],
      },
    ],
    links,
    request,
  };
}

const pending: Row = ["green-yak", "lena", "in progress", ""];
const done501: Row = ["green-yak", "lena", "done", "201, order 501"];
const order501: Row = [501, "lena", "£26"];
const pendingCat: Row = ["grey-cat", "lena", "in progress", ""];
const doneCat: Row = ["grey-cat", "lena", "done", "201, order 502"];
const order502: Row = [502, "lena", "£26"];

/** Preset B: the same checks in front of an invoices API. Invoice 12 belongs to kai. */
function invoices(request: Hop | null, authn: string, authz: string) {
  return {
    type: "system" as const,
    components: [
      { id: "app", label: "Client", kind: "client" as const },
      {
        id: "authn",
        label: "Authentication check",
        kind: "gateway" as const,
        counters: [{ name: "result", value: authn }],
      },
      {
        id: "authz",
        label: "Permission check",
        kind: "service" as const,
        counters: [{ name: "result", value: authz }],
      },
      { id: "api", label: "Invoices API", kind: "service" as const },
      {
        id: "db",
        label: "Database",
        kind: "store" as const,
        data: [
          {
            kind: "table" as const,
            name: "invoices",
            columns: ["id", "owner"],
            rows: [[12, "kai"]],
          },
        ],
      },
    ],
    links,
    request,
  };
}

export default {
  id: "system-design.api-design.api-patterns",
  code: "SD-G2.2",
  track: "system-design",
  tier: "gold",
  subtier: 2,
  pattern: "API Design",
  name: "API Patterns and Security",
  summary:
    "The patterns every real API needs on top of its resources: pagination that survives a busy list, create calls that are safe to retry, one shape for errors, a caller identity taken from a verified token, a permission check on every request, and rate limits.",
  buildsOn: [
    "system-design.api-design.rest-resource-design",
    "system-design.networking-fundamentals.http-semantics",
  ],
  followedBy: [
    "system-design.scaling-a-service.timeouts-retries-and-circuit-breakers",
    "system-design.building-blocks.queues-and-streams",
  ],

  triggers: [
    "a very long list",
    "safe to retry",
    "charged twice",
    "who is calling",
    "too many requests",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A long list is served a page at a time. An offset says how many items to skip. A cursor names the last item seen and asks for what comes after it. Offsets can jump to any page; cursors cost the same at any depth. What offsets get wrong on a busy list is yours to find.",
      },
      {
        kind: "text",
        text: "A create call that times out may or may not have worked. The client makes one idempotency key for the operation and sends it with every attempt. The server stores the key with the response it gave, and answers a repeat with that stored response instead of doing the work again.",
      },
      {
        kind: "text",
        text: "Every error should come back in one shape, with a status code and a stable code that programs can read. A change is breaking when a client written for the old API can fail against the new one; accepting a new optional `sort` parameter is not.",
      },
      {
        kind: "text",
        text: "Authentication decides who is calling, from a token the server can verify. Authorisation decides whether that caller may do this to this resource, and runs on every request.",
      },
      {
        kind: "text",
        text: "A rate limit caps a caller's requests per period. A limited caller gets a status code of its own and a header saying when to try again. Who the limit protects is yours to work out.",
      },
    ],
    links: [
      {
        title: "API Design for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/api-design",
        note: "the sections on common API patterns and security considerations",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "pagination",
        title: "Offset or cursor",
        statement:
          "Compare offset and cursor pagination, and say what goes wrong with offsets when rows are being inserted.",
        opening:
          '"A marketplace shows a seller\'s reviews, a page of 25 at a time, newest first, and new reviews arrive every few seconds. How do you paginate it, and what breaks with offsets?"',
        level4:
          '"With offsets, page two means skip the first 25. If three reviews arrive while the buyer reads page one, everything shifts down by three, so page two starts with the last three reviews of page one again. A deletion does the opposite and skips one. Deep offsets are also slow, because the database still walks past every skipped row. So I would use a cursor: the response gives an opaque `next_cursor` that encodes the created time and ID of the last review shown, and the next request asks for reviews older than that. The ID breaks ties between reviews created in the same instant. Pages stay stable while reviews arrive, and every page costs the same with an index on the sort key. The trade-off is that a cursor cannot jump to a chosen page or cheaply show a total, which an offset can; for an admin table of a few hundred rows offsets are fine."',
        belowLevel4:
          "The player says offsets are fine because the list is sorted, or cannot say what a cursor holds.",
        followUps: [
          {
            when: "The player says offsets stay correct because the order is fixed.",
            ask: '"Two new reviews arrive between page one and page two. Which reviews does page two start with?"',
          },
        ],
      },
      {
        id: "idempotency-keys",
        title: "Idempotency keys",
        statement:
          "Make a create call retry-safe with a client-generated idempotency key that the server stores with the result.",
        opening:
          '"A ride app\'s request to book a ride times out, and the app tries again. How do you make sure the rider does not get two cars?"',
        level4:
          '"The app generates a unique key, such as a UUID, when the rider taps Book, and sends it with every attempt of that one booking, in an `Idempotency-Key` header. The server scopes keys to the caller. On a new key it records the key as in progress, books the ride, and stores the key with the response, say 201 and booking 9. A retry with the same key and the same body gets that stored response, and no second car. A retry while the first attempt is still running gets 409, so the app waits and tries again. The same key with a different body is a client bug and gets 422. Keys expire after a day or so. The key must come from the client: if the server made it, it would only reach the client in the response that was lost. The edge case is the app generating a new key on each retry, which defeats the whole thing."',
        belowLevel4:
          "The player has the server generate the key, or stores the key without the result, so a retry cannot be given the original answer.",
        followUps: [
          {
            when: "The player says the server should generate the key and return it.",
            ask: '"The response carrying that key is the one that was lost. What does the app send on its retry?"',
          },
        ],
      },
      {
        id: "errors-and-versions",
        title: "Errors and changes",
        statement:
          "Return errors in one consistent shape, and tell a breaking change from a compatible one.",
        opening:
          '"Your weather API returns errors in three different formats, and the mobile team wants to rename the `temp` field to `temperature`. What do you do about each?"',
        level4:
          '"Errors first: one envelope everywhere, with the right status code and a body such as an error object holding a stable machine code, a human message, the field at fault where there is one, and a request ID for support. Clients then write one error handler and branch on the code, never on the message text, and no error is ever hidden in a 200. Then the rename. Removing `temp` breaks every client already reading it, and old app versions stay installed for months. So I add `temperature` beside `temp`, which is compatible because clients ignore fields they do not know, mark `temp` as deprecated, and remove it only in a new version, `/v2`, or once usage has dropped to nothing. Adding optional fields or endpoints is compatible; renaming, removing, changing a type or making a field required is breaking."',
        belowLevel4:
          "The player renames the field in place, or returns errors as 200 with a message.",
      },
      {
        id: "authn-authz",
        title: "Authentication, authorisation",
        statement:
          "Tell authentication from authorisation, and take the caller's identity from the verified token.",
        opening:
          '"A hospital API gets a request to read a patient\'s scan. How does it decide who is asking, and whether they may see it?"',
        level4:
          "\"Authentication answers who is asking. The request carries a token, which the server verifies by its signature, issuer and expiry, and the caller's identity comes from inside that verified token: this is Dr Osei. Nothing else in the request counts as identity, not a doctor ID in the body, the path or a header, because the client can write anything there. If the token is missing or invalid the answer is 401. Authorisation answers whether Dr Osei may read this scan: is she on the patient's care team, or does she hold a role that allows it? If not, 403, or 404 if we do not want to reveal that the scan exists. They are separate steps, and passing the first says nothing about the second: every hospital employee is authenticated, and very few may read this scan. I would also log each access, because in a hospital who looked matters.\"",
        belowLevel4:
          "The player treats a valid token as permission, or reads the caller's identity from the request body or path.",
      },
      {
        id: "per-request-permission",
        title: "Check every request",
        statement: "Check permission on every request against the resource being touched.",
        opening:
          '"A tester changes the number in `/statements/{id}` and sees another customer\'s statement. What went wrong, and how do you stop it everywhere?"',
        level4:
          '"The endpoint checked that the caller was logged in, then loaded whatever statement the path named. That is a missing authorisation check, often called an insecure direct object reference. The fix is to load the statement and compare its owner with the caller from the token on every request, returning 404 or 403 when they differ, or to query with both conditions, so another customer\'s row is never fetched at all. To stop it everywhere I put the check in one place every handler must pass through, such as a policy function or the data access layer, and add tests that call each endpoint as the wrong user. Hiding a button in the app, checking only on the list endpoint, or trusting a check made when the page was opened do not count: the attacker sends requests directly. Random IDs make guessing harder but are not a permission check."',
        belowLevel4:
          "The player relies on the list endpoint, the interface or hard-to-guess IDs instead of a check on each request.",
      },
      {
        id: "rate-limits",
        title: "Rate limits",
        statement:
          "Explain what rate limiting protects and what the client sees when it is limited.",
        opening:
          '"A public translation API starts timing out at lunchtime because one customer runs huge batches. What do you add, and what does that customer see?"',
        level4:
          '"A rate limit per API key, such as a number of requests per minute, with a bigger allowance for paying tiers. It protects the service\'s capacity and the other customers, who should not slow down because one caller is busy, and it caps costs and blunts abuse such as password guessing. The limited customer gets 429 Too Many Requests, with `Retry-After` saying how many seconds to wait, and ideally headers showing the limit and what is left, so a well-behaved client can pace itself instead of hitting the wall. Their requests over the limit are refused, not queued. The edge case is a limit counted separately on each server: with ten servers the real limit is ten times what we meant, so the count must be shared. For the batches I would also offer a batch endpoint or a queue, so the customer has a proper way to send bulk work."',
        belowLevel4:
          "The player answers with 500 or 403 for a limited caller, or cannot say who the limit protects.",
      },
    ],
  },

  drills: [
    {
      id: "offset-pages",
      type: "trace",
      title: "Pages of a busy ticket list",
      subskills: ["pagination"],
      prompt: [
        "A support desk lists tickets newest first, 3 to a page. Tickets are named by letter. At the start the list is H, G, F, E, D, C, B, A, with H the newest.",
        "Rows 1 to 3 run in order and use offsets. Rows 4 to 6 start again from the same eight tickets and use a cursor: `before=X` returns the tickets older than ticket X.",
        "For each request, give the tickets returned, say whether the reader sees a repeat or misses a ticket, and say why. A ticket created after the reader's first page does not count as missed.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          { id: "returned", label: "Tickets returned", marking: "judged" },
          {
            id: "problem",
            label: "Problem",
            marking: "choice",
            options: ["None", "A repeat", "A ticket missed"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`GET /tickets?offset=0&limit=3`",
            cells: { returned: "H, G, F", problem: "None", why: "The first three." },
          },
          {
            prompt: "Ticket I is created, then `GET /tickets?offset=3&limit=3`",
            cells: {
              returned: "F, E, D",
              problem: "A repeat",
              why: "I pushed everything down one place, so F is now fourth and is shown again.",
            },
          },
          {
            prompt: "Ticket G is deleted, then `GET /tickets?offset=6&limit=3`",
            cells: {
              returned: "B, A",
              problem: "A ticket missed",
              why: "The list is now I, H, F, E, D, C, B, A. Skipping six lands past C, which the reader never sees.",
            },
          },
          {
            prompt: "Starting again: `GET /tickets?limit=3`",
            cells: {
              returned: "H, G, F",
              problem: "None",
              why: "The first three. Nothing has changed yet.",
            },
          },
          {
            prompt: "Ticket I is created, then `GET /tickets?before=F&limit=3`",
            cells: {
              returned: "E, D, C",
              problem: "None",
              why: "The cursor names a ticket, not a position, so the new ticket at the top changes nothing below F.",
            },
          },
          {
            prompt: "Ticket D is deleted, then `GET /tickets?before=C&limit=3`",
            cells: {
              returned: "B, A",
              problem: "None",
              why: "D was already shown, and nothing older than C moved.",
            },
          },
        ],
      },
    },
    {
      id: "rows-read",
      type: "predict",
      title: "What a deep page costs",
      subskills: ["pagination"],
      prompt: [
        "An events table holds 2,000,000 rows, read newest first, 50 to a page. An index on the creation time lets the database start at any timestamp at once, but it cannot start at the nth row, so an offset makes it step past every skipped row.",
        "Give the rows the database reads for each request, and say why.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          { id: "rows", label: "Rows read", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Page 1, with an offset",
            cells: { rows: "50", why: "Nothing to skip." },
            calc: { rows: "0 * 50 + 50" },
          },
          {
            prompt: "Page 3, with an offset",
            cells: { rows: "150", why: "It steps past 100 rows to return 50." },
            calc: { rows: "2 * 50 + 50", why: "2 * 50" },
          },
          {
            prompt: "Page 400, with an offset",
            cells: {
              rows: "20,000",
              why: "It steps past 19,950 rows to return 50.",
            },
            calc: { rows: "399 * 50 + 50", why: "399 * 50" },
          },
          {
            prompt: "Page 400, reached by following cursors",
            cells: {
              rows: "50",
              why: "The cursor holds the last timestamp seen, so the index starts right there.",
            },
            calc: { rows: "0 + 50" },
          },
          {
            prompt: "All 400 pages in turn, with offsets",
            cells: {
              rows: "4,010,000",
              why: "1 + 2 + ... + 400 pages' worth: the total grows with the square of the depth.",
            },
            calc: { rows: "sum(p * 50 for p in range(1, 401))" },
          },
          {
            prompt: "All 400 pages in turn, with cursors",
            cells: { rows: "20,000", why: "Each row is read once." },
            calc: { rows: "400 * 50" },
          },
        ],
      },
    },
    {
      id: "page-shape",
      type: "implement",
      title: "The response of a paginated list",
      subskills: ["pagination", "errors-and-versions"],
      prompt: [
        "A shop's order history is listed newest first with cursor pagination: `GET /orders?limit=20`, and then the same with the cursor of the page before.",
        "For each case, give the status the client gets, and write the body the server returns with its fields. In the second case, write the client's request instead of a body.",
      ],
      answer: {
        promptLabel: "Case",
        columns: [
          { id: "status", label: "Status", marking: "exact" },
          { id: "returns", label: "Body, or the request", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A page in the middle of the list",
            cells: {
              status: "200",
              returns:
                '`{"items": [...], "next_cursor": "b3JkZXI..."}`: the orders, and a cursor for the next page',
            },
          },
          {
            prompt: "The client's request for the page after that one",
            cells: {
              status: "200",
              returns:
                "`GET /orders?limit=20&cursor=b3JkZXI...`: the same query, with the cursor from the page before",
            },
          },
          {
            prompt: "The last page",
            cells: {
              status: "200",
              returns: '`{"items": [...], "next_cursor": null}`, which tells the client to stop',
            },
          },
          {
            prompt: "A customer with no orders at all",
            cells: {
              status: "200",
              returns: '`{"items": [], "next_cursor": null}`. An empty list is not an error.',
            },
          },
          {
            prompt: "A cursor the server cannot decode",
            cells: {
              status: "400",
              returns:
                "The API's usual error shape, saying that the cursor is not valid, with a code such as `invalid_cursor`",
            },
            accept: { status: ["422"] },
          },
          {
            prompt: "`limit=5000`, which is more orders than the server can send in one response",
            cells: {
              status: "200",
              returns: "A page at the server's maximum, such as 100 orders, with a `next_cursor`",
            },
            accept: { status: ["400", "422"] },
          },
        ],
      },
      markingNotes: [
        "An `offset` or a page number is not a cursor, so the first three rows are wrong with one.",
        "The field names are yours to choose, and the cursor may be opaque or hold plain values.",
        "404 is wrong for a customer with no orders: the list exists, and it is empty.",
        "For `limit=5000`, 400 or 422 is as good an answer when the error gives the largest limit allowed.",
      ],
    },
    {
      id: "same-key-again",
      type: "predict",
      title: "Repeated requests with idempotency keys",
      subskills: ["idempotency-keys"],
      prompt: [
        "A takeaway app places orders with `POST /orders`, which charges the customer's card and answers 201 Created for a new order. Each request carries an `Idempotency-Key` header.",
        "The server keeps each key for 24 hours, per caller, with the request body and the response it sent. A repeated key with the same body gets the stored response. A repeated key with a different body gets 422. A repeated key whose first request is still running gets 409.",
        "All rows come from one customer, in order. Give the status the app gets for the last request in each row, the number of charges so far once every request in the row has finished, and why.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          { id: "status", label: "Status", marking: "exact" },
          { id: "charges", label: "Charges so far", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "An order for £18 with key `blue-fox`",
            cells: { status: "201", charges: "1", why: "A new key, so the order is placed." },
            calc: { charges: "0 + 1" },
          },
          {
            prompt: "The response is lost, and the app sends the same body with `blue-fox` again",
            cells: {
              status: "201",
              charges: "1",
              why: "The key is known and the body matches, so the stored response comes back and nothing is charged.",
            },
            calc: { charges: "1 + 0" },
          },
          {
            prompt: "The app sends `blue-fox` again, with the total changed to £21",
            cells: {
              status: "422",
              charges: "1",
              why: "Same key, different body: a client bug, refused rather than guessed at.",
            },
            calc: { charges: "1 + 0" },
          },
          {
            prompt:
              "A new order with key `red-owl`, then the same request again while the first is still charging the card",
            cells: {
              status: "409",
              charges: "2",
              why: "The repeat is refused while the first is in progress. The first then finishes and charges once.",
            },
            calc: { charges: "1 + 1" },
          },
          {
            prompt:
              "The customer taps Order again for the same basket, and the app makes a fresh key `tan-elk`",
            cells: {
              status: "201",
              charges: "3",
              why: "A new key looks like a new order, so the customer is charged twice for one basket.",
            },
            calc: { charges: "2 + 1" },
          },
          {
            prompt: "Two days later, the app replays its `blue-fox` request from a stale queue",
            cells: {
              status: "201",
              charges: "4",
              why: "The key expired after 24 hours, so the server sees a new order.",
            },
            calc: { charges: "3 + 1" },
          },
        ],
      },
    },
    {
      id: "breaking-or-compatible",
      type: "predict",
      title: "Breaking or compatible",
      subskills: ["errors-and-versions"],
      prompt: [
        "A food delivery API has phone apps in the field that update slowly. Existing clients ignore response fields they do not know.",
        "Say whether each change breaks existing clients, and why.",
      ],
      table: {
        promptLabel: "Change",
        columns: [
          {
            id: "kind",
            label: "Kind",
            marking: "choice",
            options: ["Breaking", "Compatible"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Add an optional `nickname` field to the profile response",
            cells: { kind: "Compatible", why: "Old clients ignore the new field." },
          },
          {
            prompt: "Rename `zip` to `postcode` in the address response",
            cells: { kind: "Breaking", why: "Old clients read `zip` and now find nothing." },
          },
          {
            prompt: "Require a new `currency` field when creating an order",
            cells: {
              kind: "Breaking",
              why: "Old clients do not send it, so their orders are now refused.",
            },
          },
          {
            prompt: "Add a new endpoint, `GET /receipts`",
            cells: { kind: "Compatible", why: "Nobody calls it until they choose to." },
          },
          {
            prompt: 'Send `price` as the string `"4.50"` instead of the number `4.5`',
            cells: {
              kind: "Breaking",
              why: "A client doing arithmetic on a number now gets text.",
            },
          },
          {
            prompt: "Make the `phone` field optional when creating an order",
            cells: {
              kind: "Compatible",
              why: "Old clients still send it, and it is still accepted.",
            },
          },
          {
            prompt: "Remove `DELETE /cards/{id}`",
            cells: { kind: "Breaking", why: "Old clients that remove cards now get an error." },
          },
          {
            prompt: "Answer 404 instead of 200 with an empty list for a customer with no orders",
            cells: {
              kind: "Breaking",
              why: "A client that treated 200 and an empty list as normal now sees an error.",
            },
          },
        ],
      },
    },
    {
      id: "error-envelope",
      type: "implement",
      title: "One error shape for an invoicing API",
      subskills: ["errors-and-versions", "rate-limits"],
      prompt: [
        "Today each handler of an invoicing API reports errors its own way. Design one error shape that serves both the client's code and the person who reads the error.",
        "For each case, give the status and write the body in that shape, with any header that helps the client.",
      ],
      answer: {
        promptLabel: "Case",
        columns: [
          { id: "status", label: "Status", marking: "exact" },
          { id: "body", label: "Body, and any header", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`amount` is missing from a new invoice",
            cells: {
              status: "400",
              body: '`{"error": {"code": "missing_field", "message": "amount is required", "field": "amount", "request_id": "..."}}`',
            },
            accept: { status: ["422"] },
          },
          {
            prompt: "Invoice `inv_88` does not exist",
            cells: {
              status: "404",
              body: '`{"error": {"code": "not_found", "message": "no such invoice", "request_id": "..."}}`',
            },
          },
          {
            prompt: "The caller has used up its request allowance",
            cells: {
              status: "429",
              body: "The same shape with the code `rate_limited`, and a `Retry-After` header saying how long to wait",
            },
          },
          {
            prompt: "The token has expired",
            cells: {
              status: "401",
              body: "The same shape with a code such as `token_expired`",
            },
          },
          {
            prompt: "A bug throws an exception. Say also what the body must leave out",
            cells: {
              status: "500",
              body: "The same shape with a code such as `internal`. It leaves out the stack trace and any database message.",
            },
          },
        ],
      },
      markingNotes: [
        "What counts is one shape in every row, holding a code that a program can branch on and a message that a person can read. The names are yours.",
        "A request ID is a useful extra, and no answer needs one.",
        "The `WWW-Authenticate` header on the 401 is right too.",
      ],
    },
    {
      id: "auth-pipeline",
      type: "trace",
      title: "Requests through the two checks",
      subskills: ["authn-authz", "per-request-permission"],
      prompt: [
        "A photo app puts every request through two checks in order. Authentication verifies the token's signature and expiry and takes the caller from inside it. Authorisation loads the album and allows its owner anything, and allows anyone the owner shared it with to read it.",
        "Album 5 belongs to rosa and is shared with tom for reading. A request that passes both checks gets 200. The API does not hide from a caller that an album exists.",
        "Follow each request through the checks, and give the status it gets.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          {
            id: "authn",
            label: "Authentication",
            marking: "choice",
            options: ["Passes", "Fails"],
          },
          {
            id: "authz",
            label: "Authorisation",
            marking: "choice",
            options: ["Passes", "Fails", "Not reached"],
          },
          { id: "status", label: "Status", marking: "exact" },
        ],
        rows: [
          {
            prompt:
              'rosa\'s valid token: `PATCH /albums/5` with body `{"userId": "tom", "title": "Lakes"}`',
            cells: { authn: "Passes", authz: "Passes", status: "200" },
          },
          {
            prompt: "No `Authorization` header: `GET /albums/5`",
            cells: {
              authn: "Fails",
              authz: "Not reached",
              status: "401",
            },
          },
          {
            prompt: "tom's valid token: `GET /albums/5`",
            cells: {
              authn: "Passes",
              authz: "Passes",
              status: "200",
            },
          },
          {
            prompt: "tom's valid token: `DELETE /albums/5`",
            cells: {
              authn: "Passes",
              authz: "Fails",
              status: "403",
            },
          },
          {
            prompt: "tom's token, with its payload edited to say rosa: `DELETE /albums/5`",
            cells: {
              authn: "Fails",
              authz: "Not reached",
              status: "401",
            },
          },
          {
            prompt:
              'tom\'s valid token: `PATCH /albums/5` with body `{"userId": "rosa", "title": "Spain"}`',
            cells: {
              authn: "Passes",
              authz: "Fails",
              status: "403",
            },
          },
          {
            prompt: "rosa's token, which expired an hour ago: `GET /albums/5`",
            cells: {
              authn: "Fails",
              authz: "Not reached",
              status: "401",
            },
          },
        ],
      },
    },
    {
      id: "check-every-request",
      type: "predict",
      title: "A law firm's case files",
      subskills: ["per-request-permission", "authn-authz"],
      prompt: [
        "A law firm's case-file API verifies a token on every request. Each row describes how one endpoint decides what the caller may do.",
        "Say whether it is safe. If it is not, say how a caller gets round it and what the fix is. If it is, say why.",
      ],
      table: {
        promptLabel: "Endpoint",
        columns: [
          { id: "safe", label: "Safe", marking: "choice", options: ["Yes", "No"] },
          {
            id: "fix",
            label: "The way round it and the fix, or why it is safe",
            marking: "judged",
          },
        ],
        rows: [
          {
            prompt: "`GET /cases/{id}` checks the token, then loads and returns the case file",
            cells: {
              safe: "No",
              fix: "Any logged-in user changes the ID and reads any client's file. Compare the case's assigned lawyers with the caller, and refuse otherwise.",
            },
          },
          {
            prompt:
              "`GET /cases` returns only the caller's cases, so the team skipped the check on `GET /cases/{id}`",
            cells: {
              safe: "No",
              fix: "The caller never has to use the list. Each endpoint checks the resource it touches.",
            },
          },
          {
            prompt: "The app hides the Edit button from users who may not edit",
            cells: {
              safe: "No",
              fix: "Anyone can send the `PATCH` without the app. The server checks on the `PATCH`.",
            },
          },
          {
            prompt:
              "`PATCH /cases/{id}` trusts a check made when the user opened the case page earlier",
            cells: {
              safe: "No",
              fix: "Access may have been removed since, and the request can be sent without opening the page. Check on this request.",
            },
          },
          {
            prompt: "The admin check reads an `X-Role: admin` header that the app sets",
            cells: {
              safe: "No",
              fix: "The caller can set any header. Take the role from the verified token or from the server's own records.",
            },
          },
          {
            prompt:
              "`DELETE /cases/{id}` loads the case and checks that the caller is its lead lawyer before deleting",
            cells: {
              safe: "Yes",
              fix: "Identity from the token, permission against this case, on this request.",
            },
          },
        ],
      },
    },
    {
      id: "rate-limit-window",
      type: "predict",
      title: "Requests against a fixed window",
      subskills: ["rate-limits"],
      prompt: [
        "A photo API allows each user 5 requests in each 10-second window. Windows start at 0 s, 10 s, 20 s and so on, and each user's count starts again at 0 at the start of a window. Refused requests do not count.",
        "A refused request gets a `Retry-After` header giving the whole seconds until the next window starts.",
        "Rows run in order. Give the status, ade's count in the current window once the row is over, and the `Retry-After` value.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          { id: "status", label: "Status", marking: "exact" },
          { id: "count", label: "ade's count", marking: "exact" },
          { id: "retry", label: "Retry-After (s)", marking: "exact" },
        ],
        rows: [
          {
            prompt: "ade at 1 s, 2 s, 4 s and 5 s",
            cells: { status: "200", count: "4", retry: "None" },
            calc: { count: "1 + 1 + 1 + 1" },
          },
          {
            prompt: "ade at 7 s",
            cells: { status: "200", count: "5", retry: "None" },
            calc: { count: "4 + 1" },
          },
          {
            prompt: "ade at 8 s",
            cells: { status: "429", count: "5", retry: "2" },
            calc: { count: "5 + 0", retry: "10 - 8" },
          },
          {
            prompt: "bea at 8 s, her first request",
            cells: { status: "200", count: "5", retry: "None" },
            calc: { count: "5 + 0" },
          },
          {
            prompt: "ade at 9 s",
            cells: { status: "429", count: "5", retry: "1" },
            calc: { count: "5 + 0", retry: "10 - 9" },
          },
          {
            prompt: "ade at 12 s",
            cells: { status: "200", count: "1", retry: "None" },
            calc: { count: "0 + 1" },
          },
        ],
      },
    },
    {
      id: "what-limits-protect",
      type: "predict",
      title: "What a limit protects",
      subskills: ["rate-limits"],
      prompt: [
        "Each row is something that happens to an API with no rate limit.",
        "Say what suffers, and what the limit should count by.",
      ],
      table: {
        promptLabel: "Without a limit",
        columns: [
          { id: "suffers", label: "What suffers", marking: "judged" },
          { id: "key", label: "Count by", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A partner's script pulls the whole catalogue as fast as it can",
            cells: {
              suffers: "Every other caller: the servers and database are busy with one partner.",
              key: "The partner's API key",
            },
          },
          {
            prompt: "A bot tries thousands of passwords against `POST /sessions`",
            cells: {
              suffers: "The accounts being guessed at.",
              key: "The account being tried, and the caller's IP address, since the bot has no key of its own",
            },
          },
          {
            prompt: "A buggy app retries a failed call in a tight loop",
            cells: {
              suffers: "The service's capacity, which the loop eats while nothing succeeds.",
              key: "The user or the device",
            },
          },
          {
            prompt: "A free-tier user runs the costly image filter all day",
            cells: {
              suffers: "The company's bill, and fairness between paying and free users.",
              key: "The user",
            },
          },
        ],
      },
      markingNotes: [
        "For the password bot, the account or the IP address alone is enough.",
        "Anyone who is really hurt is a right answer, such as the other users, or the company that pays the bill.",
      ],
    },
  ],

  visualisation: {
    views: [{ id: "system", type: "system" }],
    presets: [
      {
        id: "A",
        label: "An order, a lost response and a retry",
        steps: [
          { caption: "The starting state.", views: [ordering([], [], null)] },
          {
            caption: "lena taps Order. The app sends the request with a key it made.",
            views: [
              ordering([], [], {
                from: "app",
                to: "authn",
                text: "POST /orders, Idempotency-Key: green-yak, £26",
              }),
            ],
          },
          {
            caption: "The token is verified, and the caller is lena.",
            views: [
              ordering([], [], { from: "authn", to: "authz", text: "Token valid: caller lena" }),
            ],
          },
          {
            caption: "lena may place orders for herself.",
            views: [ordering([], [], { from: "authz", to: "api", text: "Allowed" })],
          },
          {
            caption: "The key is new, so the server claims it as in progress.",
            views: [
              ordering([pending], [], { from: "api", to: "db", text: "Insert key green-yak" }, [0]),
            ],
          },
          {
            caption: "The server places order 501 and charges £26.",
            views: [
              ordering([pending], [order501], {
                from: "api",
                to: "db",
                text: "Insert order 501",
              }),
            ],
          },
          {
            caption: "The server stores the response with the key.",
            views: [
              ordering(
                [done501],
                [order501],
                { from: "api", to: "db", text: "Key green-yak: 201, order 501" },
                [0],
              ),
            ],
          },
          {
            caption: "The response is lost on the way back.",
            ask: {
              kind: "value",
              prompt: "What does the app know now?",
              answer: "Nothing. It cannot tell whether the order was placed.",
            },
            views: [
              ordering([done501], [order501], {
                from: "api",
                to: "app",
                text: "201 Created, order 501",
                lost: true,
              }),
            ],
          },
          {
            caption: "The app times out and sends the same request with the same key.",
            ask: {
              kind: "value",
              prompt: "How many charges will there be after this request?",
              answer: "One. The key is already stored.",
            },
            views: [
              ordering([done501], [order501], {
                from: "app",
                to: "authn",
                text: "POST /orders, Idempotency-Key: green-yak, £26",
              }),
            ],
          },
          {
            caption: "The token is verified again.",
            views: [
              ordering([done501], [order501], {
                from: "authn",
                to: "authz",
                text: "Token valid: caller lena",
              }),
            ],
          },
          {
            caption: "The permission check passes again.",
            views: [ordering([done501], [order501], { from: "authz", to: "api", text: "Allowed" })],
          },
          {
            caption: "The server finds lena's key green-yak already done.",
            views: [
              ordering(
                [done501],
                [order501],
                { from: "api", to: "db", text: "Look up key green-yak: found" },
                [0],
              ),
            ],
          },
          {
            caption: "The stored response goes back. One order, one charge.",
            views: [
              ordering([done501], [order501], {
                from: "api",
                to: "app",
                text: "201 Created, order 501",
              }),
            ],
          },
        ],
        switches: [
          {
            id: "new-key",
            label: "The app makes a new key for the retry",
            steps: [
              { caption: "The starting state.", views: [ordering([], [], null)] },
              {
                caption: "lena taps Order. The app sends the request with a key it made.",
                views: [
                  ordering([], [], {
                    from: "app",
                    to: "authn",
                    text: "POST /orders, Idempotency-Key: green-yak, £26",
                  }),
                ],
              },
              {
                caption: "The token is verified, and the caller is lena.",
                views: [
                  ordering([], [], {
                    from: "authn",
                    to: "authz",
                    text: "Token valid: caller lena",
                  }),
                ],
              },
              {
                caption: "lena may place orders for herself.",
                views: [ordering([], [], { from: "authz", to: "api", text: "Allowed" })],
              },
              {
                caption: "The key is new, so the server claims it as in progress.",
                views: [
                  ordering(
                    [pending],
                    [],
                    { from: "api", to: "db", text: "Insert key green-yak" },
                    [0],
                  ),
                ],
              },
              {
                caption: "The server places order 501 and charges £26.",
                views: [
                  ordering([pending], [order501], {
                    from: "api",
                    to: "db",
                    text: "Insert order 501",
                  }),
                ],
              },
              {
                caption: "The server stores the response with the key.",
                views: [
                  ordering(
                    [done501],
                    [order501],
                    { from: "api", to: "db", text: "Key green-yak: 201, order 501" },
                    [0],
                  ),
                ],
              },
              {
                caption: "The response is lost on the way back.",
                views: [
                  ordering([done501], [order501], {
                    from: "api",
                    to: "app",
                    text: "201 Created, order 501",
                    lost: true,
                  }),
                ],
              },
              {
                caption: "The app retries, but with a key it has just made.",
                ask: {
                  kind: "value",
                  prompt: "Will the server recognise this as a repeat?",
                  answer: "No. It has never seen grey-cat.",
                },
                views: [
                  ordering([done501], [order501], {
                    from: "app",
                    to: "authn",
                    text: "POST /orders, Idempotency-Key: grey-cat, £26",
                  }),
                ],
              },
              {
                caption: "The token is verified.",
                views: [
                  ordering([done501], [order501], {
                    from: "authn",
                    to: "authz",
                    text: "Token valid: caller lena",
                  }),
                ],
              },
              {
                caption: "The permission check passes.",
                views: [
                  ordering([done501], [order501], { from: "authz", to: "api", text: "Allowed" }),
                ],
              },
              {
                caption: "The key is new, so the server claims it.",
                views: [
                  ordering(
                    [done501, pendingCat],
                    [order501],
                    { from: "api", to: "db", text: "Insert key grey-cat" },
                    [1],
                  ),
                ],
              },
              {
                caption: "The server places order 502 and charges £26 again.",
                views: [
                  ordering([done501, pendingCat], [order501, order502], {
                    from: "api",
                    to: "db",
                    text: "Insert order 502",
                  }),
                ],
              },
              {
                caption: "The server stores the second response.",
                views: [
                  ordering(
                    [done501, doneCat],
                    [order501, order502],
                    { from: "api", to: "db", text: "Key grey-cat: 201, order 502" },
                    [1],
                  ),
                ],
              },
              {
                caption: "The app gets 201, and lena has been charged twice for one basket.",
                views: [
                  ordering([done501, doneCat], [order501, order502], {
                    from: "api",
                    to: "app",
                    text: "201 Created, order 502",
                  }),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Three callers through the two checks",
        steps: [
          { caption: "Invoice 12 belongs to kai.", views: [invoices(null, "", "")] },
          {
            caption: "A request arrives with no token.",
            views: [
              invoices({ from: "app", to: "authn", text: "GET /invoices/12, no token" }, "", ""),
            ],
          },
          {
            caption: "Nobody is identified, so it stops here.",
            ask: {
              kind: "choice",
              prompt: "Which status?",
              options: ["401", "403", "404"],
              answer: "401",
            },
            views: [
              invoices({ from: "authn", to: "app", text: "401 Unauthorized" }, "no caller", ""),
            ],
          },
          {
            caption: "mia sends the same request with her valid token.",
            views: [
              invoices({ from: "app", to: "authn", text: "GET /invoices/12, mia's token" }, "", ""),
            ],
          },
          {
            caption: "Her token is verified: the caller is mia.",
            views: [
              invoices(
                { from: "authn", to: "authz", text: "Token valid: caller mia" },
                "caller mia",
                "",
              ),
            ],
          },
          {
            caption: "The permission check reads who owns invoice 12.",
            views: [
              invoices(
                { from: "authz", to: "db", text: "Owner of invoice 12? kai" },
                "caller mia",
                "",
              ),
            ],
          },
          {
            caption: "mia is not kai, so she is refused.",
            ask: {
              kind: "value",
              prompt: "She passed authentication. Why is she still refused?",
              answer: "Knowing who she is does not mean she may read kai's invoice.",
            },
            views: [
              invoices(
                { from: "authz", to: "app", text: "403 Forbidden" },
                "caller mia",
                "mia is not the owner",
              ),
            ],
          },
          {
            caption: "kai sends the request with his valid token.",
            views: [
              invoices({ from: "app", to: "authn", text: "GET /invoices/12, kai's token" }, "", ""),
            ],
          },
          {
            caption: "His token is verified: the caller is kai.",
            views: [
              invoices(
                { from: "authn", to: "authz", text: "Token valid: caller kai" },
                "caller kai",
                "",
              ),
            ],
          },
          {
            caption: "The check reads the owner again, on this request too.",
            views: [
              invoices(
                { from: "authz", to: "db", text: "Owner of invoice 12? kai" },
                "caller kai",
                "",
              ),
            ],
          },
          {
            caption: "kai owns it, so the request goes on.",
            views: [
              invoices(
                { from: "authz", to: "api", text: "Allowed" },
                "caller kai",
                "kai is the owner",
              ),
            ],
          },
          {
            caption: "The API returns the invoice.",
            views: [
              invoices(
                { from: "api", to: "app", text: "200 OK with invoice 12" },
                "caller kai",
                "kai is the owner",
              ),
            ],
          },
        ],
      },
    ],
  },

  questions: {
    multipleChoice: [
      {
        id: "offset-shift",
        subskill: "pagination",
        question:
          "A feed is read with offsets, 40 posts to a page. Four new posts arrive between page one and page two. What does page two show?",
        options: [
          {
            correct: false,
            text: "Exactly the next 40 posts after page one",
            wrongIdea: "Offset pagination is stable while rows are inserted.",
          },
          {
            correct: true,
            text: "The last four posts of page one again, then the next 36",
          },
          {
            correct: false,
            text: "The next 40 posts, with the four new ones at the top",
            wrongIdea: "Offset pagination is stable while rows are inserted.",
          },
          {
            correct: false,
            text: "An error, because the list changed",
            wrongIdea: "The server detects that the list moved.",
          },
        ],
      },
      {
        id: "offset-strength",
        subskill: "pagination",
        question: "Which is a real advantage of offset pagination over a cursor?",
        options: [
          { correct: true, text: "The client can jump straight to any page number" },
          {
            correct: false,
            text: "Pages stay correct while new rows are inserted",
            wrongIdea: "Offset pagination is stable while rows are inserted.",
          },
          {
            correct: false,
            text: "Deep pages cost the database as little as the first page",
            wrongIdea: "Skipped rows cost nothing to skip.",
          },
          {
            correct: false,
            text: "It needs no sort order",
            wrongIdea: "Pages can be cut from an unordered list.",
          },
        ],
      },
      {
        id: "who-makes-key",
        subskill: "idempotency-keys",
        question: "Who should create the idempotency key for a create call?",
        options: [
          {
            correct: false,
            text: "The server, which sends it back in the response to the first attempt",
            wrongIdea: "The server generates the idempotency key.",
          },
          {
            correct: true,
            text: "The client, once for each operation, reused on every retry of it",
          },
          {
            correct: false,
            text: "The database, which uses the primary key of the row it inserts",
            wrongIdea:
              "The new row's ID can do the job, although the client only learns it from the response.",
          },
          {
            correct: false,
            text: "The client, which makes a fresh one for every attempt it sends",
            wrongIdea: "A key names an attempt rather than an operation.",
          },
        ],
      },
      {
        id: "known-key",
        subskill: "idempotency-keys",
        question:
          "A payroll API stores each idempotency key it sees but not the response, and refuses any key it has seen before. A payment goes through, its response is lost, and the app retries with the same key. What happens?",
        options: [
          {
            correct: false,
            text: "The payment is made twice, because the key holds no link to the first one",
            wrongIdea: "A stored key stops a repeat only if it points at the row that was created.",
          },
          {
            correct: false,
            text: "The app is refused, which proves to it that the payment was made",
            wrongIdea: "A key that has been seen must belong to an attempt that succeeded.",
          },
          {
            correct: true,
            text: "The app is refused, and still cannot tell how the payment ended",
          },
          {
            correct: false,
            text: "The app is refused, and cannot pay that person again until the key expires",
            wrongIdea: "A key belongs to the person being paid rather than to one operation.",
          },
        ],
      },
      {
        id: "breaking-change",
        subskill: "errors-and-versions",
        question:
          "A train times API has apps in the field that update slowly and ignore fields they do not know. Which change can ship without a new version?",
        options: [
          {
            correct: false,
            text: "Send `delay` in seconds instead of minutes, still as a whole number",
            wrongIdea: "A change is compatible as long as the field names and types stay the same.",
          },
          {
            correct: false,
            text: "Send `arrival` as null for a cancelled train, instead of the planned time",
            wrongIdea: "Widening what a field can hold does not affect the clients that read it.",
          },
          {
            correct: true,
            text: "Accept a full timestamp in the `from` parameter, as well as a date",
          },
          {
            correct: false,
            text: "Refuse a `from` date in the past, instead of returning an empty list",
            wrongIdea: "A stricter rule on a request affects only clients written after it.",
          },
        ],
      },
      {
        id: "valid-token-other-invoice",
        subskill: "authn-authz",
        question:
          "An API's log shows two refusals: 401 for Ana's request and 403 for Ben's. What can the team conclude?",
        options: [
          {
            correct: false,
            text: "Ana's token was good, but Ana may not do this. Ben's was missing or not valid.",
            wrongIdea: "401 means a known caller is not allowed, and 403 an unknown one.",
          },
          {
            correct: false,
            text: "Both tokens were good, but neither Ana nor Ben may do what they asked for.",
            wrongIdea: "Both codes say that a known caller is not allowed.",
          },
          {
            correct: false,
            text: "Neither token was good: one was missing, and the other had expired.",
            wrongIdea: "Every refusal comes from the check on the token.",
          },
          {
            correct: true,
            text: "Ana's token was missing or not valid. Ben's was good, but Ben may not do this.",
          },
        ],
      },
      {
        id: "identity-source",
        subskill: "authn-authz",
        question:
          "A gym app lists bookings. One request carries a token the server signed for user 31, a header `X-User-Id: 57`, and the query `?user=57`. Whom should the server treat as the caller?",
        options: [
          {
            correct: false,
            text: "User 57, because the app sets that header itself after the login",
            wrongIdea:
              "A value the app sets can be trusted, although anyone can send requests without the app.",
          },
          {
            correct: true,
            text: "User 31, because the server can tell whether the token was changed",
          },
          {
            correct: false,
            text: "User 57, because the header and the query confirm each other",
            wrongIdea:
              "An ID in the request proves who is calling, and two of them prove it better.",
          },
          {
            correct: false,
            text: "Neither, because the caller is unknown when the values differ",
            wrongIdea: "Every ID in a request counts towards who the caller is.",
          },
        ],
      },
      {
        id: "payslip-hole",
        subskill: "per-request-permission",
        question:
          "`GET /projects/{projectId}/files/{fileId}` checks that the caller is a member of the project in the path, then loads the file by `fileId` alone. Which files can a member of project 74 read?",
        options: [
          {
            correct: false,
            text: "Only project 74's, because the path ties each file to its project",
            wrongIdea: "The IDs in one path are known to belong together.",
          },
          {
            correct: false,
            text: "Any project's, by putting that project's ID in the path",
            wrongIdea: "A membership check passes for every project once it has passed for one.",
          },
          {
            correct: false,
            text: "Only the files in project 74 that they uploaded themselves",
            wrongIdea: "A check on the project also checks who owns each file in it.",
          },
          { correct: true, text: "Any project's, by putting that file's ID after project 74's" },
        ],
      },
      {
        id: "check-again",
        subskill: "per-request-permission",
        question:
          "An owner removes an editor from a shared document while the editor has it open. The editor then presses Save, and their token is good for another hour. What should decide whether the save goes through?",
        options: [
          {
            correct: false,
            text: "Whether the token is still valid, since it was issued to an editor",
            wrongIdea: "Being authenticated means being authorised.",
          },
          {
            correct: true,
            text: "The document's list of editors, as it stands when the save arrives",
          },
          {
            correct: false,
            text: "The document's list of editors, as it stood when the page was opened",
            wrongIdea: "A check made on an earlier request covers later ones.",
          },
          {
            correct: false,
            text: "Whether the token names an editor role, since its signature protects that",
            wrongIdea: "A role written in a token stays true for as long as the token does.",
          },
        ],
      },
      {
        id: "limited-client-sees",
        subskill: "rate-limits",
        question: "A parcel API answers one courier's app with 429. What does that tell the app?",
        options: [
          {
            correct: false,
            text: "The API is overloaded, and is turning every caller away for now",
            wrongIdea: "429 and 503 mean the same thing.",
          },
          {
            correct: false,
            text: "This caller's key has been switched off until somebody restores it",
            wrongIdea: "A limit is a permission decision, which a person has to lift.",
          },
          {
            correct: false,
            text: "The request has joined a queue, and will run once the rush is over",
            wrongIdea: "Requests over the limit are held back and run later.",
          },
          {
            correct: true,
            text: "This caller has used up its allowance, and may send again later",
          },
        ],
      },
      {
        id: "retry-after-value",
        subskill: "rate-limits",
        question:
          "A limit allows 240 requests in each 60-second window, and windows start on the minute. A client used all 240 by 37 s past the minute and sends another at 44 s. What should `Retry-After` say?",
        options: [
          {
            correct: false,
            text: "23 seconds",
            wrongIdea: "Counts from when the limit was reached.",
          },
          { correct: true, text: "16 seconds" },
          {
            correct: false,
            text: "60 seconds",
            wrongIdea: "A refusal starts a fresh window.",
          },
          {
            correct: false,
            text: "44 seconds",
            wrongIdea: "Counts the time already passed in the window.",
          },
        ],
      },
      {
        id: "limit-protects",
        subskill: "rate-limits",
        question:
          "A ticket API allows each user 15 requests a second. When a sale opens, 90,000 users each press Buy once, and the API falls over. Why did the limit not prevent it?",
        options: [
          {
            correct: true,
            text: "It stops one user from taking too much, and no user took too much",
          },
          {
            correct: false,
            text: "It was set too high: 3 requests a second would have held the load down",
            wrongIdea: "A lower limit for each user also caps what all of them send together.",
          },
          {
            correct: false,
            text: "Each server kept a count of its own, so users got past the limit",
            wrongIdea: "A limit that did not help must have been counted wrongly.",
          },
          {
            correct: false,
            text: "It starts to refuse a user only in the second after they exceed it",
            wrongIdea:
              "A limit acts on the next window rather than on the request that exceeds it.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "pattern",
        fields: [
          {
            id: "design",
            label: "Design",
            asks: "The endpoint, the headers or parameters, and the response shape.",
            subskills: ["pagination", "idempotency-keys", "errors-and-versions"],
          },
          {
            id: "stored",
            label: "What the server stores",
            asks: "What the server keeps to make this work and for how long, or why it keeps nothing.",
            subskills: ["idempotency-keys", "pagination"],
          },
          {
            id: "failure",
            label: "What goes wrong without it",
            asks: "The concrete failure the naive version has, with an example.",
            subskills: ["pagination", "idempotency-keys"],
          },
          {
            id: "edge",
            label: "Edge cases",
            asks: "Two edge cases and how the design handles them.",
            subskills: ["pagination", "idempotency-keys", "errors-and-versions"],
          },
        ],
      },
      {
        id: "permissions",
        fields: [
          {
            id: "per-endpoint",
            label: "Per endpoint",
            asks: "One line per endpoint: who may call it, and the status when someone else does.",
            subskills: ["per-request-permission", "authn-authz"],
          },
          {
            id: "identity",
            label: "Identity",
            asks: "Where the server learns who is calling, and the status when it cannot.",
            subskills: ["authn-authz"],
          },
          {
            id: "where-check",
            label: "Where the check runs",
            asks: "Where in the server the permission check runs, and against what.",
            subskills: ["per-request-permission"],
          },
        ],
      },
      {
        id: "critique",
        fields: [
          {
            id: "problem",
            label: "The problem",
            asks: "What is wrong, in one or two sentences.",
            subskills: ["authn-authz", "per-request-permission"],
          },
          {
            id: "attack",
            label: "The attack",
            asks: "A concrete request that exploits it.",
            subskills: ["authn-authz", "per-request-permission"],
          },
          {
            id: "fix",
            label: "The fix",
            asks: "The endpoint as it should be, and the check it runs.",
            subskills: ["authn-authz", "per-request-permission"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "live-feed",
        form: "pattern",
        prompt:
          "Add pagination to a feed that receives new posts all the time. Say how the server finds where the next page starts, and how the client knows that it has reached the end.",
        judgeLooksFor: [
          "Cursor pagination, and the failure it avoids: new posts shift the offsets, so a reader sees items again.",
          "A cursor that says where the last page ended, such as the time and the ID of its last post.",
          "A response with the items and the next cursor, and a clear sign of the end, such as a null cursor.",
          "What the server keeps, such as an index on the sort key, or why it keeps nothing for each reader.",
          "Two real edge cases handled, such as two posts with the same time, a deleted post, or posts added at the top.",
        ],
      },
      {
        id: "payment-retry",
        form: "pattern",
        prompt:
          "Make a payment creation call safe to retry, even when the retry arrives before the first attempt has finished.",
        judgeLooksFor: [
          "A key generated by the client once per payment and sent on every attempt.",
          "The server stores the key with the response it gave, and answers a repeat with that response.",
          "The key is claimed as in progress before the charge, so two attempts at once cannot both charge.",
          "Keys are kept for a stated time, such as a day.",
          "The failure without it: the response is lost, the call is sent again, and the customer pays twice.",
          "Two real edge cases handled, such as a changed body with the same key, or a retry after the key has expired.",
        ],
      },
      {
        id: "notes-permissions",
        form: "permissions",
        prompt:
          "A notes app has five endpoints: `GET /notes` lists notes, `POST /notes` creates one, and `GET`, `PATCH` and `DELETE /notes/{id}` read, edit and delete one. Each note has one owner, who can share it with other users for reading. There are no administrators. For each endpoint, state who may call it and where the check runs. For the list, say also which notes it returns.",
        judgeLooksFor: [
          "List and create: any caller with a valid token. The list returns only notes that this caller may read, such as their own and those shared with them.",
          "Read: the note's owner, and the users it is shared with.",
          "Edit and delete: the owner alone.",
          "403 or 404 for a known caller who may not touch the note.",
          "The caller comes from the verified token, with 401 when it is missing or not valid.",
          "The check runs on the server, on each request, against the stored note.",
        ],
      },
      {
        id: "delete-user-id",
        form: "critique",
        prompt:
          "An app removes a saved address with `DELETE /addresses/{id}?userId=83`. The server deletes the address if it belongs to the user in the query. Explain what is wrong with this call.",
        judgeLooksFor: [
          "The user ID is written by the client, so it proves nothing about who is calling.",
          "A concrete request in which one user puts another user's ID in the query and deletes that user's address.",
          "The endpoint without `userId`, with the caller taken from the verified token.",
          "A check that the address in the path belongs to that caller.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"What happens in your design if the client retries a create after a timeout?"',
    '"Where does your server learn who is calling, and where does it check what they may touch?"',
    '"A new item arrives while a user is paging through your list. What do they see?"',
    '"What does a client see when it is limited, and which callers does the limit protect?"',
  ],
} satisfies SubconceptInput;
