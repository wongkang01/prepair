// SD-G1.3 HTTP Semantics, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

type Entry =
  | { kind: "action"; lane: string; text: string }
  | { kind: "message"; from: string; to: string; text: string };
type Header = { name: string; value: string };

const up = (text: string): Entry => ({ kind: "message", from: "browser", to: "server", text });
const down = (text: string): Entry => ({ kind: "message", from: "server", to: "browser", text });
const act = (text: string, lane = "server"): Entry => ({ kind: "action", lane, text });

/**
 * The browser and the server. The server's lane shows the sessions it holds, and `shared` is the
 * header table of the message drawn on this step, empty on a step that sends nothing.
 */
function exchange(timeline: Entry[], sessions: string, headers: Header[]) {
  return {
    type: "lanes" as const,
    lanes: [
      { id: "browser", label: "Browser", vars: [] },
      { id: "server", label: "Server", vars: [{ name: "sessions", value: sessions }] },
    ],
    timeline,
    shared: headers,
  };
}

const h = (name: string, value: string): Header => ({ name, value });
const host = h("Host", "garden.example");
const json = h("Content-Type", "application/json");
const cookie = h("Cookie", "sid=q81");

// Preset A: priya logs in to a garden planner and makes two requests with a session cookie.
const cookieRun: Entry[] = [
  up("POST /login with email and password in the body"),
  act("Checks the password and creates session q81 for priya"),
  down("200 OK"),
  up("GET /plots"),
  act("Looks up q81 in its sessions: priya"),
  down("200 OK with priya's plots"),
  up("PATCH /plots/3 with a new crop in the body"),
  act("Looks up q81 again: priya, who owns plot 3"),
  down("200 OK with the updated plot"),
];

// The switch of preset A: the server restarts after the login, and sessions lived in its memory.
const restartRun: Entry[] = [
  ...cookieRun.slice(0, 3),
  act("The server restarts, and the sessions held in its memory are gone"),
  up("GET /plots"),
  act("Finds no session q81"),
  down("401 Unauthorized"),
];

// Preset B: the same login and request with a signed token instead of a session.
const tokenRun: Entry[] = [
  up("POST /login with email and password in the body"),
  act("Checks the password and signs a token that says priya, valid for one hour"),
  down("200 OK with the token in the body"),
  up("GET /plots"),
  act("Checks the token's signature and expiry: priya. Nothing is looked up."),
  down("200 OK with priya's plots"),
];

// Preset C: a page that has moved, then a conditional GET.
const cacheRun: Entry[] = [
  up("GET /guide"),
  down("301 Moved Permanently"),
  up("GET /guides/soil"),
  down("200 OK with the page"),
  act("Keeps the page and its ETag in its cache", "browser"),
  up("GET /guides/soil, asking only for a newer copy"),
  down("304 Not Modified, with no body"),
];

export default {
  id: "system-design.networking-fundamentals.http-semantics",
  code: "SD-G1.3",
  track: "system-design",
  tier: "gold",
  subtier: 1,
  pattern: "Networking Fundamentals",
  name: "HTTP Semantics",
  summary:
    "Read and write HTTP messages: the parts of a request and a response, what each class of status code asks of whom, why every request must carry everything the server needs, and how cookies, tokens and persistent connections fit on top.",
  buildsOn: ["system-design.networking-fundamentals.request-lifecycle"],
  followedBy: [
    "system-design.api-design.rest-resource-design",
    "system-design.scaling-a-service.load-balancing",
    "system-design.core-concepts.caching",
    "system-design.api-design.api-patterns",
  ],

  triggers: ["stateless", "status code", "header", "cookie", "logged in"],

  primer: {
    body: [
      {
        kind: "text",
        text: "A request has a request line (method, path and version), headers, a blank line and an optional body. A response has a status line (version, status code and reason), headers, a blank line and a body. A header is a name and a value, such as `Accept-Language: en-GB`.",
      },
      {
        kind: "text",
        text: "The first digit of a status code gives its class: 2xx worked, 3xx means look elsewhere, 4xx means the request was wrong, and 5xx means the server failed. Who must act next follows from the class.",
      },
      {
        kind: "text",
        text: "HTTP is stateless: the server answers each request on its own, so each request carries everything needed to answer it. The third page of a sign-up form, for example, sends the answers from the first two, or an ID the server can look them up by.",
      },
      {
        kind: "text",
        text: "A logged-in user is built on top of that. After the login, the server gives the client a value to send back with every request: a session ID in a cookie, which the server looks up, or a signed token, which the server checks without a lookup. What each choice costs is yours to work out.",
      },
      {
        kind: "text",
        text: "A persistent connection keeps one TCP connection open for many requests, so only the first pays for the handshakes.",
      },
    ],
    links: [
      {
        title: "Networking Essentials for System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials",
        note: "the section on HTTP/HTTPS",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "message-parts",
        title: "Parts of a message",
        statement: "Name the parts of a request and a response.",
        opening:
          '"A phone app uploads a new profile photo. Name every part of the request it sends and of the response it gets back."',
        level4:
          '"The request line is the method, the path and the version, say `PUT /me/photo HTTP/1.1`. Then the headers: `Host`, `Authorization` with the token, `Content-Type: image/jpeg` and `Content-Length`. Then a blank line, which is how the server knows the headers have ended, then the body, which is the image bytes. The response starts with a status line, the version, a code such as 200 and a reason phrase. Then its headers, such as `Content-Type` and perhaps `ETag` for the new photo, a blank line and a body, perhaps the new photo URL as JSON. The edge case is a response with no body at all, like 204, where the status line and headers are the whole answer. In HTTP/2 the same parts travel as binary frames, but the meaning is unchanged."',
        belowLevel4:
          "The player cannot say where the method or the status code lives, or forgets the headers that describe the body.",
      },
      {
        id: "status-classes",
        title: "Status code classes",
        statement:
          "Sort status codes into success, redirect, client error and server error, and say who has to act on each.",
        opening:
          '"A concert ticket site fails three ways during a sale: a seat someone else just bought, a payment provider that is down, and a login that has expired. Give the class and the code for each, and say who must act."',
        level4:
          '"The taken seat is a client error, 409 Conflict: the request was well formed but clashes with the current state, so the user picks another seat. The expired login is 401: the server does not know who this is any more, so the client must log in again. The payment provider being down is a server error. Our server is acting as a gateway to the provider, so 502 if the provider answered badly or 503 if we are refusing while it is down, perhaps with `Retry-After`. Nobody on the client side can fix that; our operators must, and the client may retry later. The rule is that 4xx means the client must change something and 5xx means the client did nothing wrong. Sending everything as 500 would make the client retry requests that can never work, and 403 would be wrong for the expired login, because 403 is for a known caller who is not allowed."',
        belowLevel4:
          "The player answers every failure with 500, or uses 401 and 403 as if they were the same.",
        followUps: [
          {
            when: "The player gives 403 for the expired login.",
            ask: '"Does the server know who sent that request?"',
          },
        ],
      },
      {
        id: "stateless",
        title: "Statelessness",
        statement: "Explain statelessness: each request carries everything the server needs.",
        opening:
          '"Your API runs on several servers and any of them may answer any request. What does that demand of each request?"',
        level4:
          "\"Each request must carry everything needed to answer it, because the server that gets it may have seen nothing before. So the client sends who it is, as a cookie or token, and the full context of what it wants: the query, the page, the filters, in the URL or body. The server must not keep 'where this user was' in its own memory between requests. State that must last goes into a shared store, such as a database or a session store, keyed by something the request carries. The payoff is that any server can answer, a restart loses nothing, and adding servers is easy. The cost is that each request repeats context, and the shared store becomes a dependency. The edge case is a multi-step form: either each step sends what came before, or the steps are saved in the store under an ID the client sends back.\"",
        belowLevel4:
          "The player says the server remembers the previous request, or that stateless means the system stores no data at all.",
      },
      {
        id: "cookies-and-tokens",
        title: "Cookies and tokens",
        statement: "Explain how a cookie or a token gives a stateless protocol a logged-in user.",
        opening:
          '"A customer signs in to a building society\'s website and then opens their statements. How does the server know it is them on that second page?"',
        level4:
          '"The login response carries `Set-Cookie` with a session ID, a long random value, marked `Secure` and `HttpOnly`. The server keeps a row saying that session belongs to this customer. The browser then sends `Cookie` with that ID on every request to the site, so the statements request carries it, and the server looks the ID up and finds the customer. Nothing about the previous request is remembered; the proof travels each time. The alternative is a signed token, sent in the `Authorization` header, which holds the customer\'s ID and an expiry and is checked by its signature with no lookup. Tokens suit APIs and many servers, but logging someone out at once is harder, because a token stays valid until it expires unless the server keeps a list of revoked ones. For a bank I would keep server-side sessions, short-lived, so a logout or a stolen cookie can be cut off immediately."',
        belowLevel4:
          "The player says the server recognises the connection or the IP address, or trusts a user ID the client sends.",
      },
      {
        id: "persistent",
        title: "Persistent connections",
        statement: "Say what a persistent connection changes and what it does not.",
        opening:
          '"We switched on keep-alive connections. A colleague says we can now drop the session cookie, since the connection stays open. What do you tell them?"',
        level4:
          '"No. Keep-alive only means one TCP connection carries many requests, so only the first request pays for the TCP and TLS handshakes, and later ones save those round trips. It does not change what HTTP means. Every request is still answered on its own and must still carry its cookie, because a connection is not a user: it can close at any moment, a proxy may share one connection among many users, and the next request may arrive on a new connection to a different server. What it costs is an open socket and some memory per idle connection, so servers close idle ones after a while. And on HTTP/1.1 the responses on one connection come back in order, so a slow one holds up those behind it, which HTTP/2 fixes by interleaving them."',
        belowLevel4:
          "The player thinks an open connection lets the server remember the user, or cannot say what round trips it saves.",
      },
    ],
  },

  drills: [
    {
      id: "message-parts",
      type: "trace",
      title: "Every line of one exchange",
      subskills: ["message-parts"],
      prompt: [
        "A bookmarking app pins a link the user saved earlier. Below are the lines of the request it sends, then the first two lines of the response, in order.",
        "For each line, name the part of the message it is and what it does.",
      ],
      table: {
        promptLabel: "Line",
        columns: [
          {
            id: "part",
            label: "Part",
            marking: "choice",
            options: ["Request line", "Status line", "Header", "Blank line", "Body"],
          },
          { id: "does", label: "What it does", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`PATCH /bookmarks/310 HTTP/1.1`",
            cells: {
              part: "Request line",
              does: "The method, the path of the resource and the protocol version.",
            },
          },
          {
            prompt: "`Host: links.example`",
            cells: {
              part: "Header",
              does: "Names the site, so one server can host many.",
            },
          },
          {
            prompt: "`Content-Type: application/json`",
            cells: { part: "Header", does: "Says how to read the body." },
          },
          {
            prompt: "`Authorization: Bearer 8f2c...`",
            cells: { part: "Header", does: "Carries the proof of who is calling." },
          },
          {
            prompt: "An empty line",
            cells: {
              part: "Blank line",
              does: "Ends the headers. Everything after it is the body.",
            },
          },
          {
            prompt: '`{"pinned": true}`',
            cells: { part: "Body", does: "The change to make: only the field being set." },
          },
          {
            prompt: "`HTTP/1.1 200 OK`",
            cells: {
              part: "Status line",
              does: "The version, the status code and its reason phrase: the change was made.",
            },
          },
          {
            prompt: '`ETag: "v8"`',
            cells: {
              part: "Header",
              does: "Names the version of the bookmark now stored, so the client can later ask whether it has changed.",
            },
          },
        ],
      },
    },
    {
      id: "login-then-two",
      type: "trace",
      title: "A login and the requests after it",
      subskills: ["cookies-and-tokens", "message-parts"],
      prompt: [
        "A recipe site has a JSON API. A successful login sets a session cookie named `sid`, and the server keeps its sessions in a shared store that survives restarts. Nobody can read or change recipes without a valid session.",
        "Saving a recipe and logging out send no body back. Every other answer has a JSON body, and so do the errors.",
        "The user jo logs in, and the server creates session `r4t9`. Two kinds of header matter here: those about who is calling, and those that say what a body holds. Give them for each request and its response, with their values, and give the status.",
      ],
      table: {
        promptLabel: "Exchange",
        columns: [
          { id: "request", label: "Request headers that matter", marking: "judged" },
          { id: "status", label: "Status", marking: "exact" },
          { id: "response", label: "Response headers that matter", marking: "judged" },
        ],
        rows: [
          {
            prompt: "`POST /login` with jo's email and password in the body",
            cells: {
              request: "`Content-Type: application/json`. No cookie yet.",
              status: "200",
              response: "`Set-Cookie: sid=r4t9` and `Content-Type: application/json`",
            },
          },
          {
            prompt: "`GET /recipes/saved`",
            cells: {
              request: "`Cookie: sid=r4t9`",
              status: "200",
              response: "`Content-Type: application/json`",
            },
          },
          {
            prompt: "`PUT /recipes/saved/41` with no body, saving one more recipe",
            cells: {
              request: "`Cookie: sid=r4t9` again",
              status: "204",
              response: "None",
            },
            accept: { status: ["200", "201"] },
          },
          {
            prompt: "`GET /recipes/saved` from jo's other laptop, which never logged in",
            cells: {
              request: "No cookie",
              status: "401",
              response: "`Content-Type: application/json`, for the error",
            },
          },
          {
            prompt: "`POST /logout` from the first browser, which must also forget the session ID",
            cells: {
              request: "`Cookie: sid=r4t9`",
              status: "204",
              response: "`Set-Cookie` with `sid` emptied and an expiry in the past",
            },
            accept: { status: ["200"] },
          },
          {
            prompt: "`GET /recipes/saved` with the old cookie, sent by a script that kept a copy",
            cells: {
              request: "`Cookie: sid=r4t9`",
              status: "401",
              response: "`Content-Type: application/json`, for the error",
            },
          },
        ],
      },
      markingNotes: [
        "Cookie attributes such as `Secure` and `HttpOnly` are good practice, and no row needs them.",
        "Other headers that a real message carries, such as `Host`, are neither needed nor wrong.",
        "`WWW-Authenticate` on a 401 is right as well.",
      ],
    },
    {
      id: "status-for-scenarios",
      type: "predict",
      title: "The status code for eight outcomes",
      subskills: ["status-classes"],
      prompt: [
        "Give the status code for each outcome, its class, and who has to act next and what they do.",
        "A reverse proxy passes requests to the application servers behind it.",
      ],
      table: {
        promptLabel: "Outcome",
        columns: [
          { id: "status", label: "Status", marking: "exact" },
          {
            id: "class",
            label: "Class",
            marking: "choice",
            options: ["Success", "Redirect", "Client error", "Server error"],
          },
          { id: "acts", label: "Who acts next, and how", marking: "judged" },
        ],
        rows: [
          {
            prompt: "A delete worked, and there is nothing to send back",
            cells: { status: "204", class: "Success", acts: "Nobody. The client carries on." },
          },
          {
            prompt:
              "A form `POST` has created an order, and the server sends the browser on to the new order's page, to be fetched with `GET`",
            cells: {
              status: "303",
              class: "Redirect",
              acts: "The client follows `Location` with a `GET`.",
            },
            accept: { status: ["302"] },
          },
          {
            prompt: "The browser asks whether its cached copy is still current, and it is",
            cells: {
              status: "304",
              class: "Redirect",
              acts: "The client uses the copy it already has.",
            },
          },
          {
            prompt: "`DELETE` is sent to a collection that does not allow deleting",
            cells: {
              status: "405",
              class: "Client error",
              acts: "The client must use a method that the collection allows.",
            },
          },
          {
            prompt: "An upload is larger than the server accepts",
            cells: {
              status: "413",
              class: "Client error",
              acts: "The client must send a smaller file.",
            },
          },
          {
            prompt:
              "A handler reads a setting that was deleted from the configuration, and crashes",
            cells: {
              status: "500",
              class: "Server error",
              acts: "The server's team must fix the bug.",
            },
          },
          {
            prompt:
              "The application server behind the proxy sends back bytes that are not a valid HTTP response",
            cells: {
              status: "502",
              class: "Server error",
              acts: "The operators must mend the application server.",
            },
          },
          {
            prompt: "The server is overloaded and turns new requests away for the next few seconds",
            cells: {
              status: "503",
              class: "Server error",
              acts: "The client waits a little, then retries.",
            },
          },
        ],
      },
    },
    {
      id: "stateless-copies",
      type: "predict",
      title: "Three copies of a shoe shop",
      subskills: ["stateless"],
      prompt: [
        "A shoe shop runs three identical copies of its server behind a load balancer, which passes each request to any one of the three. Nothing ties a user to one copy.",
        "For each design, say whether the shop still does what it is meant to do when a user's next request lands on a different copy, and why.",
      ],
      table: {
        promptLabel: "Design",
        columns: [
          {
            id: "works",
            label: "Does what it is meant to",
            marking: "choice",
            options: ["Yes", "No"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Each copy keeps users' baskets in its own memory",
            cells: {
              works: "No",
              why: "The other copy has never seen the basket, so the user sees it empty.",
            },
          },
          {
            prompt: "Baskets live in a shared store, keyed by the session ID in the cookie",
            cells: {
              works: "Yes",
              why: "The request carries the session ID, and every copy can read the store.",
            },
          },
          {
            prompt:
              'The search page remembers each user\'s last query in memory, so "next page" sends no query',
            cells: {
              works: "No",
              why: "Next page depends on something only the first copy knows.",
            },
          },
          {
            prompt: "Each next-page link carries `?q=boots&page=2`",
            cells: {
              works: "Yes",
              why: "The request carries everything needed to answer it.",
            },
          },
          {
            prompt:
              "A signed token carries the user ID, and every copy checks signatures with the same key",
            cells: {
              works: "Yes",
              why: "Any copy can check the token without asking another.",
            },
          },
          {
            prompt:
              "A copy writes its own counter of each user's failed logins in memory, and locks the account after five",
            cells: {
              works: "No",
              why: "Each copy counts separately, so a user may get as many as 15 failed tries instead of 5.",
            },
            calc: { why: "3 * 5" },
          },
        ],
      },
    },
    {
      id: "cookie-sent",
      type: "predict",
      title: "Which requests carry the cookie",
      subskills: ["cookies-and-tokens"],
      prompt: [
        "A response from `https://app.example/account/login` sets `Set-Cookie: sid=w2; Path=/account; Max-Age=3600; Secure; HttpOnly`.",
        "For each event, say whether the cookie is included, and why.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "sent", label: "Cookie included", marking: "choice", options: ["Yes", "No"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Ten minutes later, `GET https://app.example/account/orders`",
            cells: { sent: "Yes", why: "Right host, path under `/account`, HTTPS, not expired." },
          },
          {
            prompt: "Ten minutes later, `GET http://app.example/account/orders`",
            cells: { sent: "No", why: "`Secure` cookies are only sent over HTTPS." },
          },
          {
            prompt: "Ten minutes later, `GET https://app.example/help`",
            cells: { sent: "No", why: "The path is outside `/account`." },
          },
          {
            prompt: "Ten minutes later, `GET https://shop.app.example/account/orders`",
            cells: {
              sent: "No",
              why: "With no `Domain` attribute the cookie goes only to the exact host that set it.",
            },
          },
          {
            prompt: "A script on the page reads `document.cookie`",
            cells: {
              sent: "No",
              why: "`HttpOnly` hides the cookie from scripts, so a script injected into the page cannot steal it.",
            },
          },
          {
            prompt: "Two hours later, `GET https://app.example/account/orders`",
            cells: {
              sent: "No",
              why: "`Max-Age` gave it one hour, so the browser has thrown it away. The user must log in again.",
            },
          },
        ],
      },
    },
    {
      id: "cookie-or-token",
      type: "predict",
      title: "Session cookie against signed token",
      subskills: ["cookies-and-tokens"],
      prompt: [
        "A session cookie holds a random ID that the server looks up in a session store. A signed token holds the user ID and an expiry, signed with a key that only the site's servers have. The client's own code keeps the token.",
        "Answer each question for both.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "cookie", label: "Session cookie", marking: "judged" },
          { id: "token", label: "Signed token", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Which request header carries it, and who adds that header?",
            cells: {
              cookie: "`Cookie: sid=...`, added by the browser",
              token: "`Authorization: Bearer ...`, added by the client's code",
            },
          },
          {
            prompt:
              "The site adds a server. What must the new server have before it can tell who is calling?",
            cells: {
              cookie: "Access to the session store that the other servers use",
              token: "The key, to check signatures with",
            },
          },
          {
            prompt: "How do you log one user out at once?",
            cells: {
              cookie: "Delete their session row",
              token:
                "The token stays valid until it expires, unless the servers keep a list of revoked tokens and check it",
            },
          },
          {
            prompt:
              "The session store is down for ten minutes. What happens to users who are already logged in?",
            cells: {
              cookie:
                "The server cannot tell who they are, so their requests fail until the store is back",
              token: "Nothing changes: their tokens are checked without the store",
            },
          },
          {
            prompt: "What stops the user changing the value to become someone else?",
            cells: {
              cookie: "The ID is long and random, so another valid one cannot be guessed",
              token: "Any change breaks the signature, and the server rejects the token",
            },
          },
        ],
      },
    },
    {
      id: "objects-over-connections",
      type: "predict",
      title: "One connection or many",
      subskills: ["persistent"],
      prompt: [
        "A page is one HTML file and five images: six objects. The server is 40 ms away there and back, and the address is cached.",
        "The browser asks for one object at a time and waits for each answer. A TCP handshake costs one round trip, TLS 1.3 one more, and each request one. Ignore transfer time.",
        "Count the round trips and the time to fetch all six, and say what the round trips are spent on.",
      ],
      table: {
        promptLabel: "Setup",
        columns: [
          { id: "trips", label: "Round trips", marking: "exact" },
          { id: "ms", label: "Time (ms)", marking: "exact" },
          { id: "where", label: "What they are spent on", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Plain HTTP, a new connection for every object",
            cells: {
              trips: "12",
              ms: "480",
              where: "A handshake and a request for each of the 6 objects.",
            },
            calc: { trips: "6 * (1 + 1)", ms: "6 * (1 + 1) * 40", where: "6" },
          },
          {
            prompt: "Plain HTTP, one persistent connection",
            cells: {
              trips: "7",
              ms: "280",
              where: "One handshake, then 6 requests.",
            },
            calc: { trips: "1 + 6", ms: "(1 + 6) * 40", where: "6" },
          },
          {
            prompt: "HTTPS with TLS 1.3, one persistent connection",
            cells: {
              trips: "8",
              ms: "320",
              where: "One TCP and one TLS handshake, then 6 requests.",
            },
            calc: { trips: "1 + 1 + 6", ms: "(1 + 1 + 6) * 40", where: "6" },
          },
          {
            prompt: "HTTPS with TLS 1.3, a new connection for every object",
            cells: {
              trips: "18",
              ms: "720",
              where: "Both handshakes are paid 6 times, so 12 of the 18 round trips are setup.",
            },
            calc: {
              trips: "6 * (1 + 1 + 1)",
              ms: "6 * (1 + 1 + 1) * 40",
              where: ["6", "6 * 2", "6 * 3"],
            },
          },
        ],
      },
    },
    {
      id: "persistent-true-false",
      type: "predict",
      title: "What an open connection changes",
      subskills: ["persistent", "stateless"],
      prompt: [
        "A browser has an HTTP/1.1 persistent connection open to a site and sends several requests on it.",
        "Say whether each statement is true, and why.",
      ],
      table: {
        promptLabel: "Statement",
        columns: [
          { id: "true", label: "True", marking: "choice", options: ["True", "False"] },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The second request skips the TCP and TLS handshakes.",
            cells: { true: "True", why: "They were paid once, when the connection opened." },
          },
          {
            prompt: "The second request still carries the session cookie.",
            cells: {
              true: "True",
              why: "Each request is answered on its own, so each carries its own proof.",
            },
          },
          {
            prompt: "The server knows it is the same user because it is the same connection.",
            cells: {
              true: "False",
              why: "A connection is not a user. It can close at any time, and a proxy may carry many users on one.",
            },
          },
          {
            prompt: "A slow response delays the responses queued behind it on this connection.",
            cells: {
              true: "True",
              why: "HTTP/1.1 answers requests on one connection in order. HTTP/2 interleaves them instead.",
            },
          },
          {
            prompt: "Closing the tab logs the user out, because the connection closes.",
            cells: {
              true: "False",
              why: "The login lives in the cookie and the server's session, not in the connection.",
            },
          },
          {
            prompt: "Each idle open connection costs the server some memory.",
            cells: {
              true: "True",
              why: "It holds a socket and buffers, which is why servers close idle connections after a while.",
            },
          },
        ],
      },
    },
    {
      id: "failed-validation",
      type: "implement",
      title: "The response to a failed sign-up",
      subskills: ["message-parts", "status-classes"],
      prompt: [
        'A sign-up form sends `POST /accounts` with body `{"email": "sam@", "age": -3}`. Both fields fail validation: the email has no domain, and the age is below zero.',
        "Write the response: its status line, its headers, its body, and what the server stores.",
      ],
      answer: {
        promptLabel: "Part",
        columns: [
          { id: "write", label: "What you write", marking: "judged" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Status line",
            cells: {
              write: "`HTTP/1.1 400 Bad Request`, or `422 Unprocessable Content`",
              why: "The client sent something the server will not accept, so the client must change it.",
            },
          },
          {
            prompt: "Headers",
            cells: {
              write: "`Content-Type: application/json` and `Content-Length`",
              why: "The body is JSON, and the client needs to know how to read it.",
            },
          },
          {
            prompt: "Body, which the form's code reads to show the user what to correct",
            cells: {
              write:
                '`{"error": "validation_failed", "fields": [{"field": "email", "problem": "needs a domain"}, {"field": "age", "problem": "must not be negative"}]}`',
              why: "Every failing field at once, in a form code can read, so the form can mark both and the user fixes both in one go.",
            },
          },
          {
            prompt: "What the server stores",
            cells: {
              write: "Nothing",
              why: "A rejected request must leave no half-made account behind.",
            },
          },
        ],
      },
      markingNotes: [
        "400 and 422 are both right. A 2xx is wrong, and so is a 500, because the server did not fail.",
        "`Content-Type` is the header that matters. `Content-Length` is right too, and may be left out.",
        "The body has to name both fields. One that reports only the first failing field is half right.",
        "A stack trace or a database error in the body is wrong, because the user can do nothing with it.",
      ],
    },
  ],

  visualisation: {
    views: [{ id: "exchange", type: "lanes" }],
    presets: [
      {
        id: "A",
        label: "Log in, then two requests with a session cookie",
        steps: [
          { caption: "priya opens the garden planner.", views: [exchange([], "none", [])] },
          {
            caption: "The browser sends the login.",
            views: [exchange(cookieRun.slice(0, 1), "none", [host, json])],
          },
          {
            caption: "The server checks the password and creates a session.",
            views: [exchange(cookieRun.slice(0, 2), "q81: priya", [])],
          },
          {
            caption: "The response sets a cookie holding the session ID.",
            ask: {
              kind: "value",
              prompt: "Which header will carry this ID on the next request?",
              answer: "`Cookie: sid=q81`",
            },
            views: [
              exchange(cookieRun.slice(0, 3), "q81: priya", [
                h("Set-Cookie", "sid=q81; Secure; HttpOnly"),
                json,
              ]),
            ],
          },
          {
            caption: "The browser asks for priya's plots, sending the cookie.",
            views: [exchange(cookieRun.slice(0, 4), "q81: priya", [host, cookie])],
          },
          {
            caption: "The server looks the ID up and finds priya.",
            views: [exchange(cookieRun.slice(0, 5), "q81: priya", [])],
          },
          {
            caption: "The server answers with her plots.",
            views: [exchange(cookieRun.slice(0, 6), "q81: priya", [json])],
          },
          {
            caption: "The browser changes a plot, sending the cookie again.",
            ask: {
              kind: "choice",
              prompt: "Does the server remember who sent the previous request?",
              options: ["Yes", "No"],
              answer: "No",
            },
            views: [exchange(cookieRun.slice(0, 7), "q81: priya", [host, cookie, json])],
          },
          {
            caption: "The server looks the ID up again.",
            views: [exchange(cookieRun.slice(0, 8), "q81: priya", [])],
          },
          {
            caption: "The server answers with the updated plot.",
            views: [exchange(cookieRun, "q81: priya", [json])],
          },
        ],
        switches: [
          {
            id: "restart",
            label: "The server restarts after the login, and sessions lived in its memory",
            steps: [
              { caption: "priya opens the garden planner.", views: [exchange([], "none", [])] },
              {
                caption: "The browser sends the login.",
                views: [exchange(restartRun.slice(0, 1), "none", [host, json])],
              },
              {
                caption: "The server creates a session in its memory.",
                views: [exchange(restartRun.slice(0, 2), "q81: priya", [])],
              },
              {
                caption: "The response sets the cookie.",
                views: [
                  exchange(restartRun.slice(0, 3), "q81: priya", [
                    h("Set-Cookie", "sid=q81; Secure; HttpOnly"),
                    json,
                  ]),
                ],
              },
              {
                caption: "The server restarts, and its sessions are lost.",
                views: [exchange(restartRun.slice(0, 4), "none", [])],
              },
              {
                caption: "The browser sends the same cookie as before.",
                ask: {
                  kind: "value",
                  prompt: "What will the server answer?",
                  answer: "401. The cookie names a session that no longer exists.",
                },
                views: [exchange(restartRun.slice(0, 5), "none", [host, cookie])],
              },
              {
                caption: "The server finds no such session.",
                views: [exchange(restartRun.slice(0, 6), "none", [])],
              },
              {
                caption: "priya is logged out without having done anything.",
                views: [exchange(restartRun, "none", [json])],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "The same login with a signed token",
        steps: [
          { caption: "priya opens the garden planner.", views: [exchange([], "none", [])] },
          {
            caption: "The client sends the login.",
            views: [exchange(tokenRun.slice(0, 1), "none", [host, json])],
          },
          {
            caption: "The server checks the password and signs a token. It stores nothing.",
            views: [exchange(tokenRun.slice(0, 2), "none", [])],
          },
          {
            caption: "The token comes back in the body.",
            views: [exchange(tokenRun.slice(0, 3), "none", [json])],
          },
          {
            caption: "The client sends the token in the `Authorization` header.",
            views: [
              exchange(tokenRun.slice(0, 4), "none", [host, h("Authorization", "Bearer eyJ...")]),
            ],
          },
          {
            caption: "The server checks the signature and expiry, and reads priya from the token.",
            ask: {
              kind: "value",
              prompt: "How would the server log priya out at once?",
              answer:
                "It cannot simply delete a row. It must keep a list of revoked tokens, or wait for the token to expire.",
            },
            views: [exchange(tokenRun.slice(0, 5), "none", [])],
          },
          {
            caption: "The server answers with her plots.",
            views: [exchange(tokenRun, "none", [json])],
          },
        ],
      },
      {
        id: "C",
        label: "A moved page, then a conditional request",
        steps: [
          { caption: "The browser has nothing cached.", views: [exchange([], "none", [])] },
          {
            caption: "The browser asks for the old address.",
            views: [exchange(cacheRun.slice(0, 1), "none", [host])],
          },
          {
            caption: "The server says the page has moved for good.",
            views: [exchange(cacheRun.slice(0, 2), "none", [h("Location", "/guides/soil")])],
          },
          {
            caption: "The browser follows `Location` by itself.",
            views: [exchange(cacheRun.slice(0, 3), "none", [host])],
          },
          {
            caption: "The server sends the page with a version tag.",
            views: [
              exchange(cacheRun.slice(0, 4), "none", [
                h("ETag", '"v7"'),
                h("Content-Type", "text/html"),
              ]),
            ],
          },
          {
            caption: "The browser keeps the page and its tag.",
            views: [exchange(cacheRun.slice(0, 5), "none", [])],
          },
          {
            caption: "Later, the browser asks again, naming the version it holds.",
            ask: {
              kind: "value",
              prompt: "The page has not changed. What status comes back?",
              answer: "304 Not Modified, with no body.",
            },
            views: [exchange(cacheRun.slice(0, 6), "none", [host, h("If-None-Match", '"v7"')])],
          },
          {
            caption: "The server says the copy is current, and sends no body.",
            views: [exchange(cacheRun, "none", [h("ETag", '"v7"')])],
          },
        ],
      },
    ],
  },

  questions: {
    multipleChoice: [
      {
        id: "where-status",
        subskill: "message-parts",
        question:
          'An API answers a declined card with `HTTP/1.1 200 OK`, a `Content-Type` header and the body `{"error": "card_declined"}`. What does the client\'s HTTP library report to the code that made the call?',
        options: [
          {
            correct: false,
            text: "A failure, because libraries look for an error field in a JSON body",
            wrongIdea: "The outcome of a request is read from its body.",
          },
          { correct: true, text: "A success, because the first line of the response decides that" },
          {
            correct: false,
            text: "A success, because the `Content-Type` header says that a result was sent",
            wrongIdea: "The outcome of a request is a header.",
          },
          {
            correct: false,
            text: "A broken response, because its first line and its body disagree",
            wrongIdea: "HTTP checks that the body agrees with the status.",
          },
        ],
      },
      {
        id: "end-of-headers",
        subskill: "message-parts",
        question:
          "A hand-written client sends the request line, then the headers `Host`, `Content-Type` and `Content-Length`, then the JSON on the next line. The server reads the JSON as one more header. What has to change?",
        options: [
          {
            correct: false,
            text: "`Content-Type` must be the last header, next to the body it describes",
            wrongIdea: "Headers have a fixed order, and the last one touches the body.",
          },
          {
            correct: false,
            text: "The request line must say how many headers are coming",
            wrongIdea: "The request line describes the headers.",
          },
          {
            correct: true,
            text: "There must be a blank line between the last header and the JSON",
          },
          {
            correct: false,
            text: "The JSON must be put in quotes, so that it cannot be read as a header",
            wrongIdea: "The server recognises a body by what its text looks like.",
          },
        ],
      },
      {
        id: "viewer-deletes",
        subskill: "status-classes",
        question:
          "A logged-in user with view-only access tries to delete a shared album. Which status code fits?",
        options: [
          {
            correct: false,
            text: "401",
            wrongIdea: "401 and 403 mean the same thing.",
          },
          { correct: true, text: "403" },
          {
            correct: false,
            text: "500",
            wrongIdea: "Every failure is a 500.",
          },
          {
            correct: false,
            text: "200 with an error message",
            wrongIdea: "A refusal can be reported inside a success.",
          },
        ],
      },
      {
        id: "no-credentials",
        subskill: "status-classes",
        question:
          "A JSON API receives a request for a private resource with no credentials at all. Which status code fits?",
        options: [
          { correct: true, text: "401" },
          {
            correct: false,
            text: "403",
            wrongIdea: "401 and 403 mean the same thing.",
          },
          {
            correct: false,
            text: "500",
            wrongIdea: "Every failure is a 500.",
          },
          {
            correct: false,
            text: "301 to the home page",
            wrongIdea: "A redirect is an error code.",
          },
        ],
      },
      {
        id: "broken-json",
        subskill: "status-classes",
        question:
          'An app sends `"amount": "twelve"`. The handler throws an exception while it turns that into a number, and the API answers 500. Which answer would be right?',
        options: [
          {
            correct: false,
            text: "500, as now: the exception was in the server's code, so its team must act",
            wrongIdea: "Every failure inside a handler is a 5xx.",
          },
          {
            correct: false,
            text: "503: the handler is failing for now, so the client must wait and try again",
            wrongIdea: "A 503 covers any request that did not work this time.",
          },
          {
            correct: false,
            text: "200, with the problem in the body: the JSON was well formed, so the app must read it",
            wrongIdea: "A failure can be reported inside a success.",
          },
          {
            correct: true,
            text: "400: the value can never be turned into a number, so the client must change it",
          },
        ],
      },
      {
        id: "next-page",
        subskill: "stateless",
        question:
          "A library site keeps each user's last search in their session, so its next-page link is only `/results?page=3`. A user searches for maps in one tab, then for globes in another, and clicks that link in the first tab. What do they see?",
        options: [
          {
            correct: false,
            text: "Page three of maps, because each tab has its own connection",
            wrongIdea: "The server tells a user's requests apart by their connection.",
          },
          { correct: true, text: "Page three of globes, because the link does not name a search" },
          {
            correct: false,
            text: "Page three of maps, because each tab has its own session cookie",
            wrongIdea: "A cookie belongs to one tab rather than to the browser.",
          },
          {
            correct: false,
            text: "Page one of maps, because the server starts that search again",
            wrongIdea: "The server notices when a request does not fit what it remembers.",
          },
        ],
      },
      {
        id: "two-servers",
        subskill: "stateless",
        question:
          "When a user opens an album, a photo site's only server keeps that album's ID in memory, and `POST /photos` adds to it. The team adds a second server, and any request may reach either. Which change puts every upload in the right album?",
        options: [
          { correct: true, text: "Name the album in the path of each upload" },
          {
            correct: false,
            text: "Keep the user's connection open from one upload to the next",
            wrongIdea:
              "The server remembers the previous request for as long as the connection lasts.",
          },
          {
            correct: false,
            text: "Copy the open albums from each server to the other once a minute",
            wrongIdea: "A copy of the state is as good as sending it, even between two updates.",
          },
          {
            correct: false,
            text: "Send the user's ID with each upload, so that either server knows the user",
            wrongIdea: "Knowing who is asking is enough to know what they want.",
          },
        ],
      },
      {
        id: "third-request",
        subskill: "cookies-and-tokens",
        question:
          "Two people in one office share a public IP address and use the same site at the same time. How does the site tell their requests apart?",
        options: [
          {
            correct: false,
            text: "By the port each browser connects from, which stays the same for a whole visit",
            wrongIdea: "A connection identifies a user.",
          },
          {
            correct: false,
            text: "By each computer's own address, which the office router passes on",
            wrongIdea: "An address identifies a user, even behind a router that hides it.",
          },
          {
            correct: true,
            text: "By a value it gave each browser at login, which every request brings back",
          },
          {
            correct: false,
            text: "By the `User-Agent` header, which is different for each browser",
            wrongIdea: "The name a browser gives for itself is unique to one user.",
          },
        ],
      },
      {
        id: "set-cookie",
        subskill: "cookies-and-tokens",
        question: "Which header makes the browser store a session ID, and which side sends it?",
        options: [
          { correct: true, text: "`Set-Cookie`, sent by the server" },
          {
            correct: false,
            text: "`Set-Cookie`, sent by the browser",
            wrongIdea: "The browser sends `Set-Cookie` and the server sends `Cookie`.",
          },
          {
            correct: false,
            text: "`Cookie`, sent by the server",
            wrongIdea: "`Cookie` carries the ID in both directions.",
          },
          {
            correct: false,
            text: "`Authorization`, sent by the server",
            wrongIdea: "The server sets the browser's `Authorization` header.",
          },
        ],
      },
      {
        id: "edited-token",
        subskill: "cookies-and-tokens",
        question:
          "A site's signed tokens hold a user ID and an expiry. Somebody copies a token that is still valid from a friend's laptop and sends it, unchanged, from their own. What does the server do?",
        options: [
          {
            correct: false,
            text: "It refuses it with 401, because it was signed for another device",
            wrongIdea: "A signature ties a token to the device it was issued to.",
          },
          { correct: true, text: "It accepts it, and treats the request as the friend's" },
          {
            correct: false,
            text: "It refuses it with 403, because the sender is not the friend",
            wrongIdea: "The server can tell that a valid token is in the wrong hands.",
          },
          {
            correct: false,
            text: "It accepts it, and treats the request as the sender's",
            wrongIdea: "A token says that somebody is logged in, but not who.",
          },
        ],
      },
      {
        id: "keep-alive-saving",
        subskill: "persistent",
        question:
          "A page is one HTML file and seven images. The server is 55 ms away there and back, the page is plain HTTP, and the browser asks for one object at a time. How much time does one persistent connection save over a new connection per object?",
        options: [
          {
            correct: false,
            text: "440 ms",
            wrongIdea: "Forgets that the persistent connection still pays for one handshake.",
          },
          { correct: true, text: "385 ms" },
          {
            correct: false,
            text: "880 ms",
            wrongIdea: "Treats the whole fetch as saved.",
          },
          {
            correct: false,
            text: "55 ms",
            wrongIdea: "Saves one round trip in total.",
          },
        ],
      },
      {
        id: "keep-alive-unchanged",
        subskill: "persistent",
        question:
          "Each page of a site holds many images from the same server. The site switches persistent connections on. Which of these figures stays the same?",
        options: [
          {
            correct: false,
            text: "The TCP handshakes needed to load one page",
            wrongIdea: "Every request pays for a handshake, whatever the connection does.",
          },
          {
            correct: false,
            text: "The time until the last image of a page arrives",
            wrongIdea: "Handshakes are not part of what the user waits for.",
          },
          { correct: true, text: "The requests needed to load one page" },
          {
            correct: false,
            text: "The idle connections the server holds open",
            wrongIdea: "An open connection that carries nothing does not count as a cost.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "status-list",
        fields: [
          {
            id: "codes",
            label: "Codes",
            asks: "One line per outcome: the status code and its class.",
            subskills: ["status-classes"],
          },
          {
            id: "hardest",
            label: "The two hardest",
            asks: "Which two you found hardest, the code you chose for each, and why not the nearest other code.",
            subskills: ["status-classes"],
          },
          {
            id: "who-acts",
            label: "Who acts",
            asks: "For each class you used, who has to act next.",
            subskills: ["status-classes"],
          },
        ],
      },
      {
        id: "explanation",
        fields: [
          {
            id: "answer",
            label: "Answer",
            asks: "Your answer in two or three sentences.",
            subskills: ["stateless", "cookies-and-tokens"],
          },
          {
            id: "example",
            label: "Example",
            asks: "The messages involved, with the headers that matter.",
            subskills: ["cookies-and-tokens", "message-parts"],
          },
          {
            id: "trade-off",
            label: "Trade-off",
            asks: "One other way to do it, with something it does better and something it does worse.",
            subskills: ["cookies-and-tokens", "persistent"],
          },
        ],
      },
      {
        id: "full-exchange",
        fields: [
          {
            id: "request-line",
            label: "Request line",
            asks: "Method, path and version.",
            subskills: ["message-parts"],
          },
          {
            id: "request-headers",
            label: "Request headers",
            asks: "Every header the request needs, with its value.",
            subskills: ["message-parts", "cookies-and-tokens"],
          },
          {
            id: "request-body",
            label: "Request body",
            asks: "The body, or why there is none.",
            subskills: ["message-parts"],
          },
          {
            id: "status-line",
            label: "Status line",
            asks: "Version, status code and reason.",
            subskills: ["message-parts", "status-classes"],
          },
          {
            id: "response-headers-body",
            label: "Response headers and body",
            asks: "The headers the response needs, and its body.",
            subskills: ["message-parts"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "eight-outcomes",
        form: "status-list",
        prompt:
          "Give the status code for these eight outcomes, and justify the two that you find hardest: a new comment is saved; a search matches nothing; a request arrives with no login; a logged-in pupil opens the teachers' area; a page has moved to a new address for good; a save is based on a version of the record that someone else has since changed; the database is down for maintenance; and the code hits an error it did not expect.",
        judgeLooksFor: [
          "201 for the saved comment, and 200 for the search that matches nothing.",
          "401 for the request with no login, and 403 for the pupil.",
          "301 or 308 for the moved page.",
          "409 or 412 for the stale save.",
          "503 for the maintenance, and 500 for the unexpected error.",
          "For each of the two hardest outcomes, whichever they are, a sound reason against the nearest other code.",
          "Who acts for each class used: nobody after a 2xx, the client after a 3xx or a 4xx, and the server's team after a 5xx.",
        ],
      },
      {
        id: "third-request",
        form: "explanation",
        prompt:
          "HTTP is stateless. Explain how a server still knows who is calling on the third request of a session.",
        judgeLooksFor: [
          "The login response gave the client a session ID in `Set-Cookie`, or a signed token.",
          "The third request carries it, in `Cookie` or in `Authorization`.",
          "The server looks the session up, or checks the token's signature and expiry.",
          "Another way, with one thing it does better and one worse, such as a token that needs no lookup but is hard to cancel.",
        ],
      },
      {
        id: "create-exchange",
        form: "full-exchange",
        prompt:
          "A logged-in user creates a resource of your choice through a JSON API. Write the full request and the full response. From the response, the client must learn where to find the new resource.",
        judgeLooksFor: [
          "A request line with `POST`, the path of a collection and the version.",
          "`Host`, `Content-Type`, and an `Authorization` header or a `Cookie`, each with a value.",
          "A JSON body with the new resource's fields.",
          "`HTTP/1.1 201 Created` as the status line, or the same in another version.",
          "A `Location` header with the new resource's address, and a body that holds the resource or its ID.",
        ],
      },
    ],
    design: [],
  },

  defence: [
    '"Which status codes can your client receive, and what does it do on each class?"',
    '"How does your server know who sent each request?"',
    '"What breaks if a request lands on a server that has never seen this user?"',
    '"What did keeping connections open save you, and what did it not change?"',
  ],
} satisfies SubconceptInput;
