// SD-M4.2 Proximity-Based Services, written from its outline in CURRICULUM.md.
import type { SubconceptInput } from "../../../schema";

// The toy geohash used by the drills and the visualisation: a 4 km by 4 km map, split into four
// 2 km quadrants and then into 1 km cells. Each level adds one letter: a for south-west, b for
// north-west, c for south-east and d for north-east, so sorting codes gives the Z-order.
const rows = [
  ["bb", "bd", "db", "dd"],
  ["ba", "bc", "da", "dc"],
  ["ab", "ad", "cb", "cd"],
  ["aa", "ac", "ca", "cc"],
];
const zOrder = rows.flat().sort();

type Mark = "active" | "done";

/** The row and column of a cell code in the grid, north at the top. */
function cellOf(code: string): [number, number] {
  const r = rows.findIndex((row) => row.includes(code));
  return [r, rows[r]?.indexOf(code) ?? -1];
}

/** The map grid with the user's cell and the cells searched so far. */
function cityMap(you: string, marks: Record<string, Mark> = {}) {
  return {
    type: "grid" as const,
    name: "city map, 1 km cells",
    rows,
    rowLabels: ["y 3 to 4 km", "y 2 to 3 km", "y 1 to 2 km", "y 0 to 1 km"],
    colLabels: ["x 0 to 1 km", "x 1 to 2 km", "x 2 to 3 km", "x 3 to 4 km"],
    pointers: [{ name: "you", cell: cellOf(you) }],
    marks: Object.entries(marks).map(([code, mark]) => ({ cell: cellOf(code), mark })),
  };
}

/** The sorted index: one range per cell scanned so far, holding the places it returned. */
function scanned(cells: [string, string[]][], newest?: string) {
  return {
    type: "keyspace" as const,
    layout: "ranges" as const,
    nodes: cells.map(([code]) => ({
      id: code,
      label: `prefix ${code}`,
      position: zOrder.indexOf(code),
      status: code === newest ? ("added" as const) : ("up" as const),
    })),
    keys: cells.flatMap(([code, places]) => places.map((key) => ({ key, node: code }))),
  };
}

export default {
  id: "system-design.data-shape-patterns.proximity-based-services",
  code: "SD-M4.2",
  track: "system-design",
  tier: "master",
  subtier: 3,
  pattern: "Data-Shape Patterns",
  name: "Proximity-Based Services",
  summary:
    'Answer "what is near this point" without reading every row: pick a spatial index and a store for it, keep moving objects fresh and expire the silent ones, widen the search when it finds too little, and know when the data is small enough to skip all of it.',
  buildsOn: [
    "system-design.storage-fundamentals.database-indexing",
    "system-design.core-concepts.sharding",
  ],
  followedBy: ["system-design.hard-designs-led-by-one-pattern.dispatch-and-geo-at-scale"],

  triggers: ["nearby", "within a radius", "closest drivers", "match by location"],

  primer: {
    body: [
      {
        kind: "text",
        text: "A proximity query asks for everything within some distance of a point. A B-tree sorts by one key, so it cannot keep points that are near in both directions together. Why that makes an index on latitude and longitude read too much is yours to work out.",
      },
      {
        kind: "text",
        text: "A geohash names each cell of a world grid with a string. Each extra character splits a cell into 32, so a longer shared prefix means a smaller shared cell, and a cell is a prefix scan on a string index. The converse fails: two points about 70 m apart, either side of the Greenwich meridian, encode as `gcpuzg` and `u10hb5`.",
      },
      {
        kind: "text",
        text: "A quadtree splits a square into four whenever it holds too many points, so busy areas get small cells. An R-tree groups nearby objects into bounding rectangles in a balanced tree, and stores shapes as well as points.",
      },
      {
        kind: "text",
        text: "These live in a database extension such as PostGIS, a search store such as Elasticsearch, or an in-memory store such as a Redis geo set. Objects that report every few seconds turn the index into a stream of writes, and a silent one must disappear by itself.",
      },
      {
        kind: "text",
        text: "When a search finds too few results, search a larger area. For small data, measuring every distance beats any index; where small ends is for your notes.",
      },
    ],
    links: [
      {
        title: "Proximity Search in System Design Interviews",
        url: "https://www.hellointerview.com/learn/system-design/deep-dives/proximity-search",
      },
      {
        title: "Common Patterns",
        url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/patterns",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "spatial-indexes",
        title: "Geohash, quadtree, R-tree",
        statement: "Compare geohashes, quadtrees and R-trees.",
        opening:
          '"A map app must answer \\"pharmacies within 450 m\\" over 90,000 pharmacies. Compare a geohash column, a quadtree and an R-tree for it."',
        level4:
          '"A geohash turns each point into a string whose prefix is a cell, so I store it in an ordinary indexed column and a cell becomes a prefix range scan. I pick the length whose cells are at least 450 m in both directions, which is six characters at about 1.2 by 0.6 km, and read the user\'s cell and its eight neighbours, because points across a cell edge can share no prefix at all; then I filter by true distance. A quadtree splits a square into four once it holds too many points, so dense areas get deep, small cells and a lookup is about the depth of the tree; it suits uneven density and lives in memory, but it is one more structure to build and keep in step. An R-tree groups objects into bounding boxes, stays balanced like a B-tree, and handles shapes such as delivery zones, which is what PostGIS gives me through its GiST index. For 90,000 pharmacies that rarely change I would take the R-tree in the database and skip a separate service. The edge case is the cell boundary for the geohash, and for all three the box or cells read are bigger than the circle, so the exact distance check stays."',
        belowLevel4:
          "The player names the three structures but cannot say what each is good at, or searches one geohash cell.",
        followUps: [
          {
            when: "The player searches only the user's geohash cell.",
            ask: '"The nearest pharmacy is 40 m away, across the edge of the user\'s cell. Does your query find it?"',
          },
        ],
      },
      {
        id: "where-it-runs",
        title: "Where the query runs",
        statement:
          "Use a database extension, a search store or an in-memory store for location queries.",
        opening:
          '"A property site stores 3.7 million listings in PostgreSQL and wants \\"homes within 1,800 m of a school, under a price\\". Where do you run that query, and when would you move it?"',
        level4:
          '"In PostgreSQL first, with PostGIS: a geography column, a GiST index, and a query that combines the distance condition with the price filter in one statement, so the data stays in one place and in step with every write. A plain B-tree on latitude and longitude would only narrow one coordinate and read a long band of rows. I would move the search to Elasticsearch when the query grows free text and ranking, such as \\"quiet street, garden\\", because a search store combines a geo filter with text scoring, and I would feed it from the database and accept a second or so of lag. I would use an in-memory store such as a Redis geo set only for positions that change every few seconds, because there the write rate, not the query, is the problem. Listings change a few times a day, so the database is enough."',
        belowLevel4:
          "The player picks a store by name without tying it to the write rate or the other filters, or trusts an index on latitude and longitude.",
      },
      {
        id: "moving-objects",
        title: "Objects that move",
        statement: "Handle objects that move often: high write rate, entries that expire.",
        opening:
          '"A scooter-hire company has 27,000 scooters that each send a position every 18 seconds while ridden. How do you index them for \\"scooters near me\\"?"',
        level4:
          '"That is 1,500 position updates a second at full use, every one an index change, so I keep current positions in memory, in a Redis geo set, and treat the database as the history: each report overwrites the scooter\'s point and appends to a log written in batches. A geo set is a sorted set, so members cannot expire one by one; I keep a second sorted set of last-report times, drop scooters older than 45 seconds when I query, and prune both sets on a timer, so a scooter whose battery died does not appear for ever. Updating a row and a GiST index 1,500 times a second would also work at this size, but it gets painful an order of magnitude later, and the reads do not need durability, since the next report rewrites them. If one geo set got too big, I would shard by city or by geohash prefix. The edge case is a scooter that stops reporting while parked, which is legitimate, so parked scooters get a slower heartbeat rather than disappearing."',
        belowLevel4:
          "The player indexes moving objects like shops, or never says how a silent object leaves the index.",
        followUps: [
          {
            when: "The player sets a TTL on the geo set.",
            ask: '"A TTL applies to the whole key. What happens to the other scooters when it fires?"',
          },
        ],
      },
      {
        id: "widen-search",
        title: "Widening the search",
        statement: "Widen the search area when there are too few results.",
        opening:
          '"A user asks for the 16 nearest electric-car chargers, and your first search, 7.5 km around them, finds four. What next?"',
        level4:
          '"I search again with a larger radius, usually doubling it, or by moving up one geohash level, and skip the cells I have already read. I stop only when at least 16 chargers lie within the radius whose cells I have fully read. Taking the 16 nearest of whatever I have read so far is wrong, because a charger I have read that lies outside the radius can be farther than one in a cell I have not read yet. Each doubling reads about four times the area, so for a rural user I cap the radius, say 50 km, and return what I have with a note. If many users are rural I could start from a radius picked by the local density instead of a fixed 7.5 km, which saves passes."',
        belowLevel4:
          "The player returns whatever was found, or stops as soon as ten items have been read.",
      },
      {
        id: "no-index-needed",
        title: "When none is needed",
        statement: "Say when the data is small enough that none of this is needed.",
        opening:
          '"A museum app shows the 38 exhibits nearest the visitor. Do you need a geospatial index?"',
        level4:
          '"No. Thirty-eight distance checks per request take microseconds, so I load the exhibits into memory and sort by distance. A geospatial index earns its place when a scan per query is too slow: millions of points, or a high query rate times a large set. Plain Python does millions of distance checks a second on one core, so a few thousand points at a few hundred requests a second is still a scan. I would revisit it if the app became a city guide with hundreds of thousands of places. The other trap is a feature that says location but needs no distance at all, such as matching by postcode, which is an equality lookup."',
        belowLevel4:
          "The player reaches for a geohash or PostGIS for a list of a few dozen places.",
      },
    ],
  },

  drills: [
    {
      id: "radius-query",
      type: "trace",
      title: "Cafes within 0.6 km on a toy geohash",
      subskills: ["spatial-indexes"],
      prompt: [
        "A cafe finder covers a 4 km by 4 km city. x is km east of the west edge and y is km north of the south edge. A toy geohash splits the map into four 2 km quadrants, then each quadrant into four 1 km cells, and each level adds a letter: a for the south-west part, b for north-west, c for south-east and d for north-east. So the point (0.5, 3.5) has code bb.",
        "The index is the cafes sorted by code, so one cell, or one whole quadrant, is one prefix scan. The service reads the user's cell and the eight cells around it, then keeps cafes within 0.6 km by straight-line distance.",
        "The user is at (1.8, 1.7). The cafes are Anvil (1.4, 1.3), Birch (1.1, 1.05), Copper (2.2, 1.9), Dune (1.9, 2.4), Ember (2.2, 2.05), Fern (0.5, 0.5), Glow (0.7, 1.8), Harbour (1.5, 0.4), Ivy (2.6, 0.8), Juniper (3.5, 3.5), Kiln (0.4, 2.6) and Larch (2.8, 1.2).",
        "Follow the query step by step.",
      ],
      table: {
        promptLabel: "Step",
        columns: [
          { id: "result", label: "Result", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "The user's cell code",
            cells: {
              result: "ad",
              why: "x and y are both under 2, so quadrant a. Inside it, both are at least 1, so the north-east cell, d.",
            },
          },
          {
            prompt:
              "Prefix scans for the 3 by 3 block, reading a whole quadrant as one scan where the block covers it",
            cells: {
              result: "6",
              why: "The block is aa, ab, ac, ad, ba, bc, ca, cb and da. The first four are all of quadrant a, so one scan of prefix a; the other five need one scan each.",
            },
            calc: { result: "1 + 5" },
          },
          {
            prompt: "Scan of prefix a: cafes kept",
            cells: {
              result: "Anvil",
              why: "It reads Fern, Glow, Harbour, Anvil and Birch. Anvil is 0.57 km away. Birch is in the user's own cell but 0.96 km away, so it is dropped.",
            },
            calc: {
              why: [
                "round(((1.8 - 1.4) ** 2 + (1.7 - 1.3) ** 2) ** 0.5, 2)",
                "round(((1.8 - 1.1) ** 2 + (1.7 - 1.05) ** 2) ** 0.5, 2)",
              ],
            },
          },
          {
            prompt: "Scans of ba and bc: cafes kept",
            cells: {
              result: "None",
              why: "Kiln is 1.66 km away and Dune 0.71 km.",
            },
            calc: {
              why: [
                "round(((1.8 - 0.4) ** 2 + (1.7 - 2.6) ** 2) ** 0.5, 2)",
                "round(((1.8 - 1.9) ** 2 + (1.7 - 2.4) ** 2) ** 0.5, 2)",
              ],
            },
          },
          {
            prompt: "Scans of ca and cb: cafes kept",
            cells: {
              result: "Copper",
              why: "Copper is 0.45 km away. Ivy is 1.2 km and Larch 1.12 km.",
            },
            calc: {
              why: [
                "round(((1.8 - 2.2) ** 2 + (1.7 - 1.9) ** 2) ** 0.5, 2)",
                "round(((1.8 - 2.6) ** 2 + (1.7 - 0.8) ** 2) ** 0.5, 2)",
                "round(((1.8 - 2.8) ** 2 + (1.7 - 1.2) ** 2) ** 0.5, 2)",
              ],
            },
          },
          {
            prompt: "Scan of da: cafes kept",
            cells: { result: "Ember", why: "Ember is 0.53 km away." },
            calc: { why: "round(((1.8 - 2.2) ** 2 + (1.7 - 2.05) ** 2) ** 0.5, 2)" },
          },
          {
            prompt: "Cafes read in total",
            cells: {
              result: "11",
              why: "Every cafe but Juniper is read, to return three.",
            },
            calc: { result: "5 + 1 + 1 + 1 + 2 + 1" },
          },
          {
            prompt: "The nearest cafe",
            cells: { result: "Copper", why: "0.45 km, against 0.53 for Ember and 0.57 for Anvil." },
            calc: {
              why: [
                "round(((1.8 - 2.2) ** 2 + (1.7 - 1.9) ** 2) ** 0.5, 2)",
                "round(((1.8 - 2.2) ** 2 + (1.7 - 2.05) ** 2) ** 0.5, 2)",
                "round(((1.8 - 1.4) ** 2 + (1.7 - 1.3) ** 2) ** 0.5, 2)",
              ],
            },
          },
          {
            prompt: "Cafes kept if the service had scanned only the user's cell",
            cells: {
              result: "Anvil",
              why: "It would miss Copper, the nearest, and Ember. Both sit just across an edge of ad, in cells whose codes start with other letters.",
            },
          },
          {
            prompt: "Cells the 0.6 km circle actually touches",
            cells: {
              result: "4",
              why: "ad, bc, cb and da. The circle reaches 0.3 km past the north edge and 0.4 km past the east edge, and the north-east corner is 0.36 km away, so the diagonal cell counts too. Reading only these four cuts the cafes read from 11 to 6.",
            },
            calc: {
              result: "1 + 3",
              why: [
                "1.7 + 0.6 - 2",
                "1.8 + 0.6 - 2",
                "round(((2 - 1.8) ** 2 + (2 - 1.7) ** 2) ** 0.5, 2)",
                "5 + 1 + 1 + 1 + 2 + 1",
                "2 + 1 + 2 + 1",
              ],
            },
          },
        ],
      },
    },
    {
      id: "neighbour-cells",
      type: "predict",
      title: "Which neighbouring cells to search",
      subskills: ["spatial-indexes"],
      prompt: [
        "A 4 km by 4 km map has x east from the west edge and y north from the south edge. A toy geohash splits it into four 2 km quadrants and then 1 km cells, adding a for south-west, b for north-west, c for south-east and d for north-east. The radius is 0.3 km unless the row says otherwise.",
        "For each point, give how many cells besides its own the circle reaches, name them, and say why.",
      ],
      table: {
        promptLabel: "Point",
        columns: [
          { id: "count", label: "Other cells", marking: "exact" },
          { id: "which", label: "Which, and why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "(2.5, 2.5)",
            cells: {
              count: "0",
              which: "None. The point is 0.5 km from every edge of da, more than the radius.",
            },
            calc: { count: "0", which: "2.5 - 2" },
          },
          {
            prompt: "(0.9, 3.5)",
            cells: {
              count: "1",
              which:
                "bd only. The point is 0.1 km from the east edge of bb and 0.5 km from the others.",
            },
            calc: { count: "1", which: ["round(1 - 0.9, 2)", "3.5 - 3"] },
          },
          {
            prompt: "(2.1, 1.85)",
            cells: {
              count: "3",
              which:
                "ad to the west, da to the north, and bc at the north-west corner, which is 0.18 km away. The point is in cb, and none of the three shares its first letter.",
            },
            calc: {
              count: "1 + 1 + 1",
              which: "round(((2.1 - 2) ** 2 + (2 - 1.85) ** 2) ** 0.5, 2)",
            },
          },
          {
            prompt: "(1.25, 1.75)",
            cells: {
              count: "2",
              which:
                "ab to the west and bc to the north, each 0.25 km away. The north-west corner is 0.35 km away, beyond the radius, so ba is not needed.",
            },
            calc: {
              count: "1 + 1",
              which: [
                "1.25 - 1",
                "2 - 1.75",
                "round(((1.25 - 1) ** 2 + (2 - 1.75) ** 2) ** 0.5, 2)",
              ],
            },
          },
          {
            prompt: "(2.5, 2.5) with a radius of 0.6 km",
            cells: {
              count: "4",
              which:
                "bc, cb, db and dc, the four sharing an edge. Each corner is 0.71 km away, so the diagonals stay out.",
            },
            calc: { count: "4", which: "round((0.5 ** 2 + 0.5 ** 2) ** 0.5, 2)" },
          },
          {
            prompt: "(1.9, 1.5) with a radius of 1.4 km",
            cells: {
              count: "11",
              which:
                "The circle spans x 0.5 to 3.3 and y 0.1 to 2.9, so it touches all 12 cells of the three lower rows. It reaches two columns east of ad, so the 3 by 3 block misses cc, cd and dc. A radius bigger than a cell needs the next level up, or more rings.",
            },
            calc: {
              count: "3 * 4 - 1",
              which: [
                "round(1.9 - 1.4, 1)",
                "1.9 + 1.4",
                "round(1.5 - 1.4, 1)",
                "1.5 + 1.4",
                "3 * 4",
              ],
            },
          },
        ],
      },
    },
    {
      id: "precision",
      type: "predict",
      title: "Choosing the geohash length",
      subskills: ["spatial-indexes"],
      prompt: [
        "Real geohash cells near the equator measure about 39 km by 20 km at 4 characters, 4.9 km by 4.9 km at 5, 1.2 km by 0.61 km at 6, and 153 m by 153 m at 7.",
        "A service picks the longest code whose cell is at least the radius in both directions, then reads the 3 by 3 block of cells around the user.",
        "For each radius, give the length, and the share of the block's area that lies inside the circle, which is roughly the share of rows read that can match.",
      ],
      table: {
        promptLabel: "Radius",
        columns: [
          { id: "length", label: "Length", marking: "choice", options: ["4", "5", "6", "7"] },
          { id: "share", label: "Share of the block inside the circle", marking: "judged" },
        ],
        rows: [
          {
            prompt: "3 km",
            cells: {
              length: "5",
              share: "About 13 percent: the circle is about 28 km² of a 216 km² block.",
            },
            calc: {
              share: [
                "round(100 * 3.14159 * 3 ** 2 / (9 * 4.9 * 4.9))",
                "round(3.14159 * 3 ** 2)",
                "round(9 * 4.9 * 4.9)",
              ],
            },
          },
          {
            prompt: "400 m",
            cells: {
              length: "6",
              share: "About 8 percent: 0.5 km² of a 6.6 km² block.",
            },
            calc: {
              share: [
                "round(100 * 3.14159 * 0.4 ** 2 / (9 * 1.2 * 0.61))",
                "round(3.14159 * 0.4 ** 2, 1)",
                "round(9 * 1.2 * 0.61, 1)",
              ],
            },
          },
          {
            prompt: "800 m",
            cells: {
              length: "5",
              share:
                "About 0.9 percent. Six-character cells are only 0.61 km tall, so the length drops to 5 and the block is far too big. Reading a ring of 6-character cells two deep, or the cells the circle touches, does much better.",
            },
            calc: { share: "round(100 * 3.14159 * 0.8 ** 2 / (9 * 4.9 * 4.9), 1)" },
          },
          {
            prompt: "100 m",
            cells: {
              length: "7",
              share: "About 15 percent.",
            },
            calc: { share: "round(100 * 3.14159 * 0.1 ** 2 / (9 * 0.153 ** 2))" },
          },
        ],
      },
    },
    {
      id: "quadtree-split",
      type: "trace",
      title: "Six points into a quadtree",
      subskills: ["spatial-indexes"],
      prompt: [
        "A quadtree covers an 8 km square from (0, 0) to (8, 8). A leaf holds at most two points. When a third arrives, the leaf splits into four equal quarters, its points move down into them, and a quarter that still holds three splits again. A point on a dividing line goes to the north or east side.",
        "Insert the points in order, and give the number of leaves and the depth of the deepest leaf after each insert, where the root is depth 0.",
      ],
      table: {
        promptLabel: "Insert",
        columns: [
          { id: "leaves", label: "Leaves, or nodes visited", marking: "exact" },
          { id: "depth", label: "Deepest leaf, or depth reached", marking: "exact" },
          { id: "what", label: "What happened", marking: "judged" },
        ],
        rows: [
          {
            prompt: "P1 at (1, 1)",
            cells: { leaves: "1", depth: "0", what: "The root is one leaf holding P1." },
            calc: { leaves: "1", depth: "0" },
          },
          {
            prompt: "P2 at (6, 6)",
            cells: { leaves: "1", depth: "0", what: "The root holds two points, its limit." },
            calc: { leaves: "1", depth: "0" },
          },
          {
            prompt: "P3 at (1.5, 3)",
            cells: {
              leaves: "4",
              depth: "1",
              what: "A third point splits the root into four 4 km quarters. P1 and P3 go south-west, P2 north-east, and two quarters are empty.",
            },
            calc: { leaves: "1 + 3", depth: "0 + 1" },
          },
          {
            prompt: "P4 at (3, 1)",
            cells: {
              leaves: "7",
              depth: "2",
              what: "The south-west quarter now holds three and splits into 2 km cells: P1 south-west, P3 north-west, P4 south-east.",
            },
            calc: { leaves: "4 + 3", depth: "1 + 1" },
          },
          {
            prompt: "P5 at (1.2, 1.6)",
            cells: {
              leaves: "7",
              depth: "2",
              what: "It joins P1 in the 2 km cell from (0, 0) to (2, 2), which now holds two.",
            },
            calc: { leaves: "7", depth: "2" },
          },
          {
            prompt: "P6 at (0.5, 0.4)",
            cells: {
              leaves: "10",
              depth: "3",
              what: "That cell splits into 1 km cells. P1 and P5 land together in the north-east one, because (1, 1) sits on both dividing lines. P6 goes south-west.",
            },
            calc: { leaves: "7 + 3", depth: "2 + 1" },
          },
          {
            prompt: "Nodes visited to reach the leaf for (6.5, 6.5)",
            cells: {
              leaves: "2",
              depth: "1",
              what: "The root, then the north-east quarter, which never split because only P2 is there.",
            },
            calc: { leaves: "1 + 1", depth: "1" },
          },
          {
            prompt: "Nodes visited to reach the leaf for (1.1, 1.1)",
            cells: {
              leaves: "4",
              depth: "3",
              what: "Root, south-west quarter, south-west 2 km cell, north-east 1 km cell. The dense corner is deeper, which is the point of a quadtree: depth follows density.",
            },
            calc: { leaves: "1 + 3", depth: "3" },
          },
        ],
      },
    },
    {
      id: "which-structure",
      type: "predict",
      title: "Geohash, quadtree or R-tree",
      subskills: ["spatial-indexes"],
      prompt: ["For each need, choose the structure that fits best and say why."],
      table: {
        promptLabel: "Need",
        columns: [
          {
            id: "structure",
            label: "Structure",
            marking: "choice",
            options: ["Geohash", "Quadtree", "R-tree"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Delivery zones drawn as polygons: find the zone that contains an address.",
            cells: {
              structure: "R-tree",
              why: "It indexes shapes by their bounding boxes, then checks the polygon exactly. A geohash or quadtree of points cannot hold an area.",
            },
          },
          {
            prompt:
              "A key-value store that offers only key lookups and range scans on a sort key must answer radius queries.",
            cells: {
              structure: "Geohash",
              why: "A geohash is a string, so it can be the sort key, and each cell is a range scan. No new index type is needed.",
            },
          },
          {
            prompt:
              "An in-memory service holds 2 million points, 1.5 million of them in three city centres, and must return a fixed number of nearest points quickly.",
            cells: {
              structure: "Quadtree",
              why: "Its cells shrink where points crowd, so each leaf holds a bounded number of points whether in a city centre or a desert. Fixed geohash cells would be overfull in the centres and empty elsewhere.",
            },
          },
          {
            prompt:
              'National parks with irregular borders, queried "which parks lie within 20 km of this road".',
            cells: {
              structure: "R-tree",
              why: "Both sides are shapes, and the boxes let the index skip parks far from the road before the exact test.",
            },
          },
          {
            prompt:
              "Drivers' positions must be sharded across several stores by area, with the shard picked from the position alone.",
            cells: {
              structure: "Geohash",
              why: "A short prefix of the geohash names a region, so it can be the shard key directly.",
            },
            accept: { structure: ["Quadtree"] },
          },
        ],
      },
    },
    {
      id: "lat-lng-index",
      type: "predict",
      title: "An ordinary index on latitude and longitude",
      subskills: ["where-it-runs"],
      prompt: [
        "A city is 20 km north to south and 30 km east to west, with 600,000 shops spread evenly, 1,000 to each km². A query asks for shops within 1 km of a point in the middle of the city, written as a box test on latitude and longitude followed by an exact distance check.",
        "For each setup, give the count asked for and say why.",
      ],
      table: {
        promptLabel: "Setup",
        columns: [
          { id: "count", label: "Count", marking: "exact" },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "Shops that actually lie within 1 km, to the nearest whole number (using pi = 3.1416)",
            cells: { count: "3,142", why: "The circle covers about 3.14 km²." },
            calc: { count: "round(3.14159 * 1 ** 2 * 1_000)", why: "round(3.14159 * 1 ** 2, 2)" },
          },
          {
            prompt: "A B-tree index on (latitude, longitude): index entries read",
            cells: {
              count: "60,000",
              why: "A range on the first column decides which entries are read, so the scan covers a band 2 km tall across the full 30 km width. Longitude only filters inside that band.",
            },
            calc: { count: "2 / 20 * 600_000" },
          },
          {
            prompt: "A B-tree index on longitude alone: index entries read",
            cells: {
              count: "40,000",
              why: "Now the band is 2 km wide and runs the full 20 km north to south.",
            },
            calc: { count: "2 / 30 * 600_000" },
          },
          {
            prompt:
              "The B-tree on (latitude, longitude), with the city grown to 60 km east to west at the same density",
            cells: {
              count: "120,000",
              why: "The band grows with the city's width, though the answer is still about 3,142 shops.",
            },
            calc: { count: "2 * 60 * 1_000", why: "round(3.14159 * 1 ** 2 * 1_000)" },
          },
          {
            prompt:
              "An R-tree, as a database extension provides: entries in the 2 km by 2 km box around the point",
            cells: {
              count: "4,000",
              why: "The index narrows both directions at once, so it reads about the box and no more, whatever the city's size.",
            },
            calc: { count: "2 * 2 * 1_000" },
          },
        ],
      },
    },
    {
      id: "index-for-workload",
      type: "implement",
      title: "An index for static places and for moving ones",
      subskills: ["where-it-runs", "moving-objects"],
      prompt: [
        "For each workload, work out the position writes per second, choose where the location query runs, and give the reason.",
      ],
      answer: {
        promptLabel: "Workload",
        columns: [
          { id: "writes", label: "Writes per second", marking: "judged" },
          {
            id: "store",
            label: "Where it runs",
            marking: "choice",
            options: ["Database extension", "Search store", "In-memory store"],
          },
          { id: "why", label: "Why", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              '120,000 parks and playgrounds that change a few times a year, queried "within 1 km" with filters on opening hours and facilities.',
            cells: {
              writes: "Close to 0.",
              store: "Database extension",
              why: "Static places with ordinary filters: PostGIS with a GiST index keeps everything in one database and in step with every edit.",
            },
            calc: { writes: "0" },
          },
          {
            prompt:
              'Hotel search: free text such as "quiet, sea view", a distance limit, and results ranked by relevance and distance. Hotels change daily.',
            cells: {
              writes: "Close to 0.",
              store: "Search store",
              why: "Text scoring and a geo filter in one query is what a search store does. It is fed from the main database, and a second of lag is fine.",
            },
            calc: { writes: "0" },
          },
          {
            prompt:
              "45,000 couriers each send a position every 3 s. Dispatch asks for the nearest free courier within 3 km.",
            cells: {
              writes: "15,000.",
              store: "In-memory store",
              why: "Every report changes the index, and a position is worthless after a few seconds, so it needs fast overwrites and no durability. Silent couriers must expire.",
            },
            calc: { writes: "45_000 / 3" },
          },
          {
            prompt:
              "8,000 buses each report every 10 s. Riders ask for buses near a stop, and every position is kept for a year of analysis.",
            cells: {
              writes: "800.",
              store: "In-memory store",
              why: "Live positions go to memory for the nearby query, and every report is also appended in batches to durable storage for the history. At 800 a second a database extension would cope too, so it is accepted with the write rate stated.",
            },
            calc: { writes: "8_000 / 10" },
            accept: { store: ["Database extension"] },
          },
          {
            prompt:
              'A "friends nearby" feature: 2 million phones each report every 60 s while the app is open.',
            cells: {
              writes: "About 33,333.",
              store: "In-memory store",
              why: "A high write rate of short-lived positions. Shard the geo sets by region, and drop a phone that stops reporting.",
            },
            calc: { writes: "round(2_000_000 / 60)" },
          },
        ],
      },
      markingNotes: [
        "The write rate must be worked out, not guessed: a choice of store with no rate behind it earns half the row.",
        "For the couriers, a database extension is marked wrong unless the player names the write rate and how silent couriers are removed.",
        "For the buses, either answer passes if the player separates the live query from the history.",
        "Elasticsearch for the couriers is marked wrong: each document change waits for a refresh, and 15,000 updates a second is not what a search store is for.",
      ],
    },
    {
      id: "silent-driver",
      type: "trace",
      title: "A driver who stops reporting",
      subskills: ["moving-objects"],
      prompt: [
        "Three drivers, D1, D2 and D3, each send their position every 4 s from t = 0 s. Each report runs two commands: GEOADD on the geo set `drivers`, which adds the driver or moves its point, and ZADD on the sorted set `last_seen`, with the report time as the score. A member of a set cannot expire on its own.",
        "A cleanup job runs at t = 10, 20, 30 s and so on, and removes from both sets every driver whose last report is more than 12 s old. D2's phone dies just after its report at t = 8 s. Every driver is always within range of every query.",
        "After each event, give the number of members of `drivers` and what the event shows.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "members", label: "Members of drivers", marking: "exact" },
          { id: "shows", label: "What it shows", marking: "judged" },
        ],
        rows: [
          {
            prompt: "t = 0 s: the first three reports",
            cells: {
              members: "3",
              shows: "Three members, each with a last_seen of 0.",
            },
            calc: { members: "1 + 1 + 1", shows: "0" },
          },
          {
            prompt: "t = 4 s: the next three reports",
            cells: {
              members: "3",
              shows:
                "GEOADD moves each existing member, so nothing is added. Each report is two writes, so the three drivers cost 1.5 commands a second.",
            },
            calc: { members: "3", shows: "3 * 2 / 4" },
          },
          {
            prompt: "t = 10 s: cleanup",
            cells: {
              members: "3",
              shows: "D2 last reported 2 s ago, so nothing is removed.",
            },
            calc: { members: "3", shows: "10 - 8" },
          },
          {
            prompt: "t = 14 s: a rider asks for nearby drivers",
            cells: {
              members: "3",
              shows:
                "D2 is returned at its old position, 6 s stale, and could be offered a ride it will never see.",
            },
            calc: { members: "3", shows: "14 - 8" },
          },
          {
            prompt: "t = 20 s: cleanup",
            cells: {
              members: "3",
              shows: "D2 is exactly 12 s old, not more, so it stays.",
            },
            calc: { members: "3", shows: "20 - 8" },
          },
          {
            prompt:
              "t = 25 s: a rider asks, and the query now skips any driver whose last report is more than 12 s old",
            cells: {
              members: "3",
              shows:
                "D2 is still a member, 17 s stale, but the query skips it. Filtering at read time caps staleness at 12 s whatever the cleanup's timing.",
            },
            calc: { members: "3", shows: ["25 - 8", "12"] },
          },
          {
            prompt: "t = 30 s: cleanup",
            cells: {
              members: "2",
              shows:
                "D2 is 22 s old and leaves both sets. Without the read-time filter, a silent driver can stay visible for up to 22 s: the 12 s limit plus one 10 s cleanup interval.",
            },
            calc: { members: "3 - 1", shows: ["30 - 8", "12 + 10"] },
          },
        ],
      },
    },
    {
      id: "widen",
      type: "trace",
      title: "Three nearest bakeries, widening the search",
      subskills: ["widen-search"],
      prompt: [
        "A 4 km by 4 km map has x east from the west edge and y north from the south edge, split into four 2 km quadrants and then 1 km cells, with a for south-west, b for north-west, c for south-east and d for north-east. A user at (3.4, 0.5) wants the 3 nearest bakeries. The service reads every cell the circle touches, including a cell whose edge sits right at the radius, starting at 0.5 km, and doubles the radius until at least 3 bakeries lie within it. Cells read in an earlier pass are not read again.",
        "The bakeries are Crumb (3.6, 0.7), Loaf (2.7, 0.9), Rye (2.1, 1.9), Knead (3.8, 1.95), Scone (1.95, 0.6) and Proof (3.5, 3.2).",
        "For each pass, count the new cells read and the bakeries within the radius, and name them in the last column.",
      ],
      table: {
        promptLabel: "Pass",
        columns: [
          { id: "cells", label: "How many new cells are read", marking: "exact" },
          { id: "within", label: "How many bakeries are within the radius", marking: "exact" },
          { id: "note", label: "What happens", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Pass 1, radius 0.5 km",
            cells: {
              cells: "3",
              within: "1",
              note: "cc, plus ca and cd, whose edges are 0.4 and 0.5 km away. Crumb (0.28 km) is within; Loaf (0.81) and Knead (1.5) are read but outside. Too few, so double.",
            },
            calc: {
              cells: "1 + 1 + 1",
              within: "1",
              note: [
                "round(3.4 - 3, 2)",
                "1 - 0.5",
                "round(((3.4 - 3.6) ** 2 + (0.5 - 0.7) ** 2) ** 0.5, 2)",
                "round(((3.4 - 2.7) ** 2 + (0.5 - 0.9) ** 2) ** 0.5, 2)",
                "round(((3.4 - 3.8) ** 2 + (0.5 - 1.95) ** 2) ** 0.5, 1)",
              ],
            },
          },
          {
            prompt: "Pass 2, radius 1 km",
            cells: {
              cells: "1",
              within: "2",
              note: "Only cb is new, and it holds Rye at 1.91 km. Crumb and Loaf are within 1 km. Still too few.",
            },
            calc: {
              cells: "1",
              within: "1 + 1",
              note: "round(((3.4 - 2.1) ** 2 + (0.5 - 1.9) ** 2) ** 0.5, 2)",
            },
          },
          {
            prompt: "Pass 3, radius 2 km",
            cells: {
              cells: "4",
              within: "5",
              note: "ac, ad, da and dc are new, and ac holds Scone at 1.45 km. Crumb, Loaf, Scone, Knead and Rye are all within 2 km, so return the nearest three: Crumb, Loaf and Scone.",
            },
            calc: {
              cells: "8 - 3 - 1",
              within: "2 + 1 + 1 + 1",
              note: ["round(((3.4 - 1.95) ** 2 + (0.5 - 0.6) ** 2) ** 0.5, 2)"],
            },
          },
          {
            prompt:
              "A shortcut: after pass 2, return the 3 nearest bakeries read so far, whatever the radius",
            cells: {
              cells: "0",
              within: "2",
              note: "It returns Knead at 1.5 km as the third, but Scone, at 1.45 km, is in ac, which no pass had read yet. A result is safe only within the radius whose cells have all been read.",
            },
            calc: {
              cells: "0",
              within: "2",
              note: [
                "round(((3.4 - 3.8) ** 2 + (0.5 - 1.95) ** 2) ** 0.5, 1)",
                "round(((3.4 - 1.95) ** 2 + (0.5 - 0.6) ** 2) ** 0.5, 2)",
              ],
            },
          },
        ],
      },
    },
    {
      id: "small-enough",
      type: "predict",
      title: "Does it need a geospatial index at all",
      subskills: ["no-index-needed"],
      prompt: [
        "Plain Python on one core manages millions of distance checks a second. A scan checks the distance from the user to every point.",
        "For each feature, say whether it needs a geospatial index, and give the distance checks per second that a scan would cost.",
      ],
      table: {
        promptLabel: "Feature",
        columns: [
          { id: "index", label: "Needs an index", marking: "choice", options: ["Yes", "No"] },
          { id: "work", label: "Scan cost, and why", marking: "judged" },
        ],
        rows: [
          {
            prompt: 'A bakery chain\'s "shops near you" page: 140 shops, 15 lookups a second.',
            cells: { index: "No", work: "2,100 checks a second: nothing." },
            calc: { work: "140 * 15" },
          },
          {
            prompt: "A city bike app: 2,500 docks, 300 lookups a second.",
            cells: {
              index: "No",
              work: "750,000 checks a second: keep the docks in memory and check them all, a fraction of one core.",
            },
            calc: { work: "2_500 * 300" },
          },
          {
            prompt:
              "A planner picks the nearest of 9 warehouses for each order, 5 orders a second.",
            cells: { index: "No", work: "45 checks a second." },
            calc: { work: "9 * 5" },
          },
          {
            prompt: "A ride app: 400,000 drivers online, 5,000 lookups a second.",
            cells: {
              index: "Yes",
              work: "2,000,000,000 checks a second, far beyond a scan, and the drivers move too.",
            },
            calc: { work: "400_000 * 5_000" },
          },
          {
            prompt:
              'A dating app: 30 million profiles, "people within 10 km", 200 lookups a second.',
            cells: {
              index: "Yes",
              work: "6,000,000,000 checks a second. Each scan alone is 30 million checks.",
            },
            calc: { work: "30_000_000 * 200" },
          },
        ],
      },
    },
    {
      id: "does-location-need-an-index",
      type: "trigger",
      title: "Nine unlabelled requirements",
      subskills: ["no-index-needed", "spatial-indexes", "moving-objects"],
      prompt: [
        "Each requirement is shown without a label.",
        "Say whether it needs a geospatial index, or which other building block it calls for, and the words that decided it.",
      ],
      statements: [
        {
          text: "The app should list coffee shops nearby, closest first, from 40,000 listings across the city.",
          answer: "A geospatial index",
          subconcept: "system-design.data-shape-patterns.proximity-based-services",
          why: '"Nearby" over tens of thousands of points: a scan per request is wasteful, and the closest-first order needs distance.',
        },
        {
          text: "Drivers need to see every charging point within a radius of 5 km of the car, out of 300,000 across the country.",
          answer: "A geospatial index",
          subconcept: "system-design.data-shape-patterns.proximity-based-services",
          why: '"Within a radius" over a large static set: a database extension fits.',
        },
        {
          text: "Dispatch must find the closest drivers to each pickup, and every driver's position changes every few seconds.",
          answer: "A geospatial index for moving objects, in memory, with expiry",
          subconcept: "system-design.data-shape-patterns.proximity-based-services",
          why: '"Closest drivers" plus positions that change every few seconds: the write rate and silent drivers decide the store.',
        },
        {
          text: "The charity wants to match by location: each volunteer should see help requests from their own postcode district.",
          answer: "No geospatial index: an equality lookup on the district",
          subconcept: "system-design.data-shape-patterns.proximity-based-services",
          why: '"Match by location" here means the same district, not a distance, so an ordinary index on the district column answers it.',
        },
        {
          text: "A chain with 25 branches wants a page of branches nearby.",
          answer: "No geospatial index: measure the distance to all 25",
          subconcept: "system-design.data-shape-patterns.proximity-based-services",
          why: '"Nearby", but over 25 points, which a scan handles in microseconds.',
        },
        {
          text: "For a customer's address, list the delivery zones within a radius of 3 km, where each zone is drawn as a polygon.",
          answer: "A geospatial index over shapes, such as an R-tree",
          subconcept: "system-design.data-shape-patterns.proximity-based-services",
          why: "Areas rather than points: the index must store shapes, which rules out a plain geohash of points.",
        },
        {
          text: "Riders must see their driver's car move live on the map once the ride is booked.",
          answer: "Not a location index: push updates to the rider",
          subconcept: "system-design.realtime-and-asynchronous-patterns.real-time-updates",
          why: '"Live": the driver is already known, so the problem is delivering each new position, which SD-M2.1 covers.',
        },
        {
          text: "Show one depot's deliveries between two dates, newest first.",
          answer: "Not a location index: an index on depot and date",
          subconcept: "system-design.storage-fundamentals.database-indexing",
          why: '"Between two dates" for one depot is a range on an ordinary composite index, SD-P4.1. The depot is a key, not a distance.',
        },
        {
          text: "Five years of check-ins come to 40 TB: too much data for one machine.",
          answer: "Not a location index: sharding",
          subconcept: "system-design.core-concepts.sharding",
          why: '"Too much data for one machine" is SD-D2.3. Location may become the shard key, but the trigger is size.',
        },
      ],
    },
  ],

  visualisation: {
    views: [
      { id: "map", type: "grid" },
      { id: "index", type: "keyspace" },
    ],
    presets: [
      {
        id: "A",
        label: "Bike docks within 0.4 km of (2.2, 2.9)",
        steps: [
          {
            caption:
              "A user at (2.2, 2.9) asks for bike docks within 0.4 km. The service reads every cell the circle touches.",
            views: [cityMap("da"), scanned([])],
          },
          {
            caption: "The point is in da, so the scan starts with prefix da and finds Bell.",
            views: [cityMap("da", { da: "active" }), scanned([["da", ["Bell"]]], "da")],
          },
          {
            caption: "The circle crosses the north edge 0.1 km away, so db is read: Quay and Gate.",
            ask: {
              kind: "choice",
              prompt:
                "The east edge of da is 0.8 km away and the north edge 0.1 km. Which cell does the circle enter?",
              options: ["db, to the north", "dc, to the east", "Both"],
              answer: "db, to the north",
            },
            views: [
              cityMap("da", { da: "done", db: "active" }),
              scanned(
                [
                  ["da", ["Bell"]],
                  ["db", ["Quay", "Gate"]],
                ],
                "db",
              ),
            ],
          },
          {
            caption:
              "It crosses the west edge 0.2 km away, so bc is read, though bc shares no letter with da.",
            views: [
              cityMap("da", { da: "done", db: "done", bc: "active" }),
              scanned(
                [
                  ["bc", ["Mill", "Pier"]],
                  ["da", ["Bell"]],
                  ["db", ["Quay", "Gate"]],
                ],
                "bc",
              ),
            ],
          },
          {
            caption: "The north-west corner is 0.22 km away, inside the circle, so bd is read too.",
            ask: {
              kind: "choice",
              prompt: "Must the diagonal cell bd be read?",
              options: ["Yes", "No"],
              answer: "Yes",
            },
            views: [
              cityMap("da", { da: "done", db: "done", bc: "done", bd: "active" }),
              scanned(
                [
                  ["bc", ["Mill", "Pier"]],
                  ["bd", ["Arch"]],
                  ["da", ["Bell"]],
                  ["db", ["Quay", "Gate"]],
                ],
                "bd",
              ),
            ],
          },
          {
            caption: "Bell, in the user's own cell, is 0.67 km away: dropped.",
            views: [
              cityMap("da", { da: "done", db: "done", bc: "done", bd: "done" }),
              scanned([
                ["bc", ["Mill", "Pier"]],
                ["bd", ["Arch"]],
                ["da", []],
                ["db", ["Quay", "Gate"]],
              ]),
            ],
          },
          {
            caption: "Gate is 0.99 km away: dropped.",
            ask: {
              kind: "value",
              prompt: "Quay is also in db. Is it within 0.4 km?",
              answer: "Yes, 0.28 km.",
            },
            views: [
              cityMap("da", { da: "done", db: "done", bc: "done", bd: "done" }),
              scanned([
                ["bc", ["Mill", "Pier"]],
                ["bd", ["Arch"]],
                ["da", []],
                ["db", ["Quay"]],
              ]),
            ],
          },
          {
            caption: "Pier is 1.06 km away: dropped.",
            views: [
              cityMap("da", { da: "done", db: "done", bc: "done", bd: "done" }),
              scanned([
                ["bc", ["Mill"]],
                ["bd", ["Arch"]],
                ["da", []],
                ["db", ["Quay"]],
              ]),
            ],
          },
          {
            caption:
              "Arch is 0.71 km away: dropped. Quay at 0.28 km and Mill at 0.36 km remain, from two different quadrants.",
            views: [
              cityMap("da", { da: "done", db: "done", bc: "done", bd: "done" }),
              scanned([
                ["bc", ["Mill"]],
                ["bd", []],
                ["da", []],
                ["db", ["Quay"]],
              ]),
            ],
          },
        ],
        switches: [
          {
            id: "own-cell-only",
            label: "Read only the user's cell",
            steps: [
              {
                caption: "The same user and docks, but the service reads only the user's own cell.",
                views: [cityMap("da"), scanned([])],
              },
              {
                caption: "The scan of prefix da finds Bell.",
                views: [cityMap("da", { da: "active" }), scanned([["da", ["Bell"]]], "da")],
              },
              {
                caption:
                  'Bell is 0.67 km away and is dropped, so the answer is "no docks", while Quay and Mill sit within 0.4 km across the cell\'s edges.',
                ask: {
                  kind: "value",
                  prompt: "How many docks within 0.4 km did this search miss?",
                  answer: "Two: Quay and Mill.",
                },
                views: [cityMap("da", { da: "done" }), scanned([["da", []]])],
              },
            ],
          },
        ],
      },
      {
        id: "B",
        label: "Two nearest pharmacies to (0.7, 3.3), doubling the radius",
        steps: [
          {
            caption:
              "A user at (0.7, 3.3) wants the 2 nearest pharmacies. Pass 1 reads the cells a 0.4 km circle touches.",
            views: [cityMap("bb"), scanned([])],
          },
          {
            caption: "Prefix bb holds Hale, 0.28 km away.",
            views: [cityMap("bb", { bb: "active" }), scanned([["bb", ["Hale"]]], "bb")],
          },
          {
            caption: "The south edge of bb, 0.3 km away, adds ba with Reed.",
            views: [
              cityMap("bb", { bb: "done", ba: "active" }),
              scanned(
                [
                  ["ba", ["Reed"]],
                  ["bb", ["Hale"]],
                ],
                "ba",
              ),
            ],
          },
          {
            caption:
              "The east edge, 0.3 km away, adds bd with Moss. Only Hale is within 0.4 km: one of the two wanted.",
            ask: {
              kind: "value",
              prompt: "Pass 2 doubles the radius to 0.8 km. Which cells does it add?",
              answer:
                "Only bc. The south-east corner is 0.42 km away; every other new cell is farther than 0.8 km.",
            },
            views: [
              cityMap("bb", { bb: "done", ba: "done", bd: "active" }),
              scanned(
                [
                  ["ba", ["Reed"]],
                  ["bb", ["Hale"]],
                  ["bd", ["Moss"]],
                ],
                "bd",
              ),
            ],
          },
          {
            caption:
              "Pass 2 adds bc with Vale. Still only Hale is within 0.8 km: Moss is 1.03 km, Reed 1.17 and Vale 1.3.",
            views: [
              cityMap("bb", { bb: "done", ba: "done", bd: "done", bc: "active" }),
              scanned(
                [
                  ["ba", ["Reed"]],
                  ["bb", ["Hale"]],
                  ["bc", ["Vale"]],
                  ["bd", ["Moss"]],
                ],
                "bc",
              ),
            ],
          },
          {
            caption: "Pass 3 doubles to 1.6 km. It adds ab, which is empty.",
            views: [
              cityMap("bb", { bb: "done", ba: "done", bd: "done", bc: "done", ab: "active" }),
              scanned(
                [
                  ["ab", []],
                  ["ba", ["Reed"]],
                  ["bb", ["Hale"]],
                  ["bc", ["Vale"]],
                  ["bd", ["Moss"]],
                ],
                "ab",
              ),
            ],
          },
          {
            caption: "It adds ad, also empty.",
            views: [
              cityMap("bb", {
                bb: "done",
                ba: "done",
                bd: "done",
                bc: "done",
                ab: "done",
                ad: "active",
              }),
              scanned(
                [
                  ["ab", []],
                  ["ad", []],
                  ["ba", ["Reed"]],
                  ["bb", ["Hale"]],
                  ["bc", ["Vale"]],
                  ["bd", ["Moss"]],
                ],
                "ad",
              ),
            ],
          },
          {
            caption: "It adds da, empty as well.",
            views: [
              cityMap("bb", {
                bb: "done",
                ba: "done",
                bd: "done",
                bc: "done",
                ab: "done",
                ad: "done",
                da: "active",
              }),
              scanned(
                [
                  ["ab", []],
                  ["ad", []],
                  ["ba", ["Reed"]],
                  ["bb", ["Hale"]],
                  ["bc", ["Vale"]],
                  ["bd", ["Moss"]],
                  ["da", []],
                ],
                "da",
              ),
            ],
          },
          {
            caption:
              "It adds db with Wren, 1.9 km away. Hale at 0.28, Moss at 1.03, Reed at 1.17 and Vale at 1.3 now lie within 1.6 km, so the search stops and returns Hale and Moss.",
            ask: {
              kind: "value",
              prompt: "Moss was read in pass 1. Why was it not safe to return it until now?",
              answer:
                "Until pass 3, only cells within 0.8 km had all been read, and Moss is 1.03 km away. A pharmacy in an unread cell could have been nearer.",
            },
            views: [
              cityMap("bb", {
                bb: "done",
                ba: "done",
                bd: "done",
                bc: "done",
                ab: "done",
                ad: "done",
                da: "done",
                db: "active",
              }),
              scanned(
                [
                  ["ab", []],
                  ["ad", []],
                  ["ba", ["Reed"]],
                  ["bb", ["Hale"]],
                  ["bc", ["Vale"]],
                  ["bd", ["Moss"]],
                  ["da", []],
                  ["db", ["Wren"]],
                ],
                "db",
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
        id: "no-shared-prefix",
        subskill: "spatial-indexes",
        question:
          "Two shops stand 50 m apart, yet their geohashes share no first character. What explains it?",
        options: [
          {
            correct: false,
            text: "One of the codes is wrong, because nearby points always share a prefix.",
            wrongIdea: "One geohash cell is enough to search.",
          },
          { correct: true, text: "They sit either side of a boundary between two large cells." },
          {
            correct: false,
            text: "Geohash scatters points at random, like any hash function.",
            wrongIdea: "A geohash is an ordinary hash with no locality.",
          },
          {
            correct: false,
            text: "The codes are too long; shortening both would make them match.",
            wrongIdea: "One geohash cell is enough to search.",
          },
        ],
      },
      {
        id: "flood-areas",
        subskill: "spatial-indexes",
        question:
          "A council stores flood-risk areas as polygons and must find every area that overlaps a planned building plot. Which index fits?",
        options: [
          {
            correct: false,
            text: "A B-tree on the latitude and longitude of each area's centre.",
            wrongIdea: "An ordinary index on latitude and longitude answers a radius query.",
          },
          { correct: true, text: "An R-tree over the polygons' bounding boxes." },
          {
            correct: false,
            text: "The geohash of each area's centre, searching the plot's cell only.",
            wrongIdea: "One geohash cell is enough to search.",
          },
          {
            correct: false,
            text: "A hash index on the area ID.",
            wrongIdea: "An exact-key index answers a spatial query.",
          },
        ],
      },
      {
        id: "band-not-circle",
        subskill: "where-it-runs",
        question:
          "A table of 9 million addresses has a B-tree index on (lat, lng). A query for addresses within 500 m is slow. Why?",
        options: [
          {
            correct: false,
            text: "It should not be slow: the composite index covers both columns of the radius test.",
            wrongIdea: "An ordinary index on latitude and longitude answers a radius query.",
          },
          {
            correct: true,
            text: "The range on latitude decides what is scanned, so it reads a thin band across the whole map and filters longitude inside it.",
          },
          {
            correct: false,
            text: "B-trees cannot store decimal numbers.",
            wrongIdea: "Misreads what a B-tree can hold.",
          },
          {
            correct: false,
            text: "Swapping the column order to (lng, lat) fixes it.",
            wrongIdea: "An ordinary index on latitude and longitude answers a radius query.",
          },
        ],
      },
      {
        id: "text-and-distance",
        subskill: "where-it-runs",
        question:
          'A holiday-rental site wants "cosy cabin with a hot tub" within 25 km, ranked by relevance, and no listing may be lost if the search index is damaged. Which design fits?',
        options: [
          {
            correct: false,
            text: "The main database, with a B-tree on latitude and longitude and a LIKE on the description.",
            wrongIdea: "An ordinary index on latitude and longitude answers a radius query.",
          },
          {
            correct: true,
            text: "A search store fed from the main database, combining a geo filter with text scoring.",
          },
          {
            correct: false,
            text: "An in-memory geo set, because every location feature belongs in memory.",
            wrongIdea: "Every location feature needs the same geospatial store.",
          },
          {
            correct: false,
            text: "The search store as the only copy of each listing, with no main database.",
            wrongIdea: "A search index can be the source of truth.",
          },
        ],
      },
      {
        id: "drivers-like-shops",
        subskill: "moving-objects",
        question:
          "A delivery app has 250,000 riders who each report every 2 seconds. A teammate proposes a PostGIS row per rider, updated on each report. What is the main problem?",
        options: [
          {
            correct: false,
            text: "None: index riders the same way as the restaurants.",
            wrongIdea: "Moving objects can be indexed like static ones.",
          },
          {
            correct: true,
            text: "125,000 index updates a second for data that is stale in seconds, and nothing removes a rider who stops reporting.",
          },
          {
            correct: false,
            text: "PostGIS cannot store points.",
            wrongIdea: "Misreads what a database extension can hold.",
          },
          {
            correct: false,
            text: "Rebuilding the index once a night is enough, as it is for restaurants.",
            wrongIdea: "Moving objects can be indexed like static ones.",
          },
        ],
      },
      {
        id: "expire-a-member",
        subskill: "moving-objects",
        question:
          "Couriers live in one Redis geo set. How should a courier who stopped reporting leave it?",
        options: [
          {
            correct: false,
            text: "Set a TTL of 30 seconds on the geo set's key.",
            wrongIdea: "Each member of a set can expire on its own.",
          },
          {
            correct: true,
            text: "Keep each courier's last report time in a second sorted set, skip stale couriers when querying, and remove them on a timer.",
          },
          {
            correct: false,
            text: "Leave them: a courier's last position stays useful, like a shop's address.",
            wrongIdea: "Moving objects can be indexed like static ones.",
          },
          {
            correct: false,
            text: "Delete the whole geo set every minute and let couriers report again.",
            wrongIdea: "Empties every courier to remove a few.",
          },
        ],
      },
      {
        id: "too-few-found",
        subskill: "widen-search",
        question:
          "A user asks for the 6 nearest vets. The first search, 1 km around them, finds 2. What should the service do?",
        options: [
          {
            correct: false,
            text: "Return the 2, because the search is done.",
            wrongIdea: "Too few results is the final answer.",
          },
          {
            correct: true,
            text: "Search again with a larger radius, skipping the cells already read, until 6 lie within the radius.",
          },
          {
            correct: false,
            text: "Search the user's cell at a longer geohash length.",
            wrongIdea: "One geohash cell is enough to search.",
          },
          {
            correct: false,
            text: "Add the 4 nearest vets from the cells already read, whatever their distance.",
            wrongIdea: "Anything already read is as good as anything unread.",
          },
        ],
      },
      {
        id: "safe-to-stop",
        subskill: "widen-search",
        question: "When may a widening search for the k nearest results stop?",
        options: [
          {
            correct: false,
            text: "As soon as k results have been read from the index.",
            wrongIdea: "Anything already read is as good as anything unread.",
          },
          {
            correct: false,
            text: "When the user's own cell holds k results.",
            wrongIdea: "One geohash cell is enough to search.",
          },
          {
            correct: true,
            text: "When k results lie within a radius all of whose cells have been read.",
          },
          {
            correct: false,
            text: "After a fixed three passes, whatever was found.",
            wrongIdea: "Too few results is the final answer.",
          },
        ],
      },
      {
        id: "florist-shops",
        subskill: "no-index-needed",
        question:
          'A florist with 23 shops wants a "nearest shop" page that gets 4 visits a second. What fits?',
        options: [
          {
            correct: false,
            text: "A geohash column with a B-tree, searching the 3 by 3 block.",
            wrongIdea: "Every location feature needs a geospatial index.",
          },
          { correct: true, text: "Measure the distance to all 23 shops on each visit." },
          {
            correct: false,
            text: "An in-memory geo store such as Redis.",
            wrongIdea: "Every location feature needs a geospatial index.",
          },
          {
            correct: false,
            text: "A B-tree index on (lat, lng).",
            wrongIdea: "An ordinary index on latitude and longitude answers a radius query.",
          },
        ],
      },
      {
        id: "which-needs-one",
        subskill: "no-index-needed",
        question: "Which feature needs a geospatial index?",
        options: [
          {
            correct: false,
            text: "Showing the 12 venues of one festival on a map.",
            wrongIdea: "Every location feature needs a geospatial index.",
          },
          {
            correct: false,
            text: "Showing each user's home city on their profile.",
            wrongIdea: "Every location feature needs a geospatial index.",
          },
          {
            correct: true,
            text: "Finding scooters within 300 m among 70,000 that move all day.",
          },
          {
            correct: false,
            text: "Grouping orders by country for a monthly report.",
            wrongIdea: "Every location feature needs a geospatial index.",
          },
        ],
      },
    ],
    forms: [
      {
        id: "location-index",
        fields: [
          {
            id: "scale",
            label: "Scale",
            asks: "How many objects, how often each changes, and the reads and writes per second, with the arithmetic.",
            subskills: ["moving-objects", "no-index-needed"],
          },
          {
            id: "index",
            label: "Index",
            asks: "The spatial structure you choose (geohash cells, a quadtree or an R-tree), its cell or node size, and why it beats the other two here.",
            subskills: ["spatial-indexes"],
          },
          {
            id: "store",
            label: "Store",
            asks: "Where the index lives, and why that store suits this write rate and these filters.",
            subskills: ["where-it-runs"],
          },
          {
            id: "query",
            label: "Query path",
            asks: "The cells or nodes one query reads, the exact distance check, and what happens when too few results come back.",
            subskills: ["spatial-indexes", "widen-search"],
          },
          {
            id: "freshness",
            label: "Updates and expiry",
            asks: "How a change reaches the index, and how an object that disappears leaves it.",
            subskills: ["moving-objects"],
          },
        ],
      },
      {
        id: "design",
        fields: [
          {
            id: "requirements",
            label: "Requirements",
            asks: 'The top functional requirements as "users can" statements, and non-functional requirements with numbers.',
            subskills: ["no-index-needed"],
          },
          {
            id: "entities",
            label: "Core entities",
            asks: "The things the system stores.",
            subskills: ["where-it-runs"],
          },
          {
            id: "api",
            label: "API",
            asks: "The endpoints, with the location inputs of each.",
            subskills: ["where-it-runs"],
          },
          {
            id: "components",
            label: "Components",
            asks: "The components and the calls between them, including where location is indexed.",
            subskills: ["where-it-runs", "spatial-indexes"],
          },
          {
            id: "data-flow",
            label: "Data flow",
            asks: "Numbered steps for a location update and for a nearby query.",
            subskills: ["moving-objects", "widen-search"],
          },
          {
            id: "deep-dives",
            label: "Deep dives",
            asks: "The hard parts: the spatial index, the write rate, expiry and sparse areas.",
            subskills: ["spatial-indexes", "moving-objects", "widen-search"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "restaurants-within-2-km",
        form: "location-index",
        prompt: 'Index five million restaurants for "within 2 km".',
        judgeLooksFor: [
          "Restaurants are static, so the write rate is close to zero and the read path decides.",
          "A database extension such as PostGIS with a GiST (R-tree) index, or a geohash column with a length whose cells are at least 2 km, with the 3 by 3 block or the cells the circle touches.",
          "The exact distance check after the index, because cells or boxes overfetch.",
          "No reliance on a B-tree over latitude and longitude, with the reason.",
          "Widening for sparse areas, and a limit on the number returned.",
        ],
      },
      {
        id: "million-drivers",
        form: "location-index",
        prompt: "Index a million drivers who each report a location every five seconds.",
        judgeLooksFor: [
          "200,000 position writes a second, worked out.",
          "Current positions in memory, such as Redis geo sets, sharded by region or geohash prefix, with history written separately in batches.",
          "Expiry handled despite sets having no per-member TTL: a last-seen record, filtering at read time, and periodic pruning.",
          "Queries that read neighbouring cells, then filter by distance and by driver status.",
          "What is lost if a node fails, and why that is acceptable when the next report rewrites it.",
        ],
      },
      {
        id: "run-tracking",
        form: "design",
        prompt:
          "Design a run-tracking app that records routes and shows a friend's run as it happens.",
        judgeLooksFor: [
          "Route points batched on the phone and uploaded every few seconds, and stored durably as a time series per run.",
          "A friend's live view delivered by push from the server that receives the points, not by a nearby search.",
          "A geospatial index only where a requirement needs distance, such as runs near me, and a statement that the live view does not.",
          "What happens when the phone loses signal: buffered points uploaded later, in order.",
          "Rough numbers: runners at peak, points a second, and storage a year.",
        ],
      },
    ],
    design: [
      {
        id: "dating-app",
        form: "design",
        prompt:
          "Design a dating app in which users see profiles of people near them and swipe to like or pass, and a match forms when two people like each other.",
        judgeLooksFor: [
          "Requirements: users can set preferences, see profiles near them, swipe, and learn of a match, with numbers such as active users, swipes a second or how fast profiles load.",
          "Entities and API: users with a location, swipes and matches, with calls to update the location, get nearby profiles by position and distance, and send a swipe.",
          "Location held in a spatial index, such as geohash cells, a quadtree or a search engine's geo index, with the reason it suits the write rate.",
          "A nearby query that searches the user's cell and its neighbours or an equal area, then filters by true distance, by preferences and by profiles already swiped.",
          "Numbered steps for a location update and for a nearby query that use the components named.",
          "A match found exactly once when two people like each other at the same moment, such as by an atomic write and check on the pair.",
          "The spatial hard parts answered: how often a location is written, when an old one stops counting, and how the search widens where few people live.",
        ],
        link: {
          title: "Design a Dating App Like Tinder",
          url: "https://www.hellointerview.com/learn/system-design/problem-breakdowns/tinder",
        },
      },
    ],
  },

  defence: [
    '"Why did you choose that spatial index over the other two?"',
    '"Which cells does one query read, and what does it read that cannot match?"',
    '"An object stops reporting. How long until your system stops showing it?"',
    '"At what size would you drop the index and just measure every distance?"',
  ],
} satisfies SubconceptInput;
