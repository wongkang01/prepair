// Marks one attempt at one item, from the content file alone. Exact answers are compared here or
// in Python with the checker's own comparison; code runs in a fresh interpreter against the
// hidden tests; free text and judged cells go to the judge in one request per attempt.
import { createHash } from "node:crypto";
import { forbiddenMessage } from "../content/forbidden";
import { normaliseExact, type Outcome, type Program, type Subconcept } from "../content/schema";
import { replaceLine } from "./edit";
import type { ContentItem } from "./items";
import { asksForWords, decidingPhrases, editLines } from "./items";
import type { JobOutcome, PythonPool, RunJob } from "./pool";
import type { HiddenTest, PyFile } from "./protocol";
import type {
  Answer,
  AnswerJudge,
  AttemptResult,
  FollowUpAnswer,
  JudgePart,
  JudgeRequest,
  JudgeVerdict,
  Mark,
  OutcomeAnswer,
  PartResult,
  PlayerError,
  RunOutput,
  TestResult,
} from "./types";

/**
 * Each hidden test's time limit, as in the checker (pyrun.TEST_SECONDS). It covers importing the
 * solution, the test's setup and the call; writing the test's files before it does not count.
 */
const TEST_MS = 2_000;
/** Writing a test's files and removing the last test's: engine work, not the player's. */
const PREPARE_MS = 10_000;
/**
 * A submission's hidden tests stop once this much time is used, or at the first timeout, which is
 * nearly always a loop that never ends; the rest are reported as skipped.
 */
const SUBMISSION_BUDGET_MS = 20_000;
/** A whole program: a scratch run, a follow-up edit or a content program. */
export const RUN_MS = 10_000;
/** Comparing typed values with recorded ones. */
const VALUES_MS = 5_000;

export interface MarkContext {
  pool: PythonPool;
  judge: AnswerJudge | null;
  /** How long the judge has before its parts come back unmarked. */
  judgeTimeoutMs: number;
  /** Verdicts already given, so an unchanged answer is not judged (and paid for) again. */
  verdicts: VerdictCache;
  subconcept: Subconcept;
}

/** Judge verdicts by question, recorded answer and the player's answer. Bounded, oldest out. */
export class VerdictCache {
  private readonly map = new Map<string, JudgeVerdict>();
  constructor(private readonly limit = 2_000) {}

  static key(p: JudgePart): string {
    const answer = p.answer.replace(/\s+/g, " ").trim().toLowerCase();
    return createHash("sha256")
      .update(JSON.stringify([p.question, p.modelAnswer, p.looksFor, answer]))
      .digest("hex");
  }

  get(p: JudgePart): JudgeVerdict | undefined {
    return this.map.get(VerdictCache.key(p));
  }

  set(p: JudgePart, v: JudgeVerdict): void {
    this.map.set(VerdictCache.key(p), v);
    if (this.map.size > this.limit) {
      const oldest = this.map.keys().next().value;
      if (oldest !== undefined) this.map.delete(oldest);
    }
  }
}

/** What marking an item gives, before the host adds ids, timing and the log. */
export type Marked = Pick<AttemptResult, "parts" | "code" | "followUpRuns" | "reveal">;

const CREDIT: Record<Mark, number> = { right: 1, partial: 0.5, wrong: 0, unmarked: 0 };

function part(
  id: string,
  mark: Mark,
  extra: {
    feedback?: string | undefined;
    recorded?: string | undefined;
    recordedValue?: string | undefined;
    credit?: number | undefined;
  } = {},
): PartResult {
  return {
    id,
    mark,
    credit: extra.credit ?? CREDIT[mark],
    ...(extra.feedback ? { feedback: extra.feedback } : {}),
    ...(extra.recorded !== undefined ? { recorded: extra.recorded } : {}),
    ...(extra.recordedValue !== undefined && extra.recordedValue !== extra.recorded
      ? { recordedValue: extra.recordedValue }
      : {}),
  };
}

export function files(program: Program, single: string): PyFile[] {
  return typeof program === "string" ? [{ path: single, code: program }] : program;
}

/**
 * Output as the player types it against output as a program prints it: line by line, ignoring
 * what a text box hides (spaces at the end of a line, blank lines before or after, Windows line
 * ends). Stricter than this, a right answer fails on an invisible slip; the engine suite checks
 * that no recorded output depends on the difference.
 */
export function stdoutEqual(a: string, b: string): boolean {
  const norm = (s: string) =>
    s
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((line) => line.trimEnd())
      .join("\n")
      .replace(/^\n+|\n+$/g, "");
  return norm(a) === norm(b);
}

/**
 * The indexes in `text` where `at(i)` holds outside quotes and brackets, as in printed output:
 * the spaces between the values `print(a, b)` writes, or the commas between typed ones.
 */
function topLevel(text: string, at: (i: number) => boolean): number[] {
  const found: number[] = [];
  let depth = 0;
  let quote: string | null = null;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i] ?? "";
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === "'" || ch === '"') quote = ch;
    else if ("([{".includes(ch)) depth += 1;
    else if (")]}".includes(ch)) depth -= 1;
    else if (depth === 0 && at(i)) found.push(i);
  }
  return found;
}

function cut(text: string, at: number[], width: number): string[] {
  return [-width, ...at].map((a, k) => text.slice(a + width, at[k] ?? text.length).trim());
}

/**
 * A typed output line written with commas between the values `print` separates with spaces:
 * `1, 10, 2.5, second` for `1 10 2.5 second`. Every value must be as printed, so `'second'` for
 * `second` and `2, 3` for `(2, 3)` stay wrong, and a line that prints commas itself never
 * matches this way.
 */
function commasForSpaces(typed: string, line: string): boolean {
  const printed = cut(
    line,
    topLevel(line, (i) => line[i] === " "),
    1,
  ).filter((v) => v !== "");
  if (printed.length < 2 || topLevel(line, (i) => line[i] === ",").length > 0) return false;
  const values = cut(
    typed,
    topLevel(typed, (i) => typed[i] === ","),
    1,
  );
  return values.length === printed.length && values.every((v, k) => v === printed[k]);
}

/** The parts of a literal inside brackets, as Python prints it or as a player types it. */
const LITERAL_TOKEN =
  /\s*(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|[-+]?\d[\d.]*(?:e[-+]?\d+)?(?![\w.])|(?:True|False|None|inf|nan)\b|[()[\]{},:])/y;

/** The bracketed literal at `start` of `line` as Python prints it, and where it ends; null when
 * the brackets hold anything but quoted strings, numbers and constants. */
function printedLiteral(line: string, start: number): { text: string; end: number } | null {
  const tokens: string[] = [];
  let depth = 0;
  LITERAL_TOKEN.lastIndex = start;
  do {
    const token = LITERAL_TOKEN.exec(line)?.[0].trim();
    if (!token) return null;
    if ("([{".includes(token)) depth += 1;
    if (")]}".includes(token)) depth -= 1;
    const inner = token.slice(1, -1);
    tokens.push(token.startsWith('"') && !/['"\\]/.test(inner) ? `'${inner}'` : token);
  } while (depth > 0);
  return {
    text: tokens
      .map((t, i) => (t === ":" || (t === "," && tokens[i + 1] !== ")") ? `${t} ` : t))
      .join(""),
    end: LITERAL_TOKEN.lastIndex,
  };
}

/** A typed line with its lists, tuples, sets and dicts spaced and quoted as Python prints them:
 * `[0,10]` as `[0, 10]`. Everything else is left as typed. */
function asPrinted(line: string): string {
  let out = "";
  for (let i = 0; i < line.length; ) {
    const literal = "([{".includes(line[i] ?? "") ? printedLiteral(line, i) : null;
    out += literal?.text ?? line[i];
    i = literal?.end ?? i + 1;
  }
  return out;
}

/**
 * A typed output against the recorded one: right as stdoutEqual compares them, or right with a
 * note when only the separators print writes, or the spacing and quote marks inside a printed
 * list, tuple, set or dict, differ.
 */
export function typedOutput(typed: string, expected: string): { right: boolean; note?: string } {
  if (stdoutEqual(typed, expected)) return { right: true };
  const lines = (s: string) =>
    s
      .replace(/\r\n/g, "\n")
      .replace(/^\n+|\n+$/g, "")
      .split("\n");
  const want = lines(expected);
  const got = lines(typed);
  if (want.length !== got.length) return { right: false };
  const spaced: string[] = [];
  const respaced: string[] = [];
  for (const [k, line] of want.entries()) {
    const g = got[k] ?? "";
    const wanted = line.trimEnd();
    if (g.trimEnd() === wanted) continue;
    const printed = asPrinted(g.trimEnd());
    if (printed === wanted) respaced.push(`\`${wanted}\``);
    else if (commasForSpaces(printed, wanted)) spaced.push(`\`${wanted}\``);
    else return { right: false };
  }
  const notes = [
    ...(spaced.length > 0
      ? [`Python prints these with spaces between them: ${spaced.join(", ")}.`]
      : []),
    ...(respaced.length > 0 ? [`Python prints it as ${respaced.join(", ")}.`] : []),
  ];
  return { right: true, note: notes.join(" ") };
}

/**
 * The exception a typed answer names, in lower case and without spaces: "ValueError: bad",
 * "a value error", "raises ValueError on line 4" and "builtins.ValueError" all name valueerror.
 */
function typedException(typed: string): string {
  const name = typed
    .trim()
    .replace(/^(?:(?:it|raises|raised|a|an|the)\s+)+/i, "")
    .split(/[:,;(\d]|\s(?:on|at|in|line|when|because)\b/i)[0]
    ?.replace(/\s+exception\s*$/i, "")
    .replace(/[\s.]+$/, "");
  return (name?.split(".").at(-1) ?? "").replace(/[\s_]+/g, "").toLowerCase();
}

/** Exception names as a player types them, against the recorded name. No two builtin
 * exceptions differ only in case or spacing. */
function sameException(typed: string | null, expected: string): boolean {
  return (
    typed !== null &&
    typedException(typed) !== "" &&
    typedException(typed) === expected.toLowerCase()
  );
}

/** The line number a typed exception answer gives: "IndexError on line 4" gives 4. */
function typedLine(typed: string): number | null {
  const found = /\b(\d+)\b/.exec(typed);
  return found?.[1] ? Number(found[1]) : null;
}

/** A run's outcome against a recorded one, as the checker compares them. */
export function outcomeMatches(
  got: { stdout: string; exception: string | null },
  expected: Outcome | OutcomeAnswer,
): boolean {
  if (!stdoutEqual(got.stdout, expected.stdout)) return false;
  return expected.kind === "prints" ? got.exception === null : got.exception === expected.exception;
}

/** A predicted outcome against the recorded one: typedOutput's output, and the exception
 * named as a player types it. */
function typedOutcome(
  given: OutcomeAnswer | null,
  expected: Outcome,
): { right: boolean; note?: string } {
  if (given === null || given.kind !== expected.kind) return { right: false };
  if (given.kind === "raises" && expected.kind === "raises") {
    if (!sameException(given.exception, expected.exception)) return { right: false };
  }
  return typedOutput(given.stdout, expected.stdout);
}

/** A typed count as the values job reads it: "3x" is 3, and "never" and "none" are 0, which
 * they are not where the value itself could be None. */
function typedCount(typed: string): string {
  const count = typed.trim().replace(/\s*x?\.?$/i, "");
  return /^(?:never|none)$/i.test(count) ? "0" : count;
}

function describeOutcome(o: Outcome): string {
  const printed = o.stdout === "" ? "prints nothing" : `prints ${JSON.stringify(o.stdout)}`;
  return o.kind === "raises" ? `${printed} and raises ${o.exception}` : printed;
}

// ---------------------------------------------------------------------------------------------
// Running programs

interface RunReply {
  stdout: string;
  stdoutTruncated: boolean;
  stderr: string;
  exception: PlayerError | null;
}

/** A RunOutput from a run job's outcome. */
function runOutput(outcome: JobOutcome): RunOutput {
  const durationMs = outcome.ms;
  const empty = { stdout: "", stdoutTruncated: false, stderr: "", error: null, durationMs };
  if (outcome.status === "timeout") {
    // What the program printed before the interrupt, when Python stopped for it.
    const partial = outcome.partial as Partial<RunReply> | null;
    return {
      ...empty,
      stdout: typeof partial?.stdout === "string" ? partial.stdout : "",
      stdoutTruncated: partial?.stdoutTruncated === true,
      stderr: typeof partial?.stderr === "string" ? partial.stderr : "",
      timedOut: true,
      crashed: null,
    };
  }
  if (outcome.status === "cancelled") return { ...empty, timedOut: false, crashed: null };
  if (outcome.status !== "done") return { ...empty, timedOut: false, crashed: outcome.message };
  const r = outcome.result as RunReply;
  return {
    stdout: r.stdout,
    stdoutTruncated: r.stdoutTruncated,
    stderr: r.stderr,
    error: r.exception,
    timedOut: false,
    crashed: null,
    durationMs,
  };
}

/** Runs one of a program's files as __main__, main.py by default, and reports what it did. */
export async function runProgram(
  run: RunJob,
  program: PyFile[],
  timeoutMs = RUN_MS,
  entry = "main.py",
) {
  return runOutput(await run({ kind: "run", files: program, entry }, timeoutMs));
}

/** A program with one line replaced, as the checker applies a follow-up (see replaceLine).
 * Null when the edit names a file or line the program does not have. */
export function applyEdit(
  program: PyFile[],
  edit: { file?: string | undefined; line: number; replacement: string },
): PyFile[] | null {
  const path = edit.file ?? "main.py";
  const target = program.find((f) => f.path === path);
  if (!target) return null;
  const code = replaceLine(target.code, edit.line, edit.replacement);
  if (code === null) return null;
  return program.map((f) => (f === target ? { path: f.path, code } : f));
}

// ---------------------------------------------------------------------------------------------
// The judge

interface PendingJudge {
  part: JudgePart;
  recorded?: string | undefined;
}

/** The judge's answer, or "timeout" once `ms` pass; the judge is then aborted. */
async function judgeWithDeadline(
  judge: AnswerJudge,
  request: JudgeRequest,
  ms: number,
): Promise<JudgeVerdict[] | "timeout"> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<"timeout">((resolve) => {
    timer = setTimeout(() => {
      controller.abort();
      resolve("timeout");
    }, ms);
  });
  try {
    return await Promise.race([judge.judge(request, controller.signal), deadline]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * A verdict as a part. A partial answer marked against a list of points earns the share of the
 * points it covers, so nine of ten points is not scored like two.
 */
function verdictPart(p: PendingJudge, v: JudgeVerdict): PartResult {
  const points = p.part.modelAnswer === null ? p.part.looksFor.length : 0;
  const share =
    v.mark === "partial" && points > 0 && v.covered !== undefined
      ? Math.min(Math.max(v.covered / points, 0), 1)
      : undefined;
  return part(p.part.id, v.mark, { feedback: v.feedback, recorded: p.recorded, credit: share });
}

/** Marks judged parts in one request. Empty answers are wrong without asking, and an answer
 * judged before is not asked again. */
async function judgeParts(ctx: MarkContext, item: ContentItem, pending: PendingJudge[]) {
  const marked = new Map<string, PartResult>();
  const asked = pending.filter((p) => {
    if (p.part.answer.trim() === "") {
      marked.set(
        p.part.id,
        part(p.part.id, "wrong", { feedback: "No answer.", recorded: p.recorded }),
      );
      return false;
    }
    const known = ctx.verdicts.get(p.part);
    if (!known) return true;
    marked.set(p.part.id, verdictPart(p, known));
    return false;
  });
  if (asked.length > 0) {
    const unmarked = (feedback: string) => {
      // No recorded answer: the player could read it and send it back once the judge is up.
      for (const p of asked) marked.set(p.part.id, part(p.part.id, "unmarked", { feedback }));
    };
    if (!ctx.judge) unmarked("The judge is not available, so this answer is not marked yet.");
    else {
      try {
        const s = ctx.subconcept;
        const verdicts = await judgeWithDeadline(
          ctx.judge,
          {
            subconcept: { id: s.id, name: s.name, track: s.track, tier: s.tier },
            item: { title: item.title, prompt: item.prompt },
            parts: asked.map((p) => p.part),
          },
          ctx.judgeTimeoutMs,
        );
        if (verdicts === "timeout") {
          unmarked("The judge did not answer in time, so this answer is not marked yet.");
          return marked;
        }
        const byId = new Map(verdicts.map((v) => [v.id, v]));
        for (const p of asked) {
          const v = byId.get(p.part.id);
          if (v) ctx.verdicts.set(p.part, v);
          marked.set(
            p.part.id,
            v
              ? verdictPart(p, v)
              : part(p.part.id, "unmarked", { feedback: "The judge did not mark this answer." }),
          );
        }
      } catch (error) {
        const why = error instanceof Error ? error.message : String(error);
        unmarked(`${why.replace(/\.$/, "")}, so this answer is not marked yet.`);
      }
    }
  }
  return marked;
}

// ---------------------------------------------------------------------------------------------
// Each kind

type ItemOf<K extends ContentItem["kind"]> = Extract<ContentItem, { kind: K }>;
type AnswerOf<K extends Answer["kind"]> = Extract<Answer, { kind: K }>;

async function markTrace(
  ctx: MarkContext,
  item: ItemOf<"trace">,
  answer: AnswerOf<"trace">,
): Promise<Marked> {
  const parts: (PartResult | null)[] = item.checkpoints.map(() => null);
  const values: { index: number; typed: string; expected: string; accept: string[] }[] = [];
  const judged: PendingJudge[] = [];
  item.checkpoints.forEach((c, i) => {
    const id = `checkpoint-${i + 1}`;
    const typed = answer.checkpoints[i] ?? "";
    const check = c.check;
    // An empty output answer means "prints nothing", which can be right.
    if (typed.trim() === "" && check.kind !== "judged" && check.kind !== "stdout") {
      parts[i] = part(id, "wrong", { feedback: "No answer.", recorded: c.answer });
    } else if (check.kind === "stdout") {
      const output = typedOutput(typed, check.expected);
      parts[i] = part(id, output.right ? "right" : "wrong", {
        feedback: output.note,
        recorded: c.answer,
      });
    } else if (check.kind === "raises") {
      // The checkpoints that record a line all ask for it, and the box asks for both.
      const nameRight = sameException(typed, check.exception);
      const line = typedLine(typed);
      const lineRight = check.line === undefined || line === check.line;
      parts[i] = part(id, nameRight && lineRight ? "right" : "wrong", {
        feedback:
          !nameRight || lineRight
            ? undefined
            : line === null
              ? "Give the line too."
              : "Right exception, wrong line.",
        recorded: c.answer,
      });
    } else if (check.kind === "value") {
      values.push({ index: i, typed, expected: check.expected, accept: check.accept ?? [] });
    } else if (check.kind === "runs") {
      values.push({
        index: i,
        typed: typedCount(typed),
        expected: String(check.expected),
        accept: [],
      });
    } else {
      judged.push({
        part: { id, question: c.question, modelAnswer: c.answer, looksFor: [], answer: typed },
        recorded: c.answer,
      });
    }
  });
  if (values.length > 0) {
    const outcome = await ctx.pool.session("content", (run) =>
      run(
        {
          kind: "values",
          items: values.map(({ typed, expected, accept }) => ({ typed, expected, accept })),
        },
        VALUES_MS,
      ),
    );
    const results =
      outcome.status === "done"
        ? (outcome.result as { results: { ok: boolean; valid: boolean; message?: string }[] })
            .results
        : [];
    values.forEach((v, k) => {
      const c = item.checkpoints[v.index];
      const id = `checkpoint-${v.index + 1}`;
      const r = results[k];
      parts[v.index] = !r
        ? part(id, "unmarked", { feedback: "The engine could not compare this value." })
        : part(id, r.ok ? "right" : "wrong", {
            feedback: r.message ? `${r.message}.` : r.valid ? undefined : "Not a Python value.",
            recorded: c?.answer,
            recordedValue: v.expected,
          });
    });
  }
  const judgedMarks = await judgeParts(ctx, item, judged);
  return {
    parts: parts.map(
      (p, i) =>
        p ?? judgedMarks.get(`checkpoint-${i + 1}`) ?? part(`checkpoint-${i + 1}`, "unmarked"),
    ),
    reveal: { kind: "trace" },
  };
}

async function markPredict(
  ctx: MarkContext,
  item: ItemOf<"predict">,
  answer: AnswerOf<"predict">,
): Promise<Marked> {
  const program = files(item.program, "main.py");
  const given = answer.outcome;
  const outcome = typedOutcome(given, item.expected);
  const parts: PartResult[] = [
    part("outcome", outcome.right ? "right" : "wrong", {
      feedback: given === null ? "No prediction." : outcome.note,
      recorded: describeOutcome(item.expected),
    }),
  ];
  const runs: (RunOutput | null)[] = item.followUps.map(() => null);
  const edits: { index: number; edit: Extract<FollowUpAnswer, { kind: "edit" }> }[] = [];
  const followUpParts: PartResult[] = item.followUps.map((f, i) => {
    const id = `follow-up-${i + 1}`;
    const given = answer.followUps[i] ?? null;
    if (f.asks === "outcome") {
      const recorded = describeOutcome(f.expected);
      if (!given || given.kind === "edit") {
        const feedback = given ? "This asks what the changed program does." : "No prediction.";
        return part(id, "wrong", { feedback, recorded });
      }
      const predicted = typedOutcome(given, f.expected);
      return part(id, predicted.right ? "right" : "wrong", { feedback: predicted.note, recorded });
    }
    const recorded = `Line ${f.line}${f.file ? ` of ${f.file}` : ""}: ${f.replacement}`;
    if (given?.kind !== "edit" || given.replacement.trim() === "") {
      const feedback = given && given.kind !== "edit" ? "This asks for a change." : "No change.";
      return part(id, "wrong", { feedback, recorded });
    }
    // An edit changes a line, not the program.
    const allowed = editLines(f.replacement);
    if (given.replacement.replace(/\n+$/, "").split("\n").length > allowed) {
      return part(id, "wrong", {
        feedback: `Replace the line with at most ${allowed} lines.`,
        recorded,
      });
    }
    edits.push({ index: i, edit: given });
    return part(id, "unmarked", { recorded });
  });
  if (edits.length > 0) {
    await ctx.pool.session("player", async (run) => {
      for (const { index, edit } of edits) {
        const f = item.followUps[index];
        const marked = followUpParts[index];
        if (!f || !marked) continue;
        const edited = applyEdit(program, edit);
        if (!edited) {
          followUpParts[index] = {
            ...marked,
            mark: "wrong",
            feedback: "The program has no such line.",
          };
          continue;
        }
        const out = await runProgram(run, edited);
        runs[index] = out;
        const ok =
          !out.timedOut &&
          out.crashed === null &&
          !out.stdoutTruncated &&
          outcomeMatches({ stdout: out.stdout, exception: out.error?.type ?? null }, f.expected);
        followUpParts[index] = part(marked.id, ok ? "right" : "wrong", {
          feedback: ok ? undefined : `With your change the program ${describeRun(out)}.`,
          recorded: marked.recorded,
        });
      }
    });
  }
  parts.push(...followUpParts);
  return {
    parts,
    followUpRuns: runs,
    reveal: {
      kind: "predict",
      expected: item.expected,
      explanation: item.explanation,
      followUps: item.followUps.map((f) => ({
        asks: f.asks,
        file: f.file ?? "main.py",
        line: f.line,
        replacement: f.replacement,
        expected: f.expected,
      })),
    },
  };
}

function describeRun(out: RunOutput): string {
  if (out.timedOut) return "did not finish in time";
  if (out.crashed) return "crashed the Python runtime";
  const printed = out.stdout === "" ? "prints nothing" : `prints ${JSON.stringify(out.stdout)}`;
  return out.error ? `${printed} and raises ${out.error.type}` : printed;
}

/** What a test job reports: the call's encoded return value, or what it raised. */
type TestReply = { stdout: string; stdoutTruncated: boolean } & (
  | { outcome: "returned"; value: unknown }
  | { outcome: "foreign"; detail: string }
  | {
      outcome: "raised";
      error: PlayerError;
      /** `counts`: the expected exceptions this one satisfies (raised_as in harness.py). */
      exception: { name: string; counts: string[] };
    }
);

type MarkedTest = TestResult & { unmarked?: string };

/** One hidden test's result before comparison. Says nothing of the test's inputs. */
function testResult(index: number, test: HiddenTest, outcome: JobOutcome): MarkedTest {
  const base = { index, error: null, stdout: "", durationMs: outcome.ms };
  if (outcome.status === "timeout") {
    const partial = outcome.partial as Partial<TestReply> | null;
    return {
      ...base,
      stdout: typeof partial?.stdout === "string" ? partial.stdout : "",
      outcome: "timeout",
      detail: `Took longer than ${TEST_MS / 1000} seconds.`,
    };
  }
  if (outcome.status === "crashed" || outcome.status === "cancelled") {
    const message = outcome.status === "crashed" ? outcome.message : "cancelled";
    const detail = /call stack/i.test(message)
      ? "The Python runtime ran out of stack: the recursion goes too deep."
      : `The Python runtime stopped: ${message}`;
    return { ...base, outcome: "crashed", detail };
  }
  if (outcome.status === "harness") {
    return {
      ...base,
      outcome: "error",
      detail: "The engine failed on this test.",
      unmarked: outcome.message,
    };
  }
  const r = outcome.result as TestReply;
  const shown = { ...base, stdout: r.stdout };
  const expectsRaise = "raises" in test;
  if (r.outcome === "raised") {
    const e = r.exception;
    if (expectsRaise && e.counts.includes(test.raises)) {
      return { ...shown, error: r.error, outcome: "passed", detail: "Passed." };
    }
    return {
      ...shown,
      error: r.error,
      outcome: "error",
      detail: expectsRaise
        ? `Raised ${e.name}, which is not the exception expected.`
        : `Raised ${e.name}.`,
    };
  }
  if (r.outcome === "foreign") {
    return {
      ...shown,
      error: null,
      outcome: "wrong",
      detail: `Returned ${r.detail}; return plain values such as lists and numbers.`,
    };
  }
  if (expectsRaise) {
    return {
      ...shown,
      error: null,
      outcome: "no-exception",
      detail: "Returned a value where an exception was expected.",
    };
  }
  // Compared with the expected value later, in a content interpreter, which also writes the
  // returned value into the detail.
  return { ...shown, error: null, outcome: "wrong", detail: "Returned another value." };
}

/** Builtin names each reference solution defines, by source: they may be shadowed in tests. */
const keptNames = new Map<string, Promise<string[]>>();

function builtinsDefinedBy(pool: PythonPool, reference: Program): Promise<string[]> {
  if (typeof reference !== "string") return Promise.resolve([]);
  let found = keptNames.get(reference);
  if (!found) {
    found = pool
      .session("content", (run) => run({ kind: "names", source: reference }, VALUES_MS))
      .then((o) => (o.status === "done" ? (o.result as { names: string[] }).names : []));
    keptNames.set(reference, found);
  }
  return found;
}

/**
 * Runs a solution against every hidden test, as the checker does: a syntax error fails every
 * test, and a forbidden word fails the whole solution. The solution runs in a fresh interpreter
 * that is given each test's setup and call only; what the calls return is then compared with
 * the expected values in a content interpreter, so nothing the solution does can see or change
 * an expected value or the verdict.
 */
async function runTests(
  pool: PythonPool,
  item: ItemOf<"code">,
  program: Program,
): Promise<{ tests: MarkedTest[]; forbidden: string[]; syntaxError: PlayerError | null }> {
  const single = typeof item.reference === "string";
  const solution = files(program, "solution.py");
  // Resolve shadowed builtin names alongside booting/checking the player interpreter.
  const keepPromise = builtinsDefinedBy(pool, item.reference);
  keepPromise.catch(() => {});
  const returned: { index: number; value: unknown; expected: string }[] = [];
  const ran = await pool.session("player", async (run) => {
    const checked = await run(
      { kind: "check", files: solution, forbidden: item.forbidden },
      VALUES_MS,
    );
    // A check that does not finish fails closed: code the engine cannot read passes nothing.
    const check =
      checked.status === "done"
        ? (checked.result as { forbidden: string[]; syntaxError: PlayerError | null })
        : null;
    const unreadable: PlayerError | null = check
      ? check.syntaxError
      : {
          type: "CompileError",
          message:
            checked.status === "timeout"
              ? "The code took too long to compile."
              : "The code could not be compiled: it is nested too deeply or too large.",
          file: null,
          line: null,
          traceback: "",
        };
    const keep = unreadable ? [] : await keepPromise;
    const tests: MarkedTest[] = [];
    let used = 0;
    for (const [index, test] of item.tests.entries()) {
      const base = { index, error: null, stdout: "", durationMs: 0 };
      if (unreadable) {
        tests.push({
          ...base,
          outcome: "error",
          detail: "The code does not compile.",
          error: unreadable,
          ...(checked.status === "harness" ? { unmarked: checked.message } : {}),
        });
        continue;
      }
      if (used > SUBMISSION_BUDGET_MS || tests.some((t) => t.outcome === "timeout")) {
        tests.push({
          ...base,
          outcome: "skipped",
          detail: "Not run: an earlier test timed out or used up the time.",
        });
        continue;
      }
      const prepared = await run({ kind: "prepare", files: solution }, PREPARE_MS);
      if (prepared.status !== "done") {
        tests.push({
          ...base,
          outcome: "error",
          detail: "The engine failed on this test.",
          unmarked: prepared.status === "harness" ? prepared.message : prepared.status,
        });
        continue;
      }
      const outcome = await run(
        {
          kind: "test",
          single,
          keep,
          test: { ...(test.setup ? { setup: test.setup } : {}), call: test.call },
        },
        TEST_MS,
      );
      used += outcome.ms;
      const result = testResult(index, test, outcome);
      if (outcome.status === "done" && "expected" in test) {
        const reply = outcome.result as TestReply;
        if (reply.outcome === "returned") {
          returned.push({ index, value: reply.value, expected: test.expected });
        }
      }
      tests.push(result);
    }
    return { tests, forbidden: check?.forbidden ?? [], syntaxError: unreadable };
  });
  if (returned.length > 0) {
    const compared = await pool.session("content", (run) =>
      run(
        { kind: "compare", items: returned.map((r) => ({ got: r.value, expected: r.expected })) },
        VALUES_MS,
      ),
    );
    const reply =
      compared.status === "done" ? (compared.result as { same: boolean[]; shown: string[] }) : null;
    const same = reply?.same ?? null;
    returned.forEach((r, k) => {
      const t = ran.tests[r.index];
      if (!t) return;
      if (!same) {
        ran.tests[r.index] = {
          ...t,
          outcome: "error",
          detail: "The engine could not compare this test's result.",
          unmarked: compared.status,
        };
      } else if (same[k]) ran.tests[r.index] = { ...t, outcome: "passed", detail: "Passed." };
      else {
        const shown = reply?.shown[k];
        if (shown)
          ran.tests[r.index] = {
            ...t,
            detail: `Returned ${shown}, not the expected value.`,
            returned: shown,
          };
      }
    });
  }
  return ran;
}

async function markCode(
  ctx: MarkContext,
  item: ItemOf<"code">,
  answer: AnswerOf<"code">,
): Promise<Marked> {
  const single = typeof item.reference === "string";
  if (single !== (typeof answer.program === "string")) {
    throw new Error(
      single ? "This task takes one file of code" : "This task takes a list of files",
    );
  }
  const { tests, forbidden, syntaxError } = await runTests(ctx.pool, item, answer.program);
  const banned = forbidden.length > 0 ? forbiddenMessage(forbidden) : null;
  const parts = tests.map((t) => {
    const id = `test-${t.index + 1}`;
    if (t.unmarked) return part(id, "unmarked", { feedback: t.detail });
    if (banned) return part(id, "wrong", { feedback: banned });
    return part(id, t.outcome === "passed" ? "right" : "wrong", { feedback: t.detail });
  });
  return {
    parts,
    code: { tests: tests.map(({ unmarked: _, ...t }) => t), forbidden, syntaxError },
    reveal: { kind: "code", reference: item.reference },
  };
}

/**
 * Words that decide nothing on their own: "is a kind of" is decided by "kind", and "O(log n)"
 * by "log n".
 */
const STOP_WORDS = new Set(
  "a an the of to in on is it and or be with for by as at from that this its are was o".split(" "),
);

/** A word without a plural ending, so "duplicates" names "duplicate" and "crashes" "crash". */
function stem(word: string): string {
  if (word.length <= 3 || /(?:ss|us|is)$/.test(word)) return word;
  if (word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (/(?:s|x|z|ch|sh)es$/.test(word)) return word.slice(0, -2);
  return word.endsWith("s") ? word.slice(0, -1) : word;
}

/**
 * The words that count in a text, with letters and digits apart ("200ms" is "200 ms") and
 * "kth" as "k-th".
 */
function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/([a-z])(?=\d)|(\d)(?=[a-z])/g, "$1$2 ")
    .replace(/\b([kn])th\b/g, "$1 th")
    .split(/[^a-z0-9]+/)
    .filter((t) => t !== "" && !STOP_WORDS.has(t))
    .map(stem);
}

/** Words beyond the deciding phrases an answer may carry, such as "it says ... so". */
const EXTRA_WORDS = 3;
/** Words that repeat at least this share of a statement paste it back rather than name its clue. */
const PASTED_SHARE = 0.8;

/**
 * What can be said of the player's deciding words without the judge. "right": they hold every word
 * of a recorded phrase and at most EXTRA_WORDS that are in none. "pasted": they repeat nearly the
 * whole statement, so they name nothing. Null: another wording or another clue, for the judge.
 */
function wordsMatch(
  words: string,
  statement: string,
  phrases: readonly string[],
): "right" | "pasted" | null {
  const typed = tokens(words);
  const have = new Set(typed);
  const deciding = new Set(phrases.flatMap(tokens));
  const named = phrases.some((p) => {
    const need = tokens(p);
    return need.length > 0 && need.every((t) => have.has(t));
  });
  if (named && typed.filter((t) => !deciding.has(t)).length <= EXTRA_WORDS) return "right";
  const all = [...new Set(tokens(statement))];
  const pasted = all.filter((t) => have.has(t)).length >= PASTED_SHARE * all.length;
  return pasted ? "pasted" : null;
}

/** How the judge marks deciding words: any clue that points to the answer will do. */
const WORDS_NOTES = [
  "Right when the player names any words, fact or clue in the statement that points to this answer, quoted or in their own words, even when the recorded answer names others. One clue is enough: never partial for leaving out the reasoning or another clue.",
  "Wrong when what they name does not point to this answer, or only repeats the answer's name.",
];

async function markTrigger(
  ctx: MarkContext,
  item: ItemOf<"trigger">,
  answer: AnswerOf<"trigger">,
): Promise<Marked> {
  const words = asksForWords(item.prompt);
  const parts: (PartResult | null)[] = [];
  const judged: PendingJudge[] = [];
  item.statements.forEach((st, i) => {
    const given = answer.statements[i];
    parts.push(
      part(
        `statement-${i + 1}.choice`,
        given && [st.answer, ...(st.accept ?? [])].includes(given.choice) ? "right" : "wrong",
        { recorded: st.answer },
      ),
    );
    if (!words) return;
    const id = `statement-${i + 1}.words`;
    const typed = given?.words ?? "";
    const known = wordsMatch(typed, st.text, decidingPhrases(st));
    if (typed.trim() === "")
      parts.push(part(id, "wrong", { feedback: "No answer.", recorded: st.why }));
    else if (known) {
      parts.push(
        part(id, known === "right" ? "right" : "wrong", {
          feedback: known === "pasted" ? "Name only the words that decide it." : undefined,
          recorded: st.why,
        }),
      );
    } else {
      parts.push(null);
      judged.push({
        part: {
          id,
          question: `${st.text}\nWhich words in the statement decide that it needs: ${st.answer}?`,
          modelAnswer: st.why,
          looksFor: WORDS_NOTES,
          answer: typed,
        },
        recorded: st.why,
      });
    }
  });
  const judgedMarks = await judgeParts(ctx, item, judged);
  let k = 0;
  return {
    parts: parts.map((p) => {
      if (p) return p;
      const id = judged[k++]?.part.id ?? "";
      return judgedMarks.get(id) ?? part(id, "unmarked");
    }),
    reveal: {
      kind: "trigger",
      statements: item.statements.map((st) => ({ answer: st.answer, why: st.why })),
    },
  };
}

/**
 * What the judge needs to mark one cell of a row as part of it: the player's other cells, so that
 * a reason is marked for the choice it explains. The cells are quoted because they are player text.
 */
function otherCells(
  table: ItemOf<"table">["table"],
  r: number,
  columnId: string,
  given: Record<string, string>,
): string[] {
  const others = table.columns.filter((c) => c.id !== columnId);
  if (others.length === 0) return [];
  const row = table.rows[r];
  const lines = others.map((c) => {
    const accepted = [row?.cells[c.id] ?? "", ...(row?.accept[c.id] ?? [])].join(" | ");
    return `- ${c.label}: ${JSON.stringify(given[c.id] ?? "")}${c.marking === "choice" ? ` (accepted: ${accepted})` : ""}`;
  });
  return [
    "The player's other cells in this row, marked separately:",
    ...lines,
    ...(others.some((c) => c.marking === "choice")
      ? ["If the player's choice is an accepted one, mark the reason for that choice."]
      : []),
  ];
}

async function markTable(
  ctx: MarkContext,
  item: ItemOf<"table">,
  answer: AnswerOf<"table">,
): Promise<Marked> {
  const parts: (PartResult | null)[] = [];
  const judged: PendingJudge[] = [];
  const { table } = item;
  table.rows.forEach((row, r) => {
    for (const column of table.columns) {
      const id = `row-${r + 1}.${column.id}`;
      const cell = row.cells[column.id] ?? "";
      const typed = answer.rows[r]?.[column.id] ?? "";
      const accepted = [cell, ...(row.accept[column.id] ?? [])];
      if (column.marking === "judged") {
        parts.push(null);
        judged.push({
          part: {
            id,
            question: [
              ...item.prompt,
              `${table.promptLabel}: ${row.prompt}`,
              `${column.label}?`,
              ...otherCells(table, r, column.id, answer.rows[r] ?? {}),
            ].join("\n"),
            modelAnswer: cell,
            looksFor: item.markingNotes,
            answer: typed,
          },
          recorded: cell,
        });
      } else if (typed.trim() === "") {
        parts.push(part(id, "wrong", { feedback: "No answer.", recorded: cell }));
      } else if (column.marking === "exact") {
        const right = exactMatch(typed, accepted, {
          label: column.label,
          row: row.prompt,
          rowLabel: table.promptLabel,
          drill: item.prompt,
        });
        parts.push(part(id, right ? "right" : "wrong", { recorded: cell }));
      } else {
        parts.push(part(id, accepted.includes(typed) ? "right" : "wrong", { recorded: cell }));
      }
    }
  });
  const judgedMarks = await judgeParts(ctx, item, judged);
  let k = 0;
  return {
    parts: parts.map((p) => {
      if (p) return p;
      const id = judged[k++]?.part.id ?? "";
      return judgedMarks.get(id) ?? part(id, "unmarked");
    }),
    reveal: { kind: "table", markingNotes: item.markingNotes },
  };
}

/**
 * Units a number in an exact cell may carry when the column's label, the row or else the drill's
 * prompt names the same unit, in any of its spellings: "75 s" or "75 seconds" in "TTL left (s)",
 * "600 MB" where the row asks for MB. A unit nobody named, such as "600 GB", makes it wrong.
 */
const UNIT_SPELLINGS = [
  "s sec secs second seconds",
  "ms millisecond milliseconds",
  "min mins minute minutes",
  "h hr hrs hour hours",
  "day days",
  "b byte bytes",
  "kb kilobyte kilobytes",
  "mb megabyte megabytes",
  "gb gigabyte gigabytes",
  "tb terabyte terabytes",
].map((g) => g.split(" "));
const ALL_UNITS = new Set(UNIT_SPELLINGS.flat());

/** Units that need no naming: a percentage or a multiple. */
const FREE_UNITS = new Set(["%", "percent", "x", "times"]);

/** Words that scale the number before them: "60k" is 60000. */
const SCALE: Record<string, number> = {
  k: 1e3,
  thousand: 1e3,
  m: 1e6,
  million: 1e6,
  billion: 1e9,
  bn: 1e9,
};

const NUMBER_WORDS = "zero one two three four five six seven eight nine ten".split(" ");

/** Words that leave a number open, so it is not an answer yet: "about 6", "not 6", "5 or 6". */
const HEDGES = new Set(
  "not no or about around roughly approximately approx almost nearly maybe ~ ≈ < > ≤ ≥".split(" "),
);
/** Words that make another number of the one beside them, unless the row uses them itself. */
const COMPARISONS = new Set(
  "over under above below than less more fewer least most up to minus".split(" "),
);

/** Ways of writing "no value", equal where the recorded cell is one of them. */
const NO_VALUE = new Set([
  "none",
  "nothing",
  "nobody",
  "null",
  "n/a",
  "na",
  "-",
  "--",
  "gone",
  "not set",
  "not set yet",
  "not read",
  "not read yet",
  "not sent",
  "not sent yet",
  "unset",
  "undefined",
  "absent",
  "empty",
  "no value",
  "no key",
  "none yet",
  "not used",
  "unused",
]);

const NUMBER = /^-?\d+(?:\.\d+)?$/;

/**
 * A cell's words in one form: case, brackets, quotes and thousands separators dropped, the
 * separators of a list (commas, arrows, "and", "then") as spaces, letters and digits apart
 * ("ACK3" is "ack 3"), and every number written one way ("2.50", "1.5k", "three").
 */
function cellWords(answer: string): string[] {
  const words = normaliseExact(answer.replace(/[`"'()[\]{}]/g, " "))
    .replace(/(\d) (?=\d{3}(?!\d))/g, "$1")
    .replace(/\/ ?(?=(?:s|secs?|seconds?|min|minutes?|h|hours?|days?)\b)/g, " per ")
    .replace(/\b[rq]ps\b/g, " per second")
    .replace(/->|=>|→|[,;:&]|\b(?:and|then)\b|(?<=[a-z] ?)>(?= ?[a-z])/g, " ")
    .replace(/([~≈<>≤≥])/g, " $1 ")
    .replace(/(^|[^\d.])\.(?=\d)/g, "$10.")
    .replace(/([a-z%])(?=\d)|(\d)(?=[a-z%])/g, "$1$2 ")
    .split(/\s+/)
    .filter((w) => w !== "");
  const out: string[] = [];
  for (const w of words) {
    const last = out.at(-1);
    const scale = SCALE[w];
    const spelled = last === "no" ? -1 : NUMBER_WORDS.indexOf(w);
    if (scale !== undefined && last !== undefined && NUMBER.test(last)) {
      out[out.length - 1] = String(Math.round(Number(last) * scale * 1e6) / 1e6);
    } else out.push(spelled >= 0 ? String(spelled) : NUMBER.test(w) ? String(Number(w)) : w);
  }
  return out;
}

/** What the screen says around an exact cell, which its answer need not repeat. */
interface CellContext {
  /** The column's label. */
  label: string;
  /** The row's prompt. */
  row: string;
  /** The label of the first column, which names what the rows are. */
  rowLabel: string;
  /** The drill's prompt, for a unit neither the label nor the row names. */
  drill: readonly string[];
}

/** The words of a text a player reads, without its punctuation. */
function textWords(text: string): string[] {
  return cellWords(text.replace(/[.?!](?=\s|$)/g, " "));
}

/** Every spelling of the units a text names. A lone "B" or "S" in a row is a name, not a unit. */
function unitsNamed(words: readonly string[], letters: boolean): string[][] {
  return UNIT_SPELLINGS.filter((g) =>
    g.some((u) => words.includes(u) && (letters || u.length > 1)),
  );
}

/**
 * An exact cell against its recorded answers. Words must be the recorded ones in the same order.
 * Beyond how cellWords writes them, an answer may leave out or repeat what the screen already
 * says, and:
 * - for a number, carry its unit when the screen names it, the working before "=", and up to two
 *   plain words such as the thing counted, but no hedge, second number or other unit;
 * - for a status code, carry "HTTP" and its reason phrase;
 * - for Yes or No, go on after a comma;
 * - for no value, be any way of writing that.
 */
function exactMatch(typed: string, accepted: readonly string[], cell: CellContext): boolean {
  const label = textWords(cell.label);
  const row = textWords(cell.row);
  const own = [...unitsNamed(label, true), ...unitsNamed(row, false)];
  const drill = unitsNamed(textWords(cell.drill.join(" ")), false);
  const units = new Set((own.length > 0 || drill.length !== 1 ? own : drill).flat());
  const rate = /\b(?:a|per|each|every) (?:second|minute|hour|day)\b|\/ ?s\b/i.test(
    `${cell.label} ${cell.row}`,
  );
  const bare = (words: readonly string[]) =>
    words.filter((w) => !FREE_UNITS.has(w) && !units.has(w) && !label.includes(w));

  /** The one number an answer commits to, or null. */
  const number = (answer: string): number | null => {
    const words = cellWords(answer.slice(answer.lastIndexOf("=") + 1));
    if (words.some((w) => HEDGES.has(w)) || (words.includes("per") && !rate)) return null;
    const left = bare(words).filter((w) => NUMBER.test(w) || !row.includes(w) || ALL_UNITS.has(w));
    const numbers = left.filter((w) => NUMBER.test(w));
    const others = left.filter((w) => !NUMBER.test(w) && w !== "per");
    const plain = others.every(
      (w) => /^[a-z]+$/.test(w) && !ALL_UNITS.has(w) && !COMPARISONS.has(w) && !(w in SCALE),
    );
    return numbers.length === 1 && others.length <= 2 && plain ? Number(numbers[0]) : null;
  };
  const noValue = (answer: string) => {
    const words = cellWords(answer);
    return [words, bare(words)].some(
      (w) => NO_VALUE.has(w.join(" ")) || /^no [a-z]+$/.test(w.join(" ")),
    );
  };
  const FILLER = new Set(["the", "only", "just"]);
  const text = (words: readonly string[]) => words.filter((w) => !FILLER.has(w)).join(" ");

  return accepted.some((a) => {
    const want = cellWords(a);
    const got = cellWords(typed);
    if (text(want) !== "" && text(want) === text(got)) return true;
    const yesNo = /^(?:(yes|y|true)|no|n|false)\s*(?:[,.;:(]|$)/i.exec(typed.trim());
    if (/^(?:yes|no)$/i.test(a)) return yesNo !== null && (yesNo[1] ? "yes" : "no") === want[0];
    if (noValue(a)) return noValue(typed) || got.join(" ") === "no";
    const bareWant = bare(want);
    if (bareWant.length === 1 && NUMBER.test(bareWant[0] ?? "")) {
      const status = /\bstatus\b/i.test(cell.label)
        ? /^\s*(?:http\s+)?(\d{3})(?:\s+[a-z' -]+)?\s*$/i.exec(typed)?.[1]
        : undefined;
      return (status ? Number(status) : number(typed)) === Number(bareWant[0]);
    }
    if (text(bareWant) !== "" && text(bareWant) === text(bare(got))) return true;
    // "task C" for C, where the row or its label says task.
    const said = new Set([...row, ...textWords(cell.rowLabel)].filter((w) => w.length > 1));
    return /^[a-z]$/.test(want.join(" ")) && got.filter((w) => !said.has(w)).join(" ") === want[0];
  });
}

function markMultipleChoice(
  item: ItemOf<"multipleChoice">,
  answer: AnswerOf<"multipleChoice">,
): Marked {
  const options = item.question.options;
  const correct = options.find((o) => o.correct)?.text ?? "";
  const chosen = options.find((o) => o.text === answer.option);
  return {
    parts: [
      part("choice", chosen?.correct ? "right" : "wrong", {
        feedback: chosen
          ? undefined
          : answer.option === ""
            ? "No answer."
            : "Not one of the options.",
        recorded: correct,
      }),
    ],
    reveal: {
      kind: "multipleChoice",
      correct,
      wrongIdea: chosen && !chosen.correct ? chosen.wrongIdea : null,
    },
  };
}

async function markForm(
  ctx: MarkContext,
  item: ItemOf<"form">,
  answer: AnswerOf<"form">,
): Promise<Marked> {
  const filled = item.form.fields
    .map((f) => ({ label: f.label, asks: f.asks, text: (answer.fields[f.id] ?? "").trim() }))
    .filter((f) => f.text !== "");
  const judged = await judgeParts(ctx, item, [
    {
      part: {
        id: "response",
        question: [
          ...item.prompt,
          "Fields:",
          ...item.form.fields.map((f) => `- ${f.label}: ${f.asks}`),
        ].join("\n"),
        modelAnswer: null,
        looksFor: item.looksFor,
        answer: filled.map((f) => `${f.label}:\n${f.text}`).join("\n\n"),
      },
    },
  ]);
  return {
    parts: [judged.get("response") ?? part("response", "unmarked")],
    reveal: {
      kind: "form",
      judgeLooksFor: item.looksFor,
      link: item.link,
    },
  };
}

async function markWritten(
  ctx: MarkContext,
  item: ItemOf<"written">,
  answer: AnswerOf<"written">,
): Promise<Marked> {
  const judged = await judgeParts(ctx, item, [
    {
      part: {
        id: "response",
        question: item.prompt.join("\n"),
        modelAnswer: null,
        looksFor: item.looksFor,
        answer: answer.text,
      },
    },
  ]);
  return {
    parts: [judged.get("response") ?? part("response", "unmarked")],
    reveal: { kind: "written", judgeLooksFor: item.looksFor },
  };
}

/** The answer shape each item kind takes. */
const ANSWER_KIND: Record<ContentItem["kind"], Answer["kind"]> = {
  trace: "trace",
  predict: "predict",
  code: "code",
  trigger: "trigger",
  table: "table",
  multipleChoice: "multipleChoice",
  form: "form",
  written: "written",
};

/**
 * What a result may show when a judged part could not be marked: nothing the judge would have
 * marked against, so the player cannot read it now and send it back once the judge is up.
 * Unmarked parts carry no recorded answer (judgeParts), and the reveal drops what a full answer
 * covers, the marking notes and the deciding words' explanations.
 */
function withholdUnmarked(marked: Marked): Marked {
  const unmarked = new Set(marked.parts.filter((p) => p.mark === "unmarked").map((p) => p.id));
  if (unmarked.size === 0) return marked;
  const { reveal } = marked;
  switch (reveal.kind) {
    case "form":
    case "written":
      return { ...marked, reveal: { ...reveal, judgeLooksFor: [] } };
    case "table":
      return { ...marked, reveal: { ...reveal, markingNotes: [] } };
    case "trigger":
      return {
        ...marked,
        reveal: {
          ...reveal,
          statements: reveal.statements.map((st, i) =>
            unmarked.has(`statement-${i + 1}.words`) ? { ...st, why: "" } : st,
          ),
        },
      };
    default:
      return marked;
  }
}

export async function markItem(
  ctx: MarkContext,
  item: ContentItem,
  answer: Answer,
): Promise<Marked> {
  return withholdUnmarked(await markKind(ctx, item, answer));
}

async function markKind(ctx: MarkContext, item: ContentItem, answer: Answer): Promise<Marked> {
  if (ANSWER_KIND[item.kind] !== answer.kind) {
    throw new Error(`This item takes a ${ANSWER_KIND[item.kind]} answer, not ${answer.kind}`);
  }
  if (item.kind === "trace" && answer.kind === "trace") return markTrace(ctx, item, answer);
  if (item.kind === "predict" && answer.kind === "predict") return markPredict(ctx, item, answer);
  if (item.kind === "code" && answer.kind === "code") return markCode(ctx, item, answer);
  if (item.kind === "trigger" && answer.kind === "trigger") return markTrigger(ctx, item, answer);
  if (item.kind === "table" && answer.kind === "table") return markTable(ctx, item, answer);
  if (item.kind === "multipleChoice" && answer.kind === "multipleChoice") {
    return markMultipleChoice(item, answer);
  }
  if (item.kind === "form" && answer.kind === "form") return markForm(ctx, item, answer);
  if (item.kind === "written" && answer.kind === "written") return markWritten(ctx, item, answer);
  throw new Error(`No marker for ${item.kind}`);
}
