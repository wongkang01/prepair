// SD-G2.1 REST Resource Design: worked example 2 of CURRICULUM.md, the template for system
// design subconcepts.
import type { SubconceptInput } from "../../../schema";

const links = [
  { from: "client", to: "api" },
  { from: "api", to: "db" },
];
const loansColumns = ["id", "member", "book", "status"];

/** The library system of preset A: client, API server, and a database with two tables. */
function library(
  loans: (string | number)[][],
  book15: "available" | "unavailable",
  request: { from: string; to: string; text: string; lost?: boolean } | null,
  highlight: number[] = [],
) {
  return {
    type: "system" as const,
    components: [
      { id: "client", label: "Client", kind: "client" as const },
      { id: "api", label: "API server", kind: "service" as const },
      {
        id: "db",
        label: "Database",
        kind: "store" as const,
        data: [
          { kind: "table" as const, name: "loans", columns: loansColumns, rows: loans, highlight },
          {
            kind: "table" as const,
            name: "books",
            columns: ["id", "status"],
            rows: [[15, book15]],
          },
        ],
      },
    ],
    links,
    request,
  };
}

/** The photo system of preset B. */
function photoTags(
  rows: (string | number)[][],
  request: { from: string; to: string; text: string; lost?: boolean } | null,
) {
  return {
    type: "system" as const,
    components: [
      { id: "client", label: "Client", kind: "client" as const },
      { id: "api", label: "API server", kind: "service" as const },
      {
        id: "db",
        label: "Database",
        kind: "store" as const,
        data: [
          {
            kind: "table" as const,
            name: "photo_tags",
            columns: ["photo", "tag"],
            rows,
          },
        ],
      },
    ],
    links,
    request,
  };
}

const loan63 = [63, 8, 15, "active"];
const loan64 = [64, 8, 15, "active"];

export default {
  id: "system-design.api-design.rest-resource-design",
  code: "SD-G2.1",
  track: "system-design",
  tier: "gold",
  subtier: 2,
  pattern: "API Design",
  name: "REST Resource Design",
  summary:
    "Shape an API around the things in a system: plural nouns for resources, the right method and status code for each operation, and every input in its proper place.",
  buildsOn: ["system-design.networking-fundamentals.http-semantics"],
  followedBy: [
    "system-design.api-design.api-patterns",
    "system-design.delivery-framework.requirements-and-estimation",
    "system-design.relational-data.relational-modelling-and-sql",
    "system-design.communication-styles.protocol-choice",
    "system-design.scaling-a-service.timeouts-retries-and-circuit-breakers",
  ],

  triggers: [
    "design the API",
    "clients need to create, read, update and delete",
    "endpoints",
    "how does the client talk to the server",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A REST API exposes the things in a system, not the actions. Start from the core entities, name each as a plural noun, and give each a URL. An action that seems to need a verb usually creates or changes a thing: booking a table creates a reservation, and cancelling it changes that reservation.",
      },
      {
        kind: "text",
        text: "The HTTP method says what is being done to the resource. `GET` reads, `POST` creates, `PUT` replaces, `PATCH` changes part, and `DELETE` removes. The status code says how it went: 2xx worked, 4xx means the caller must change something, 5xx means the server failed.",
      },
      {
        kind: "text",
        text: "Two properties decide what a client may do after a timeout. A safe method changes nothing on the server. An idempotent method leaves the server in the same state whether it is sent once or several times. Which methods have which property, and what that means for a retry, is yours to work out from the drills.",
      },
      {
        kind: "text",
        text: "Input has four homes. The path identifies the resource, the query string filters or sorts a collection, the body carries the new data, and the auth token says who is calling.",
      },
      {
        kind: "text",
        text: "REST is the default. Leave it when a requirement gives a reason, which the last row of the rubric covers.",
      },
    ],
    links: [
      {
        title: "API Design for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/api-design",
        note: "the sections on API types and REST",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "resources",
        title: "Resources",
        statement: "Derive resources from the core entities and name them as plural nouns.",
        opening:
          '"A vet clinic has owners, pets and appointments. An owner can book an appointment for a pet and cancel it. What are your resources?"',
        level4:
          '"Owners, pets and appointments. I would not make endpoints called book or cancel. Booking creates an appointment, so it is a POST to appointments, and cancelling changes that appointment\'s status, so it is an update to one appointment. Treating the appointment as a thing also gives me somewhere to keep the slot, the vet and the reason for a cancellation, which an action endpoint would not."',
        belowLevel4:
          "The player lists verbs such as `/bookAppointment`, or cannot turn an action into a resource.",
      },
      {
        id: "methods-and-status",
        title: "Methods and status",
        statement: "Choose the method and the status code for each operation.",
        opening:
          '"Go through the operations on an appointment and give me the method and the status code for success and for the main failure."',
        level4:
          '"Booking is POST to appointments and returns 201 with the new appointment and its location. Reading one is GET and returns 200, or 404 if there is no such appointment. Cancelling is PATCH on that appointment and returns 200 with the updated one. If the slot is already taken, the booking returns 409, because the request was well formed and conflicts with the current state. A missing field is 400, no token is 401, and a valid token for a different owner is 403."',
        belowLevel4:
          "Everything returns 200, or errors are reported inside a 200 body, or the player mixes up 401 and 403.",
      },
      {
        id: "safe-and-idempotent",
        title: "Safe and idempotent",
        statement: "Explain safe and idempotent methods and what they mean for retries.",
        opening:
          '"The client sends the request that books an appointment and the connection drops before the response arrives. What should the client do, and what could go wrong?"',
        level4:
          '"The client cannot tell whether the booking was made. POST is not idempotent, so sending it again could book the pet twice. Whether the retry is harmless depends on the server: if it refuses a second booking of the same slot, the retry gets 409 and the client reads its appointments to find the first one; if not, there are now two. GET, PUT and DELETE are different: sending them twice leaves the server as it was after the first, so a blind retry is fine. The general fix for POST is an idempotency key, which is the next subconcept."',
        belowLevel4:
          'The player says "just retry" for POST, or defines idempotent as "returns the same response".',
        followUps: [
          {
            when: 'The player says "the client retries the POST".',
            ask: '"The first request did reach the server, and nothing stops a second booking. How many appointments exist after the retry?"',
          },
        ],
      },
      {
        id: "input-placement",
        title: "Where input goes",
        statement:
          "Put each input in the right place: path, query string, body, or the auth token.",
        opening:
          '"An owner lists one pet\'s upcoming appointments, soonest first. Tell me where each piece of input goes."',
        level4:
          '"The pet ID goes in the path, as `/pets/{id}/appointments`, because it names the collection. Who is asking comes from the token, never from the URL or the body, because the client could change those; the server then checks that the pet belongs to that owner and returns 403 if not. Upcoming and the sort order are optional, so they go in the query string. Nothing goes in a body, because it is a GET."',
        belowLevel4:
          "The caller's identity is read from the body or the query string, or filters are put in the path.",
      },
      {
        id: "relationships",
        title: "Nested or flat",
        statement: "Model relationships as nested or flat resources.",
        opening:
          '"Should appointments sit under pets, or at the top level with filters? When would you choose each?"',
        level4:
          '"I nest when the child only makes sense under one parent and the parent is always known, and I keep it flat when the relation is one optional filter among several. An appointment belongs to a pet, a vet and a day, so I would expose appointments at the top level with filters for pet, vet and date, and add the nested list under pets as a convenience. I would not go deeper than one level, because long nested paths are hard to keep stable."',
        belowLevel4:
          "The player nests three or four levels deep, or cannot give a rule for choosing.",
      },
      {
        id: "beyond-rest",
        title: "When not REST",
        statement: "Hear when REST is the wrong default and name the alternative.",
        opening: '"When would you not use REST for this clinic?"',
        level4:
          '"REST is my default because it is widely understood and fits create, read, update and delete. If the owners\' phone app and the reception dashboard need very different fields from the same data, GraphQL lets each ask for what it needs. If the booking service calls an internal billing service at a high rate, I would use an RPC framework such as gRPC for typed, compact calls. If the waiting-room screen must show the moment a vet is ready, the server has to push, which is not request and response at all, and I would look at server-sent events or WebSockets."',
        belowLevel4:
          "The player knows only REST, or picks GraphQL or gRPC with no requirement that calls for it.",
      },
    ],
  },

  drills: [
    {
      id: "request-sequence",
      type: "trace",
      title: "Ten requests against a library API",
      subskills: ["methods-and-status", "safe-and-idempotent"],
      prompt: [
        "Starting state: book 7 exists and is available, there are no loans, and members 3 and 5 exist.",
        "The rules: every endpoint needs a token, and each request carries a valid token for the member named, unless stated. A book with an active loan is unavailable, and the server refuses a loan for an unavailable book. Only the member who holds a loan may read it. Setting a loan's status to the value it already has succeeds.",
        "Give the status code and the server state after each request.",
      ],
      table: {
        promptLabel: "Request",
        columns: [
          { id: "status", label: "Status", marking: "exact" },
          { id: "state", label: "State afterwards", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`GET /books/7` as member 3",
            cells: { status: "200", state: "No change." },
          },
          {
            prompt: '`POST /loans` with body `{"bookId": 7}` as member 3',
            cells: {
              status: "201",
              state: "Loan 41 exists for member 3 and book 7, and book 7 is unavailable.",
            },
          },
          {
            prompt: "The same `POST /loans` again, sent by the client after a timeout",
            cells: { status: "409", state: "No change. There is still one loan." },
          },
          {
            prompt: "`GET /loans/41` as member 5",
            cells: {
              status: "403",
              state: "No change. A server may answer 404 instead, to hide that the loan exists.",
            },
            accept: { status: ["404"] },
          },
          {
            prompt: '`PATCH /loans/41` with body `{"status": "returned"}` as member 3',
            cells: { status: "200", state: "Loan 41 is returned and book 7 is available." },
            accept: { status: ["204"] },
          },
          {
            prompt: "The same `PATCH /loans/41` again",
            cells: {
              status: "200",
              state: "No change. Setting a field to a value it already has is idempotent.",
            },
            accept: { status: ["204"] },
          },
          {
            prompt: "`GET /members/3/loans?status=active` as member 3",
            cells: { status: "200", state: "No change. The body is an empty list, not a 404." },
          },
          {
            prompt: "`GET /books/999` as member 3",
            cells: { status: "404", state: "No change." },
          },
          {
            prompt: "`POST /loans` with an empty body as member 3",
            cells: { status: "400", state: "No change." },
            accept: { status: ["422"] },
          },
          {
            prompt: "`GET /books/7` with no token",
            cells: { status: "401", state: "No change." },
          },
        ],
      },
    },
    {
      id: "safe-or-idempotent",
      type: "predict",
      title: "Safe or idempotent",
      subskills: ["safe-and-idempotent"],
      prompt: ["For each call, say whether it is safe, whether it is idempotent, and why."],
      table: {
        promptLabel: "Call",
        columns: [
          { id: "safe", label: "Safe", marking: "choice", options: ["Yes", "No"] },
          { id: "idempotent", label: "Idempotent", marking: "choice", options: ["Yes", "No"] },
          { id: "reason", label: "Reason", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`GET /books?author=le-guin`",
            cells: { safe: "Yes", idempotent: "Yes", reason: "It only reads." },
          },
          {
            prompt: "`POST /loans`",
            cells: { safe: "No", idempotent: "No", reason: "Each call can create a new loan." },
          },
          {
            prompt: "`PUT /members/3` with a full member body",
            cells: {
              safe: "No",
              idempotent: "Yes",
              reason: "The second call replaces the member with the same data.",
            },
          },
          {
            prompt: '`PATCH /members/3` with body `{"email": "a@example.com"}`',
            cells: { safe: "No", idempotent: "Yes", reason: "It sets a field to a value." },
          },
          {
            prompt: '`PATCH /books/7` with body `{"copies": {"increment": 1}}`',
            cells: { safe: "No", idempotent: "No", reason: "Each call adds one more." },
          },
          {
            prompt: "`DELETE /loans/41`",
            cells: {
              safe: "No",
              idempotent: "Yes",
              reason:
                "The loan is gone after the first call and still gone after the second, even though the second response may be 404.",
            },
          },
        ],
      },
    },
    {
      id: "playlist-endpoints",
      type: "implement",
      title: "Endpoints for a music app",
      subskills: ["resources", "methods-and-status", "input-placement", "relationships"],
      prompt: [
        "A music app has users, playlists and tracks.",
        "Write the endpoints for these six requirements: create a playlist, rename a playlist, list my playlists, list the tracks of a playlist, add a track to a playlist, and remove a track from a playlist.",
        "For each, give the method and the path, say where every other input goes, and give the status code of a success. Where the caller matters, say how the server knows who it is.",
      ],
      answer: {
        promptLabel: "Requirement",
        columns: [
          { id: "endpoint", label: "Endpoint", marking: "judged" },
          { id: "success", label: "Success status", marking: "exact" },
        ],
        rows: [
          {
            prompt: "Create a playlist",
            cells: { endpoint: "`POST /playlists` with the name in the body", success: "201" },
          },
          {
            prompt: "Rename a playlist",
            cells: {
              endpoint: "`PATCH /playlists/{playlistId}` with the new name in the body",
              success: "200",
            },
            accept: { success: ["204"] },
          },
          {
            prompt: "List my playlists",
            cells: {
              endpoint: "`GET /playlists`, where the owner comes from the token",
              success: "200",
            },
          },
          {
            prompt: "List the tracks of a playlist",
            cells: { endpoint: "`GET /playlists/{playlistId}/tracks`", success: "200" },
          },
          {
            prompt: "Add a track",
            cells: { endpoint: "`PUT /playlists/{playlistId}/tracks/{trackId}`", success: "204" },
            accept: { success: ["201", "200"] },
          },
          {
            prompt: "Remove a track",
            cells: {
              endpoint: "`DELETE /playlists/{playlistId}/tracks/{trackId}`",
              success: "204",
            },
            accept: { success: ["200"] },
          },
        ],
      },
      markingNotes: [
        "`POST /playlists/{playlistId}/tracks` with the track ID in the body is right for adding a track too, with 201. With the `PUT` form, a retry changes nothing.",
        '`GET /users/{userId}/playlists` suits another user\'s public playlists. For "my playlists" it is right only if the server checks that ID against the token.',
        "A path such as `/addTrackToPlaylist` or `/getPlaylists` names the action, which the method already says, and not the thing.",
      ],
    },
    {
      id: "find-the-flaws",
      type: "predict",
      title: "Flaws in a shop API",
      subskills: ["resources", "methods-and-status", "input-placement", "relationships"],
      prompt: [
        "Here is an API for an online shop.",
        "Find one flaw in each line, and say what you would write instead.",
      ],
      table: {
        promptLabel: "Endpoint as given",
        columns: [
          { id: "flaw", label: "Flaw", marking: "judged" },
          { id: "better", label: "Better", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`GET /getOrders?userId=12`",
            cells: {
              flaw: "A verb in the path. The caller's identity also comes from the query string, which anyone can change.",
              better: "`GET /orders`, with the user taken from the token.",
            },
          },
          {
            prompt: "`POST /orders/12/delete`",
            cells: {
              flaw: "An action in the path and the wrong method.",
              better: "`DELETE /orders/12`",
            },
          },
          {
            prompt: "`GET /orders/12/cancel`",
            cells: {
              flaw: "A `GET` that changes state, so a retry, a crawler or a cache can cancel an order.",
              better: '`PATCH /orders/12` with body `{"status": "cancelled"}`',
            },
          },
          {
            prompt: '`POST /order`, which returns 200 with body `{"error": "out of stock"}`',
            cells: {
              flaw: "A singular name, and an error hidden inside a success code.",
              better: "`POST /orders`, which returns 409 with an error body.",
            },
          },
          {
            prompt: "`GET /users/12/orders/88/items/3/product/reviews`",
            cells: {
              flaw: "Nesting that is four levels deep.",
              better: "`GET /products/{productId}/reviews`",
            },
          },
        ],
      },
      markingNotes: [
        "Some lines have more than one flaw. Any one of them is enough, and so is any fix that removes it.",
      ],
    },
    {
      id: "where-input-goes",
      type: "predict",
      title: "Where each input goes",
      subskills: ["input-placement"],
      prompt: [
        'The request is "show me the second page of science fiction books published after 2010, as the logged-in member".',
        "Say where each input goes, and why.",
      ],
      table: {
        promptLabel: "Input",
        columns: [
          { id: "goes-in", label: "Goes in", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Which collection",
            cells: { "goes-in": "Path: `/books`", why: "It identifies the resource." },
          },
          {
            prompt: "Genre is science fiction",
            cells: { "goes-in": "Query: `genre=science-fiction`", why: "An optional filter." },
          },
          {
            prompt: "Published after 2010",
            cells: { "goes-in": "Query: `publishedAfter=2010`", why: "An optional filter." },
          },
          {
            prompt: "Which page",
            cells: {
              "goes-in": "Query",
              why: "It changes how the collection is returned, not which collection.",
            },
          },
          {
            prompt: "Who is asking",
            cells: {
              "goes-in": "Token in the `Authorization` header",
              why: "The server must not trust an ID the client typed.",
            },
          },
          {
            prompt: "What the request body holds",
            cells: { "goes-in": "Nothing", why: "A `GET` carries no body." },
          },
        ],
      },
    },
    {
      id: "verbs-to-things",
      type: "implement",
      title: "Endpoints for five actions",
      subskills: ["resources"],
      prompt: [
        "Each requirement sounds like an action.",
        "Name the resource it creates or changes, and write the endpoint.",
      ],
      answer: {
        promptLabel: "Requirement",
        columns: [
          { id: "resource", label: "Resource", marking: "judged" },
          { id: "endpoint", label: "Endpoint", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Follow another user",
            cells: {
              resource: "A follow, held by the user being followed",
              endpoint: "`PUT /users/{userId}/followers/me`, with the caller taken from the token",
            },
          },
          {
            prompt: "Check in for a flight",
            cells: {
              resource: "A check-in",
              endpoint: "`POST /check-ins` with the booking ID in the body",
            },
          },
          {
            prompt: "Approve an expense claim",
            cells: {
              resource: "The claim, whose status changes",
              endpoint: '`PATCH /claims/{claimId}` with body `{"status": "approved"}`',
            },
          },
          {
            prompt: "Move money between two accounts",
            cells: {
              resource: "A transfer",
              endpoint: "`POST /transfers` with both accounts and the amount in the body",
            },
          },
          {
            prompt: "Log out",
            cells: { resource: "The session", endpoint: "`DELETE /sessions/current`" },
          },
        ],
      },
      markingNotes: [
        "Any noun that records the action works, such as `POST /follows`, or `POST /claims/{claimId}/approvals` when the history of approvals matters.",
        "A path such as `/followUser` or `/approveClaim` is still an action: it gives you nothing to read, list or undo later.",
      ],
    },
    {
      id: "nested-or-flat",
      type: "predict",
      title: "Nested or flat in a school app",
      subskills: ["relationships"],
      prompt: [
        "A school app has schools, classes, pupils and homework. Class and homework IDs are unique across the whole app.",
        "For each listing, say whether the URL nests under a parent or stays flat, write it, and say why. Nest a listing when it always belongs to one known parent.",
      ],
      table: {
        promptLabel: "Listing",
        columns: [
          { id: "shape", label: "Shape", marking: "choice", options: ["Nested", "Flat"] },
          { id: "url", label: "URL", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The homework set for one class",
            cells: {
              shape: "Nested",
              url: "`GET /classes/{classId}/homework`",
              why: "The class is always known, and the list only makes sense under it.",
            },
          },
          {
            prompt: "Every piece of homework due tomorrow, across all classes",
            cells: {
              shape: "Flat",
              url: "`GET /homework?due=tomorrow`",
              why: "It cuts across every parent, and the date is a filter.",
            },
          },
          {
            prompt: "One piece of homework, to edit it",
            cells: {
              shape: "Flat",
              url: "`PATCH /homework/{homeworkId}`",
              why: "Its own unique ID names it, so the caller need not know the class.",
            },
          },
          {
            prompt: "The pupils in one class",
            cells: {
              shape: "Nested",
              url: "`GET /classes/{classId}/pupils`",
              why: "The list belongs to one class, and the class is always known.",
            },
          },
        ],
      },
      markingNotes: [
        "A path that also names the school, such as `/schools/{schoolId}/classes/{classId}/pupils`, works. It is longer than it needs to be, because class IDs are unique across the app.",
      ],
    },
  ],

  visualisation: {
    views: [{ id: "system", type: "system" }],
    presets: [
      {
        id: "A",
        label: "Create a loan, lose the response, retry",
        steps: [
          { caption: "The starting state.", views: [library([], "available", null)] },
          {
            caption: "The client asks to borrow book 15.",
            views: [
              library([], "available", {
                from: "client",
                to: "api",
                text: "POST /loans for book 15",
              }),
            ],
          },
          {
            caption: "The server checks that the book is available.",
            views: [library([], "available", { from: "api", to: "db", text: "Read book 15" })],
          },
          {
            caption: "The server creates loan 63.",
            ask: { kind: "value", prompt: "What status will the server send?", answer: "201" },
            views: [
              library([loan63], "unavailable", { from: "api", to: "db", text: "Insert" }, [0]),
            ],
          },
          {
            caption: "The response is lost on the way back.",
            ask: {
              kind: "value",
              prompt: "What does the client know at this point?",
              answer: "Nothing. It cannot tell whether the loan was created.",
            },
            views: [
              library([loan63], "unavailable", {
                from: "api",
                to: "client",
                text: "201 Created",
                lost: true,
              }),
            ],
          },
          {
            caption: "The client times out and sends the request again.",
            ask: {
              kind: "value",
              prompt: "How many loans will exist after this request?",
              answer: "One. The server refuses a second active loan for book 15.",
            },
            views: [
              library([loan63], "unavailable", {
                from: "client",
                to: "api",
                text: "POST /loans for book 15",
              }),
            ],
          },
          {
            caption: "The server sees that book 15 is already on loan.",
            views: [
              library([loan63], "unavailable", { from: "api", to: "db", text: "Read book 15" }),
            ],
          },
          {
            caption: "The server refuses, and there is still one loan.",
            views: [
              library([loan63], "unavailable", { from: "api", to: "client", text: "409 Conflict" }),
            ],
          },
          {
            caption: "The client asks what it holds.",
            views: [
              library([loan63], "unavailable", {
                from: "client",
                to: "api",
                text: "GET /members/8/loans?status=active",
              }),
            ],
          },
          {
            caption: "The client learns that the first request had worked.",
            views: [
              library(
                [loan63],
                "unavailable",
                { from: "api", to: "client", text: "200 with loan 63" },
                [0],
              ),
            ],
          },
        ],
        switches: [
          {
            id: "no-active-loan-rule",
            label: "Remove the rule of one active loan per book",
            steps: [
              { caption: "The starting state.", views: [library([], "available", null)] },
              {
                caption: "The client asks to borrow book 15.",
                views: [
                  library([], "available", {
                    from: "client",
                    to: "api",
                    text: "POST /loans for book 15",
                  }),
                ],
              },
              {
                caption: "The server checks that the book is available.",
                views: [library([], "available", { from: "api", to: "db", text: "Read book 15" })],
              },
              {
                caption: "The server creates loan 63.",
                ask: { kind: "value", prompt: "What status will the server send?", answer: "201" },
                views: [
                  library([loan63], "unavailable", { from: "api", to: "db", text: "Insert" }, [0]),
                ],
              },
              {
                caption: "The response is lost on the way back.",
                ask: {
                  kind: "value",
                  prompt: "What does the client know at this point?",
                  answer: "Nothing. It cannot tell whether the loan was created.",
                },
                views: [
                  library([loan63], "unavailable", {
                    from: "api",
                    to: "client",
                    text: "201 Created",
                    lost: true,
                  }),
                ],
              },
              {
                caption: "The client times out and sends the request again.",
                ask: {
                  kind: "value",
                  prompt: "How many loans will exist after this request?",
                  answer: "Two. Without the rule nothing stops a second loan for book 15.",
                },
                views: [
                  library([loan63], "unavailable", {
                    from: "client",
                    to: "api",
                    text: "POST /loans for book 15",
                  }),
                ],
              },
              {
                caption: "With no rule to stop it, the server inserts loan 64.",
                views: [
                  library(
                    [loan63, loan64],
                    "unavailable",
                    { from: "api", to: "db", text: "Insert" },
                    [1],
                  ),
                ],
              },
              {
                caption: "The server returns 201, and the table holds two loans for one book.",
                views: [
                  library([loan63, loan64], "unavailable", {
                    from: "api",
                    to: "client",
                    text: "201 Created",
                  }),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Tag a photo with PUT, lose the response, retry",
        steps: [
          { caption: "The starting state.", views: [photoTags([], null)] },
          {
            caption: "The client tags photo 77 as beach.",
            views: [
              photoTags([], { from: "client", to: "api", text: "PUT /photos/77/tags/beach" }),
            ],
          },
          {
            caption: "The server stores the pair.",
            views: [
              photoTags([[77, "beach"]], { from: "api", to: "db", text: "Insert if absent" }),
            ],
          },
          {
            caption: "The response is lost.",
            views: [
              photoTags([[77, "beach"]], {
                from: "api",
                to: "client",
                text: "204 No Content",
                lost: true,
              }),
            ],
          },
          {
            caption: "The client retries.",
            views: [
              photoTags([[77, "beach"]], {
                from: "client",
                to: "api",
                text: "PUT /photos/77/tags/beach",
              }),
            ],
          },
          {
            caption: "The pair is already there, so nothing changes.",
            views: [
              photoTags([[77, "beach"]], { from: "api", to: "db", text: "Insert if absent" }),
            ],
          },
          {
            caption: "The retry was harmless, because the request names the exact resource.",
            views: [
              photoTags([[77, "beach"]], { from: "api", to: "client", text: "204 No Content" }),
            ],
          },
        ],
      },
    ],
  },

  questions: {
    multipleChoice: [
      {
        id: "library-resources",
        subskill: "resources",
        question:
          "A tool shop lets members rent, extend and return tools. Which list of resources fits best?",
        options: [
          {
            correct: false,
            text: "tools, members, rent, extend, return",
            wrongIdea: "An endpoint is named after the action.",
          },
          { correct: true, text: "tools, members, rentals" },
          {
            correct: false,
            text: "tools, members, renters",
            wrongIdea: "A member who rents a tool becomes another kind of thing.",
          },
          {
            correct: false,
            text: "tools, members",
            wrongIdea: "A rental is a detail of the tool and needs no place of its own.",
          },
        ],
      },
      {
        id: "like-endpoint",
        subskill: "resources",
        question:
          "A signed-in user can like a post once. In this API, `me` in a path stands for the signed-in user. Which endpoint fits REST best?",
        options: [
          {
            correct: false,
            text: '`POST /users/me/likePost` with body `{"postId": 31}`',
            wrongIdea:
              "An endpoint is named after the action, as long as it sits under a resource.",
          },
          { correct: true, text: "`PUT /posts/31/likes/me`" },
          {
            correct: false,
            text: '`PATCH /posts/31` with body `{"likes": "+1"}`',
            wrongIdea: "A like is a number on the post, and nobody needs to know whose it is.",
          },
          {
            correct: false,
            text: "`POST /posts/31/addLike`",
            wrongIdea: "An endpoint is named after the action.",
          },
        ],
      },
      {
        id: "seat-taken",
        subskill: "methods-and-status",
        question:
          "A request to create a booking is well formed, but the seat was taken a moment ago. Which status code fits?",
        options: [
          {
            correct: false,
            text: "400",
            wrongIdea: "400 covers every request that the server turns down.",
          },
          {
            correct: false,
            text: "404",
            wrongIdea: "A seat that is taken counts as a seat that does not exist.",
          },
          { correct: true, text: "409" },
          {
            correct: false,
            text: "500",
            wrongIdea: "Any request that does not succeed is a server error.",
          },
        ],
      },
      {
        id: "other-owners-pet",
        subskill: "methods-and-status",
        question:
          "A valid token for owner 14 is used to read the private record of a pet that belongs to owner 6. Which status code fits?",
        options: [
          {
            correct: false,
            text: "401",
            wrongIdea: "401 covers every request that is not allowed.",
          },
          { correct: true, text: "403" },
          {
            correct: false,
            text: "400",
            wrongIdea: "Asking for someone else's data makes a request malformed.",
          },
          {
            correct: false,
            text: "200 with an empty body",
            wrongIdea: "A refusal can be reported as a success with nothing in it.",
          },
        ],
      },
      {
        id: "idempotent-definition",
        subskill: "safe-and-idempotent",
        question: "What does it mean that a method is idempotent?",
        options: [
          {
            correct: false,
            text: "Sending it twice brings back the same status and the same body.",
            wrongIdea: "Idempotent means the response is identical each time.",
          },
          { correct: true, text: "Sending it twice leaves the server as sending it once would." },
          {
            correct: false,
            text: "Sending it twice changes nothing on the server either time.",
            wrongIdea: "Idempotent means the same as safe.",
          },
          {
            correct: false,
            text: "Sending it twice makes the server notice and drop the second.",
            wrongIdea: "The server recognises a repeated request and throws it away.",
          },
        ],
      },
      {
        id: "unsafe-retry",
        subskill: "safe-and-idempotent",
        question:
          "A client times out while waiting for a response. For which request is a blind retry unsafe?",
        options: [
          {
            correct: false,
            text: "`DELETE /bookings/60`, which returns 404 the second time",
            wrongIdea: "Idempotent means the response is identical each time.",
          },
          {
            correct: false,
            text: "`PUT /members/8`, which overwrites every field",
            wrongIdea: "Any call that overwrites data is unsafe to repeat.",
          },
          {
            correct: false,
            text: "`PATCH /bookings/60`, which sets the party size to 4",
            wrongIdea: "`PATCH` adds its change again each time it is sent.",
          },
          { correct: true, text: "`POST /bookings`, which takes the next free table" },
        ],
      },
      {
        id: "who-is-asking",
        subskill: "input-placement",
        question:
          "A signed-in member lists their own loans. Where should the server read which member is asking?",
        options: [
          {
            correct: false,
            text: "The `memberId` in the path, as in `/members/{memberId}/loans`",
            wrongIdea: "The ID in a URL says who sent the request.",
          },
          {
            correct: false,
            text: "The `memberId` in the request body, which HTTPS encrypts",
            wrongIdea: "The caller's identity can be read from the request body.",
          },
          { correct: true, text: "The token in the `Authorization` header, issued at sign-in" },
          {
            correct: false,
            text: "The `X-Member-Id` header, which the app sends next to its token",
            wrongIdea: "A header that our own app sets cannot be forged.",
          },
        ],
      },
      {
        id: "overdue-filter",
        subskill: "input-placement",
        question:
          'A screen lists all loans and has a tick box, "only overdue". Which request fits REST best when the box is ticked?',
        options: [
          {
            correct: false,
            text: "`GET /loans/overdue`",
            wrongIdea: "A filter is part of a resource's identity.",
          },
          {
            correct: false,
            text: '`GET /loans` with body `{"overdue": true}`',
            wrongIdea: "A `GET` takes its options in a body.",
          },
          { correct: true, text: "`GET /loans?overdue=true`" },
          {
            correct: false,
            text: '`POST /loans/search` with body `{"overdue": true}`',
            wrongIdea: "A listing with options is an action, so it needs a `POST`.",
          },
        ],
      },
      {
        id: "product-reviews",
        subskill: "relationships",
        question:
          "Reviews belong to products, and each product belongs to a shop. Product IDs are unique across all shops. A search result gives a product's ID and not its shop. Which URL should list that product's reviews?",
        options: [
          {
            correct: false,
            text: "`/shops/{shopId}/products/{productId}/reviews`",
            wrongIdea: "A URL must name every parent above the resource.",
          },
          { correct: true, text: "`/products/{productId}/reviews`" },
          {
            correct: false,
            text: "`/reviews/{productId}`",
            wrongIdea: "The ID after a collection can belong to some other collection.",
          },
          {
            correct: false,
            text: "`/products/reviews?productId={productId}`",
            wrongIdea: "The one parent that a listing must have is a filter like any other.",
          },
        ],
      },
      {
        id: "flagged-comments",
        subskill: "relationships",
        question:
          "Comments belong to posts and are shown under them. Moderators also need every comment flagged today, across all posts. Which pair of URLs fits?",
        options: [
          {
            correct: true,
            text: "`GET /posts/{postId}/comments` and `GET /comments?flagged=true&since=today`",
          },
          {
            correct: false,
            text: "`GET /posts/{postId}/comments` and `GET /posts/all/comments?flagged=true&since=today`",
            wrongIdea: "Every comment URL sits under a post, even a listing across all posts.",
          },
          {
            correct: false,
            text: "`GET /posts/{postId}/comments` and `GET /getFlaggedComments?since=today`",
            wrongIdea: "An endpoint is named after the action.",
          },
          {
            correct: false,
            text: "`GET /posts/{postId}/comments` and `GET /moderators/{moderatorId}/comments?flagged=true&since=today`",
            wrongIdea: "A list belongs under the user who reads it.",
          },
        ],
      },
      {
        id: "different-shapes",
        subskill: "beyond-rest",
        question:
          "A smartwatch app shows two fields of an order and the support console shows forty, from the same data. More clients are coming, and their fields change every week. Which style avoids a new endpoint each time?",
        options: [
          {
            correct: false,
            text: "REST with one endpoint per screen",
            wrongIdea: "One more endpoint for each screen is a cost you pay once.",
          },
          { correct: true, text: "GraphQL" },
          {
            correct: false,
            text: "gRPC",
            wrongIdea: "gRPC lets each client choose its own fields.",
          },
          {
            correct: false,
            text: "WebSockets",
            wrongIdea: "A connection that stays open changes the shape of the data.",
          },
        ],
      },
      {
        id: "needs-push",
        subskill: "beyond-rest",
        question:
          "In a REST API the client asks and the server answers. Which requirement is the poorest fit for that?",
        options: [
          {
            correct: false,
            text: "Partners send in shipping labels as files of several megabytes.",
            wrongIdea: "A large body does not fit in a request.",
          },
          {
            correct: false,
            text: "An internal service looks up prices 8,000 times a second.",
            wrongIdea: "A high call rate needs more than request and response.",
          },
          {
            correct: true,
            text: "A bidder's screen shows each new bid within a second of its arrival.",
          },
          {
            correct: false,
            text: "One dashboard page shows figures from six different tables.",
            wrongIdea: "One request can read from one resource only.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "api",
        fields: [
          {
            id: "resources",
            label: "Resources",
            asks: "The plural nouns the API exposes.",
            subskills: ["resources", "relationships"],
          },
          {
            id: "endpoints",
            label: "Endpoints",
            asks: "One line per operation: method, path and success status.",
            subskills: ["methods-and-status", "relationships", "input-placement"],
          },
          {
            id: "main-failure",
            label: "Main failure",
            asks: "The most important failure of one endpoint and its status code.",
            subskills: ["methods-and-status"],
          },
          {
            id: "identity",
            label: "Identity",
            asks: "Where the server learns who is calling.",
            subskills: ["input-placement"],
          },
          {
            id: "retry",
            label: "Retry",
            asks: "One call that is unsafe to send twice, and why.",
            subskills: ["safe-and-idempotent"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "library-desk",
        form: "api",
        prompt:
          "Design the API for a library lending desk with books, members and loans. A clerk signs in at the desk, scans a member's card and a book, and lends the book or takes it back. The clerk can also see what a member has out. Say how each request tells the server which member it is about.",
        judgeLooksFor: [
          "Loans as a resource, beside books and members.",
          "Lending as a create that returns 201.",
          "Taking a book back as an update of the loan.",
          "One real failure of a named endpoint with a fitting status, such as 409 when the book is already out.",
          "The clerk taken from the token, and the member named in the request, such as in the body of a new loan and in the path or the query of a listing.",
        ],
      },
      {
        id: "shared-todo-lists",
        form: "api",
        prompt:
          "Design the API for to-do lists that can be shared with other users. A user can create a list, add items to it, tick an item off, share the list with another user, and stop sharing it. Only the people on a list can see it.",
        judgeLooksFor: [
          "Lists, with each item tied to its list, such as nested one level.",
          "Sharing as a resource of its own, such as a membership that is created and deleted.",
          "One real failure with a fitting status, such as 403 or 404 for a user who is not a member.",
          "Identity from the token.",
        ],
      },
      {
        id: "blog",
        form: "api",
        prompt:
          "Design the API for a blog with posts, comments and likes. Anyone can read posts and their comments without an account. A signed-in user can write a post, comment on one, like one and take the like back. Say what your API does when the same like arrives twice.",
        judgeLooksFor: [
          "A like as a resource that can be created and deleted.",
          "What a repeated like does: nothing new with an idempotent like, or a refusal or a second like with a `POST`.",
          "The comments of one post as a listing, either nested under the post or flat with a filter on it.",
        ],
      },
      {
        id: "car-park",
        form: "api",
        prompt:
          "Design the API for a car park with spaces, tickets and payments. Drivers have no accounts. The barrier issues a ticket when a car comes in, a machine takes the payment for it, and the barrier lets the car out once it is paid. A sign shows how many spaces are free.",
        judgeLooksFor: [
          "A ticket created on entry and updated on exit.",
          "A payment that refers to a ticket.",
          "One real failure with a fitting status, such as 409 for a second payment of the same ticket.",
          "The barrier or the machine identified by a token of its own, with the ticket standing for the driver.",
        ],
      },
      {
        id: "classroom-quiz",
        form: "api",
        prompt:
          "Design the API for a classroom quiz app with quizzes, questions and attempts. A teacher writes a quiz and its questions. A student starts an attempt, answers the questions one at a time, and hands the attempt in. Students see only their own attempts.",
        judgeLooksFor: [
          "An attempt as a resource with a state, such as open and then handed in.",
          "Each answer sent to the attempt, such as nested under it.",
          "One real failure with a fitting status, such as 403 or 404 for another student's attempt.",
        ],
      },
      {
        id: "pull-requests",
        form: "api",
        prompt:
          "Design the API for pull requests on a code hosting site. A user opens a pull request in a repository, other users review it, and a maintainer merges it or closes it.",
        judgeLooksFor: [
          "Merging as a change of state on the pull request, or as a merge created under it.",
          "Reviews tied to the pull request, such as nested under it.",
          "One real failure with a fitting status, such as 409 when the merge conflicts.",
        ],
      },
    ],
    design: [
      {
        id: "url-shortener",
        form: "api",
        prompt:
          "Write only the API step of a URL shortener. A signed-in user can shorten a long URL, and may choose the short code. Anyone who has a short link can follow it, without an account.",
        judgeLooksFor: [
          "Short links as the resource, named with a plural noun, such as `/links` or `/urls`.",
          "A create call, such as `POST /links` with the long URL in the body, that returns 201 and the short URL.",
          "A `GET` on the short code that answers with a redirect to the long URL, such as 301, 302, 307 or 308.",
          "One real failure of one endpoint with a fitting status, such as 404 for an unknown code or 409 for a custom code already taken.",
          "Where the server learns who is creating a link, such as a verified token, with following a link open to anyone.",
          "One call that is unsafe to send twice, with the reason, such as the create, which would make a second link.",
        ],
        link: {
          title: "Design a URL Shortener Like Bitly",
          url: "https://www.hellointerview.com/learn/system-design/problem-breakdowns/bitly",
        },
      },
      {
        id: "file-storage",
        form: "api",
        prompt:
          "Write only the API step of a file storage service. A signed-in user can upload a file, download it, list their files, and share a file with another user.",
        judgeLooksFor: [
          "Files as a resource named with a plural noun, and sharing as something that is created, such as `POST /files/{fileId}/shares`.",
          "An upload with its method, path and success status, such as a create that returns 201 with the file's ID or a signed URL to send the bytes to.",
          "A download and a list of the user's files as `GET` calls, with paths and success statuses.",
          "One real failure of one endpoint with a fitting status, such as 404 for an unknown file, 403 for another user's file or 413 for one that is too large.",
          "The caller read from a verified token or session, not from an ID in the body or the query.",
          "One call that is unsafe to send twice, with the reason, such as the create, which could store the file twice.",
        ],
        link: {
          title: "Design a File Storage Service Like Dropbox",
          url: "https://www.hellointerview.com/learn/system-design/problem-breakdowns/dropbox",
        },
      },
      {
        id: "ticket-booking",
        form: "api",
        prompt:
          "Write only the API step of a ticket booking site. A signed-in user can search for events, see which seats of an event are free, book one or more seats, and pay for the booking.",
        judgeLooksFor: [
          "Events and bookings as resources named with plural nouns, with tickets or seats under an event or on their own.",
          "Calls to find or view events and their free seats, as `GET` with paths and success statuses.",
          "A booking made with a create call that names the seats and returns 201, with paying or confirming as its own step or as a change to the booking.",
          "One real failure of one endpoint with a fitting status, such as 409 when a seat is already taken.",
          "The caller read from a verified token or session, not from an ID in the body or the query.",
          "One call that is unsafe to send twice, with the reason, such as the payment, which could charge the user twice.",
        ],
        link: {
          title: "Design a Ticket Booking Site Like Ticketmaster",
          url: "https://www.hellointerview.com/learn/system-design/problem-breakdowns/ticketmaster",
        },
      },
    ],
  },

  defence: [
    '"Which of your calls can a client safely send twice, and why?"',
    '"Where does the server learn who is calling, for each endpoint?"',
    '"Show me one endpoint you considered and rejected."',
    '"A second client needs the same data in a different shape. Does your API change?"',
  ],
} satisfies SubconceptInput;
