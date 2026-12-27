// The drill engine's public interface: what the renderer sees of an item, what it submits, and
// what comes back. Pure module (zod and types only), safe to import from the renderer. Nothing
// here carries an answer key: recorded answers appear only in a result, after a submission.
import { z } from "zod";

// ---------------------------------------------------------------------------------------------
// Addressing an item

/**
 * Where an item lives in its content file. DSA files have drills and exercises; system design
 * files have drills and the question set's multiple-choice, structured and design questions.
 */
const SectionSchema = z.enum(["drills", "exercises", "multipleChoice", "structured", "design"]);
export const ItemRefSchema = z.strictObject({
  section: SectionSchema,
  id: z.string().min(1).max(200),
});

/** A program as content writes it: one source string, or several files. */
export type Program = string | { path: string; code: string }[];

// ---------------------------------------------------------------------------------------------
// The public view: everything the page needs to show an item, and nothing that answers it

/** How a trace checkpoint is answered. */
export type CheckpointInput =
  /** Everything the program prints, as text. */
  | "output"
  /** A Python value, such as `{4, 7}` or `'b'`. */
  | "value"
  /** A whole number: how many times a line runs. */
  | "count"
  /** An exception type, such as `TypeError`. */
  | "exception"
  /** An exception type and the line that raises it, such as `IndexError, line 4`. */
  | "exception-line"
  /** Free text, marked by the judge. */
  | "text";

interface ViewBase {
  ref: z.infer<typeof ItemRefSchema>;
  title: string;
  /** One paragraph per string. */
  prompt: string[];
  /** Some part is marked by the judge, so it needs the player's Claude Code. */
  judged: boolean;
}

/**
 * A predict follow-up. "outcome": the question gives a change (`edit`) and asks what the program
 * does now; show the changed program and take an outcome. "edit": the question asks for a change
 * that makes the program do something; take an edit, which the engine runs.
 */
export type FollowUpView =
  | { asks: "outcome"; question: string; edit: { file: string; line: number; replacement: string } }
  /** `lines`: how many lines the player may put in place of the one they change. */
  | { asks: "edit"; question: string; lines: number };

export type ItemView =
  | (ViewBase & {
      kind: "trace";
      program: Program;
      checkpoints: { question: string; input: CheckpointInput }[];
    })
  | (ViewBase & {
      kind: "predict";
      program: Program;
      followUps: FollowUpView[];
    })
  | (ViewBase & {
      kind: "code";
      starter: Program;
      /** Names and keywords the solution must not use. */
      forbidden: string[];
      /** How many hidden tests there are. Their inputs stay hidden. */
      tests: number;
    })
  | (ViewBase & {
      kind: "trigger";
      statements: string[];
      /** Every answer the drill uses, in alphabetical order: pick one per statement. */
      options: string[];
      /** True when the prompt asks for the words that decided it. */
      words: boolean;
    })
  | (ViewBase & {
      kind: "table";
      /** The system design drill type the table belongs to. */
      drill: "trace" | "predict" | "implement";
      promptLabel: string;
      columns: (
        | { id: string; label: string; marking: "exact" | "judged" }
        | { id: string; label: string; marking: "choice"; options: string[] }
      )[];
      /** Each row's prompt; the player fills one cell per column. */
      rows: string[];
    })
  /** Options in a fresh random order on every getDrills; answer with the chosen option's text. */
  | (ViewBase & { kind: "multipleChoice"; options: string[] })
  | (ViewBase & {
      kind: "form";
      /** The labelled fields to fill in. */
      fields: { id: string; label: string; asks: string }[];
    })
  | (ViewBase & { kind: "written" });

export type ItemKind = ItemView["kind"];

/** Every playable item of one subconcept, in content order. */
export interface SubconceptDrills {
  subconceptId: string;
  name: string;
  track: "dsa" | "system-design";
  items: ItemView[];
}

// ---------------------------------------------------------------------------------------------
// Answers, one shape per item kind. Checked with these schemas in main, since they come from
// the renderer.

const text = (max: number) => z.string().max(max);
export const ProgramAnswerSchema = z.union([
  text(100_000),
  z
    .array(
      z.strictObject({
        path: z.string().regex(/^[a-z_][a-z0-9_]*\.py$/, "a module file name such as main.py"),
        code: text(100_000),
      }),
    )
    .min(1)
    .max(10),
]);

const OutcomeAnswerSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("prints"), stdout: text(100_000) }),
  z.strictObject({ kind: z.literal("raises"), exception: text(200), stdout: text(100_000) }),
]);

/** A follow-up's answer: an outcome for an "outcome" follow-up, an edit for an "edit" one. */
const FollowUpAnswerSchema = z.discriminatedUnion("kind", [
  ...OutcomeAnswerSchema.options,
  z.strictObject({
    kind: z.literal("edit"),
    /** Defaults to main.py. */
    file: z.string().max(100).optional(),
    line: z.int().min(1),
    /** One line, or several joined by "\n" when the recorded change has several; each gets the
     * old line's indentation. */
    replacement: text(5_000),
  }),
]);

export const AnswerSchema = z.discriminatedUnion("kind", [
  /** One typed answer per checkpoint, in order; "" leaves it unanswered. */
  z.strictObject({ kind: z.literal("trace"), checkpoints: z.array(text(20_000)).max(20) }),
  z.strictObject({
    kind: z.literal("predict"),
    /** Null leaves it unanswered. */
    outcome: OutcomeAnswerSchema.nullable(),
    /** One answer per follow-up, in order, or null to leave it unanswered. */
    followUps: z.array(FollowUpAnswerSchema.nullable()).max(10),
  }),
  z.strictObject({ kind: z.literal("code"), program: ProgramAnswerSchema }),
  z.strictObject({
    kind: z.literal("trigger"),
    /** One per statement, in order. */
    statements: z.array(z.strictObject({ choice: text(500), words: text(2_000) })).max(50),
  }),
  /** One record per row, from column id to the typed or chosen cell. */
  z.strictObject({
    kind: z.literal("table"),
    rows: z.array(z.record(z.string().max(100), text(5_000))).max(50),
  }),
  /** The chosen option's text, as the view gave it. */
  z.strictObject({ kind: z.literal("multipleChoice"), option: text(5_000) }),
  /** From field id to the typed text. */
  z.strictObject({
    kind: z.literal("form"),
    fields: z.record(z.string().max(100), text(20_000)),
  }),
  z.strictObject({ kind: z.literal("written"), text: text(20_000) }),
]);

export const AttemptRequestSchema = z.strictObject({
  subconceptId: z.string().min(1).max(200),
  ref: ItemRefSchema,
  answer: AnswerSchema,
  /** How long the player spent on the item, measured by the page. */
  durationMs: z.number().min(0).max(1e9),
});

export const ScratchRunRequestSchema = z.strictObject({
  /**
   * The item the run belongs to: a code item, or a trace or predict item the player has already
   * submitted an attempt for. Anything else is refused, so the Run button cannot answer an item.
   */
  subconceptId: z.string().min(1).max(200),
  ref: ItemRefSchema,
  /** A single source string runs as main.py. */
  program: ProgramAnswerSchema,
  /** The file to run as __main__, one of the program's files. Default main.py. */
  entry: z.string().max(100).optional(),
});

export type ItemRef = z.infer<typeof ItemRefSchema>;
export type Section = z.infer<typeof SectionSchema>;
export type Answer = z.infer<typeof AnswerSchema>;
export type ProgramAnswer = z.infer<typeof ProgramAnswerSchema>;
export type OutcomeAnswer = z.infer<typeof OutcomeAnswerSchema>;
export type FollowUpAnswer = z.infer<typeof FollowUpAnswerSchema>;
export type AttemptRequest = z.infer<typeof AttemptRequestSchema>;
export type ScratchRunRequest = z.infer<typeof ScratchRunRequestSchema>;

// ---------------------------------------------------------------------------------------------
// Results

/**
 * How one part was marked. "unmarked" means it could not be: the judge was unavailable, or the
 * engine itself failed. Unmarked parts count in neither side of the score.
 */
export type Mark = "right" | "partial" | "wrong" | "unmarked";

/** An exception as the player reads it, with a traceback through their own files only. */
export interface PlayerError {
  type: string;
  message: string;
  file: string | null;
  line: number | null;
  traceback: string;
}

/** What running a program did. */
export interface RunOutput {
  stdout: string;
  /** True when output past the limit was dropped. */
  stdoutTruncated: boolean;
  stderr: string;
  error: PlayerError | null;
  /** True when the run hit its time limit; `error` is then null. */
  timedOut: boolean;
  /** Set when the Python runtime itself failed, such as a stack overflow below Python. */
  crashed: string | null;
  durationMs: number;
}

/** One hidden test of a code item. Its inputs and expected value stay hidden. */
export interface TestResult {
  index: number;
  outcome:
    | "passed"
    /** Returned a value that is not the expected one. */
    | "wrong"
    /** Raised an exception the test did not expect. */
    | "error"
    /** Returned normally where the test expects an exception. */
    | "no-exception"
    | "timeout"
    | "crashed"
    /** Not run: the submission's time budget ran out first. */
    | "skipped";
  /** One sentence for the player. */
  detail: string;
  /** What the call returned, as Python prints it, when that is not the expected value. */
  returned?: string;
  error: PlayerError | null;
  /** What the solution printed during the test. */
  stdout: string;
  durationMs: number;
}

/** One marked part: a checkpoint, a follow-up, a hidden test, a statement, a cell or a field. */
export interface PartResult {
  /** Stable within the item, such as "checkpoint-2", "test-3" or "row-1.status". */
  id: string;
  mark: Mark;
  /**
   * 1 for right, 0 for wrong or unmarked; partial is 0.5, or the share of the points covered
   * for an answer the judge marks against a list of points.
   */
  credit: number;
  /** Why, in one sentence, when there is something to say. */
  feedback?: string;
  /** The recorded answer for this part, shown after submission. Never on an unmarked part. */
  recorded?: string;
  /** A value or count checkpoint's recorded value as the engine compares it, as Python prints
   * it, when it differs from `recorded`. */
  recordedValue?: string;
}

/**
 * What the content records for the item, released once the player has submitted. While a part is
 * unmarked, what the judge marks against stays out: `judgeLooksFor` and `markingNotes` are empty,
 * and a trigger statement whose words are unmarked has an empty `why`.
 */
export type Reveal =
  | { kind: "trace" }
  | {
      kind: "predict";
      expected: OutcomeAnswer;
      explanation: string[];
      /** Each follow-up's recorded change and what the changed program does. */
      followUps: {
        asks: FollowUpView["asks"];
        file: string;
        line: number;
        replacement: string;
        expected: OutcomeAnswer;
      }[];
    }
  | { kind: "code"; reference: Program }
  | { kind: "trigger"; statements: { answer: string; why: string }[] }
  | { kind: "table"; markingNotes: string[] }
  /** `correct` is the right option's text; `wrongIdea` explains a wrong choice. */
  | { kind: "multipleChoice"; correct: string; wrongIdea: string | null }
  | { kind: "form"; judgeLooksFor: string[]; link: { title: string; url: string } | null }
  | { kind: "written"; judgeLooksFor: string[] };

export interface AttemptResult {
  attemptId: string;
  subconceptId: string;
  ref: ItemRef;
  kind: ItemKind;
  /** Credit over the parts that were marked. */
  score: { got: number; of: number };
  /** Every part right. */
  correct: boolean;
  /** False when some part is unmarked. */
  complete: boolean;
  parts: PartResult[];
  /** Code items: each hidden test, any forbidden word used, and a syntax error. */
  code?: { tests: TestResult[]; forbidden: string[]; syntaxError: PlayerError | null };
  /** Predict items: what each follow-up edit printed or raised. */
  followUpRuns?: (RunOutput | null)[];
  reveal: Reveal;
  durationMs: number;
  markingMs: number;
  /**
   * False when the attempt could not be written to the log (the disk failed). The result still
   * stands; the engine retries the write with the next attempt.
   */
  logged: boolean;
}

export interface ScratchRunResult extends RunOutput {
  /** True when a newer run or cancelDrillRun stopped this one. */
  cancelled: boolean;
}

// ---------------------------------------------------------------------------------------------
// Completion

export interface ItemCompletion {
  ref: ItemRef;
  attempts: number;
  /** The best score's fraction, 0 to 1, over complete attempts. */
  best: number;
  /** Some attempt got every part right. */
  completed: boolean;
  lastAt: string | null;
}

export interface SubconceptCompletion {
  subconceptId: string;
  /** Items in the content file. */
  total: number;
  completed: number;
  items: ItemCompletion[];
}

// ---------------------------------------------------------------------------------------------
// The judge seam: free text and judged cells, marked against the content's own answer

/** One answer for the judge to mark. */
export interface JudgePart {
  id: string;
  /** What the player was asked, with the context they saw. */
  question: string;
  /** The content's recorded answer, when it has one. */
  modelAnswer: string | null;
  /** Points a full answer covers, or notes on how to mark. */
  looksFor: string[];
  /** The player's text. */
  answer: string;
}

export interface JudgeRequest {
  subconcept: { id: string; name: string; track: string; tier: string };
  item: { title: string; prompt: string[] };
  parts: JudgePart[];
}

export interface JudgeVerdict {
  id: string;
  mark: "right" | "partial" | "wrong";
  /** One or two sentences for the player. */
  feedback: string;
  /** For a part with no model answer: how many of its looksFor points the answer covers. */
  covered?: number;
}

/**
 * Marks judged parts. src/ai-host implements it with the player's Claude Code. The engine aborts
 * `signal` when the judge runs past its deadline and marks the parts unmarked.
 */
export interface AnswerJudge {
  judge(request: JudgeRequest, signal: AbortSignal): Promise<JudgeVerdict[]>;
}
