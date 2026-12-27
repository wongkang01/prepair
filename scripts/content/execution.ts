// The checks that run code: predict outcomes, trace checkpoints, hidden tests against reference
// and wrong solutions, visualisation steps replayed against a real run of each preset, and the
// arithmetic behind system design answers.
import { forbiddenMessage } from "../../src/content/forbidden";
import type { DsaSubconcept, Outcome, Program, SdSubconcept } from "../../src/content/schema";
import {
  evaluate,
  type Probe,
  type PyFile,
  type RunResult,
  run,
  SEEDS,
  steps,
  tests,
} from "./python";
import { compareView, same, show } from "./views";

export interface Failure {
  field: string;
  message: string;
}

type Drill = DsaSubconcept["drills"][number];
type Exercise = DsaSubconcept["exercises"][number];
type TraceBody = Extract<Drill, { type: "trace" }>;
type PredictBody = Extract<Drill, { type: "predict" }>;
type CodeBody = Extract<Drill, { type: "implement" | "scenario" }>;

function files(program: Program, single: string): PyFile[] {
  return typeof program === "string" ? [{ path: single, code: program }] : program;
}

function stdoutEqual(a: string, b: string): boolean {
  return a.replace(/\n$/, "") === b.replace(/\n$/, "");
}

function describeRun(result: RunResult): string {
  const printed = result.stdout === "" ? "prints nothing" : `prints ${show(result.stdout)}`;
  const e = result.exception;
  return e ? `${printed} and raises ${e.type}: ${e.message}` : printed;
}

function outcomeMatches(result: RunResult, expected: Outcome): boolean {
  if (!stdoutEqual(result.stdout, expected.stdout)) return false;
  return expected.kind === "prints"
    ? result.exception === null
    : result.exception?.type === expected.exception;
}

const UNSTABLE =
  "the result changes from one run to the next (set order, string hashing or object addresses); make it the same every run";

/**
 * Runs a job once per seed of string hashing and returns the first result, or null after
 * reporting that the results differ, so nothing passes or fails because of set order.
 */
async function seeded<T>(
  work: (seed: number) => Promise<T>,
  key: (result: T) => unknown,
  field: string,
  fail: (f: Failure) => void,
): Promise<T | null> {
  const [first, ...rest] = await Promise.all(SEEDS.map(work));
  if (first === undefined) return null;
  if (rest.some((r) => show(key(r)) !== show(key(first)))) {
    fail({ field, message: UNSTABLE });
    return null;
  }
  return first;
}

/** Lines in a source string, not counting the empty one after its final newline. */
function lineCount(code: string): number {
  return code.replace(/\n$/, "").split("\n").length;
}

/** Runs a program under each seed, so output that depends on string hashing is caught. */
async function runTwice(
  program: PyFile[],
  probes: Probe[],
  field: string,
  fail: (f: Failure) => void,
): Promise<RunResult | null> {
  if (program.length > 1 && !program.some((f) => f.path === "main.py")) {
    fail({ field, message: "a multi-file program needs a main.py" });
    return null;
  }
  try {
    const job = { kind: "run" as const, files: program, entry: "main.py", probes };
    return await seeded(
      (seed) => run(job, seed),
      (r) => [r.stdout, r.exception?.type, r.exception?.line, r.probes.map((p) => p.ok)],
      field,
      fail,
    );
  } catch (e) {
    fail({ field, message: e instanceof Error ? e.message : String(e) });
    return null;
  }
}

async function checkTrace(
  body: TraceBody | Extract<Exercise, { kind: "trace" }>,
  field: string,
  fail: (f: Failure) => void,
) {
  const program = files(body.program, "main.py");
  const probes: Probe[] = [];
  const probeOf = new Map<number, number>();
  let unknownFile = false;
  body.checkpoints.forEach((c, i) => {
    const check = c.check;
    const file = check.kind === "value" ? check.at?.file : "file" in check ? check.file : undefined;
    if (file !== undefined && !program.some((f) => f.path === file)) {
      unknownFile = true;
      fail({
        field: `${field}.checkpoints[${i}].check`,
        message: `the program has no file ${file}`,
      });
    }
    if (check.kind === "value") {
      probeOf.set(i, probes.length);
      probes.push({
        expr: check.expr,
        expected: check.expected,
        ...(check.at ? { at: check.at } : {}),
      });
    } else if (check.kind === "runs") {
      probeOf.set(i, probes.length);
      probes.push({
        expr: "None",
        expected: String(check.expected),
        at: {
          file: check.file,
          line: check.line,
          when: check.when,
          hit: "count",
          moment: "before",
        },
      });
    }
  });
  if (unknownFile) return;
  await checkAccepted(body, field, fail);
  const result = await runTwice(program, probes, `${field}.program`, fail);
  if (!result) return;
  let explainsException = false;
  body.checkpoints.forEach((c, i) => {
    const at = `${field}.checkpoints[${i}]`;
    const check = c.check;
    if (check.kind === "stdout" && !stdoutEqual(result.stdout, check.expected)) {
      fail({
        field: at,
        message: `the program ${describeRun(result)}, the checkpoint expects ${show(check.expected)}`,
      });
    } else if (check.kind === "raises") {
      explainsException = true;
      const e = result.exception;
      const where =
        (check.file ?? "main.py") === e?.file &&
        (check.line === undefined || check.line === e.line);
      if (e?.type !== check.exception || !where) {
        const got = e ? `${e.type} on line ${e.line} of ${e.file}` : "no exception";
        fail({ field: at, message: `the run ends with ${got}` });
      }
    } else if (check.kind === "value" || check.kind === "runs") {
      const probe = result.probes[probeOf.get(i) ?? -1];
      if (!probe) return;
      if ("message" in probe) fail({ field: at, message: probe.message });
      else if (!probe.ok) {
        fail({
          field: at,
          message:
            check.kind === "runs"
              ? `line ${check.line} runs ${probe.actual} times in the run, not ${check.expected}`
              : `${check.expr} is ${probe.actual} in the run, not ${check.expected}`,
        });
      }
    }
  });
  if (result.exception && !explainsException) {
    fail({
      field: `${field}.program`,
      message: `the program raises ${result.exception.type}: ${result.exception.message}`,
    });
  }
}

/**
 * Each `accept` entry of a value check is a Python value that differs from `expected` and from
 * the entries before it. Nothing in the run can confirm it, so that is all the checker can say.
 */
async function checkAccepted(
  body: TraceBody | Extract<Exercise, { kind: "trace" }>,
  field: string,
  fail: (f: Failure) => void,
) {
  const entries = body.checkpoints.flatMap((c, i) =>
    c.check.kind === "value" && c.check.accept
      ? c.check.accept.map((accepted, k) => ({
          at: `${field}.checkpoints[${i}].check.accept[${k}]`,
          accepted,
          expected: c.check.kind === "value" ? c.check.expected : "",
          checkpoint: i,
        }))
      : [],
  );
  // Each entry as a string of its repr: anything else is the error that evaluating it raised.
  const read = await evaluate(entries.map((e) => `repr(${e.accepted})`));
  const values = entries.filter((e, k) => {
    const error = !/^['"]/.test(read[k]?.repr ?? "");
    if (error)
      fail({ field: e.at, message: `${e.accepted} is not a Python value: ${read[k]?.repr}` });
    return !error;
  });
  const pairs = values.flatMap((e, k) => [
    { e, other: e.expected },
    ...values
      .slice(0, k)
      .flatMap((b) => (b.checkpoint === e.checkpoint ? [{ e, other: b.accepted }] : [])),
  ]);
  const same = await evaluate(
    pairs.map(({ e, other }) => `__import__("__main__").same_value((${e.accepted}), (${other}))`),
  );
  pairs.forEach(({ e, other }, k) => {
    if (same[k]?.repr === "True")
      fail({ field: e.at, message: `${e.accepted} is the same value as ${other}` });
  });
}

async function checkPredict(
  body: PredictBody | Extract<Exercise, { kind: "predict" }>,
  field: string,
  fail: (f: Failure) => void,
) {
  const program = files(body.program, "main.py");
  const result = await runTwice(program, [], `${field}.program`, fail);
  if (result && !outcomeMatches(result, body.expected)) {
    fail({ field: `${field}.expected`, message: `the program ${describeRun(result)}` });
  }
  await Promise.all(
    body.followUps.map(async (followUp, i) => {
      const at = `${field}.followUps[${i}]`;
      const path = followUp.file ?? "main.py";
      const target = program.find((f) => f.path === path);
      if (!target) return fail({ field: `${at}.file`, message: `no file ${path}` });
      if (followUp.line > lineCount(target.code)) {
        return fail({
          field: `${at}.line`,
          message: `${path} has ${lineCount(target.code)} lines`,
        });
      }
      const edited = program.map((f) => {
        if (f !== target) return f;
        const lines = f.code.split("\n");
        const old = lines[followUp.line - 1] ?? "";
        const indent = old.slice(0, old.length - old.trimStart().length);
        const added = followUp.replacement.split("\n").map((l) => indent + l);
        lines.splice(followUp.line - 1, 1, ...added);
        return { path: f.path, code: lines.join("\n") };
      });
      const changed = await runTwice(edited, [], at, fail);
      if (changed && !outcomeMatches(changed, followUp.expected)) {
        fail({
          field: `${at}.expected`,
          message: `with the change the program ${describeRun(changed)}`,
        });
      }
    }),
  );
}

async function checkCode(
  body: CodeBody | Extract<Exercise, { kind: "code" }>,
  field: string,
  fail: (f: Failure) => void,
) {
  const results = async (program: Program, at: string, stopAtFailure: boolean) => {
    try {
      const job = {
        kind: "tests" as const,
        files: files(program, "solution.py"),
        single: typeof program === "string",
        stopAtFailure,
        forbidden: body.forbidden,
        tests: body.tests,
      };
      return await seeded(
        (seed) => tests(job, seed),
        (r) => r.tests.map((t) => t.ok),
        at,
        fail,
      );
    } catch (e) {
      fail({ field: at, message: e instanceof Error ? e.message : String(e) });
      return null;
    }
  };
  const mustPass = async (program: Program, at: string) => {
    const got = await results(program, at, false);
    got?.tests.forEach((t, i) => {
      if (!t.ok)
        fail({
          field: at,
          message: `fails hidden test ${i + 1} (${body.tests[i]?.call}): ${t.detail}`,
        });
    });
    if (got && got.forbidden.length > 0) {
      fail({ field: at, message: forbiddenMessage(got.forbidden) });
    }
  };
  const mustFail = async (program: Program, at: string, what: string) => {
    const got = await results(program, at, true);
    if (got?.tests.every((t) => t.ok) && got.forbidden.length === 0) {
      fail({ field: at, message: `${what} passes every hidden test and uses nothing forbidden` });
    }
  };
  await Promise.all([
    mustPass(body.reference, `${field}.reference`),
    ...body.alsoAccepted.map((p, i) => mustPass(p, `${field}.alsoAccepted[${i}]`)),
    mustFail(body.starter, `${field}.starter`, "the starter"),
    ...body.wrong.map((w, i) => mustFail(w.code, `${field}.wrong[${i}]`, "this wrong solution")),
  ]);
}

async function checkVisualisation(s: DsaSubconcept, fail: (f: Failure) => void) {
  const viz = s.visualisation;
  await Promise.all(
    viz.presets.map(async (preset) => {
      const field = `visualisation.presets[${preset.id}]`;
      const program = viz.programs.find((x) => x.id === preset.program);
      if (!program) return;
      const job = {
        kind: "steps" as const,
        code: program.code,
        setup: preset.setup,
        call: preset.call,
        bind: program.bind,
        mode: preset.lines,
        want: preset.steps.map((st) => ({
          line: st.line,
          event: st.event,
          when: st.when,
          ...(st.ask ? { ask: st.ask.check } : {}),
          ...(st.result ? { result: { expr: st.result.expr } } : {}),
        })),
      };
      let result: Awaited<ReturnType<typeof steps>> | null;
      try {
        result = await seeded(
          (seed) => steps(job, seed),
          (r) => r,
          field,
          fail,
        );
      } catch (e) {
        return fail({ field, message: e instanceof Error ? e.message : String(e) });
      }
      if (!result) return;
      if (result.error) fail({ field: `${field}.steps`, message: result.error });
      if (result.exception && !preset.steps.some((st) => st.raises)) {
        fail({ field, message: `the run raises ${result.exception}` });
      }
      result.steps.forEach((real, j) => {
        const step = preset.steps[j];
        if (!step) return;
        const at = `${field}.steps[${j}]`;
        const report = (f: string, message: string) => fail({ field: f, message });
        const stack = real.stack.length > 1 ? real.stack : undefined;
        if (!same(step.stack, stack)) {
          report(
            `${at}.stack`,
            stack
              ? `the run's stack is ${show(stack)}`
              : "only one call is active, so leave stack out",
          );
        }
        if (step.returns !== undefined && !same(step.returns, real.returns)) {
          report(
            `${at}.returns`,
            "returns" in real
              ? `the call returns ${show(real.returns)}`
              : "the call does not return on this step",
          );
        }
        if (step.raises !== real.raises) {
          report(
            `${at}.raises`,
            real.raises ? `the line raises ${real.raises}` : "the line raises nothing",
          );
        }
        if (step.result && !same(step.result.value, real.result?.value)) {
          report(
            `${at}.result.value`,
            `${step.result.expr} is ${show(real.result?.value)} at this step`,
          );
        }
        if (step.ask && real.ask && !real.ask.ok) {
          report(
            `${at}.ask.check`,
            `${step.ask.check.expr} is ${real.ask.actual} at this step, not ${step.ask.check.expected}`,
          );
        }
        program.bind.forEach((binding, k) => {
          const state = step.views[k];
          if (state) compareView(binding, state, real.views[k], `${at}.views[${k}]`, report);
        });
      });
    }),
  );
}

/** Every execution check of a DSA subconcept. System design content has no code to run. */
export async function executionChecks(s: DsaSubconcept): Promise<Failure[]> {
  const failures: Failure[] = [];
  const fail = (f: Failure) => failures.push(f);
  const jobs: Promise<void>[] = [];
  for (const drill of s.drills) {
    const field = `drills[${drill.id}]`;
    if (drill.type === "trace") jobs.push(checkTrace(drill, field, fail));
    else if (drill.type === "predict") jobs.push(checkPredict(drill, field, fail));
    else if (drill.type === "implement" || drill.type === "scenario")
      jobs.push(checkCode(drill, field, fail));
  }
  for (const exercise of s.exercises) {
    const field = `exercises[${exercise.id}]`;
    if (exercise.kind === "trace") jobs.push(checkTrace(exercise, field, fail));
    else if (exercise.kind === "predict") jobs.push(checkPredict(exercise, field, fail));
    else if (exercise.kind === "code") jobs.push(checkCode(exercise, field, fail));
  }
  jobs.push(checkVisualisation(s, fail));
  await Promise.all(jobs);
  return failures;
}

const SCALE: Record<string, number> = { thousand: 1e3, million: 1e6, billion: 1e9, trillion: 1e12 };

/**
 * The numbers written in a cell: thousands commas do not count, and a scale word after a number
 * multiplies it, so "8 million" is 8,000,000. A minus sign counts only at the start or after a
 * space or an opening bracket, so "10-20 ms" is 10 and 20, and "non-200" is 200.
 */
function numbersIn(cell: string): number[] {
  return [
    ...cell.matchAll(
      /((?:(?<=^|[\s([])-)?\d[\d,]*(?:\.\d+)?)(?:\s+(thousand|million|billion|trillion)\b)?/gi,
    ),
  ].map((m) => {
    const scale = SCALE[m[2]?.toLowerCase() ?? ""] ?? 1;
    return Number((m[1] ?? "").replace(/,/g, "")) * scale;
  });
}

/** A lone HTTP status code in a column whose id or label says it holds status codes. */
function isStatusCode(cell: string, column: { id: string; label: string }): boolean {
  return /status|code/i.test(`${column.id} ${column.label}`) && /^[1-5]\d\d$/.test(cell.trim());
}

/**
 * Confirms the arithmetic behind system design answer cells, from each row's `calc`: every calc
 * must give a number the cell says, and every number in an `exact` cell must come from a calc,
 * unless it is a status code or appears in the row's prompt.
 */
export async function calcChecks(s: SdSubconcept): Promise<Failure[]> {
  const jobs: { field: string; expr: string; cell: string }[] = [];
  const exact: { field: string; cell: string; need: number[] }[] = [];
  for (const drill of s.drills) {
    if (drill.type === "trigger") continue;
    const key = drill.type === "implement" ? "answer" : "table";
    const table = drill.type === "implement" ? drill.answer : drill.table;
    table.rows.forEach((row, r) => {
      const field = `drills[${drill.id}].${key}.rows[${r}].calc`;
      for (const [column, calc] of Object.entries(row.calc)) {
        for (const expr of typeof calc === "string" ? [calc] : calc) {
          jobs.push({ field: `${field}.${column}`, expr, cell: row.cells[column] ?? "" });
        }
      }
      const given = numbersIn(row.prompt);
      for (const column of table.columns) {
        const cell = row.cells[column.id] ?? "";
        if (column.marking !== "exact" || isStatusCode(cell, column)) continue;
        const need = numbersIn(cell).filter((n) => !given.includes(n));
        if (need.length > 0) exact.push({ field: `${field}.${column.id}`, cell, need });
      }
    });
  }
  try {
    const results = await evaluate(jobs.map((j) => j.expr));
    const close = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
    // The numbers each cell's calcs give, by the cell's field.
    const values = new Map<string, number[]>();
    jobs.forEach((job, i) => {
      const v = results[i]?.value;
      if (typeof v === "number") values.set(job.field, [...(values.get(job.field) ?? []), v]);
    });
    const failures: Failure[] = jobs.flatMap((job, i) => {
      const got = results[i];
      if (!got || got.value === null) {
        return [
          { field: job.field, message: `${job.expr} is ${got?.repr ?? "missing"}, not a number` },
        ];
      }
      const value = got.value;
      return numbersIn(job.cell).some((n) => close(n, value))
        ? []
        : [
            {
              field: job.field,
              message: `${job.expr} is ${got.repr}, which the cell does not say`,
            },
          ];
    });
    for (const e of exact) {
      for (const n of e.need) {
        if (!(values.get(e.field) ?? []).some((v) => close(n, v))) {
          failures.push({
            field: e.field,
            message: `the exact cell ${show(e.cell)} says ${n}, which no calc gives; add the arithmetic behind it`,
          });
        }
      }
    }
    return failures;
  } catch (e) {
    return [{ field: "drills", message: e instanceof Error ? e.message : String(e) }];
  }
}
