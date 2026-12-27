// A subconcept's playable items in one shape, and the key-free view the renderer gets of each.
// DSA drills and exercises and system design drills and questions all come out as one of eight
// kinds: trace, predict, code, trigger, table, multipleChoice, form and written.
import { randomInt } from "node:crypto";
import type { z } from "zod";
import type {
  AnswerTableSchema,
  CheckpointSchema,
  FormSchema,
  MultipleChoiceSchema,
  Outcome,
  Program,
  Subconcept,
} from "../content/schema";
import type { HiddenTest } from "./protocol";
import type { CheckpointInput, FollowUpView, ItemRef, ItemView, SubconceptDrills } from "./types";

type Checkpoint = z.output<typeof CheckpointSchema>;
type AnswerTable = z.output<typeof AnswerTableSchema>;

interface Base {
  ref: ItemRef;
  title: string;
  prompt: string[];
}

/** One playable item with everything the content records about it, answers included. */
export type ContentItem =
  | (Base & { kind: "trace"; program: Program; checkpoints: Checkpoint[] })
  | (Base & {
      kind: "predict";
      program: Program;
      expected: Outcome;
      explanation: string[];
      followUps: {
        question: string;
        asks: FollowUpView["asks"];
        file?: string | undefined;
        line: number;
        replacement: string;
        expected: Outcome;
      }[];
    })
  | (Base & {
      kind: "code";
      /** A scenario drill: games use it like a trigger drill, not as their coding problem. */
      scenario: boolean;
      starter: Program;
      forbidden: string[];
      tests: HiddenTest[];
      reference: Program;
      alsoAccepted: Program[];
      wrong: { code: Program; why: string }[];
    })
  | (Base & {
      kind: "trigger";
      statements: {
        text: string;
        answer: string;
        accept?: string[] | undefined;
        subconcept: string;
        why: string;
      }[];
    })
  | (Base & {
      kind: "table";
      drill: "trace" | "predict" | "implement";
      table: AnswerTable;
      markingNotes: string[];
    })
  | (Base & { kind: "multipleChoice"; question: z.output<typeof MultipleChoiceSchema> })
  | (Base & {
      kind: "form";
      form: z.output<typeof FormSchema>;
      /** What the judge looks for. Shown after submission. */
      looksFor: string[];
      link: { title: string; url: string } | null;
    })
  | (Base & { kind: "written"; looksFor: string[] });

/**
 * What a predict follow-up asks for. Content writes both kinds in prose: "Line 4 becomes `break`.
 * What is printed now?" asks for an outcome, "Change one line so that it prints `3`." for an edit.
 * A question that asks "what ...?" or asks to "give the output" wants an outcome.
 */
function followUpAsks(question: string): FollowUpView["asks"] {
  return /\bwhat\b[^?]*\?|\bgive the (new )?output\b/i.test(question) ? "outcome" : "edit";
}

/**
 * How many lines a follow-up's edit may put in place of one: three more than the recorded change,
 * so that another way of writing it fits, but not another program.
 */
export function editLines(recorded: string): number {
  return recorded.split("\n").length + 3;
}

function withAsks<F extends { question: string }>(followUps: F[]) {
  return followUps.map((f) => ({ ...f, asks: followUpAsks(f.question) }));
}

/** A copy of `list` in random order. */
function shuffled<T>(list: readonly T[], nextInt: (max: number) => number = randomInt): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = nextInt(i + 1);
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/** Every item of the subconcept, in content order: drills, then exercises or questions. */
export function contentItems(s: Subconcept): ContentItem[] {
  const items: ContentItem[] = [];
  if (s.track === "dsa") {
    for (const d of s.drills) {
      const base = {
        ref: { section: "drills" as const, id: d.id },
        title: d.title,
        prompt: d.prompt,
      };
      if (d.type === "trace") items.push({ ...base, kind: "trace", ...d });
      else if (d.type === "predict") {
        items.push({ ...base, kind: "predict", ...d, followUps: withAsks(d.followUps) });
      } else if (d.type === "implement" || d.type === "scenario") {
        items.push({ ...base, kind: "code", scenario: d.type === "scenario", ...d });
      } else items.push({ ...base, kind: "trigger", statements: d.statements });
    }
    for (const e of s.exercises) {
      const base = {
        ref: { section: "exercises" as const, id: e.id },
        title: e.title,
        prompt: e.statement,
      };
      if (e.kind === "trace") items.push({ ...base, ...e, kind: "trace" });
      else if (e.kind === "predict") {
        items.push({ ...base, ...e, kind: "predict", followUps: withAsks(e.followUps) });
      } else if (e.kind === "code") items.push({ ...base, ...e, kind: "code", scenario: false });
      else items.push({ ...base, kind: "written", looksFor: e.judgeLooksFor });
    }
    return items;
  }
  for (const d of s.drills) {
    const base = {
      ref: { section: "drills" as const, id: d.id },
      title: d.title,
      prompt: d.prompt,
    };
    if (d.type === "trigger") items.push({ ...base, kind: "trigger", statements: d.statements });
    else {
      items.push({
        ...base,
        kind: "table",
        drill: d.type,
        table: d.type === "implement" ? d.answer : d.table,
        markingNotes: d.markingNotes,
      });
    }
  }
  const q = s.questions;
  const subskills = new Map(s.rubric.subskills.map((x) => [x.id, x]));
  for (const m of q.multipleChoice) {
    items.push({
      ref: { section: "multipleChoice", id: m.id },
      title: subskills.get(m.subskill)?.title ?? m.subskill,
      prompt: [m.question],
      kind: "multipleChoice",
      question: m,
    });
  }
  const forms = new Map(q.forms.map((f) => [f.id, f]));
  for (const x of q.structured) {
    const form = forms.get(x.form);
    if (!form) continue;
    items.push({
      ref: { section: "structured", id: x.id },
      title: x.id,
      prompt: [x.prompt],
      kind: "form",
      form,
      looksFor: x.judgeLooksFor,
      link: null,
    });
  }
  for (const x of q.design) {
    const form = forms.get(x.form);
    if (!form) continue;
    items.push({
      ref: { section: "design", id: x.id },
      title: x.id,
      prompt: [x.prompt],
      kind: "form",
      form,
      looksFor: x.judgeLooksFor,
      link: { title: x.link.title, url: x.link.url },
    });
  }
  return items;
}

export function findItem(s: Subconcept, ref: ItemRef): ContentItem | undefined {
  return contentItems(s).find((i) => i.ref.section === ref.section && i.ref.id === ref.id);
}

const INPUTS: Record<Checkpoint["check"]["kind"], CheckpointInput> = {
  stdout: "output",
  value: "value",
  runs: "count",
  raises: "exception",
  judged: "text",
};

/** How a checkpoint is answered: a raises check that records a line asks for the line too. */
function checkpointInput(c: Checkpoint): CheckpointInput {
  return c.check.kind === "raises" && c.check.line !== undefined
    ? "exception-line"
    : INPUTS[c.check.kind];
}

/** True when some part of the item goes to the judge (see mark.ts). */
export function isJudged(item: ContentItem): boolean {
  switch (item.kind) {
    case "trace":
      return item.checkpoints.some((c) => c.check.kind === "judged");
    case "trigger":
      return asksForWords(item.prompt);
    case "table":
      return item.table.columns.some((c) => c.marking === "judged");
    case "form":
    case "written":
      return true;
    default:
      return false;
  }
}

/**
 * The deciding words a trigger statement records, which are right without asking the judge: the
 * phrases its `why` quotes that appear in the statement itself, such as "seen before". Empty when
 * the why quotes none of the text.
 */
export function decidingPhrases(statement: { text: string; why: string }): string[] {
  const text = statement.text.toLowerCase();
  return [...statement.why.matchAll(/"([^"]+)"/g)]
    .map((m) => m[1] ?? "")
    .filter((p) => p !== "" && text.includes(p.toLowerCase()));
}

/** True when a trigger drill's prompt asks for the words that decided each statement. */
export function asksForWords(prompt: readonly string[]): boolean {
  return /\bwords\b/i.test(prompt.join(" "));
}

/** The answers a trigger drill offers, sorted so their order gives nothing away. */
export function triggerOptions(statements: readonly { answer: string }[]): string[] {
  return [...new Set(statements.map((st) => st.answer))].sort((a, b) => a.localeCompare(b));
}

/** What the renderer may see of an item: no recorded answers, tests or explanations. */
export function publicView(
  item: ContentItem,
  nextInt: (max: number) => number = randomInt,
): ItemView {
  const base = { ref: item.ref, title: item.title, prompt: item.prompt, judged: isJudged(item) };
  switch (item.kind) {
    case "trace":
      return {
        ...base,
        kind: "trace",
        program: item.program,
        checkpoints: item.checkpoints.map((c) => ({
          question: c.question,
          input: checkpointInput(c),
        })),
      };
    case "predict":
      return {
        ...base,
        kind: "predict",
        program: item.program,
        followUps: item.followUps.map(
          (f): FollowUpView =>
            f.asks === "outcome"
              ? {
                  asks: "outcome",
                  question: f.question,
                  edit: { file: f.file ?? "main.py", line: f.line, replacement: f.replacement },
                }
              : { asks: "edit", question: f.question, lines: editLines(f.replacement) },
        ),
      };
    case "code":
      return {
        ...base,
        kind: "code",
        starter: item.starter,
        forbidden: item.forbidden,
        tests: item.tests.length,
      };
    case "trigger":
      return {
        ...base,
        kind: "trigger",
        statements: item.statements.map((st) => st.text),
        options: triggerOptions(item.statements),
        words: asksForWords(item.prompt),
      };
    case "table":
      return {
        ...base,
        kind: "table",
        drill: item.drill,
        promptLabel: item.table.promptLabel,
        columns: item.table.columns.map((c) =>
          c.marking === "choice"
            ? { id: c.id, label: c.label, marking: c.marking, options: c.options }
            : { id: c.id, label: c.label, marking: c.marking },
        ),
        rows: item.table.rows.map((r) => r.prompt),
      };
    case "multipleChoice":
      // Content tends to put the right option second; a fresh order per view gives nothing away.
      return {
        ...base,
        kind: "multipleChoice",
        options: shuffled(
          item.question.options.map((o) => o.text),
          nextInt,
        ),
      };
    case "form":
      return {
        ...base,
        kind: "form",
        fields: item.form.fields.map((f) => ({ id: f.id, label: f.label, asks: f.asks })),
      };
    case "written":
      return { ...base, kind: "written" };
  }
}

export function subconceptDrills(s: Subconcept): SubconceptDrills {
  return {
    subconceptId: s.id,
    name: s.name,
    track: s.track,
    items: contentItems(s).map((item) => publicView(item)),
  };
}
