// Answers built from a content file's recorded answers: the right ones (recorded values, the
// reference solution, every phrase the judge looks for) and wrong ones that must lose marks.
// drills.test.ts plays them straight through the engine; app.e2e.mts runs this file under Bun,
// `bun e2e/answers.ts <subconcept id>...`, which prints one right and one wrong answer per item
// as JSON, and types them into the app window. `bun e2e/answers.ts --prompts <subconcept id>...`
// prints each item's prompt keyed "section/id", so games.e2e.mts can tell which item it was served.
import { contentFiles, loadContent } from "../scripts/content/load";
import {
  type ContentItem,
  contentItems,
  decidingPhrases,
  triggerOptions,
} from "../src/drill-host/items";
import type { Answer } from "../src/drill-host/types";

export const WRONG_TEXT = "I do not know.";

/** Output typed with what a text box hides: spaces at line ends, blank lines around it. */
export const looseOutput = (stdout: string) =>
  `\n${stdout
    .split("\n")
    .map((l) => (l === "" ? l : `${l}  `))
    .join("\n")}\n\n`;

/** An exact cell as people also type it: "1 460" for "1,460", "Q,T,P" for "Q, T, P". */
export const looseCell = (cell: string) =>
  cell.replace(/(\d),(?=\d{3}(?!\d))/g, "$1 ").replace(/,\s+/g, ",");

/** True when recorded output relies on whitespace the engine's comparison ignores. */
export const whitespaceMatters = (stdout: string) =>
  /[ \t]$/m.test(stdout) || /^\n/.test(stdout) || /\n\n$/.test(stdout);

/** The answer each trace checkpoint records, as a player types it. */
function recordedCheckpoint(c: Extract<ContentItem, { kind: "trace" }>["checkpoints"][number]) {
  const check = c.check;
  if (check.kind === "stdout") return check.expected;
  if (check.kind === "value") return check.expected;
  if (check.kind === "runs") return String(check.expected);
  if (check.kind === "raises") {
    return check.line === undefined ? check.exception : `${check.exception}, line ${check.line}`;
  }
  return c.answer;
}

/** How many answers it takes to type every accepted alternative once: the longest list. */
function alternatives(lists: readonly (readonly string[] | undefined)[]): number {
  return Math.max(0, ...lists.map((l) => l?.length ?? 0));
}

/**
 * The recorded answers, then one answer per accepted alternative: the k-th answer types each
 * part's k-th `accept` entry where it has one, and the recorded answer elsewhere.
 */
export function recordedAnswers(item: ContentItem): Answer[] {
  switch (item.kind) {
    case "trace": {
      const accepts = item.checkpoints.map((c) =>
        c.check.kind === "value" ? c.check.accept : undefined,
      );
      return Array.from({ length: alternatives(accepts) + 1 }, (_, k) => ({
        kind: "trace" as const,
        checkpoints: item.checkpoints.map(
          (c, i) => (k > 0 ? accepts[i]?.[k - 1] : undefined) ?? recordedCheckpoint(c),
        ),
      }));
    }
    case "predict": {
      const followUps = item.followUps.map((f) =>
        f.asks === "outcome"
          ? f.expected
          : {
              kind: "edit" as const,
              ...(f.file ? { file: f.file } : {}),
              line: f.line,
              replacement: f.replacement,
            },
      );
      return [{ kind: "predict", outcome: item.expected, followUps }];
    }
    case "code":
      return [item.reference, ...item.alsoAccepted].map((program) => ({ kind: "code", program }));
    case "trigger":
      return [
        {
          kind: "trigger",
          statements: item.statements.map((st) => {
            const phrases = decidingPhrases(st);
            return { choice: st.answer, words: phrases.length > 0 ? phrases.join("; ") : st.why };
          }),
        },
      ];
    case "table": {
      const { rows } = item.table;
      const count = alternatives(rows.flatMap((r) => Object.values(r.accept)));
      return Array.from({ length: count + 1 }, (_, k) => ({
        kind: "table" as const,
        rows: rows.map((r) =>
          Object.fromEntries(
            Object.entries(r.cells).map(([id, cell]) => [
              id,
              (k > 0 ? r.accept[id]?.[k - 1] : undefined) ?? cell,
            ]),
          ),
        ),
      }));
    }
    case "multipleChoice":
      return [
        {
          kind: "multipleChoice",
          option: item.question.options.find((o) => o.correct)?.text ?? "",
        },
      ];
    case "form":
      return [
        {
          kind: "form",
          fields: Object.fromEntries(
            item.form.fields.map((f, i) => [f.id, i === 0 ? item.looksFor.join("\n") : ""]),
          ),
        },
      ];
    case "written":
      return [{ kind: "written", text: item.looksFor.join("\n") }];
  }
}

/** Answers that must lose marks: `every` means every part must be wrong. */
export function wrongAnswers(
  item: ContentItem,
): { answer: Answer; every: boolean; label: string }[] {
  switch (item.kind) {
    case "trace":
      return [
        {
          label: "a wrong value for every checkpoint",
          every: true,
          answer: {
            kind: "trace",
            checkpoints: item.checkpoints.map((c) => {
              const check = c.check;
              if (check.kind === "stdout") return `${check.expected}prepair wrong\n`;
              if (check.kind === "value") return "'prepair wrong'";
              if (check.kind === "runs") return String(check.expected + 1);
              if (check.kind === "raises") return "PrepairWrongError";
              return WRONG_TEXT;
            }),
          },
        },
      ];
    case "predict":
      return [
        {
          label: "a wrong outcome and wrong edits",
          every: true,
          answer: {
            kind: "predict",
            outcome:
              item.expected.kind === "prints"
                ? { kind: "raises", exception: "PrepairWrongError", stdout: item.expected.stdout }
                : { kind: "prints", stdout: item.expected.stdout },
            followUps: item.followUps.map((f) =>
              f.asks === "outcome"
                ? f.expected.kind === "prints"
                  ? { kind: "raises", exception: "PrepairWrongError", stdout: f.expected.stdout }
                  : { kind: "prints", stdout: f.expected.stdout }
                : {
                    kind: "edit",
                    ...(f.file ? { file: f.file } : {}),
                    line: f.line,
                    replacement: 'raise RuntimeError("prepair wrong")',
                  },
            ),
          },
        },
      ];
    case "code": {
      // Every item tests the starter plus one wrong solution, preferring one that uses a
      // forbidden word so forbidden checks are exercised across Pyodide too.
      const forbiddenIndex =
        item.forbidden.length > 0
          ? item.wrong.findIndex((w) => {
              const src =
                typeof w.code === "string" ? w.code : w.code.map((f) => f.code).join("\n");
              return item.forbidden.some((word) => new RegExp(`\\b${word}\\b`).test(src));
            })
          : -1;
      const picked = Math.max(forbiddenIndex, 0);
      const sample = item.wrong[picked];
      return [
        { label: "the starter", every: false, answer: { kind: "code", program: item.starter } },
        ...(sample
          ? [
              {
                label: `wrong[${picked}]: ${sample.why}`,
                every: false,
                answer: { kind: "code" as const, program: sample.code },
              },
            ]
          : []),
      ];
    }
    case "trigger": {
      const options = triggerOptions(item.statements);
      return [
        {
          label: "another option and other words for every statement",
          every: true,
          answer: {
            kind: "trigger",
            statements: item.statements.map((st) => ({
              choice: options.find((o) => o !== st.answer && !st.accept?.includes(o)) ?? "",
              words: "xylophone quartz",
            })),
          },
        },
      ];
    }
    case "table":
      return [
        {
          label: "a wrong value in every cell",
          every: true,
          answer: {
            kind: "table",
            rows: item.table.rows.map((row) =>
              Object.fromEntries(
                item.table.columns.map((c) => {
                  if (c.marking === "choice") {
                    const accepted = [row.cells[c.id], ...(row.accept[c.id] ?? [])];
                    return [c.id, c.options.find((o) => !accepted.includes(o)) ?? ""];
                  }
                  return [c.id, c.marking === "exact" ? "prepair wrong" : WRONG_TEXT];
                }),
              ),
            ),
          },
        },
      ];
    case "multipleChoice":
      return [
        {
          label: "a distractor",
          every: true,
          answer: {
            kind: "multipleChoice",
            option: item.question.options.find((o) => !o.correct)?.text ?? "",
          },
        },
      ];
    case "form":
      return [
        {
          label: "an empty response",
          every: true,
          answer: {
            kind: "form",
            fields: Object.fromEntries(item.form.fields.map((f) => [f.id, WRONG_TEXT])),
          },
        },
      ];
    case "written":
      return [
        { label: "a wrong answer", every: true, answer: { kind: "written", text: WRONG_TEXT } },
      ];
  }
}

/** One right and one wrong answer per item, keyed "section/id"; for code, a wrong solution. */
export type PlayedAnswers = Record<string, { kind: Answer["kind"]; right: Answer; wrong: Answer }>;

if (import.meta.main && process.argv[2] === "--prompts") {
  const ids = new Set(process.argv.slice(3));
  const out: Record<string, Record<string, string[]>> = {};
  for (const file of await contentFiles([])) {
    const loaded = await loadContent(file);
    if (!loaded.ok || !ids.has(loaded.subconcept.id)) continue;
    out[loaded.subconcept.id] = Object.fromEntries(
      contentItems(loaded.subconcept).map((item) => [
        `${item.ref.section}/${item.ref.id}`,
        item.prompt,
      ]),
    );
  }
  process.stdout.write(JSON.stringify(out));
} else if (import.meta.main) {
  const ids = new Set(process.argv.slice(2));
  const out: Record<string, PlayedAnswers> = {};
  for (const file of await contentFiles([])) {
    const loaded = await loadContent(file);
    if (!loaded.ok || !ids.has(loaded.subconcept.id)) continue;
    out[loaded.subconcept.id] = Object.fromEntries(
      contentItems(loaded.subconcept).flatMap((item) => {
        const right = recordedAnswers(item)[0];
        const wrong = wrongAnswers(item).at(-1)?.answer;
        return right && wrong
          ? [[`${item.ref.section}/${item.ref.id}`, { kind: right.kind, right, wrong }]]
          : [];
      }),
    );
  }
  process.stdout.write(JSON.stringify(out));
}
