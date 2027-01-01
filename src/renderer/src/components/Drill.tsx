// The drill pane of the subconcept page: every drill, exercise and question, played through the
// drill engine. The engine serves each item's public view (no answers); the pane collects an
// answer of the same kind, submits it, and shows the result inline: each part's mark, feedback
// and recorded answer beside the part it marks, then what the content records (explanation,
// reference solution). An item with a program (trace, predict) shows one question at a time
// under it (Stepper). The attempt in progress lives in ../drill.ts.
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { forbiddenMessage } from "../../../content/forbidden";
import { replaceLine } from "../../../drill-host/edit";
import type {
  Answer,
  AttemptResult,
  FollowUpView,
  HiddenTest,
  ItemView,
  Mark,
  OutcomeAnswer,
  PartResult,
  PlayerError,
  Program,
  RankedItemView,
  ReviewedMarks,
  RunOutput,
  TestResult,
} from "../../../shared/ipc";
import type { SubconceptItem } from "../../../shared/view-models";
import { useClaudeStatus } from "../claude";
import { useDrills } from "../data";
import {
  openFile,
  programFiles,
  type RunState,
  retry,
  run,
  sessionKey,
  setDraft,
  setFile,
  setOpen,
  stopRun,
  submit,
  useDrillSession,
} from "../drill";
import { useAppShell } from "../shell";
import { claudeStatusText } from "./Claude";
import { Icon } from "./Icon";
import { blocksOf, Prose } from "./Prose";

type View<K extends ItemView["kind"]> = Extract<RankedItemView, { kind: K }>;
type Draft<K extends Answer["kind"]> = Extract<Answer, { kind: K }>;
/**
 * What an item shows once marked: a drill's AttemptResult, due work's marks, or a game review's,
 * whose `cases` show a code item's hidden tests and `examples` strong answers on the same skills.
 */
export type Marks = Pick<AttemptResult, "parts" | "code" | "followUpRuns" | "reveal"> &
  Pick<ReviewedMarks, "cases" | "examples">;

/** What each kind of item shows and takes, with the result once there is one. */
interface KindProps<K extends ItemView["kind"] & Answer["kind"]> {
  view: View<K>;
  draft: Draft<K>;
  set: (draft: Draft<K>) => void;
  /** True while marking and while a result shows: the answer is what was marked. */
  locked: boolean;
  result: Marks | null;
  /** A stepped kind shows these at the end of its question row: the pane's submit or lock-in. */
  actions?: ReactNode;
}

const MARK_LABEL: Record<Mark, string> = {
  right: "Right",
  partial: "Partly right",
  wrong: "Wrong",
  unmarked: "Not marked",
};

function partOf(result: Marks | null, id: string): PartResult | undefined {
  return result?.parts.find((p) => p.id === id);
}

/** Program output as a block. */
function Output({ text }: { text: string }) {
  if (text === "") return <span className="muted">Prints nothing</span>;
  return <pre className="out num">{text.replace(/\n$/, "")}</pre>;
}

/** A recorded answer: output over several lines as a block, else text with `code` spans. */
function Shown({ text }: { text: string }) {
  return text.includes("\n") ? (
    <Output text={text} />
  ) : (
    <span>
      <Prose text={text} />
    </span>
  );
}

/** What a program does, as the content records it. */
function OutcomeShown({ outcome }: { outcome: OutcomeAnswer }) {
  if (outcome.kind === "prints") {
    return (
      <>
        <span>Runs to the end, printing</span>
        <Output text={outcome.stdout} />
      </>
    );
  }
  return (
    <>
      <span>
        Raises <code>{outcome.exception}</code>
        {outcome.stdout === "" ? ", printing nothing first" : " after printing"}
      </span>
      {outcome.stdout !== "" && <Output text={outcome.stdout} />}
    </>
  );
}

/**
 * A part's mark, why, and the recorded answer when the player's was not right, with the value
 * the engine compares when the answer is prose. An outcome part shows the recorded outcome from
 * the reveal instead of the engine's one-line summary. `label` names the part when one input
 * has two marks.
 */
function PartMark({
  part,
  expected,
  label,
}: {
  part: PartResult | undefined;
  expected?: OutcomeAnswer | undefined;
  label?: string | undefined;
}) {
  if (!part) return null;
  const wrong = part.mark !== "right";
  return (
    <div className="pmark" data-mark={part.mark}>
      <b>
        {label && `${label}: `}
        {MARK_LABEL[part.mark]}
      </b>
      {part.feedback && (
        <span>
          <Prose text={part.feedback} />
        </span>
      )}
      {wrong && expected ? (
        <div className="rec">
          <span className="muted">Answer</span>
          <OutcomeShown outcome={expected} />
        </div>
      ) : (
        wrong &&
        part.recorded !== undefined && (
          <div className="rec">
            <span className="muted">Answer</span>
            <Shown text={part.recorded} />
            {part.recordedValue !== undefined && (
              <span>
                <span className="muted">As Python prints it </span>
                <code>{part.recordedValue}</code>
              </span>
            )}
          </div>
        )
      )}
    </div>
  );
}

/** A text box: one line, or a text area that starts at `lines` rows and grows with its text. */
function TextIn({
  value,
  onChange,
  disabled,
  label,
  mono = false,
  lines = 1,
  multiline = false,
  code = false,
  placeholder,
  description,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  label: string;
  mono?: boolean;
  /** Rows to show at least; 1 is a single-line input unless `multiline`. */
  lines?: number;
  /** A text area even at one row, for text that may take several lines. */
  multiline?: boolean;
  /** Lines of code: the editor's keys (Tab indents), and long lines scroll instead of wrapping. */
  code?: boolean;
  placeholder?: string | undefined;
  /** How to write the answer, for a screen reader, where the page shows it outside the box. */
  description?: string | undefined;
}) {
  const className = mono ? "tin num" : "tin";
  // A finished answer is there to be read, so a long one wraps instead of running out of its box.
  if (lines === 1 && !multiline && !(disabled && value.length > 24)) {
    return (
      <input
        className={className}
        aria-label={label}
        aria-description={description}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        spellCheck={false}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  return (
    <textarea
      // It sizes itself to its text, wrapped lines included (app.css .tin.grow).
      className={`${className} grow`}
      style={{ "--rows": lines } as CSSProperties}
      aria-label={label}
      aria-description={description}
      value={value}
      disabled={disabled}
      placeholder={placeholder}
      spellCheck={!mono}
      rows={Math.max(lines, value.split("\n").length)}
      wrap={code ? "off" : undefined}
      onKeyDown={code ? onCodeKey : undefined}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

/** A program listing with line numbers, one figure per file. `changed` lines are marked. */
function Listing({
  program,
  changed,
}: {
  program: Program;
  changed?: { file: string; from: number; to: number };
}) {
  const files = programFiles(program);
  return (
    <>
      {files.map((file) => (
        <figure key={file.path} className="file">
          {files.length > 1 && <figcaption className="num">{file.path}</figcaption>}
          <pre className="listing num">
            {file.code
              .replace(/\n$/, "")
              .split("\n")
              .map((line, i) => {
                const n = i + 1;
                const hl = changed?.file === file.path && n >= changed.from && n <= changed.to;
                return (
                  // Lines never reorder; the line number is their identity.
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed code listing
                  <div key={i} className={hl ? "hl" : undefined}>
                    <span className="ln">{n}</span>
                    {line}
                  </div>
                );
              })}
          </pre>
        </figure>
      ))}
    </>
  );
}

/**
 * A prompt or table row with its fenced blocks drawn as blocks: Python with line numbers, which
 * questions refer to, and SQL or a drawn table without. `paragraph` draws the text between them
 * as paragraphs, for a prompt.
 */
function Rich({ text, paragraph = false }: { text: string; paragraph?: boolean }) {
  return blocksOf(text).map((block, i) => {
    // Blocks never reorder, so the index is a stable key.
    if ("text" in block) {
      return paragraph ? (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed content
        <p key={i} className="prose">
          <Prose text={block.text} />
        </p>
      ) : (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed content
        <Prose key={i} text={block.text} />
      );
    }
    const numbered = block.language === "python";
    return (
      // biome-ignore lint/suspicious/noArrayIndexKey: fixed content
      <pre key={i} className={numbered ? "listing num" : "listing plain num"}>
        {block.lines.map((line, n) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed code listing
          <div key={n}>
            {numbered && <span className="ln">{n + 1}</span>}
            {line === "" ? "\n" : line}
          </div>
        ))}
      </pre>
    );
  });
}

/** The program with a follow-up's change applied, as the engine applies it (replaceLine). */
function applyEdit(
  program: Program,
  edit: { file: string; line: number; replacement: string },
): { program: Program; from: number; to: number } {
  const files = programFiles(program).map((file) =>
    file.path === edit.file
      ? { ...file, code: replaceLine(file.code, edit.line, edit.replacement) ?? file.code }
      : file,
  );
  const count = edit.replacement.replace(/\n+$/, "").split("\n").length;
  return {
    program: typeof program === "string" ? (files[0]?.code ?? "") : files,
    from: edit.line,
    to: edit.line + count - 1,
  };
}

// ---------------------------------------------------------------------------------------------
// Trace

/**
 * How each kind of checkpoint is answered. A `short` answer is one line and sits on its
 * question's row; the others are a box under the question that grows with the text. The size
 * follows the kind of answer, never the recorded answer, so a box does not give its answer away.
 */
const CHECKPOINT_INPUT = {
  output: { short: false, mono: true, label: "Output", placeholder: "Empty if it prints nothing" },
  value: { short: true, mono: true, label: "Value", placeholder: "As Python prints it" },
  count: { short: true, mono: true, label: "Count", placeholder: "A whole number" },
  exception: { short: true, mono: true, label: "Exception", placeholder: "Exception name" },
  "exception-line": {
    short: true,
    mono: true,
    label: "Exception and line",
    placeholder: "Exception name, line number",
  },
  text: { short: false, mono: false, label: "Answer", placeholder: undefined },
} as const;

function Trace({ view, draft, set, locked, result, actions }: KindProps<"trace">) {
  const steps = view.checkpoints.map((checkpoint, i): Step => {
    const input = CHECKPOINT_INPUT[checkpoint.input];
    const id = `checkpoint-${i + 1}`;
    return {
      id,
      answered: (draft.checkpoints[i] ?? "").trim() !== "",
      body: (
        <li key={id} className={input.short ? "part short" : "part"} data-part={id}>
          <p>
            <Prose text={checkpoint.question} />
          </p>
          <TextIn
            label={`${input.label} ${i + 1}`}
            value={draft.checkpoints[i] ?? ""}
            disabled={locked}
            mono={input.mono}
            multiline={!input.short}
            placeholder={checkpoint.format ?? input.placeholder}
            onChange={(value) =>
              set({
                ...draft,
                checkpoints: draft.checkpoints.map((c, j) => (j === i ? value : c)),
              })
            }
          />
          <PartMark part={partOf(result, id)} />
        </li>
      ),
    };
  });
  return <Stepper steps={steps} result={result} actions={actions} />;
}

// ---------------------------------------------------------------------------------------------
// Predict

/** What a program does: prints, or raises after printing. Null is not answered yet. */
function OutcomeIn({
  value,
  onChange,
  disabled,
  name,
}: {
  value: OutcomeAnswer | null;
  onChange: (value: OutcomeAnswer) => void;
  disabled: boolean;
  /** Unique per pane, for the radio group and the labels. */
  name: string;
}) {
  const kind = value?.kind ?? null;
  const stdout = value?.stdout ?? "";
  const exception = value?.kind === "raises" ? value.exception : "";
  const to = (next: "prints" | "raises", out: string, exc: string): OutcomeAnswer =>
    next === "prints"
      ? { kind: "prints", stdout: out }
      : { kind: "raises", exception: exc, stdout: out };
  return (
    <div className="outcome">
      <div className="choose" role="radiogroup" aria-label={`${name}: what happens`}>
        {(["prints", "raises"] as const).map((k) => (
          <label key={k}>
            <input
              type="radio"
              name={name}
              checked={kind === k}
              disabled={disabled}
              onChange={() => onChange(to(k, stdout, exception))}
            />
            {k === "prints" ? "Runs to the end" : "Raises an exception"}
          </label>
        ))}
      </div>
      {kind === "raises" && (
        <TextIn
          label={`${name}: exception`}
          value={exception}
          disabled={disabled}
          mono
          placeholder="Exception type"
          onChange={(exc) => onChange(to("raises", stdout, exc))}
        />
      )}
      <span className="sub">
        {kind === "raises" ? "Whole output before the error" : "Whole output"}
      </span>
      <TextIn
        label={`${name}: output`}
        value={stdout}
        disabled={disabled}
        mono
        multiline
        placeholder="Empty if it prints nothing"
        onChange={(out) => onChange(to(kind ?? "prints", out, exception))}
      />
    </div>
  );
}

/** What the player's own edit made the program do. */
function EditRun({ out }: { out: RunOutput }) {
  return (
    <div className="runout">
      <span className="muted">Your change</span>
      <RunResult out={out} />
    </div>
  );
}

function FollowUp({
  view,
  followUp,
  index,
  draft,
  set,
  locked,
  result,
}: KindProps<"predict"> & { followUp: FollowUpView; index: number }) {
  const value = draft.followUps[index] ?? null;
  const put = (next: Draft<"predict">["followUps"][number]) =>
    set({ ...draft, followUps: draft.followUps.map((f, j) => (j === index ? next : f)) });
  const name = `Follow-up ${index + 1}`;
  const files = programFiles(view.program);
  const ran = result?.followUpRuns?.[index] ?? null;
  const edit = value?.kind === "edit" ? value : { kind: "edit" as const, line: 0, replacement: "" };
  const lineText = (file: string | undefined, line: number) =>
    (files.find((f) => f.path === (file ?? "main.py"))?.code.split("\n") ?? [])[line - 1];
  // Choosing a line fills the box with it, to change rather than retype; a box the player has
  // already changed is kept.
  const pick = (file: string | undefined, line: number) => {
    const untouched =
      edit.replacement === "" || edit.replacement === lineText(edit.file, edit.line);
    const next = line > 0 ? lineText(file, line) : undefined;
    put({
      ...edit,
      ...(file !== undefined ? { file } : {}),
      line,
      replacement: untouched ? (next ?? "") : edit.replacement,
    });
  };
  return (
    <li className="part" data-part={`follow-up-${index + 1}`}>
      <p>
        <Prose text={followUp.question} />
      </p>
      {followUp.asks === "outcome" ? (
        <>
          <details className="changed">
            <summary>Changed program</summary>
            <ChangedListing program={view.program} edit={followUp.edit} />
          </details>
          <OutcomeIn
            name={name}
            value={value?.kind === "edit" ? null : value}
            disabled={locked}
            onChange={put}
          />
        </>
      ) : (
        <div className="edit">
          {files.length > 1 && (
            <select
              aria-label={`${name}: file`}
              disabled={locked}
              value={edit.file ?? "main.py"}
              onChange={(e) => pick(e.target.value, edit.line)}
            >
              {files.map((f) => (
                <option key={f.path}>{f.path}</option>
              ))}
            </select>
          )}
          <label className="lineno">
            Line
            <input
              className="tin num"
              aria-label={`${name}: line`}
              inputMode="numeric"
              disabled={locked}
              value={edit.line > 0 ? String(edit.line) : ""}
              onChange={(e) => {
                const line = Number.parseInt(e.target.value, 10);
                pick(edit.file, Number.isFinite(line) && line > 0 ? line : 0);
              }}
            />
          </label>
          <span className="sub">becomes (up to {followUp.lines} lines)</span>
          <TextIn
            label={`${name}: new line`}
            value={edit.replacement}
            disabled={locked}
            mono
            multiline
            code
            onChange={(replacement) => put({ ...edit, replacement })}
          />
        </div>
      )}
      <PartMark
        part={partOf(result, `follow-up-${index + 1}`)}
        expected={
          followUp.asks === "outcome" && result?.reveal.kind === "predict"
            ? result.reveal.followUps[index]?.expected
            : undefined
        }
      />
      {ran && <EditRun out={ran} />}
    </li>
  );
}

function ChangedListing({
  program,
  edit,
}: {
  program: Program;
  edit: { file: string; line: number; replacement: string };
}) {
  const changed = applyEdit(program, edit);
  return (
    <Listing
      program={changed.program}
      changed={{ file: edit.file, from: changed.from, to: changed.to }}
    />
  );
}

function Predict(props: KindProps<"predict">) {
  const { view, draft, set, locked, result, actions } = props;
  const reveal = result?.reveal.kind === "predict" ? result.reveal : null;
  const steps: Step[] = [
    {
      id: "outcome",
      answered: draft.outcome !== null,
      body: (
        <li key="outcome" className="part" data-part="outcome">
          <p>What happens when it runs?</p>
          <OutcomeIn
            name="Outcome"
            value={draft.outcome}
            disabled={locked}
            onChange={(outcome) => set({ ...draft, outcome })}
          />
          <PartMark part={partOf(result, "outcome")} expected={reveal?.expected} />
          {reveal && reveal.explanation.length > 0 && (
            <div className="why">
              {reveal.explanation.map((p, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed content
                <p key={i}>
                  <Prose text={p} />
                </p>
              ))}
            </div>
          )}
        </li>
      ),
    },
    ...view.followUps.map((followUp, i): Step => {
      const given = draft.followUps[i] ?? null;
      const id = `follow-up-${i + 1}`;
      return {
        id,
        answered: given !== null && (given.kind !== "edit" || given.line > 0),
        body: <FollowUp key={id} {...props} followUp={followUp} index={i} />,
      };
    }),
  ];
  return <Stepper steps={steps} result={result} actions={actions} />;
}

// ---------------------------------------------------------------------------------------------
// Code

const INDENT = "    ";

/**
 * A code box: Tab indents the line or the selected lines, Shift Tab dedents, Enter keeps the
 * indentation (one more after a colon), Backspace in the indentation removes one level, Escape
 * leaves the box. Edits go through insertText and delete, so undo works.
 */
function onCodeKey(e: KeyboardEvent<HTMLTextAreaElement>): void {
  const box = e.currentTarget;
  const { value, selectionStart: start, selectionEnd: end } = box;
  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  if (e.key === "Escape") {
    box.blur();
    return;
  }
  if (e.key === "Enter" && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    const line = value.slice(lineStart, start);
    const indent = /^\s*/.exec(line)?.[0] ?? "";
    document.execCommand("insertText", false, `\n${indent}${/:\s*$/.test(line) ? INDENT : ""}`);
    return;
  }
  if (e.key === "Backspace" && start === end && !e.metaKey && !e.altKey && !e.ctrlKey) {
    const before = value.slice(lineStart, start);
    if (before === "" || /[^ ]/.test(before)) return;
    e.preventDefault();
    box.setSelectionRange(start - (before.length % 4 || 4), start);
    document.execCommand("delete");
    return;
  }
  if (e.key !== "Tab") return;
  e.preventDefault();
  if (start === end && !e.shiftKey) {
    const column = start - lineStart;
    document.execCommand("insertText", false, " ".repeat(4 - (column % 4)));
    return;
  }
  // Indent or dedent every line the selection touches.
  const blockEnd = value.indexOf("\n", end - (end > start && value[end - 1] === "\n" ? 1 : 0));
  const stop = blockEnd === -1 ? value.length : blockEnd;
  const lines = value.slice(lineStart, stop).split("\n");
  const changed = lines.map((l) =>
    e.shiftKey ? l.replace(/^ {1,4}/, "") : l === "" ? l : INDENT + l,
  );
  box.setSelectionRange(lineStart, stop);
  document.execCommand("insertText", false, changed.join("\n"));
  const first = (changed[0]?.length ?? 0) - (lines[0]?.length ?? 0);
  box.setSelectionRange(
    Math.max(lineStart, start + first),
    stop + changed.join("\n").length - lines.join("\n").length,
  );
}

function Editor({
  code,
  onChange,
  disabled,
  label,
}: {
  code: string;
  onChange: (code: string) => void;
  disabled: boolean;
  label: string;
}) {
  const lines = code.split("\n").length;
  return (
    <div className="editor num">
      <pre className="gutter" aria-hidden>
        {Array.from({ length: lines }, (_, i) => i + 1).join("\n")}
      </pre>
      <textarea
        aria-label={label}
        value={code}
        disabled={disabled}
        rows={Math.max(lines + 1, 6)}
        wrap="off"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        onKeyDown={onCodeKey}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function errorText(error: PlayerError): string {
  return error.traceback || `${error.type}: ${error.message}`;
}

/** A run's output: what it printed, the error and why it stopped. */
function RunResult({ out }: { out: RunOutput & { cancelled?: boolean } }) {
  return (
    <>
      {out.stdout !== "" && <pre className="out num">{out.stdout.replace(/\n$/, "")}</pre>}
      {out.stdoutTruncated && <span className="warn">Output past 64 KiB was dropped.</span>}
      {out.stderr !== "" && <pre className="out err num">{out.stderr.replace(/\n$/, "")}</pre>}
      {out.error && <pre className="out err num">{errorText(out.error)}</pre>}
      {out.cancelled ? (
        <span className="warn">Stopped.</span>
      ) : out.timedOut ? (
        <span className="warn">Stopped at the time limit.</span>
      ) : out.crashed ? (
        <span className="minus">Python crashed: {out.crashed}</span>
      ) : out.stdout === "" && !out.error && out.stderr === "" ? (
        <span className="muted">Printed nothing.</span>
      ) : null}
    </>
  );
}

/** The last Run of a code item: running, its output, or why it failed. */
export function ScratchRun({ run: state }: { run: RunState }) {
  return (
    <div className="runout" data-testid="run-output">
      <span className="muted">
        Run
        {state.state === "done" && !state.out.cancelled && (
          <span className="num"> {Math.round(state.out.durationMs)} ms</span>
        )}
      </span>
      {state.state === "running" && <span>Running</span>}
      {state.state === "failed" && <span className="minus">{state.error}</span>}
      {state.state === "done" && <RunResult out={state.out} />}
    </div>
  );
}

const TEST_LABEL: Record<TestResult["outcome"], string> = {
  passed: "Passed",
  wrong: "Wrong value",
  error: "Error",
  "no-exception": "No exception",
  timeout: "Timed out",
  crashed: "Crashed",
  skipped: "Not run",
};

/** A failed test with what it called: what came back, and what was expected. */
function TestCase({ test, hidden }: { test: TestResult; hidden: HiddenTest }) {
  const expected = (
    <code className="case">{"expected" in hidden ? hidden.expected : hidden.raises}</code>
  );
  return (
    <>
      {hidden.setup && <pre className="out num">{hidden.setup}</pre>}
      <p>
        <code className="case">{hidden.call}</code>{" "}
        {test.returned === undefined ? (
          <>
            {"expected" in hidden ? "should return" : "should raise"} {expected}. {test.detail}
          </>
        ) : (
          <>
            returned <code className="case">{test.returned}</code>, expected {expected}.
          </>
        )}
      </p>
    </>
  );
}

/** Each hidden test's outcome; code that does not compile shows its error once instead. */
function Tests({ result }: { result: Marks }) {
  const code = result.code;
  if (!code) return null;
  if (code.syntaxError) {
    return (
      <div className="tests">
        <pre className="out err num" data-testid="syntax-error">
          {errorText(code.syntaxError)}
        </pre>
        <p className="minus">
          {code.tests.length === 1
            ? "The test did not run"
            : `None of the ${code.tests.length} tests ran`}
          : the code does not compile.
        </p>
      </div>
    );
  }
  return (
    <div className="tests">
      {code.forbidden.length > 0 && (
        <p className="minus">
          <Prose text={forbiddenMessage(code.forbidden)} />
        </p>
      )}
      <ol>
        {code.tests.map((test) => {
          const failed = test.outcome !== "passed";
          const hidden = result.cases?.[test.index];
          return (
            <li
              key={test.index}
              data-part={`test-${test.index + 1}`}
              data-mark={partOf(result, `test-${test.index + 1}`)?.mark}
            >
              <div className="thead">
                <b>Test {test.index + 1}</b>
                <span className="verdict">{TEST_LABEL[test.outcome]}</span>
                {failed && !hidden && <span className="sub">{test.detail}</span>}
                <span className="sub num end">{Math.round(test.durationMs)} ms</span>
              </div>
              {failed && hidden && <TestCase test={test} hidden={hidden} />}
              {test.stdout !== "" && (
                <pre className="out num">{test.stdout.replace(/\n$/, "")}</pre>
              )}
              {test.error && <pre className="out err num">{errorText(test.error)}</pre>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Code({
  view,
  draft,
  set,
  locked,
  result,
  open,
  onOpen,
}: KindProps<"code"> & { open: string; onOpen: (path: string) => void }) {
  const files = programFiles(draft.program);
  const tab = Math.max(
    0,
    files.findIndex((f) => f.path === open),
  );
  const file = files[tab];
  const reveal = result?.reveal.kind === "code" ? result.reveal : null;
  const scratch =
    typeof view.starter !== "string" && !view.starter.some((f) => f.path === "main.py");
  const put = (code: string) =>
    set({
      ...draft,
      program:
        typeof draft.program === "string"
          ? code
          : files.map((f, i) => (i === tab ? { ...f, code } : f)),
    });
  return (
    <>
      {view.forbidden.length > 0 && (
        <p className="sub">
          Not allowed:{" "}
          {view.forbidden.map((word, i) => (
            <span key={word}>
              {i > 0 && ", "}
              <code>{word}</code>
            </span>
          ))}
        </p>
      )}
      {files.length > 1 && (
        <div className="ftabs" role="tablist" aria-label="Files">
          {files.map((f, i) => (
            <button
              key={f.path}
              type="button"
              role="tab"
              className="num"
              aria-selected={i === tab}
              onClick={() => onOpen(f.path)}
            >
              {f.path}
              {scratch && f.path === "main.py" && <span className="muted"> scratch, Run only</span>}
            </button>
          ))}
        </div>
      )}
      {file && (
        <Editor
          key={file.path}
          label={files.length > 1 ? `Code, ${file.path}` : "Code"}
          code={file.code}
          disabled={locked}
          onChange={put}
        />
      )}
      {result && <Tests result={result} />}
      {reveal && (
        <details className="changed" open={result?.cases !== undefined}>
          <summary>Reference solution</summary>
          <Listing program={reveal.reference} />
        </details>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// Table, multiple choice, form and written

/** A column's name, and how to write its cells. A cell is too narrow to hold that as its hint. */
function ColumnLabel({ column }: { column: KindProps<"table">["view"]["columns"][number] }) {
  return (
    <>
      {column.label}
      {column.marking === "exact" && column.format && <span className="cfmt">{column.format}</span>}
    </>
  );
}

/**
 * How much room an answer column needs, in pixels: a number little, a choice its longest option,
 * a sentence the most.
 */
function columnWidth(column: KindProps<"table">["view"]["columns"][number]): number {
  if (column.marking === "judged") return 200;
  if (column.marking === "exact") return 110;
  return Math.min(Math.max(...column.options.map((option) => 8 * option.length + 60), 110), 220);
}
const PROMPT_WIDTH = 180;

function Table({ view, draft, set, locked, result }: KindProps<"table">) {
  const reveal = result?.reveal.kind === "table" ? result.reveal : null;
  const put = (r: number, column: string, value: string) =>
    set({
      ...draft,
      rows: draft.rows.map((row, j) => (j === r ? { ...row, [column]: value } : row)),
    });
  const widths = [PROMPT_WIDTH, ...view.columns.map(columnWidth)];
  const total = widths.reduce((sum, width) => sum + width, 0);
  return (
    <>
      {/* The steps of 150 pixels are the widths at which app.css stacks the rows. */}
      <div
        className="atable"
        data-cols={Math.min(Math.max(Math.ceil((total - PROMPT_WIDTH - 50) / 150), 1), 6)}
      >
        <div className="atable-body">
          <table>
            <colgroup>
              {widths.map((width, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed content
                <col key={i} style={{ width: `${(100 * width) / total}%` }} />
              ))}
            </colgroup>
            <thead>
              <tr>
                <th>{view.promptLabel}</th>
                {view.columns.map((column) => (
                  <th key={column.id}>
                    <ColumnLabel column={column} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {view.rows.map((prompt, r) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed content
                <tr key={r}>
                  <td>
                    <Rich text={prompt} />
                  </td>
                  {view.columns.map((column) => {
                    const id = `row-${r + 1}.${column.id}`;
                    const part = partOf(result, id);
                    const value = draft.rows[r]?.[column.id] ?? "";
                    const label = `Row ${r + 1}: ${column.label}`;
                    return (
                      <td key={column.id} data-part={id} data-mark={part?.mark}>
                        <span className="clabel">
                          <ColumnLabel column={column} />
                        </span>
                        {column.marking === "choice" ? (
                          <select
                            aria-label={label}
                            value={value}
                            disabled={locked}
                            onChange={(e) => put(r, column.id, e.target.value)}
                          >
                            <option value="">Choose</option>
                            {column.options.map((option) => (
                              <option key={option}>{option}</option>
                            ))}
                          </select>
                        ) : (
                          <TextIn
                            label={label}
                            value={value}
                            disabled={locked}
                            lines={column.marking === "judged" ? 2 : 1}
                            description={column.marking === "exact" ? column.format : undefined}
                            onChange={(v) => put(r, column.id, v)}
                          />
                        )}
                        {part && part.mark !== "right" && <PartMark part={part} />}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {reveal && reveal.markingNotes.length > 0 && (
        <div className="why" data-testid="marking-notes">
          <span className="muted">About the answers</span>
          <ul>
            {reveal.markingNotes.map((note) => (
              <li key={note}>
                <Prose text={note} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

function MultipleChoice({ view, draft, set, locked, result }: KindProps<"multipleChoice">) {
  const reveal = result?.reveal.kind === "multipleChoice" ? result.reveal : null;
  const mark = partOf(result, "choice");
  const letter = (option: string) => String.fromCharCode(65 + view.options.indexOf(option));
  return (
    <div className="part" data-part="choice">
      <div className="options" role="radiogroup" aria-label="Options">
        {view.options.map((option, i) => (
          <label
            key={option}
            data-chosen={draft.option === option ? "" : undefined}
            data-correct={reveal?.correct === option ? "" : undefined}
          >
            <input
              type="radio"
              name="choice"
              checked={draft.option === option}
              disabled={locked}
              onChange={() => set({ ...draft, option })}
            />
            <span className="letter num">{String.fromCharCode(65 + i)}</span>
            <span>
              <Prose text={option} />
              {reveal?.correct === option && <b className="plus"> Right answer</b>}
            </span>
          </label>
        ))}
      </div>
      {result && (
        <div className="pmark" data-mark={mark?.mark}>
          <b>{MARK_LABEL[mark?.mark ?? "unmarked"]}</b>
          {mark?.feedback && (
            <span>
              <Prose text={mark.feedback} />
            </span>
          )}
          {reveal?.wrongIdea && (
            <span>
              <span className="muted">The mistake behind this option: </span>
              <Prose text={reveal.wrongIdea} />
            </span>
          )}
          {reveal && mark?.mark !== "right" && (
            <div className="rec">
              <span className="muted">Answer</span>
              <span>
                <span className="num">{letter(reveal.correct)}</span>{" "}
                <Prose text={reveal.correct} />
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** What the judge looked for, and the design question's link, after submission. */
function JudgeReveal({ result }: { result: Marks | null }) {
  const reveal = result?.reveal;
  if (reveal?.kind !== "form" && reveal?.kind !== "written") return null;
  return (
    <>
      {reveal.judgeLooksFor.length > 0 && (
        <div className="why">
          <span className="muted">A full answer covers</span>
          <ul>
            {reveal.judgeLooksFor.map((point) => (
              <li key={point}>
                <Prose text={point} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {reveal.kind === "form" && reveal.link && (
        <a className="ln" href={reveal.link.url} target="_blank" rel="noreferrer">
          {reveal.link.title}
        </a>
      )}
    </>
  );
}

function Form({ view, draft, set, locked, result }: KindProps<"form">) {
  return (
    <div className="part" data-part="response">
      <div className="formfields">
        {view.fields.map((field) => (
          <div key={field.id} className="field-in" data-field={field.id}>
            <b>{field.label}</b>
            <span className="sub">
              <Prose text={field.asks} />
            </span>
            <TextIn
              label={field.label}
              value={draft.fields[field.id] ?? ""}
              disabled={locked}
              lines={3}
              onChange={(text) => set({ ...draft, fields: { ...draft.fields, [field.id]: text } })}
            />
          </div>
        ))}
      </div>
      <PartMark part={partOf(result, "response")} />
      <JudgeReveal result={result} />
    </div>
  );
}

function Written({ draft, set, locked, result }: KindProps<"written">) {
  return (
    <div className="part" data-part="response">
      <TextIn
        label="Answer"
        value={draft.text}
        disabled={locked}
        lines={6}
        onChange={(text) => set({ ...draft, text })}
      />
      <PartMark part={partOf(result, "response")} />
      {result?.examples ? (
        <div className="why">
          <span className="muted">Strong answers to other questions on the same skills</span>
          <ul>
            {result.examples.map(({ question, answer }) => (
              <li key={question}>
                <Prose text={question} />
                <br />
                <Prose text={answer} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <JudgeReveal result={result} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// The pane

/**
 * Kinds with a stem (the instruction and its program, table or scenario) shared by several
 * questions. Their container takes the "staged" class (see app.css) and fills its pane, with the
 * stem kept in view above the questions. A stepped kind shows its questions one at a time; the
 * others scroll all of theirs under a stem capped at about two thirds of the pane.
 */
const STAGED: ReadonlySet<RankedItemView["kind"]> = new Set(["trace", "predict", "table", "form"]);

/** True when ItemBody shows the item as a stem with its questions under it. */
export function isStaged(view: RankedItemView): boolean {
  return STAGED.has(view.kind);
}

/**
 * True for the kinds whose stem is a program: reading it is the work, so it gets the pane and
 * the questions come one at a time straight under it (Stepper), which also takes the pane's
 * actions into its row.
 */
export function isStepped(view: RankedItemView): boolean {
  return view.kind === "trace" || view.kind === "predict";
}

/** An item's prompt paragraphs. Code items show it beside the editor; ItemBody shows the rest. */
export function Prompt({ view }: { view: RankedItemView }) {
  return view.prompt.map((paragraph, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: fixed content
    <Rich key={i} text={paragraph} paragraph />
  ));
}

/** One question of a stepped item. */
interface Step {
  /** The part it is marked as, such as "checkpoint-2". */
  id: string;
  /** False while its answer is blank. */
  answered: boolean;
  /** Its `.part` list item. */
  body: ReactNode;
}

/**
 * A stepped item's questions, one at a time: a row of numbers to move between them, then the
 * question and its answer. A number shows whether its question is answered and, once there is a
 * result, its mark. It opens on the first question still blank; a result moves it to the first one
 * not right, and trying again to the first. Enter in a one-line box (Cmd or Ctrl with Enter in a
 * larger one) moves to the next question and puts the cursor in its box; it never submits. The
 * row counts the blank ones, since a locked-in part cannot be reopened, and ends with `actions`.
 * An item with one question has no numbers to show.
 */
function Stepper({
  steps,
  result,
  actions,
}: {
  steps: Step[];
  result: Marks | null;
  actions: ReactNode;
}) {
  const marks = steps.map((step) => partOf(result, step.id)?.mark);
  const marked = result !== null;
  const open = marked
    ? marks.findIndex((mark) => mark !== "right")
    : steps.findIndex((step) => !step.answered);
  const start = Math.max(0, open);
  const [at, setAt] = useState(start);
  const box = useRef<HTMLDivElement>(null);
  /** Set by a move the player made, so the new question's box takes the cursor. */
  const focus = useRef(false);
  const count = steps.length;
  const go = (to: number) => {
    focus.current = true;
    setAt(Math.min(Math.max(to, 0), count - 1));
  };

  const wasMarked = useRef(marked);
  useEffect(() => {
    if (wasMarked.current === marked) return;
    wasMarked.current = marked;
    setAt(marked ? start : 0);
  }, [marked, start]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the question changes
  useEffect(() => {
    if (!focus.current) return;
    focus.current = false;
    box.current?.querySelector<HTMLElement>(".part :is(input, textarea, select)")?.focus();
  }, [at]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Enter" || event.isComposing) return;
      const target = event.target;
      const oneLine = target instanceof HTMLInputElement && target.type === "text";
      const area = target instanceof HTMLTextAreaElement && (event.metaKey || event.ctrlKey);
      if (!oneLine && !area) return;
      event.preventDefault();
      focus.current = true;
      setAt((i) => Math.min(i + 1, count - 1));
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [count]);

  const blank = steps.filter((step) => !step.answered).length;
  return (
    <div ref={box} className="qs stepped" data-testid="questions">
      <div className="qnav" data-testid="question-nav">
        {count > 1 && (
          <>
            <span className="sub">Question</span>
            {steps.map((step, i) => {
              const mark = marks[i];
              const state = mark ? MARK_LABEL[mark] : step.answered ? "answered" : "blank";
              return (
                <button
                  key={step.id}
                  type="button"
                  className="qn num"
                  data-step={step.id}
                  data-answered={step.answered ? "" : undefined}
                  data-mark={mark}
                  aria-current={i === at ? "step" : undefined}
                  aria-label={`Question ${i + 1}, ${state}`}
                  onClick={() => go(i)}
                >
                  {i + 1}
                </button>
              );
            })}
            <button
              type="button"
              className="ibtn sm"
              aria-label="Next question"
              title="Next question (Enter)"
              disabled={at >= count - 1}
              onClick={() => go(at + 1)}
            >
              <Icon name="right" />
            </button>
          </>
        )}
        {!marked && blank > 0 && (
          <span className="sub" data-testid="blank-count">
            {blank} blank
          </span>
        )}
        {actions}
      </div>
      <ol className="parts" style={{ counterReset: `part ${at}` }}>
        {steps[at]?.body}
      </ol>
    </div>
  );
}

/**
 * The questions under a stem, scrolling on their own. Once a result arrives it scrolls to the
 * first part not marked right, and a box that takes focus is brought wholly into view (the
 * browser alone shows only a text area's first line). Both move this box only, never the page.
 */
function Questions({ result, children }: { result: Marks | null; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const reveal = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      const view = el.getBoundingClientRect();
      const rect = event.target.getBoundingClientRect();
      const below = rect.bottom + 8 - view.bottom;
      const above = rect.top - 8 - view.top;
      if (below > 0) el.scrollTo({ top: el.scrollTop + Math.min(below, above) });
      else if (above < 0) el.scrollTo({ top: el.scrollTop + above });
    };
    el.addEventListener("focusin", reveal);
    return () => el.removeEventListener("focusin", reveal);
  }, []);
  useEffect(() => {
    const el = box.current;
    const first = result && el?.querySelector('[data-mark]:not([data-mark="right"])');
    if (!el || !first) return;
    const part = first.closest(".part, td") ?? first;
    const top = part.getBoundingClientRect().top - el.getBoundingClientRect().top;
    el.scrollTo({ top: el.scrollTop + top - 8 });
  }, [result]);
  return (
    <div ref={box} className="qs" data-testid="questions">
      {children}
    </div>
  );
}

interface ItemBodyProps {
  view: RankedItemView;
  draft: Answer;
  set: (draft: Answer) => void;
  locked: boolean;
  result: Marks | null;
  /** A code item's open file. */
  open: string;
  onOpen: (path: string) => void;
  /** Shown at the end of a stepped kind's question row (isStepped); other kinds ignore it. */
  actions?: ReactNode;
}

/**
 * The item's prompt (not a code item's) and inputs, by kind, with each part's mark once there is
 * a result. A staged kind puts its prompt and program in a stem over its questions: a stepped
 * kind one question at a time, the others all of them, scrolling. The draft always has the view's
 * kind: both come from one view. Ranked games and due work show their items with it.
 */
export function ItemBody(props: ItemBodyProps): ReactNode {
  const { view, result } = props;
  const body = <KindBody {...props} />;
  if (view.kind === "code") return body;
  if (!isStaged(view)) {
    return (
      <>
        <Prompt view={view} />
        {body}
      </>
    );
  }
  return (
    <>
      <div className="stem" data-testid="stem">
        <Prompt view={view} />
        {(view.kind === "trace" || view.kind === "predict") && <Listing program={view.program} />}
      </div>
      {isStepped(view) ? body : <Questions result={result}>{body}</Questions>}
    </>
  );
}

/** The inputs of one kind. */
function KindBody(props: ItemBodyProps): ReactNode {
  const { view, draft, set, locked, result, open, onOpen, actions } = props;
  const common = { set, locked, result };
  if (view.kind === "trace" && draft.kind === "trace") {
    return <Trace view={view} draft={draft} {...common} actions={actions} />;
  }
  if (view.kind === "predict" && draft.kind === "predict") {
    return <Predict view={view} draft={draft} {...common} actions={actions} />;
  }
  if (view.kind === "code" && draft.kind === "code") {
    return <Code view={view} draft={draft} {...common} open={open} onOpen={onOpen} />;
  }
  if (view.kind === "table" && draft.kind === "table") {
    return <Table view={view} draft={draft} {...common} />;
  }
  if (view.kind === "multipleChoice" && draft.kind === "multipleChoice") {
    return <MultipleChoice view={view} draft={draft} {...common} />;
  }
  if (view.kind === "form" && draft.kind === "form") {
    return <Form view={view} draft={draft} {...common} />;
  }
  if (view.kind === "written" && draft.kind === "written") {
    return <Written view={view} draft={draft} {...common} />;
  }
  return null;
}

/** Credit as the player reads it: whole, or to one decimal. */
export function score(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

function Play({ subconceptId, view }: { subconceptId: string; view: ItemView }) {
  const key = sessionKey(subconceptId, view.ref);
  const session = useDrillSession(key, view);
  useEffect(() => {
    setOpen(key, true);
    return () => setOpen(key, false);
  }, [key]);
  const claude = useClaudeStatus();
  const { result, marking, error } = session;
  const locked = marking || result !== null;
  const running = session.run?.state === "running";
  const file = openFile(session);
  const multiFile = session.draft.kind === "code" && typeof session.draft.program !== "string";
  // A judged item cannot be marked without Claude Code, and submitting would only reveal it.
  const noJudge = view.judged && claude !== null && claude.state !== "ready";
  // Submit and the score. A stepped item shows them in its question row; the others below.
  const foot = (
    <div className="dfoot" data-testid="drill-foot">
      {view.kind === "code" &&
        (running ? (
          <button type="button" className="btn sm" onClick={stopRun}>
            Stop
          </button>
        ) : (
          <button
            type="button"
            className="btn sm"
            onClick={() => void run(key, subconceptId, view)}
          >
            {multiFile ? `Run ${file}` : "Run"}
          </button>
        ))}
      {result ? (
        <>
          <span className="score" data-testid="drill-score" data-correct={result.correct}>
            <b className="num">
              {score(result.score.got)} / {result.score.of}
            </b>
            {result.correct ? (
              <span className="plus">All right</span>
            ) : !result.complete ? (
              <span className="warn">Some parts could not be marked</span>
            ) : null}
          </span>
          {!result.logged && (
            <span className="warn">Not saved yet; it is saved with the next attempt.</span>
          )}
          <button type="button" className="btn sm" onClick={() => retry(key)}>
            Try again
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            className="btn primary sm"
            disabled={marking || noJudge}
            onClick={() => void submit(key, subconceptId, view)}
          >
            Submit
          </button>
          {noJudge && !marking && (
            <span className="warn" data-testid="needs-judge">
              {claudeStatusText(claude)}. Submit needs it to mark this item.
            </span>
          )}
        </>
      )}
      {marking && <span>Marking</span>}
      {error && (
        <span className="minus" role="alert">
          {error}
        </span>
      )}
    </div>
  );
  return (
    <div
      className={isStaged(view) ? "drill staged" : "drill"}
      data-kind={view.kind}
      data-ref={`${view.ref.section}/${view.ref.id}`}
      data-testid="drill"
    >
      {view.kind === "code" && <Prompt view={view} />}
      <ItemBody
        view={view}
        draft={session.draft}
        set={(draft) => setDraft(key, draft)}
        locked={locked}
        result={result}
        open={file}
        onOpen={(path) => setFile(key, path)}
        actions={foot}
      />
      {!isStepped(view) && foot}
      {session.run && <ScratchRun run={session.run} />}
    </div>
  );
}

/** Read first boxes the player opened or closed, by item, for this run of the app. */
const readFirstToggled = new Map<string, boolean>();

/**
 * The Learn rows and links an item builds on, as a box that folds to one line. It starts folded
 * once every row in it is read, or when the item needs the height, and open otherwise; the
 * player's toggle wins after that.
 */
function ReadFirst({
  id,
  subconceptId,
  readFirst,
  tall,
}: {
  /** The item's key, under which the player's toggle is kept. */
  id: string;
  subconceptId: string;
  readFirst: SubconceptItem[];
  /** True for an item that fills the pane (isStaged): an open box would squeeze its program. */
  tall: boolean;
}) {
  const { go } = useAppShell();
  const lessons = readFirst.filter((row) => row.kind !== "reading");
  const links = readFirst.flatMap((row) =>
    row.kind === "reading" ? [...row.links, ...row.references] : [],
  );
  const read = lessons.filter((row) => row.done).length;
  const [open, setOpen] = useState(
    () => readFirstToggled.get(id) ?? (!tall && (lessons.length === 0 || read < lessons.length)),
  );
  const toggle = () => {
    readFirstToggled.set(id, !open);
    setOpen(!open);
  };
  return (
    <div className="readfirst" data-open={open} data-testid="read-first">
      <button type="button" className="rfhead" aria-expanded={open} onClick={toggle}>
        <Icon name="right" className="ic chev" />
        <b>Read first</b>
        {lessons.length > 0 && (
          <span className="count">
            {read} of {lessons.length} read
          </span>
        )}
      </button>
      {open && (
        <div className="rfbody">
          {lessons.map((row) => (
            <button
              key={row.key}
              type="button"
              className="ln"
              onClick={() => go({ screen: "subconcept", id: subconceptId, item: row.key })}
            >
              <Prose text={row.title} />
            </button>
          ))}
          {links.map((link) => (
            <a key={link.url} className="ln" href={link.url} target="_blank" rel="noreferrer">
              {link.title}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * A drill, exercise or question: the Learn rows and links it builds on, then the item as the
 * drill engine serves it, to play.
 */
export function DrillPane({
  subconceptId,
  item,
  readFirst,
}: {
  subconceptId: string;
  item: Extract<SubconceptItem, { kind: "drill" | "exercise" | "question" }>;
  /** The Learn rows that item.readFirst names. */
  readFirst: SubconceptItem[];
}) {
  const load = useDrills(subconceptId);
  const view =
    load && "drills" in load
      ? load.drills.items.find(
          (v) => v.ref.section === item.ref.section && v.ref.id === item.ref.id,
        )
      : undefined;
  return (
    <>
      {readFirst.length > 0 && load && (
        <ReadFirst
          id={`${subconceptId}/${item.key}`}
          subconceptId={subconceptId}
          readFirst={readFirst}
          tall={view !== undefined && isStaged(view)}
        />
      )}
      {!load ? (
        <p className="muted">Loading</p>
      ) : "error" in load ? (
        <p className="minus" role="alert">
          {load.error}
        </p>
      ) : view ? (
        <Play subconceptId={subconceptId} view={view} />
      ) : (
        <p className="minus">The drill engine has no such item.</p>
      )}
    </>
  );
}
