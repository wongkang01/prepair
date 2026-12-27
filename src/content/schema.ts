// Curriculum content types: one subconcept per file, validated with these schemas.
// `bun run content:check` parses every content file with SubconceptSchema and then runs its code;
// the app parses a file the first time it is opened. src/content/README.md is the author guide.
// This module must stay free of Node and Electron imports: the renderer, the AI host and
// (later) Convex all import it.
import { z } from "zod";
import { FORBIDDEN_KEYWORDS } from "./forbidden";

export const TrackSchema = z.enum(["dsa", "system-design"]);

export const TIERS = [
  "bronze",
  "silver",
  "gold",
  "platinum",
  "diamond",
  "master",
  "challenger",
] as const;
export const TierSchema = z.enum(TIERS);

// ---------------------------------------------------------------------------------------------
// Primitives

/** Non-empty prose with no leading or trailing whitespace. Backticks mark inline code. */
const text = z
  .string()
  .min(1)
  .refine((s) => s === s.trim(), "no leading or trailing whitespace");

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "lowercase words joined by hyphens");

/** A content id from src/content/map.ts: track, pattern and subconcept slugs. */
const contentId = z
  .string()
  .regex(
    /^(?:dsa|system-design)\.[a-z0-9]+(?:-[a-z0-9]+)*\.[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "a content id from src/content/map.ts",
  );

/** One paragraph per string. */
const paragraphs = z.array(text).min(1);

/** A Python exception class name, such as TypeError. */
const exceptionName = z.string().regex(/^[A-Za-z_][A-Za-z0-9_]*$/, "a Python exception name");

/** A single Python expression, evaluated by the checker. */
const pyExpr = text;

/** Python source. Write it with the py tag so line 1 is the first line of code. */
const pyCode = z
  .string()
  .min(1)
  .refine((s) => !s.startsWith("\n"), "starts with a blank line: write code with the py tag")
  .refine((s) => !s.includes("\t"), "indent with spaces, not tabs");

/**
 * Tag for Python source in content files. Backslashes are kept as written, the first line break
 * and the common indentation are removed, and the result ends in one newline, so line 1 is the
 * first line of code. Interpolation is not allowed.
 */
export function py(strings: TemplateStringsArray, ..._values: never[]): string {
  const lines = strings.raw.join("").split("\n");
  if (lines[0]?.trim() === "") lines.shift();
  while (lines.length > 0 && lines[lines.length - 1]?.trim() === "") lines.pop();
  const indents = lines.filter((l) => l.trim() !== "").map((l) => l.length - l.trimStart().length);
  const cut = indents.length > 0 ? Math.min(...indents) : 0;
  return `${lines.map((l) => l.slice(cut).trimEnd()).join("\n")}\n`;
}

/**
 * A float that a JSON number cannot hold exactly: a whole number such as 3.0, or inf and nan.
 * `float` is Python's repr, such as "3.0" or "inf", so the view can tell 3.0 from 3.
 */
export const FloatSchema = z.strictObject({ float: z.string().min(1) });

/**
 * A JSON-like value drawn in a view or compared with a run: Python lists and tuples are arrays,
 * and a float with no fraction, or an infinite one, is `{ float }`.
 */
export type Value = string | number | boolean | null | { float: string } | Value[];
export const ValueSchema: z.ZodType<Value> = z.lazy(() =>
  z.union([z.string(), z.number(), z.boolean(), z.null(), FloatSchema, z.array(ValueSchema)]),
);

export const LinkSchema = z.strictObject({
  /** The page's own title, as the curriculum gives it. */
  title: text,
  url: z.url(),
  /** Which part of the page to read, when not all of it. */
  note: text.optional(),
});

// ---------------------------------------------------------------------------------------------
// Primer

export const PrimerBlockSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("text"), text }),
  z.strictObject({
    kind: z.literal("code"),
    language: z.enum(["python", "text", "http", "sql", "json"]),
    code: pyCode,
  }),
]);

export const PrimerSchema = z.strictObject({
  /** The in-app primer: short on purpose, so the player still writes their own notes. */
  body: z.array(PrimerBlockSchema).min(1),
  /** The outline's "Primer" links. Empty when the outline says "primer written in-app". */
  links: z.array(LinkSchema).default([]),
  /** The outline's "Reference" links. */
  references: z.array(LinkSchema).default([]),
});

// ---------------------------------------------------------------------------------------------
// Rubric

export const SubskillSchema = z.strictObject({
  id: slug,
  /** A short label for lists, one to four words. */
  title: text.max(32),
  /** What the player can do, as the curriculum states it. */
  statement: text,
  /** The examiner's opening question. */
  opening: text,
  /** What a level 4 answer sounds like when spoken. The examiner and judge only. */
  level4: text,
  /** The usual sign that the player is below level 4. */
  belowLevel4: text,
  /** Narrower questions for when an answer is wrong. */
  followUps: z.array(z.strictObject({ when: text, ask: text })).default([]),
});

export const RubricSchema = z.strictObject({
  subskills: z.array(SubskillSchema).min(3).max(6),
});

// ---------------------------------------------------------------------------------------------
// Python programs and the checks that run them

/** The name of one file of a program, such as main.py. */
const pyFileName = z.string().regex(/^[a-z_][a-z0-9_]*\.py$/, "a module file name such as main.py");

/** One file of a multi-file program. */
export const PyFileSchema = z.strictObject({ path: pyFileName, code: pyCode });

/**
 * A single source string, or two or more files. A single string is `main.py` in a trace or
 * predict drill and `solution.py` in a code task. A multi-file trace or predict runs `main.py`.
 */
export const ProgramSchema = z.union([pyCode, z.array(PyFileSchema).min(2)]);

/** What running a program does, checked by running it. */
export const OutcomeSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("prints"), stdout: z.string() }),
  z.strictObject({
    kind: z.literal("raises"),
    exception: exceptionName,
    /** What was printed before the exception. */
    stdout: z.string(),
  }),
]);

/** A point in a run where a value is read. */
export const LocationSchema = z.strictObject({
  /** Defaults to the program's main file. */
  file: pyFileName.optional(),
  line: z.int().min(1),
  /** A Python condition evaluated in the frame; the point counts only when it is true. */
  when: pyExpr.optional(),
  /**
   * Which matching hit: 1-based, "last", "all" (the values of every hit, as a list), or
   * "deepest" (the first hit with the most active calls). Required when the point is hit more
   * than once.
   */
  hit: z.union([z.int().min(1), z.enum(["last", "all", "deepest"])]).optional(),
  /** "before" reads the frame just before the line runs; "after" reads it once it has run. */
  moment: z.enum(["before", "after"]).default("before"),
});

/** How a trace checkpoint is confirmed. */
export const CheckSchema = z.discriminatedUnion("kind", [
  /** Everything the program prints, compared exactly apart from a final newline. */
  z.strictObject({ kind: z.literal("stdout"), expected: z.string() }),
  /**
   * `expr` evaluated at `at` (or in the main module after the run, without `at`) must equal
   * `expected`, a Python expression, under ==.
   */
  z.strictObject({
    kind: z.literal("value"),
    expr: pyExpr,
    expected: pyExpr,
    at: LocationSchema.optional(),
    /**
     * Other answers marked right, as Python values, for a question a player answers in another
     * form than `expected`: `["'elif'"]` where `expected` records the conditions that pick the
     * `elif`. Nothing runs them, so each must follow from `expected` and the question.
     */
    accept: z.array(pyExpr).min(1).optional(),
  }),
  /** The run ends with this exception, raised on `line` of `file` when given. */
  z.strictObject({
    kind: z.literal("raises"),
    exception: exceptionName,
    file: pyFileName.optional(),
    line: z.int().min(1).optional(),
  }),
  /**
   * How many times the run reaches `line` of `file` (where `when`, if given, is true), counted
   * just before the line runs. A `for` header is reached once per turn and once more when the
   * loop runs out.
   */
  z.strictObject({
    kind: z.literal("runs"),
    file: pyFileName.optional(),
    line: z.int().min(1),
    when: pyExpr.optional(),
    expected: z.int().min(0),
  }),
  /** No runtime value answers it (complexity, a fix): the answer is the model answer. */
  z.strictObject({ kind: z.literal("judged") }),
]);

export const CheckpointSchema = z.strictObject({
  question: text,
  /** The answer the player sees after answering. */
  answer: text,
  check: CheckSchema,
});

/** The tags from "Code tracing by tier", with the tier that introduces each. */
export const TRACE_TAG_TIER = {
  "trace:single-function": "bronze",
  "trace:multi-class": "silver",
  "trace:multi-file": "gold",
  "trace:recursion": "platinum",
  "trace:stateful": "diamond",
  "trace:algorithm": "master",
  "trace:codebase": "master",
  "trace:hard": "challenger",
  "trace:speed": "challenger",
} as const satisfies Record<string, Tier>;
export const TraceTagSchema = z.enum(
  Object.keys(TRACE_TAG_TIER) as [keyof typeof TRACE_TAG_TIER, ...(keyof typeof TRACE_TAG_TIER)[]],
);

const traceBody = {
  tag: TraceTagSchema,
  program: ProgramSchema,
  checkpoints: z.array(CheckpointSchema).min(3).max(8),
};

const predictBody = {
  program: ProgramSchema,
  expected: OutcomeSchema,
  /** Why the output is what it is. */
  explanation: z.array(text).default([]),
  /** "Change one line so that ..." questions, checked by applying the change and running. */
  followUps: z
    .array(
      z.strictObject({
        question: text,
        file: pyFileName.optional(),
        line: z.int().min(1),
        /**
         * What replaces the line: one line, or several joined by "\n". Each gets the old line's
         * indentation in front of its own.
         */
        replacement: text,
        expected: OutcomeSchema,
      }),
    )
    .default([]),
};

/** A hidden test: `call` is evaluated after `setup` runs, in the solution's namespace. */
export const HiddenTestSchema = z.union([
  z.strictObject({ setup: pyCode.optional(), call: pyExpr, expected: pyExpr }),
  z.strictObject({ setup: pyCode.optional(), call: pyExpr, raises: exceptionName }),
]);

/** Python's other keywords: the checker cannot see them as names, so they cannot be forbidden. */
const PYTHON_KEYWORDS = new Set(
  "False None True and as assert async await break class continue def del elif else except finally from global in is lambda nonlocal not or pass raise return try with yield".split(
    " ",
  ),
);

const codeBody = {
  /** What the player starts from. It must fail at least one test. */
  starter: ProgramSchema,
  /**
   * Names and keywords the solution must not use, read from its source, such as `["len", "sum"]`
   * or `["if"]`. A wrong solution that uses one counts as failing.
   */
  forbidden: z
    .array(
      z
        .string()
        .regex(/^[A-Za-z_][A-Za-z0-9_]*$/, "a Python name")
        .refine(
          (word) => !PYTHON_KEYWORDS.has(word),
          `of the keywords, only ${FORBIDDEN_KEYWORDS.join(", ")} can be forbidden`,
        ),
    )
    .default([]),
  tests: z.array(HiddenTestSchema).min(1),
  /** Must pass every test. */
  reference: ProgramSchema,
  /** Other accepted solutions. Each must pass every test. */
  alsoAccepted: z.array(ProgramSchema).default([]),
  /** Plausible mistakes. Each must fail at least one test, which proves the tests bite. */
  wrong: z.array(z.strictObject({ code: ProgramSchema, why: text })).min(1),
};

// ---------------------------------------------------------------------------------------------
// Drills and exercises

const drillBase = {
  id: slug,
  /** A short label for the drill list. */
  title: text,
  subskills: z.array(slug).min(1),
  /** What the player is asked to do. */
  prompt: paragraphs,
};

export const TriggerStatementSchema = z.strictObject({
  /** Written for prepair, with no pattern label. */
  text,
  /** The pattern or building block the statement calls for. */
  answer: text,
  /** Other options of the drill that also answer it. Better: labels that cannot both fit. */
  accept: z.array(text).min(1).optional(),
  /** The subconcept that owns the answer: this one, or the one a distractor belongs to. */
  subconcept: contentId,
  /** The words that decide it. */
  why: text,
});

const TriggerDrillSchema = z.strictObject({
  ...drillBase,
  type: z.literal("trigger"),
  statements: z.array(TriggerStatementSchema).min(3),
});

export const DsaDrillSchema = z.discriminatedUnion("type", [
  z.strictObject({ ...drillBase, type: z.literal("trace"), ...traceBody }),
  z.strictObject({ ...drillBase, type: z.literal("predict"), ...predictBody }),
  z.strictObject({ ...drillBase, type: z.literal("implement"), ...codeBody }),
  // A described need, and the few lines of code that meet it, with no word of which building
  // block to use. Takes the place of a trigger drill where the skill is writing the code.
  z.strictObject({ ...drillBase, type: z.literal("scenario"), ...codeBody }),
  TriggerDrillSchema,
]);

/**
 * How the app compares a typed answer with an `exact` cell or an `accept` entry: case, spacing,
 * thousands commas and a final full stop do not count, so "27000" matches "27,000".
 */
export function normaliseExact(answer: string): string {
  return answer
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/(\d),(?=\d{3}(?!\d))/g, "$1")
    .replace(/\.$/, "");
}

/** A column of a system design answer table. */
export const ColumnSchema = z.discriminatedUnion("marking", [
  /** The app compares the typed answer with the cell, after `normaliseExact`. */
  z.strictObject({ id: slug, label: text, marking: z.literal("exact") }),
  /** The player picks one of the options. */
  z.strictObject({
    id: slug,
    label: text,
    marking: z.literal("choice"),
    options: z.array(text).min(2),
  }),
  /** The judge compares a typed answer with the cell. */
  z.strictObject({ id: slug, label: text, marking: z.literal("judged") }),
]);

export const AnswerTableSchema = z.strictObject({
  /** The label of the first column, which holds each row's prompt. */
  promptLabel: text,
  columns: z.array(ColumnSchema).min(1),
  rows: z
    .array(
      z.strictObject({
        prompt: text,
        /** One cell per column, keyed by column id. */
        cells: z.record(slug, text),
        /** Other answers accepted in an exact or choice column. */
        accept: z.record(slug, z.array(text).min(1)).default({}),
        /**
         * The arithmetic behind the numbers in a cell, by column id: Python expressions, each of
         * whose values must be a number written in the cell, such as `"3 ** 3 * 1_000"` for
         * "27,000 calls".
         */
        calc: z.record(slug, z.union([pyExpr, z.array(pyExpr).min(1)])).default({}),
      }),
    )
    .min(1),
});

/** For the judge, and shown with the answer: what else is accepted, and what earns part marks. */
const markingNotes = z.array(text).default([]);

export const SdDrillSchema = z.discriminatedUnion("type", [
  z.strictObject({
    ...drillBase,
    type: z.literal("trace"),
    table: AnswerTableSchema,
    markingNotes,
  }),
  z.strictObject({
    ...drillBase,
    type: z.literal("predict"),
    table: AnswerTableSchema,
    markingNotes,
  }),
  z.strictObject({
    ...drillBase,
    type: z.literal("implement"),
    /** The reference answer. */
    answer: AnswerTableSchema,
    markingNotes,
  }),
  TriggerDrillSchema,
]);

const exerciseBase = {
  id: slug,
  title: text,
  subskills: z.array(slug).min(1),
  /** Written for prepair. */
  statement: paragraphs,
};

/** One item of a DSA subconcept's in-app exercise set. */
export const ExerciseSchema = z.discriminatedUnion("kind", [
  z.strictObject({ ...exerciseBase, kind: z.literal("code"), ...codeBody }),
  z.strictObject({ ...exerciseBase, kind: z.literal("trace"), ...traceBody }),
  z.strictObject({ ...exerciseBase, kind: z.literal("predict"), ...predictBody }),
  /** A written answer, graded by the judge. */
  z.strictObject({
    ...exerciseBase,
    kind: z.literal("written"),
    judgeLooksFor: z.array(text).min(1),
  }),
]);

// ---------------------------------------------------------------------------------------------
// Visualisations: the stepper shell, its 11 view types and their step states

export const VIEW_TYPES = [
  "frames",
  "sequence",
  "mapping",
  "linked-list",
  "tree",
  "grid",
  "graph",
  "intervals",
  "lanes",
  "system",
  "keyspace",
] as const;
export const ViewTypeSchema = z.enum(VIEW_TYPES);

const named = z.strictObject({ name: text, value: ValueSchema });
const pointer = z.strictObject({ name: text, index: z.int().nullable() });
const nodePointer = z.strictObject({ name: text, node: z.string().nullable() });

/** A dictionary, set, counter or table drawn as keyed rows. */
export const MappingTableSchema = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("set"),
    name: text,
    /** Drawn in this order; compared with a run as a set. */
    items: z.array(ValueSchema),
    highlight: z.array(ValueSchema).default([]),
  }),
  z.strictObject({
    kind: z.literal("dict"),
    name: text,
    /** Key and value pairs in insertion order. */
    entries: z.array(z.tuple([ValueSchema, ValueSchema])),
    /** Highlighted keys. */
    highlight: z.array(ValueSchema).default([]),
  }),
  z.strictObject({
    kind: z.literal("table"),
    name: text,
    columns: z.array(text).min(1),
    rows: z.array(z.array(ValueSchema)),
    /** Highlighted row indices. */
    highlight: z.array(z.int().min(0)).default([]),
  }),
]);

/** A reference from a frame or an object to another object in the `frames` view. */
const frameValue = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
  FloatSchema,
  z.strictObject({ ref: z.string() }),
]);

export const FrameObjectSchema = z.discriminatedUnion("kind", [
  z.strictObject({
    id: z.string(),
    kind: z.enum(["list", "tuple", "set"]),
    items: z.array(frameValue),
  }),
  z.strictObject({
    id: z.string(),
    kind: z.literal("dict"),
    entries: z.array(z.tuple([frameValue, frameValue])),
  }),
  z.strictObject({
    id: z.string(),
    kind: z.literal("instance"),
    class: z.string(),
    attrs: z.array(z.strictObject({ name: z.string(), value: frameValue })),
  }),
  z.strictObject({
    id: z.string(),
    kind: z.literal("class"),
    name: z.string(),
    /** Ids of the parent classes defined in the program. */
    bases: z.array(z.string()),
    methods: z.array(z.string()),
    attrs: z.array(z.strictObject({ name: z.string(), value: frameValue })),
  }),
]);

export const ViewStateSchema = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("frames"),
    /** Outermost first. The module frame is named "global". */
    frames: z.array(
      z.strictObject({
        name: z.string(),
        vars: z.array(z.strictObject({ name: z.string(), value: frameValue })),
      }),
    ),
    objects: z.array(FrameObjectSchema),
    /** Ids of highlighted objects. */
    highlight: z.array(z.string()).default([]),
  }),
  z.strictObject({
    type: z.literal("sequence"),
    arrays: z
      .array(
        z.strictObject({
          name: text,
          cells: z.array(ValueSchema),
          pointers: z.array(pointer).default([]),
          /** A shaded range of indices, inclusive. */
          range: z
            .strictObject({ from: z.int(), to: z.int(), label: text.optional() })
            .nullable()
            .default(null),
          highlight: z.array(z.int().min(0)).default([]),
          /** Drawn as unchangeable, for strings and tuples. */
          locked: z.boolean().default(false),
        }),
      )
      .min(1),
    vars: z.array(named).default([]),
  }),
  z.strictObject({ type: z.literal("mapping"), tables: z.array(MappingTableSchema).min(1) }),
  z.strictObject({
    type: z.literal("linked-list"),
    /** In the order the nodes were created. `next` and `prev` are node ids. */
    nodes: z.array(
      z.strictObject({
        id: z.string(),
        value: ValueSchema,
        next: z.string().nullable(),
        prev: z.string().nullable().optional(),
      }),
    ),
    pointers: z.array(nodePointer).default([]),
    highlight: z.array(z.string()).default([]),
  }),
  z.strictObject({
    type: z.literal("tree"),
    root: z.string().nullable(),
    nodes: z.array(
      z.strictObject({
        id: z.string(),
        value: ValueSchema,
        /** Child ids; a binary tree keeps null for a missing left or right child. */
        children: z.array(z.string().nullable()),
        mark: z.enum(["active", "done", "found", "dim"]).optional(),
        /** A value drawn beside the node, such as what its call returned. */
        note: ValueSchema.optional(),
      }),
    ),
    pointers: z.array(nodePointer).default([]),
  }),
  z.strictObject({
    type: z.literal("grid"),
    name: text,
    rows: z.array(z.array(ValueSchema)),
    rowLabels: z.array(text).optional(),
    colLabels: z.array(text).optional(),
    pointers: z
      .array(z.strictObject({ name: text, cell: z.tuple([z.int(), z.int()]).nullable() }))
      .default([]),
    marks: z
      .array(
        z.strictObject({
          cell: z.tuple([z.int(), z.int()]),
          mark: z.enum(["active", "done", "read", "dim"]),
        }),
      )
      .default([]),
  }),
  z.strictObject({
    type: z.literal("graph"),
    directed: z.boolean(),
    nodes: z.array(
      z.strictObject({
        id: z.string(),
        value: ValueSchema.optional(),
        mark: z.enum(["active", "done", "found", "dim"]).optional(),
      }),
    ),
    edges: z.array(
      z.strictObject({ from: z.string(), to: z.string(), label: ValueSchema.optional() }),
    ),
  }),
  z.strictObject({
    type: z.literal("intervals"),
    rows: z.array(
      z.strictObject({
        name: text,
        bars: z.array(
          z.strictObject({
            start: z.number(),
            end: z.number(),
            mark: z.enum(["active", "kept", "merged", "dropped"]).optional(),
          }),
        ),
      }),
    ),
  }),
  z.strictObject({
    type: z.literal("lanes"),
    /** A lane's `vars` hold its own state, such as a circuit breaker's state and count. */
    lanes: z.array(z.strictObject({ id: slug, label: text, vars: z.array(named).default([]) })),
    /** Set when the timeline is drawn on a time axis: the unit of every entry's `time`. */
    timeUnit: z.enum(["ms", "s", "min"]).optional(),
    /** Everything that has happened so far, oldest first. */
    timeline: z.array(
      z.discriminatedUnion("kind", [
        z.strictObject({
          kind: z.literal("action"),
          lane: slug,
          text,
          /** When it happened, in `timeUnit`. */
          time: z.number().min(0).optional(),
        }),
        z.strictObject({
          kind: z.literal("message"),
          from: slug,
          to: slug,
          text,
          lost: z.boolean().default(false),
          /** When it was sent, in `timeUnit`. */
          time: z.number().min(0).optional(),
        }),
      ]),
    ),
    shared: z.array(named).default([]),
  }),
  z.strictObject({
    type: z.literal("system"),
    components: z.array(
      z.strictObject({
        id: slug,
        label: text,
        kind: z.enum([
          "client",
          "service",
          "store",
          "cache",
          "queue",
          "cdn",
          "balancer",
          "gateway",
          "worker",
        ]),
        status: z.enum(["up", "down", "unhealthy"]).default("up"),
        /** Stored data drawn inside the component. */
        data: z.array(MappingTableSchema).default([]),
        counters: z.array(named).default([]),
      }),
    ),
    links: z.array(z.strictObject({ from: slug, to: slug })),
    /** The request or response moving on this step. */
    request: z
      .strictObject({ from: slug, to: slug, text, lost: z.boolean().default(false) })
      .nullable(),
  }),
  z.strictObject({
    type: z.literal("keyspace"),
    layout: z.enum(["ring", "ranges", "buckets"]),
    nodes: z.array(
      z.strictObject({
        id: slug,
        label: text,
        /** Ring position or range start. */
        position: z.number().optional(),
        status: z.enum(["up", "down", "unhealthy", "added", "removed"]).default("up"),
      }),
    ),
    keys: z.array(
      z.strictObject({
        key: text,
        position: z.number().optional(),
        node: slug,
        /** True on the step where the key changed owner. */
        moved: z.boolean().default(false),
      }),
    ),
  }),
]);

/**
 * How the checker derives a view's state from a real run: Python expressions evaluated in the
 * frame of the step once it has run. Helpers available to every expression:
 * `loop_index(line)` (the index of the current iteration of the `for` loop whose header is on
 * `line`, or None outside it), `next_line` (the line that runs next in this call, or None),
 * `returning` (the value the call returns on this step, or None) and `call_stack()` (the active
 * function names, outermost first).
 */
export const BindingSchema = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("sequence"),
    arrays: z
      .array(
        z.strictObject({
          expr: pyExpr,
          pointers: z.array(z.strictObject({ name: text, expr: pyExpr })).default([]),
          range: z.strictObject({ from: pyExpr, to: pyExpr }).optional(),
        }),
      )
      .min(1),
    vars: z.array(z.strictObject({ name: text, expr: pyExpr })).default([]),
  }),
  z.strictObject({
    type: z.literal("mapping"),
    tables: z
      .array(z.strictObject({ kind: z.enum(["set", "dict", "table"]), expr: pyExpr }))
      .min(1),
  }),
  z.strictObject({
    type: z.literal("frames"),
    /** Names to show; every local name except modules and functions when omitted. */
    names: z.array(z.string()).optional(),
  }),
  z.strictObject({
    type: z.literal("linked-list"),
    pointers: z.array(z.strictObject({ name: text, expr: pyExpr })).min(1),
    value: z.string().default("val"),
    next: z.string().default("next"),
    prev: z.string().optional(),
  }),
  z.discriminatedUnion("shape", [
    z.strictObject({
      type: z.literal("tree"),
      shape: z.literal("binary"),
      /** The root node. */
      expr: pyExpr,
      value: z.string().default("val"),
      /** The two child attributes. */
      children: z.tuple([z.string(), z.string()]).default(["left", "right"]),
      pointers: z.array(z.strictObject({ name: text, expr: pyExpr })).default([]),
      /** A dict from node to its mark. Checked when given. */
      marks: pyExpr.optional(),
    }),
    z.strictObject({
      type: z.literal("tree"),
      shape: z.literal("nary"),
      /** The root node. */
      expr: pyExpr,
      value: z.string().default("val"),
      /** The one attribute holding a node's children, as a list or a dict. */
      children: z.tuple([z.string()]),
      pointers: z.array(z.strictObject({ name: text, expr: pyExpr })).default([]),
      /** A dict from node to its mark. Checked when given. */
      marks: pyExpr.optional(),
    }),
    z.strictObject({
      type: z.literal("tree"),
      shape: z.literal("heap"),
      /** The heap list. */
      expr: pyExpr,
      /** Each expression gives a heap index or None. */
      pointers: z.array(z.strictObject({ name: text, expr: pyExpr })).default([]),
      /** A dict from heap index to its mark. Checked when given. */
      marks: pyExpr.optional(),
    }),
    /**
     * A recursion tree: one node per call of `function` so far, a child of the call it was made
     * from. `expr` is read in the new call's frame when it starts and is the node's value; the
     * value a call returns, unless it is None, is its `note`.
     */
    z.strictObject({
      type: z.literal("tree"),
      shape: z.literal("calls"),
      function: z.string().regex(/^[A-Za-z_][A-Za-z0-9_]*$/, "a function name"),
      expr: pyExpr,
    }),
  ]),
  z.strictObject({
    type: z.literal("grid"),
    expr: pyExpr,
    /** Each expression gives a (row, column) pair or None. */
    pointers: z.array(z.strictObject({ name: text, expr: pyExpr })).default([]),
    /** A dict from (row, column) to its mark. Checked when given. */
    marks: pyExpr.optional(),
  }),
  z.strictObject({
    type: z.literal("graph"),
    /** A dict from node to its neighbours, or to (neighbour, weight) pairs. */
    edges: pyExpr,
    /** False when the adjacency lists each edge under both ends: it is drawn once. */
    directed: z.boolean().default(true),
    /** A dict from node to the value drawn on it. */
    values: pyExpr.optional(),
    /** A dict from node to its mark. Checked when given. */
    marks: pyExpr.optional(),
  }),
  z.strictObject({
    type: z.literal("intervals"),
    rows: z.array(z.strictObject({ name: text, expr: pyExpr })).min(1),
  }),
  /** The view draws something a run cannot give, such as a recursion tree. Say why. */
  z.strictObject({ type: z.literal("unbound"), reason: text }),
]);

export const ViewDeclSchema = z.strictObject({ id: slug, type: ViewTypeSchema });

const askBase = {
  /** A question asked before the step is revealed. */
  prompt: text,
  answer: text,
};
const askChoice = z.strictObject({
  ...askBase,
  kind: z.literal("choice"),
  options: z.array(text).min(2),
});
const askValue = z.strictObject({ ...askBase, kind: z.literal("value") });
/** On code, an ask is confirmed by `check`: `expr` evaluated at the step equals `expected`. */
const askCheck = z.strictObject({ expr: pyExpr, expected: pyExpr });

export const DsaAskSchema = z.discriminatedUnion("kind", [
  askChoice.extend({ check: askCheck }),
  askValue.extend({ check: askCheck }),
]);
export const SdAskSchema = z.discriminatedUnion("kind", [askChoice, askValue]);

/**
 * One step on code: the line that just ran, and the state once it has run. A line has run when
 * its frame moves on, so a line that calls a function comes after the call's own steps.
 */
export const DsaStepSchema = z.strictObject({
  line: z.int().min(1),
  /**
   * "call": the step where a function called during the run starts, on its `def` line, with its
   * arguments bound and nothing else run. The preset's own `call` has no such step.
   */
  event: z.literal("call").optional(),
  /**
   * Selected presets only: a Python condition, read once the line has run, that picks which run
   * of the line this step is. Without it the step is the next run of its line.
   */
  when: pyExpr.optional(),
  /** The value of an expression on the line, drawn beside it, such as an `if` condition. */
  result: z.strictObject({ expr: pyExpr, value: ValueSchema }).optional(),
  /** Every active call, outermost first, when more than one is active. */
  stack: z.array(z.strictObject({ function: z.string(), line: z.int().min(1) })).optional(),
  caption: text,
  ask: DsaAskSchema.optional(),
  /** One state per declared view, in the same order. */
  views: z.array(ViewStateSchema).min(1).max(2),
  /** The value the current call returns on this step. */
  returns: ValueSchema.optional(),
  /** The exception this step's line raises. */
  raises: exceptionName.optional(),
});

export const SdStepSchema = z.strictObject({
  caption: text,
  ask: SdAskSchema.optional(),
  views: z.array(ViewStateSchema).min(1).max(2),
});

const presetId = z.string().regex(/^[A-Z][A-Za-z0-9-]*$/, "a capital letter, such as A");

export const DsaVisualisationSchema = z.strictObject({
  views: z.array(ViewDeclSchema).min(1).max(2),
  /** The code shown in the code pane, and how each view reads its state from a run. */
  programs: z
    .array(
      z.strictObject({
        id: slug,
        code: pyCode,
        /** One binding per declared view, in the same order. */
        bind: z.array(BindingSchema).min(1).max(2),
      }),
    )
    .min(1),
  presets: z
    .array(
      z.strictObject({
        id: presetId,
        label: text,
        program: slug,
        /** Statements run before tracing starts, not shown. */
        setup: pyCode.optional(),
        /** The call to trace. Without it the program runs as a script and is traced from line 1. */
        call: pyExpr.optional(),
        /**
         * "all": one step per line run and per call started. "selected": some of those steps,
         * in order; each is the next run of its line after the step before it, or the next one
         * where its `when` is true.
         */
        lines: z.enum(["all", "selected"]),
        steps: z.array(DsaStepSchema).min(1),
      }),
    )
    .min(1),
});

export const SdVisualisationSchema = z.strictObject({
  views: z.array(ViewDeclSchema).min(1).max(2),
  presets: z
    .array(
      z.strictObject({
        id: presetId,
        label: text,
        steps: z.array(SdStepSchema).min(1),
        /** A switch that changes the scenario, with the full step list it gives. */
        switches: z
          .array(
            z.strictObject({
              id: slug,
              label: text,
              steps: z.array(SdStepSchema).min(1),
            }),
          )
          .default([]),
      }),
    )
    .min(1),
});

// ---------------------------------------------------------------------------------------------
// Practice: LeetCode for DSA, the question set for system design

export const ProblemSchema = z.strictObject({
  number: z.int().min(1),
  title: text,
  url: z
    .string()
    .regex(
      /^https:\/\/leetcode\.com\/problems\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/,
      "a LeetCode problem url",
    ),
  difficulty: z.enum(["easy", "medium", "hard"]),
  /** 1 for the cleanest example of the trigger. */
  order: z.int().min(1).max(3),
  /** NC: NeetCode 150. TI: Top Interview 150. Empty for "neither". */
  lists: z.array(z.enum(["NC", "TI"])).default([]),
  reason: text,
});

/** The curriculum asks for at least this many multiple-choice questions per subskill. */
export const MIN_QUESTIONS_PER_SUBSKILL = 2;

export const MultipleChoiceSchema = z.strictObject({
  id: slug,
  subskill: slug,
  question: text,
  /** Four options in display order: one correct, three distractors. */
  options: z
    .array(
      z.discriminatedUnion("correct", [
        z.strictObject({ correct: z.literal(true), text }),
        z.strictObject({
          correct: z.literal(false),
          text,
          /** The common wrong idea the distractor is built on. */
          wrongIdea: text,
        }),
      ]),
    )
    .length(4),
});

/** The labelled fields of a structured response, shared by the questions that use them. */
export const FormSchema = z.strictObject({
  id: slug,
  fields: z
    .array(
      z.strictObject({
        id: slug,
        label: text,
        /** What goes in the field. */
        asks: text,
        /** The subskills the judge grades from this field. */
        subskills: z.array(slug).min(1),
      }),
    )
    .min(2),
});

export const QuestionSetSchema = z.strictObject({
  multipleChoice: z.array(MultipleChoiceSchema).min(1),
  forms: z.array(FormSchema).min(1),
  structured: z
    .array(
      z.strictObject({
        id: slug,
        form: slug,
        prompt: text,
        /** What the judge needs to see to grade the answer. */
        judgeLooksFor: z.array(text).min(1),
      }),
    )
    .min(1),
  /** Full interview questions. The link opens only after the answer is submitted. */
  design: z
    .array(
      z.strictObject({
        id: slug,
        form: slug,
        prompt: text,
        /** What the judge needs to see to grade the answer. */
        judgeLooksFor: z.array(text).min(1),
        link: LinkSchema,
      }),
    )
    .default([]),
});

// ---------------------------------------------------------------------------------------------
// The subconcept

const identity = {
  id: contentId,
  /** The curriculum's short id, such as DSA-G2.1. */
  code: z.string().regex(/^(?:DSA|SD)-[BSGPDMC]\d+\.\d+$/, "a short id such as DSA-G2.1"),
  tier: TierSchema,
  subtier: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  /** The pattern's name in src/content/map.ts. */
  pattern: text,
  name: text,
  /** One or two sentences: what the subconcept is for. */
  summary: text,
  buildsOn: z.array(contentId).default([]),
  followedBy: z.array(contentId).default([]),
  /** Phrases in a statement or requirement that should bring this subconcept to mind. */
  triggers: z.array(text).min(1),
  primer: PrimerSchema,
  rubric: RubricSchema,
  /** Asked after an accepted submission or a structured response. */
  defence: z.array(text).min(1),
};

const DsaSubconceptSchema = z.strictObject({
  ...identity,
  track: z.literal("dsa"),
  drills: z.array(DsaDrillSchema).min(4),
  visualisation: DsaVisualisationSchema,
  problems: z.array(ProblemSchema).max(3),
  exercises: z.array(ExerciseSchema).default([]),
});

const SdSubconceptSchema = z.strictObject({
  ...identity,
  track: z.literal("system-design"),
  drills: z.array(SdDrillSchema).min(4),
  visualisation: SdVisualisationSchema,
  questions: QuestionSetSchema,
});

type Issue = { path: (string | number)[]; message: string };

function duplicates(ids: readonly string[]): string[] {
  const seen = new Set<string>();
  return [...new Set(ids.filter((id) => seen.has(id) || !seen.add(id)))];
}

/** Rules that span fields. Each returns issues instead of throwing, so all are reported. */
function crossChecks(s: z.output<typeof DsaSubconceptSchema | typeof SdSubconceptSchema>): Issue[] {
  const issues: Issue[] = [];
  const add = (path: (string | number)[], message: string) => issues.push({ path, message });
  const unique = (path: (string | number)[], ids: readonly string[]) => {
    for (const id of duplicates(ids)) add(path, `duplicate id "${id}"`);
  };

  const subskills = new Set(s.rubric.subskills.map((x) => x.id));
  unique(["rubric", "subskills"], [...s.rubric.subskills.map((x) => x.id)]);
  const knownSubskill = (path: (string | number)[], id: string) => {
    if (!subskills.has(id)) add(path, `no subskill "${id}" in the rubric`);
  };

  unique(
    ["drills"],
    s.drills.map((d) => d.id),
  );
  const covered = new Set<string>();
  s.drills.forEach((drill, i) => {
    drill.subskills.forEach((id, j) => {
      knownSubskill(["drills", i, "subskills", j], id);
      covered.add(id);
    });
    if (drill.type === "trigger") {
      const own = drill.statements.filter((st) => st.subconcept === s.id).length;
      if (own === 0) add(["drills", i, "statements"], "no statement answered by this subconcept");
      if (own === drill.statements.length) {
        add(["drills", i, "statements"], "no distractor from another subconcept");
      }
      const options = new Set(drill.statements.map((st) => st.answer));
      drill.statements.forEach((st, j) => {
        for (const label of st.accept ?? []) {
          if (label === st.answer || !options.has(label)) {
            add(["drills", i, "statements", j, "accept"], `"${label}" is not another option`);
          }
        }
      });
    }
  });
  for (const id of subskills) {
    if (!covered.has(id)) add(["rubric", "subskills"], `subskill "${id}" has no drill`);
  }
  for (const type of ["trace", "predict", "implement"] as const) {
    if (!s.drills.some((d) => d.type === type)) add(["drills"], `no ${type} drill`);
  }
  if (!s.drills.some((d) => d.type === "trigger" || d.type === "scenario")) {
    add(["drills"], "no trigger or scenario drill");
  }

  // Views: every step and binding lines up with the declared views.
  const views = s.visualisation.views;
  unique(
    ["visualisation", "views"],
    views.map((v) => v.id),
  );
  unique(
    ["visualisation", "presets"],
    s.visualisation.presets.map((p) => p.id),
  );
  /** Each id in `refs` is one of `ids`, which are unique. */
  const refersTo = (
    path: (string | number)[],
    what: string,
    ids: readonly string[],
    refs: readonly { path: (string | number)[]; id: string }[],
  ) => {
    unique(path, ids);
    for (const ref of refs) {
      if (!ids.includes(ref.id)) add([...path, ...ref.path], `no ${what} "${ref.id}"`);
    }
  };
  /** Every row of a table has one value per column. */
  const tableWidths = (path: (string | number)[], tables: readonly MappingTable[]) => {
    tables.forEach((table, t) => {
      if (table.kind !== "table") return;
      table.rows.forEach((row, r) => {
        if (row.length !== table.columns.length) {
          add([...path, t, "rows", r], `${row.length} values for ${table.columns.length} columns`);
        }
      });
    });
  };
  /** A choice ask's answer is one of its options, which are all different. */
  const checkAsk = (path: (string | number)[], ask: z.output<typeof SdAskSchema> | undefined) => {
    if (ask?.kind !== "choice") return;
    for (const option of duplicates(ask.options)) {
      add([...path, "ask", "options"], `"${option}" is there twice`);
    }
    if (!ask.options.includes(ask.answer)) {
      add([...path, "ask", "answer"], `"${ask.answer}" is not one of the options`);
    }
  };
  const checkStates = (path: (string | number)[], states: readonly ViewState[]) => {
    if (states.length !== views.length) {
      add(path, `${states.length} view states for ${views.length} declared views`);
    }
    states.forEach((state, k) => {
      const want = views[k]?.type;
      if (want && state.type !== want) add([...path, k, "type"], `expected a ${want} state`);
      if (state.type === "mapping") tableWidths([...path, k, "tables"], state.tables);
      if (state.type === "system") {
        refersTo(
          [...path, k],
          "component",
          state.components.map((c) => c.id),
          [
            ...state.links.flatMap((l, i) => [
              { path: ["links", i, "from"], id: l.from },
              { path: ["links", i, "to"], id: l.to },
            ]),
            ...(state.request
              ? [
                  { path: ["request", "from"], id: state.request.from },
                  { path: ["request", "to"], id: state.request.to },
                ]
              : []),
          ],
        );
        state.components.forEach((c, i) => {
          tableWidths([...path, k, "components", i, "data"], c.data);
        });
      }
      if (state.type === "keyspace") {
        refersTo(
          [...path, k],
          "node",
          state.nodes.map((n) => n.id),
          state.keys.map((key, i) => ({ path: ["keys", i, "node"], id: key.node })),
        );
      }
      if (state.type === "lanes") {
        refersTo(
          [...path, k],
          "lane",
          state.lanes.map((l) => l.id),
          state.timeline.flatMap((e, i) =>
            e.kind === "action"
              ? [{ path: ["timeline", i, "lane"], id: e.lane }]
              : [
                  { path: ["timeline", i, "from"], id: e.from },
                  { path: ["timeline", i, "to"], id: e.to },
                ],
          ),
        );
        const times = state.timeline.map((e) => e.time);
        const timed = times.filter((t) => t !== undefined).length;
        if (timed > 0 && timed < times.length) {
          add([...path, k, "timeline"], "give every entry a time, or none");
        }
        if (timed > 0 && state.timeUnit === undefined) {
          add([...path, k, "timeUnit"], "the entries have times, so set timeUnit");
        } else if (timed === 0 && times.length > 0 && state.timeUnit !== undefined) {
          add([...path, k, "timeUnit"], "no entry has a time, so leave timeUnit out");
        }
        times.forEach((t, i) => {
          const before = times[i - 1];
          if (t !== undefined && before !== undefined && t < before) {
            add([...path, k, "timeline", i, "time"], "times go back: keep the timeline in order");
          }
        });
      }
    });
  };

  if (s.track === "dsa") {
    const tierIndex = TIERS.indexOf(s.tier);
    const checkTrace = (
      path: (string | number)[],
      body: { tag: keyof typeof TRACE_TAG_TIER; checkpoints: { check: { kind: string } }[] },
    ) => {
      if (TIERS.indexOf(TRACE_TAG_TIER[body.tag]) > tierIndex) {
        add([...path, "tag"], `${body.tag} belongs to a higher tier than ${s.tier}`);
      }
      if (body.checkpoints.every((c) => c.check.kind === "judged")) {
        add([...path, "checkpoints"], "every checkpoint is judged; at least one must run");
      }
    };
    s.drills.forEach((drill, i) => {
      if (drill.type === "trace") checkTrace(["drills", i], drill);
    });
    unique(
      ["exercises"],
      s.exercises.map((e) => e.id),
    );
    s.exercises.forEach((exercise, i) => {
      for (const [j, id] of exercise.subskills.entries()) {
        knownSubskill(["exercises", i, "subskills", j], id);
      }
      if (exercise.kind === "trace") checkTrace(["exercises", i], exercise);
    });

    unique(
      ["problems"],
      s.problems.map((p) => String(p.number)),
    );
    s.problems.forEach((p, i) => {
      if (p.order !== i + 1) add(["problems", i, "order"], `expected order ${i + 1}`);
    });

    const programs = new Map(s.visualisation.programs.map((p) => [p.id, p]));
    unique(
      ["visualisation", "programs"],
      s.visualisation.programs.map((p) => p.id),
    );
    s.visualisation.programs.forEach((program, i) => {
      const path = ["visualisation", "programs", i, "bind"];
      if (program.bind.length !== views.length) {
        add(path, `${program.bind.length} bindings for ${views.length} declared views`);
      }
      program.bind.forEach((binding, k) => {
        const want = views[k]?.type;
        if (want && binding.type !== "unbound" && binding.type !== want) {
          add([...path, k, "type"], `expected a ${want} binding or "unbound"`);
        }
      });
    });
    s.visualisation.presets.forEach((preset, i) => {
      const path = ["visualisation", "presets", i];
      if (!programs.has(preset.program)) {
        add([...path, "program"], `no program "${preset.program}"`);
      }
      for (const [j, step] of preset.steps.entries()) {
        checkStates([...path, "steps", j, "views"], step.views);
        checkAsk([...path, "steps", j], step.ask);
        if (step.when !== undefined && preset.lines === "all") {
          add(
            [...path, "steps", j, "when"],
            'when picks a run of a line, so only "selected" presets use it',
          );
        }
      }
    });
  } else {
    s.visualisation.presets.forEach((preset, i) => {
      const path = ["visualisation", "presets", i];
      for (const [j, step] of preset.steps.entries()) {
        checkStates([...path, "steps", j, "views"], step.views);
        checkAsk([...path, "steps", j], step.ask);
      }
      unique(
        [...path, "switches"],
        preset.switches.map((w) => w.id),
      );
      for (const [k, sw] of preset.switches.entries()) {
        for (const [j, step] of sw.steps.entries()) {
          checkStates([...path, "switches", k, "steps", j, "views"], step.views);
          checkAsk([...path, "switches", k, "steps", j], step.ask);
        }
      }
    });

    s.drills.forEach((drill, i) => {
      if (drill.type === "trigger") return;
      const table = drill.type === "implement" ? drill.answer : drill.table;
      const key = drill.type === "implement" ? "answer" : "table";
      const path = ["drills", i, key];
      const columns = new Map(table.columns.map((c) => [c.id, c]));
      unique(
        [...path, "columns"],
        table.columns.map((c) => c.id),
      );
      table.rows.forEach((row, r) => {
        const cells = Object.keys(row.cells);
        for (const id of columns.keys()) {
          if (!(id in row.cells)) add([...path, "rows", r, "cells"], `no cell for column "${id}"`);
        }
        for (const id of cells) {
          const column = columns.get(id);
          if (!column) add([...path, "rows", r, "cells", id], `no column "${id}"`);
          else if (column.marking === "choice") {
            for (const value of [row.cells[id], ...(row.accept[id] ?? [])]) {
              if (value !== undefined && !column.options.includes(value)) {
                add([...path, "rows", r, "cells", id], `"${value}" is not one of the options`);
              }
            }
          }
        }
        for (const id of Object.keys(row.accept)) {
          const marking = columns.get(id)?.marking;
          if (marking === "judged" || !marking) {
            add([...path, "rows", r, "accept", id], "accept applies to exact or choice columns");
          }
        }
        for (const id of Object.keys(row.calc)) {
          const marking = columns.get(id)?.marking;
          if (marking !== "exact" && marking !== "judged") {
            add([...path, "rows", r, "calc", id], "calc applies to exact or judged columns");
          }
        }
      });
    });

    const q = s.questions;
    unique(
      ["questions", "multipleChoice"],
      q.multipleChoice.map((m) => m.id),
    );
    const asked = new Map<string, number>();
    q.multipleChoice.forEach((m, i) => {
      knownSubskill(["questions", "multipleChoice", i, "subskill"], m.subskill);
      asked.set(m.subskill, (asked.get(m.subskill) ?? 0) + 1);
      const correct = m.options.filter((o) => o.correct).length;
      if (correct !== 1) {
        add(["questions", "multipleChoice", i, "options"], `${correct} correct options, not 1`);
      }
    });
    for (const id of subskills) {
      const count = asked.get(id) ?? 0;
      if (count < MIN_QUESTIONS_PER_SUBSKILL) {
        add(
          ["questions", "multipleChoice"],
          `subskill "${id}" has ${count} question${count === 1 ? "" : "s"}; it needs at least ${MIN_QUESTIONS_PER_SUBSKILL}`,
        );
      }
    }
    unique(
      ["questions", "forms"],
      q.forms.map((f) => f.id),
    );
    const forms = new Set(q.forms.map((f) => f.id));
    q.forms.forEach((form, i) => {
      unique(
        ["questions", "forms", i, "fields"],
        form.fields.map((f) => f.id),
      );
      for (const [j, field] of form.fields.entries()) {
        for (const [k, id] of field.subskills.entries()) {
          knownSubskill(["questions", "forms", i, "fields", j, "subskills", k], id);
        }
      }
    });
    unique(
      ["questions", "structured"],
      q.structured.map((x) => x.id),
    );
    unique(
      ["questions", "design"],
      q.design.map((x) => x.id),
    );
    for (const [key, list] of [
      ["structured", q.structured],
      ["design", q.design],
    ] as const) {
      list.forEach((item, i) => {
        if (!forms.has(item.form)) add(["questions", key, i, "form"], `no form "${item.form}"`);
      });
    }
  }
  return issues;
}

export const SubconceptSchema = z
  .discriminatedUnion("track", [DsaSubconceptSchema, SdSubconceptSchema])
  .superRefine((s, ctx) => {
    for (const issue of crossChecks(s)) {
      ctx.addIssue({ code: "custom", path: issue.path, message: issue.message, input: s });
    }
  });

/**
 * A player's own notes for one subconcept: the note's Markdown body without its frontmatter,
 * or "" when the player has written nothing in it yet.
 */
export const PlayerNotesSchema = z.strictObject({
  subconceptId: contentId,
  body: z.string(),
});

/** Where a content file lives: src/content/subconcepts/<track>/<tier>/<last slug of id>.ts. */
export function contentPath(track: Track, tier: Tier, id: string): string {
  return `src/content/subconcepts/${track}/${tier}/${id.split(".").at(-1)}.ts`;
}

export type Track = z.infer<typeof TrackSchema>;
export type Tier = z.infer<typeof TierSchema>;
export type Subskill = z.infer<typeof SubskillSchema>;
export type Rubric = z.infer<typeof RubricSchema>;
/** What a content file's default export is written as. */
export type SubconceptInput = z.input<typeof SubconceptSchema>;
export type Subconcept = z.output<typeof SubconceptSchema>;
export type DsaSubconcept = Extract<Subconcept, { track: "dsa" }>;
export type SdSubconcept = Extract<Subconcept, { track: "system-design" }>;
export type Program = z.infer<typeof ProgramSchema>;
export type Outcome = z.infer<typeof OutcomeSchema>;
export type ViewState = z.infer<typeof ViewStateSchema>;
export type MappingTable = z.infer<typeof MappingTableSchema>;
export type Binding = z.infer<typeof BindingSchema>;
export type PlayerNotes = z.infer<typeof PlayerNotesSchema>;
