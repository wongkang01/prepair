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
        "The index is the cafes sorted by code, so one cell, or one whole quadrant, is one prefix scan. The service reads the user's cell and the eight cells around it, then keeps cafes within 0.6 km by straight-line distance. The user is at (1.8, 1.7).",
        "```text\ncafe      x     y       cafe      x     y\nAnvil    1.4   1.3      Glow     0.7   1.8\nBirch    1.1   1.05     Harbour  1.5   0.4\nCopper   2.2   1.9      Ivy      2.6   0.8\nDune     1.9   2.4      Juniper  3.5   3.5\nEmber    2.2   2.05     Kiln     0.4   2.6\nFern     0.5   0.5      Larch    2.8   1.2\n```",
        "Answer each question with a code, a number or the names of cafes, and show how you got it.",
      ],
      table: {
        promptLabel: "Question",
        columns: [
          { id: "result", label: "Answer", marking: "exact", format: "code, number or names" },
          { id: "why", label: "How you got it", marking: "judged" },
        ],
        rows: [
          {
            prompt: "What is the code of the user's cell?",
            cells: {
              result: "ad",
              why: "x and y are both under 2, so quadrant a. Inside it both are at least 1, so the north-east cell, d.",
            },
          },
          {
            prompt:
              "How many prefix scans read the 3 by 3 block, when a quadrant that lies wholly in the block is one scan?",
            cells: {
              result: "6",
              why: "The block holds all of quadrant a, which is one scan, and the cells ba, bc, ca, cb and da, one scan each.",
            },
            calc: { result: "1 + 5" },
            accept: { result: ["a, ba, bc, ca, cb, da"] },
          },
          {
            prompt: "Which cafes does the scan of prefix a keep?",
            cells: {
              result: "Anvil",
              why: "Anvil is 0.57 km away. The next nearest it reads is Birch, at 0.96 km.",
            },
            calc: {
              why: [
                "round(((1.8 - 1.4) ** 2 + (1.7 - 1.3) ** 2) ** 0.5, 2)",
                "round(((1.8 - 1.1) ** 2 + (1.7 - 1.05) ** 2) ** 0.5, 2)",
              ],
            },
          },
          {
            prompt: "Which cafes do the scans of ba and bc keep?",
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
            prompt: "Which cafes do the scans of ca and cb keep?",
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
            prompt: "Which cafes does the scan of da keep?",
            cells: { result: "Ember", why: "Ember is 0.53 km away." },
            calc: { why: "round(((1.8 - 2.2) ** 2 + (1.7 - 2.05) ** 2) ** 0.5, 2)" },
          },
          {
            prompt: "How many cafes do all the scans read, kept or not?",
            cells: {
              result: "11",
              why: "Every cafe but Juniper, which is in dd.",
            },
            calc: { result: "5 + 1 + 1 + 1 + 2 + 1" },
          },
          {
            prompt: "Which cafe is the nearest?",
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
            prompt: "Which cafes would it keep if it read only the user's own cell?",
            cells: {
              result: "Anvil",
              why: "The cell holds Anvil and Birch, and Birch is too far. Copper and Ember are in other cells.",
            },
          },
          {
            prompt: "How many cells does the 0.6 km circle touch, the user's own included?",
            cells: {
              result: "4",
              why: "ad, bc, cb and da. The circle passes the north edge and the east edge, and the corner between them is 0.36 km away.",
            },
            calc: {
              result: "1 + 3",
              why: "round(((2 - 1.8) ** 2 + (2 - 1.7) ** 2) ** 0.5, 2)",
            },
            accept: { result: ["ad, bc, cb, da"] },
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
        "For each point, count the cells besides its own that the circle reaches. Then name them, and give the distances that decide it.",
      ],
      table: {
        promptLabel: "Point",
        columns: [
          { id: "count", label: "Other cells", marking: "exact" },
          { id: "which", label: "Which, and the distances that decide it", marking: "judged" },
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
                "bd only. The point is 0.1 km from the east edge of bb, and at least 0.5 km from the others.",
            },
            calc: { count: "1", which: ["round(1 - 0.9, 2)", "3.5 - 3"] },
          },
          {
            prompt: "(2.1, 1.85)",
            cells: {
              count: "3",
              which:
                "ad, 0.1 km to the west, da, 0.15 km to the north, and bc at the north-west corner, 0.18 km away.",
            },
            calc: {
              count: "1 + 1 + 1",
              which: [
                "round(2.1 - 2, 2)",
                "round(2 - 1.85, 2)",
                "round(((2.1 - 2) ** 2 + (2 - 1.85) ** 2) ** 0.5, 2)",
              ],
            },
          },
          {
            prompt: "(1.25, 1.75)",
            cells: {
              count: "2",
              which:
                "ab to the west and bc to the north, each 0.25 km away. The north-west corner is 0.35 km away, beyond the radius.",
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
                "bc, cb, db and dc, across edges 0.5 km away. Each corner is 0.71 km away, so the diagonals stay out.",
            },
            calc: { count: "4", which: ["2.5 - 2", "round((0.5 ** 2 + 0.5 ** 2) ** 0.5, 2)"] },
          },
          {
            prompt: "(1.9, 1.5) with a radius of 1.4 km",
            cells: {
              count: "11",
              which:
                "Every cell of the three lower rows except ad. The circle spans x 0.5 to 3.3 and y 0.1 to 2.9, so it stays out of the top row.",
            },
            calc: {
              count: "3 * 4 - 1",
              which: ["round(1.9 - 1.4, 1)", "1.9 + 1.4", "round(1.5 - 1.4, 1)", "1.5 + 1.4"],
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
        "Real geohash cells near the equator measure about:",
        "```text\ncharacters   wide      tall\n4            39 km     20 km\n5            4.9 km    4.9 km\n6            1.2 km    0.61 km\n7            153 m     153 m\n```",
        "A service picks the longest code whose cell is at least the radius in both directions, then reads the 3 by 3 block of cells around the user.",
        "For each radius, give the length. Then give the share of the block's area that lies inside the circle, as a rough percentage, with your working. It is roughly the share of rows read that can match.",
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
              share: "About 1 percent: 2 km² of a 216 km² block.",
            },
            calc: {
              share: [
                "round(100 * 3.14159 * 0.8 ** 2 / (9 * 4.9 * 4.9))",
                "round(3.14159 * 0.8 ** 2)",
                "round(9 * 4.9 * 4.9)",
              ],
            },
          },
          {
            prompt: "100 m",
            cells: {
              length: "7",
              share: "About 15 percent: 0.031 km² of a 0.21 km² block.",
            },
            calc: {
              share: [
                "round(100 * 3.14159 * 0.1 ** 2 / (9 * 0.153 ** 2))",
                "round(3.14159 * 0.1 ** 2, 3)",
                "round(9 * 0.153 ** 2, 2)",
              ],
            },
          },
        ],
      },
    },
    {
      id: "quadtree-split",
      type: "trace",
      title: "Seven points into a quadtree",
      subskills: ["spatial-indexes"],
      prompt: [
        "A quadtree covers an 8 km square from (0, 0) to (8, 8). A leaf holds at most two points. When a third arrives, the leaf splits into four equal quarters, its points move down into them, and a quarter that still holds three splits again. A point on a dividing line goes to the north or east side.",
        "Insert the points in order. After each insert, give the number of leaves in the tree, empty ones included, and the depth of the leaf that the new point ends up in. The root is depth 0.",
      ],
      table: {
        promptLabel: "Insert",
        columns: [
          { id: "leaves", label: "Leaves in the tree", marking: "exact" },
          { id: "depth", label: "Depth of the new point's leaf", marking: "exact" },
          {
            id: "what",
            label: "Which leaf split, and which quarter each of its points went to",
            marking: "judged",
          },
        ],
        rows: [
          {
            prompt: "P1 at (1, 1)",
            cells: { leaves: "1", depth: "0", what: "No leaf split." },
            calc: { leaves: "1", depth: "0" },
          },
          {
            prompt: "P2 at (6, 6)",
            cells: { leaves: "1", depth: "0", what: "No leaf split." },
            calc: { leaves: "1", depth: "0" },
          },
          {
            prompt: "P3 at (1.5, 3)",
            cells: {
              leaves: "4",
              depth: "1",
              what: "The root. P1 and P3 went south-west, and P2 north-east.",
            },
            calc: { leaves: "1 + 3", depth: "0 + 1" },
          },
          {
            prompt: "P4 at (3, 1)",
            cells: {
              leaves: "7",
              depth: "2",
              what: "The south-west quarter. P1 went south-west, P3 north-west and P4 south-east.",
            },
            calc: { leaves: "4 + 3", depth: "1 + 1" },
          },
          {
            prompt: "P5 at (1.2, 1.6)",
            cells: {
              leaves: "7",
              depth: "2",
              what: "No leaf split: P5 joined P1.",
            },
            calc: { leaves: "7", depth: "2" },
          },
          {
            prompt: "P6 at (0.5, 0.4)",
            cells: {
              leaves: "10",
              depth: "3",
              what: "The 2 km leaf that held P1 and P5. Those two went north-east, and P6 south-west.",
            },
            calc: { leaves: "7 + 3", depth: "2 + 1" },
          },
          {
            prompt: "P7 at (6.5, 6.5)",
            cells: {
              leaves: "10",
              depth: "1",
              what: "No leaf split: P7 joined P2.",
            },
            calc: { leaves: "7 + 3", depth: "0 + 1" },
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
        "For each setup, give the count asked for, and describe the area that those shops lie in.",
      ],
      table: {
        promptLabel: "Setup",
        columns: [
          { id: "count", label: "Count", marking: "exact" },
          { id: "why", label: "The area they lie in", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Shops that lie within 1 km, to the nearest whole number (using pi = 3.1416)",
            cells: { count: "3,142", why: "A circle of about 3.14 km²." },
            calc: { count: "round(3.14159 * 1 ** 2 * 1_000)", why: "round(3.14159 * 1 ** 2, 2)" },
          },
          {
            prompt: "A B-tree index on (latitude, longitude): index entries read",
            cells: {
              count: "60,000",
              why: "A band 2 km tall across the full 30 km width of the city.",
            },
            calc: { count: "2 / 20 * 600_000", why: "1 + 1" },
          },
          {
            prompt: "A B-tree index on longitude alone: index entries read",
            cells: {
              count: "40,000",
              why: "A band 2 km wide that runs the full 20 km from north to south.",
            },
            calc: { count: "2 / 30 * 600_000", why: "1 + 1" },
          },
          {
            prompt:
              "The B-tree on (latitude, longitude), with the city grown to 60 km east to west at the same density: index entries read",
            cells: {
              count: "120,000",
              why: "A band 2 km tall across the full 60 km: it grows with the city.",
            },
            calc: { count: "2 * 60 * 1_000", why: "1 + 1" },
          },
          {
            prompt:
              "An R-tree, as a database extension provides: index entries read, counting only those in the box of the box test",
            cells: {
              count: "4,000",
              why: "A box of 2 km by 2 km around the point.",
            },
            calc: { count: "2 * 2 * 1_000", why: "1 + 1" },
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
        "For each workload, work out the position writes per second, choose where the location query runs, and say why that store suits it.",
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
              why: "Places that stay put, with ordinary filters, can be answered where the rest of the data is, with no second store to keep in step.",
            },
            calc: { writes: "0" },
          },
          {
            prompt:
              'Hotel search: free text such as "quiet, sea view", a distance limit, and results ranked by relevance and distance. Hotels change daily.',
            cells: {
              writes: "Close to 0.",
              store: "Search store",
              why: "It scores text and filters by distance in one query.",
            },
            calc: { writes: "0" },
          },
          {
            prompt:
              "45,000 couriers each send a position every 3 s. Dispatch asks for the nearest free courier within 3 km.",
            cells: {
              writes: "15,000.",
              store: "In-memory store",
              why: "Every report changes the index, and a position is worthless after a few seconds, so fast overwrites matter more than durability.",
            },
            calc: { writes: "45_000 / 3" },
          },
          {
            prompt:
              "8,000 buses each report every 10 s. Riders ask for buses near a stop, and every position is kept for a year of analysis.",
            cells: {
              writes: "800.",
              store: "In-memory store",
              why: "The live query needs only each bus's latest position, which is overwritten every few seconds. The year of positions can go to cheaper storage in batches.",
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
              why: "A high rate of writes, each of which replaces a position that is soon out of date.",
            },
            calc: { writes: "round(2_000_000 / 60)" },
          },
        ],
      },
      markingNotes: [
        "For the buses a database extension is right as well: it can take 800 writes a second, and it keeps the history in the same place.",
        "A search store does not suit the couriers: a changed document is not found until the next refresh, and this rate of updates is far beyond what it is built for.",
      ],
    },
    {
      id: "silent-driver",
      type: "trace",
      title: "A driver who stops reporting",
      subskills: ["moving-objects"],
      prompt: [
        "Three drivers, D1, D2 and D3, each send their position every 4 s from t = 0 s. Each report runs two commands: GEOADD on the geo set `drivers`, which adds the driver or moves its point, and ZADD on the sorted set `last_seen`, with the report time as the score.",
        "A cleanup job runs at t = 10, 20, 30 s and so on, and removes from both sets every driver whose last report is more than 12 s old. D2's phone dies just after its report at t = 8 s. Every driver is always within range of every query.",
        "For each event, give the number of members of `drivers` just afterwards, how old D2's last report is, and what the event does with D2.",
      ],
      table: {
        promptLabel: "Event",
        columns: [
          { id: "members", label: "Members of drivers", marking: "exact" },
          { id: "age", label: "Age of D2's last report (s)", marking: "exact" },
          { id: "shows", label: "What the event does with D2", marking: "judged" },
        ],
        rows: [
          {
            prompt: "t = 4 s: each driver sends its second report",
            cells: { members: "3", age: "0", shows: "Moves its point: D2 is already a member." },
            calc: { members: "3", age: "4 - 4" },
          },
          {
            prompt: "t = 10 s: cleanup",
            cells: { members: "3", age: "2", shows: "Keeps it." },
            calc: { members: "3", age: "10 - 8" },
          },
          {
            prompt: "t = 14 s: a rider asks for nearby drivers",
            cells: {
              members: "3",
              age: "6",
              shows: "Returns it at its old position, although its phone is dead.",
            },
            calc: { members: "3", age: "14 - 8" },
          },
          {
            prompt: "t = 20 s: cleanup",
            cells: {
              members: "3",
              age: "12",
              shows: "Keeps it: the limit is more than 12 s.",
            },
            calc: { members: "3", age: "20 - 8" },
          },
          {
            prompt:
              "t = 25 s: a rider asks, and the query now skips any driver whose last report is more than 12 s old",
            cells: {
              members: "3",
              age: "17",
              shows: "Leaves it out of the answer, although it is still a member.",
            },
            calc: { members: "3", age: "25 - 8" },
          },
          {
            prompt: "t = 30 s: cleanup",
            cells: { members: "2", age: "22", shows: "Removes it from both sets." },
            calc: { members: "3 - 1", age: "30 - 8" },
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
        "```text\nbakery    x      y\nCrumb    3.6    0.7\nLoaf     2.7    0.9\nRye      2.1    1.9\nKnead    3.8    1.95\nScone    1.95   0.6\nProof    3.5    3.2\n```",
        "For each pass, count the new cells read and the bakeries within the radius, and name those bakeries, nearest first.",
      ],
      table: {
        promptLabel: "Pass",
        columns: [
          { id: "cells", label: "New cells read", marking: "exact" },
          { id: "within", label: "Bakeries within the radius", marking: "exact" },
          { id: "note", label: "Which they are, nearest first", marking: "judged" },
        ],
        rows: [
          {
            prompt: "Pass 1, radius 0.5 km",
            cells: { cells: "3", within: "1", note: "Crumb (0.28 km)." },
            calc: {
              cells: "1 + 1 + 1",
              within: "1",
              note: "round(((3.4 - 3.6) ** 2 + (0.5 - 0.7) ** 2) ** 0.5, 2)",
            },
          },
          {
            prompt: "Pass 2, radius 1 km",
            cells: { cells: "1", within: "2", note: "Crumb, then Loaf (0.81 km)." },
            calc: {
              cells: "1",
              within: "1 + 1",
              note: "round(((3.4 - 2.7) ** 2 + (0.5 - 0.9) ** 2) ** 0.5, 2)",
            },
          },
          {
            prompt: "Pass 3, radius 2 km",
            cells: {
              cells: "4",
              within: "5",
              note: "Crumb, Loaf, Scone (1.45 km), Knead (1.5 km) and Rye (1.91 km). The first three are the answer.",
            },
            calc: {
              cells: "8 - 3 - 1",
              within: "2 + 1 + 1 + 1",
              note: [
                "round(((3.4 - 1.95) ** 2 + (0.5 - 0.6) ** 2) ** 0.5, 2)",
                "round(((3.4 - 3.8) ** 2 + (0.5 - 1.95) ** 2) ** 0.5, 1)",
                "round(((3.4 - 2.1) ** 2 + (0.5 - 1.9) ** 2) ** 0.5, 2)",
              ],
            },
          },
        ],
      },
      markingNotes: [
        "Pass 1 reads cc, ca and cd, pass 2 adds cb, and pass 3 adds ac, ad, da and dc.",
        "The names alone are enough: the distances only show how the order was found.",
      ],
    },
    {
      id: "small-enough",
      type: "predict",
      title: "Does it need a geospatial index at all",
      subskills: ["no-index-needed"],
      prompt: [
        "Plain Python on one core manages millions of distance checks a second. A scan checks the distance from the user to every point.",
        "For each feature, say whether it needs a geospatial index, and work out the distance checks a second that a scan would cost, on average.",
      ],
      table: {
        promptLabel: "Feature",
        columns: [
          { id: "index", label: "Needs an index", marking: "choice", options: ["Yes", "No"] },
          { id: "work", label: "Checks a second for a scan", marking: "judged" },
        ],
        rows: [
          {
            prompt:
              "A courier firm's hourly report: how many of its 7.2 million past drop-offs were within 1 km of one depot.",
            cells: { index: "No", work: "2,000 on average: one scan of a few seconds every hour." },
            calc: { work: "7_200_000 / 3_600" },
          },
          {
            prompt: "A city bike app: 2,500 docks, 300 lookups a second.",
            cells: { index: "No", work: "750,000, a fraction of what one core can do." },
            calc: { work: "2_500 * 300" },
          },
          {
            prompt:
              "A planner picks the nearest of 9 warehouses for each order, 5 orders a second.",
            cells: { index: "No", work: "45." },
            calc: { work: "9 * 5" },
          },
          {
            prompt: "A ride app: 400,000 drivers online, 5,000 lookups a second.",
            cells: { index: "Yes", work: "2,000,000,000, far beyond a scan." },
            calc: { work: "400_000 * 5_000" },
          },
          {
            prompt:
              'A dating app: 30 million profiles, "people within 10 km", 200 lookups a second.',
            cells: { index: "Yes", work: "6,000,000,000, far beyond a scan." },
            calc: { work: "30_000_000 * 200" },
          },
        ],
      },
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
          "A customer stands between two shops that are 50 m apart. The shops' geohashes differ from the first character on. The search looks for shops whose code starts with the first six characters of the customer's own, and it finds one of the two. Which change finds both?",
        options: [
          {
            correct: false,
            text: "Match on the first five characters, so that one cell holds both shops.",
            wrongIdea: "A shorter prefix always brings two close points into one cell.",
          },
          {
            correct: false,
            text: "Sort the shops by code, and read on both ways from the customer's code.",
            wrongIdea: "Points that are close on the map are close in geohash order.",
          },
          {
            correct: false,
            text: "Store more characters for each shop, so that the codes are more exact.",
            wrongIdea: "Longer codes bring close points closer together.",
          },
          {
            correct: true,
            text: "Read the eight cells around the customer's as well, and check distances.",
          },
        ],
      },
      {
        id: "flood-areas",
        subskill: "spatial-indexes",
        question:
          "A council stores flood-risk areas as polygons. To find the areas that overlap a building plot, it indexes the geohash of each area's centre, and reads the plot's cell and the eight around it. Which areas can it miss?",
        options: [
          {
            correct: false,
            text: "Tiny areas that lie wholly inside the building plot",
            wrongIdea: "An index of points finds only shapes larger than its cells.",
          },
          {
            correct: true,
            text: "Long areas that reach the plot from a centre far away",
          },
          {
            correct: false,
            text: "Areas with a border made of thousands of short lines",
            wrongIdea: "A more detailed shape is harder to find by its centre.",
          },
          {
            correct: false,
            text: "Areas that overlap each other as well as the plot",
            wrongIdea: "An index returns one shape for each place.",
          },
        ],
      },
      {
        id: "band-not-circle",
        subskill: "where-it-runs",
        question:
          "A PostgreSQL table holds 9 million addresses across a country, with a B-tree index on (lat, lng). A query for addresses within 500 m reads tens of thousands of index entries to return forty. Which change cuts the entries read the most?",
        options: [
          {
            correct: false,
            text: "Add a second index on (lng, lat), and let the database combine the two.",
            wrongIdea: "Where two long bands cross, the database reads only the crossing.",
          },
          {
            correct: true,
            text: "Keep each point in one column, with the index type that PostGIS adds.",
          },
          {
            correct: false,
            text: "Put lng first in the index, since the country is wider than it is tall.",
            wrongIdea: "The order of the two columns is what makes the band long.",
          },
          {
            correct: false,
            text: "Add the address itself to the index, so that the table is never read.",
            wrongIdea: "The time goes on reading the table, and the index entries are free.",
          },
        ],
      },
      {
        id: "text-and-distance",
        subskill: "where-it-runs",
        question:
          'Guests type phrases such as "cosy cabin with a hot tub", and the listings that fit the words best, within 25 km, should come first. Two million listings are kept in PostgreSQL. Where should this search run?',
        options: [
          {
            correct: false,
            text: "In PostgreSQL, with PostGIS for the distance and `LIKE` for the words",
            wrongIdea: "Finding a word is the same as ranking by how well a text fits.",
          },
          {
            correct: false,
            text: "In a Redis geo set, with each listing's description in a hash beside it",
            wrongIdea: "A store that finds points quickly can also search their text.",
          },
          {
            correct: true,
            text: "In Elasticsearch, with every change to a listing copied from PostgreSQL",
          },
          {
            correct: false,
            text: "In the app, over the thousand nearest listings that PostgreSQL returns",
            wrongIdea: "The listings that fit best are among the nearest ones.",
          },
        ],
      },
      {
        id: "drivers-like-shops",
        subskill: "moving-objects",
        question:
          "A delivery app has 250,000 riders who each report every 2 seconds. A teammate proposes one PostGIS row per rider, updated on each report and covered by a spatial index. What is the main problem?",
        options: [
          {
            correct: false,
            text: "An index over 250,000 rows is too large to search within a second.",
            wrongIdea: "The number of rows is what makes this workload hard.",
          },
          {
            correct: false,
            text: "The index keeps each rider's old position until it is next rebuilt.",
            wrongIdea: "A spatial index takes in changes only when it is rebuilt.",
          },
          {
            correct: false,
            text: "Two riders at one address would overwrite each other in the index.",
            wrongIdea: "A spatial index holds one object for each point.",
          },
          {
            correct: true,
            text: "The database must make 125,000 index changes a second, each one durable.",
          },
        ],
      },
      {
        id: "expire-a-member",
        subskill: "moving-objects",
        question:
          "Couriers live in one Redis geo set, and every report from any courier sets the set's key to expire in 30 seconds. One courier's phone dies, and the others go on reporting. What happens to the silent courier?",
        options: [
          {
            correct: false,
            text: "It leaves the set 30 seconds after its last report, and the others stay.",
            wrongIdea: "Each member of a set can expire on its own.",
          },
          {
            correct: false,
            text: "It leaves with the whole set after 30 seconds, and the others come back.",
            wrongIdea: "A key's expiry runs on even when it is set again.",
          },
          {
            correct: true,
            text: "It stays in the set, because the other reports keep renewing the expiry.",
          },
          {
            correct: false,
            text: "It stays until a query reads it, and Redis then drops it as out of date.",
            wrongIdea: "Redis checks the age of each member as it is read.",
          },
        ],
      },
      {
        id: "too-few-found",
        subskill: "widen-search",
        question:
          "A service finds the 6 nearest vets by starting 1 km around the user and doubling the radius until it has enough. In the countryside that usually takes five passes. Which change saves passes and still returns the 6 nearest?",
        options: [
          {
            correct: true,
            text: "Choose the first radius from how many vets there are in that area.",
          },
          {
            correct: false,
            text: "Search only towards the nearest town, where most of the vets will be.",
            wrongIdea: "The nearest results all lie on one side of the user.",
          },
          {
            correct: false,
            text: "Use longer geohashes, so that every pass reads much smaller cells.",
            wrongIdea: "Smaller cells make a search reach farther.",
          },
          {
            correct: false,
            text: "Widen by 1 km on each pass, so that no pass reads more than it must.",
            wrongIdea: "Smaller steps reach a distant vet in fewer passes.",
          },
        ],
      },
      {
        id: "safe-to-stop",
        subskill: "widen-search",
        question:
          "A search for the 4 nearest airports has read every cell that an 80 km circle touches. The five airports in those cells are 26, 47, 71, 86 and 130 km away. May it return its nearest four now?",
        options: [
          {
            correct: false,
            text: "Yes: five have been read, so the nearest four of them are known.",
            wrongIdea: "Anything already read is nearer than anything unread.",
          },
          {
            correct: false,
            text: "Yes: every cell that the circle touches has been read to the end.",
            wrongIdea: "A finished circle also settles what lies outside it.",
          },
          {
            correct: false,
            text: "No: one at 130 km shows that the circle was drawn too small.",
            wrongIdea: "The farthest result tells whether a search is finished.",
          },
          {
            correct: true,
            text: "No: an unread cell may hold an airport that is 83 km away.",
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
            text: "Give the 23 shops a geohash column with a B-tree, and search the 3 by 3 block on each visit.",
            wrongIdea: "Every location feature needs a geospatial index.",
          },
          {
            correct: true,
            text: "Keep the 23 shops in a plain table, and measure the distance to every one on each visit.",
          },
          {
            correct: false,
            text: "Load the 23 shops into an in-memory geo store such as Redis, and ask it on each visit.",
            wrongIdea: "Every location feature needs a geospatial index.",
          },
          {
            correct: false,
            text: "Index the 23 shops by (lat, lng) with a B-tree, and read the nearest from it on each visit.",
            wrongIdea: "An ordinary index on latitude and longitude answers a radius query.",
          },
        ],
      },
      {
        id: "which-needs-one",
        subskill: "no-index-needed",
        question: "Which of these needs a geospatial index?",
        options: [
          {
            correct: false,
            text: "Every order sent to one postcode, out of 65 million orders",
            wrongIdea: "Any lookup by place needs a geospatial index.",
          },
          {
            correct: false,
            text: "The nearest of 1,700 cash machines, for 35 users a second",
            wrongIdea: "Any question about distance needs a geospatial index.",
          },
          {
            correct: true,
            text: "The homes for sale within 6 km, out of 900,000, for 70 users a second",
          },
          {
            correct: false,
            text: "The distance of 8,500 runners from the finish, worked out every second",
            wrongIdea: "Anything that moves needs a geospatial index.",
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
            asks: "Where the index lives, why that store suits this write rate and these filters, and how it is split if one machine is not enough.",
            subskills: ["where-it-runs"],
          },
          {
            id: "query",
            label: "Query path",
            asks: "The cells or nodes one query reads, what is checked on the rows they return, and what happens when too few or too many results come back.",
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
      {
        id: "live-route",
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
            asks: "The endpoints and live connections, with what each carries.",
            subskills: ["where-it-runs"],
          },
          {
            id: "components",
            label: "Components",
            asks: "The components and the calls between them, and whether any of them needs a geospatial index, with the reason.",
            subskills: ["no-index-needed", "where-it-runs"],
          },
          {
            id: "data-flow",
            label: "Data flow",
            asks: "Numbered steps for a point on the route, from the runner's phone to storage and to a friend who is watching.",
            subskills: ["moving-objects"],
          },
          {
            id: "deep-dives",
            label: "Deep dives",
            asks: "The hard parts: the write rate, the storage it adds up to, and a phone that loses its signal.",
            subskills: ["moving-objects"],
          },
        ],
      },
    ],
    structured: [
      {
        id: "restaurants-within-2-km",
        form: "location-index",
        prompt:
          'Index five million restaurants for "within 2 km". Say why an ordinary index on latitude and longitude is not enough.',
        judgeLooksFor: [
          "Restaurants rarely change, so writes are close to zero, next to a read rate that you state.",
          "A sound spatial index with its size and a store that suits it, such as an R-tree from a database extension, or a geohash column with cells of at least 2 km read as a 3 by 3 block.",
          "The exact distance check after the index, because cells or boxes overfetch.",
          "Why an ordinary index on latitude and longitude is not enough: it narrows one direction and reads a long band.",
          "A wider search when too few come back, and a limit when there are too many.",
        ],
      },
      {
        id: "million-drivers",
        form: "location-index",
        prompt:
          "Index a million drivers who each report a location every five seconds, so that a rider can find a free driver nearby. Say what is lost if a machine that holds the index fails.",
        judgeLooksFor: [
          "200,000 position writes a second, worked out.",
          "Current positions in a store that takes this write rate, such as Redis geo sets in memory, split by region or by geohash prefix.",
          "A way for a silent driver to leave the index, such as a last-seen time that queries check and a job that removes old entries.",
          "Queries that read the neighbouring cells too, and then check the true distance and whether the driver is free.",
          "What a failed machine loses: the latest positions of its drivers, which their next reports put back within seconds.",
        ],
      },
      {
        id: "run-tracking",
        form: "live-route",
        prompt:
          "Design a run-tracking app that records routes and shows a friend's run as it happens. Estimate the points a second at the busiest time and the storage a year.",
        judgeLooksFor: [
          "Route points sent from the phone, such as in a batch every few seconds, and stored durably in order for each run.",
          "New points carried to a friend who is watching, such as by a push over an open connection.",
          "No geospatial index for the live view, with the reason: it looks up one known run, and asks nothing about distance. An index only for a feature that does, such as runs near me.",
          "A phone that loses its signal keeps the points and uploads them later, in order.",
          "Rough numbers with their working: points a second at the busiest time, and storage a year.",
        ],
      },
    ],
    design: [
      {
        id: "dating-app",
        form: "design",
        prompt:
          "Design a dating app in which users see people near them who fit their preferences and whom they have not swiped on before, swipe to like or pass, and match when two people like each other. Say how two likes sent at the same moment end in one match.",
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
