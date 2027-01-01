// The attempt in progress at each drill, exercise and question, kept by item while the app runs:
// the draft answer, the marking state, the last result and the code item's scratch run. It lives
// outside the pane, so a draft and a pending result survive moving to another row and back.
import { useSyncExternalStore } from "react";
import type {
  Answer,
  AttemptResult,
  ItemRef,
  ItemView,
  Program,
  RankedItemView,
  ScratchRunResult,
} from "../../shared/ipc";
import { submitDrillAttempt } from "./data";

export type RunState =
  | { state: "running" }
  | { state: "done"; out: ScratchRunResult }
  | { state: "failed"; error: string };

export interface DrillSession {
  draft: Answer;
  /** Time spent on this attempt before the pane was last opened. */
  spentMs: number;
  /** When the pane was opened, or null while another row is open. */
  openedAt: number | null;
  marking: boolean;
  result: AttemptResult | null;
  /** Why the last submission or run failed in the engine. */
  error: string | null;
  run: RunState | null;
  /** The file open in a multi-file code item's editor, which Run runs. */
  file: string | null;
}

type ProgramFiles = Exclude<Program, string>;

/** A program as files; a single source string is `single`. */
export function programFiles(program: Program, single = "main.py"): ProgramFiles {
  return typeof program === "string" ? [{ path: single, code: program }] : program;
}

/**
 * A multi-file code item without a main.py gets an empty one in the editor, so Run has
 * something to start from. It is the player's scratch file and never submitted.
 */
function needsScratchMain(view: Extract<RankedItemView, { kind: "code" }>): boolean {
  return typeof view.starter !== "string" && !view.starter.some((f) => f.path === "main.py");
}

/** The file an edit starts on: the one its question names, or main.py where it names none. */
function editFile(program: Program, question: string): { file?: string } {
  const named = programFiles(program).filter((f) => question.includes(f.path));
  return named.length === 1 && named[0] ? { file: named[0].path } : {};
}

/**
 * An unanswered draft of the item's answer shape. Edit lines start at 0, meaning unset; the
 * predict outcome starts unanswered like its follow-ups, so no choice is made for the player.
 * Ranked games and due work start their drafts here too.
 */
export function emptyDraft(view: RankedItemView): Answer {
  switch (view.kind) {
    case "trace":
      return { kind: "trace", checkpoints: view.checkpoints.map(() => "") };
    case "predict":
      return {
        kind: "predict",
        outcome: null,
        // An outcome follow-up stays null until the player answers it.
        followUps: view.followUps.map((f) =>
          f.asks === "edit"
            ? { kind: "edit", ...editFile(view.program, f.question), line: 0, replacement: "" }
            : null,
        ),
      };
    case "code":
      return {
        kind: "code",
        program:
          typeof view.starter === "string"
            ? view.starter
            : [...view.starter, ...(needsScratchMain(view) ? [{ path: "main.py", code: "" }] : [])],
      };
    case "table":
      return {
        kind: "table",
        rows: view.rows.map(() => Object.fromEntries(view.columns.map((c) => [c.id, ""]))),
      };
    case "multipleChoice":
      return { kind: "multipleChoice", option: "" };
    case "form":
      return { kind: "form", fields: Object.fromEntries(view.fields.map((f) => [f.id, ""])) };
    case "written":
      return { kind: "written", text: "" };
  }
}

/** The draft as the engine takes it: unset edits are unanswered, the scratch main.py stays. */
export function toAnswer(view: RankedItemView, draft: Answer): Answer {
  if (draft.kind === "predict") {
    return {
      ...draft,
      followUps: draft.followUps.map((f) =>
        f?.kind === "edit" && (f.line < 1 || f.replacement.trim() === "") ? null : f,
      ),
    };
  }
  if (draft.kind === "code" && view.kind === "code" && needsScratchMain(view)) {
    return { ...draft, program: programFiles(draft.program).filter((f) => f.path !== "main.py") };
  }
  return draft;
}

export function sessionKey(subconceptId: string, ref: ItemRef): string {
  return `${subconceptId}:${ref.section}/${ref.id}`;
}

const sessions = new Map<string, DrillSession>();
const listeners = new Set<() => void>();

function update(key: string, change: Partial<DrillSession>): void {
  const session = sessions.get(key);
  if (!session) return;
  sessions.set(key, { ...session, ...change });
  for (const listener of listeners) listener();
}

/** An error from main as the player reads it. */
export function errorMessage(e: unknown): string {
  // Errors from main arrive as "Error invoking remote method 'x': Error: why".
  const text = e instanceof Error ? e.message : String(e);
  return text.replace(/^Error invoking remote method '[^']+': (?:\w*Error: )?/, "");
}

/** The item's session, created on first use. */
export function useDrillSession(key: string, view: ItemView): DrillSession {
  if (!sessions.has(key)) {
    sessions.set(key, {
      draft: emptyDraft(view),
      spentMs: 0,
      openedAt: null,
      marking: false,
      result: null,
      error: null,
      run: null,
      file: null,
    });
  }
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => sessions.get(key) as DrillSession,
  );
}

/** Starts or stops the clock on the attempt as its pane opens and closes. */
export function setOpen(key: string, open: boolean): void {
  const session = sessions.get(key);
  if (!session) return;
  const now = Date.now();
  if (open && session.openedAt === null) update(key, { openedAt: now });
  if (!open && session.openedAt !== null) {
    update(key, { openedAt: null, spentMs: session.spentMs + now - session.openedAt });
  }
}

export function setDraft(key: string, draft: Answer): void {
  update(key, { draft });
}

/** The file a code item's editor shows, which Run runs: the one picked, or the first. */
export function openFile(session: DrillSession): string {
  const files = session.draft.kind === "code" ? programFiles(session.draft.program) : [];
  return files.find((f) => f.path === session.file)?.path ?? files[0]?.path ?? "main.py";
}

export function setFile(key: string, file: string): void {
  update(key, { file });
}

/** Marks the draft. The result stays until the player starts another attempt. */
export async function submit(key: string, subconceptId: string, view: ItemView): Promise<void> {
  const session = sessions.get(key);
  if (!session || session.marking) return;
  const now = Date.now();
  const durationMs = session.spentMs + (session.openedAt === null ? 0 : now - session.openedAt);
  // A finished scratch run is of the code before this submission: it goes.
  update(key, {
    marking: true,
    error: null,
    run: session.run?.state === "running" ? session.run : null,
  });
  try {
    const result = await submitDrillAttempt({
      subconceptId,
      ref: view.ref,
      answer: toAnswer(view, session.draft),
      durationMs,
    });
    update(key, { marking: false, result });
  } catch (e) {
    update(key, { marking: false, error: errorMessage(e) });
  }
}

/** Another attempt: keeps the answer to edit, drops the result and restarts the clock. */
export function retry(key: string): void {
  const session = sessions.get(key);
  if (!session) return;
  update(key, {
    result: null,
    error: null,
    spentMs: 0,
    openedAt: session.openedAt === null ? null : Date.now(),
  });
}

/**
 * Runs the code item's program from the editor, ungraded, with the file open in the editor as
 * __main__. A new run stops the one before.
 */
export async function run(key: string, subconceptId: string, view: ItemView): Promise<void> {
  const session = sessions.get(key);
  if (session?.draft.kind !== "code") return;
  update(key, { run: { state: "running" } });
  try {
    const out = await window.prepair.runDrillCode({
      subconceptId,
      ref: view.ref,
      program: session.draft.program,
      entry: openFile(session),
    });
    update(key, { run: { state: "done", out } });
  } catch (e) {
    update(key, { run: { state: "failed", error: errorMessage(e) } });
  }
}

/** Stops the run in progress; its result comes back marked cancelled. */
export function stopRun(): void {
  void window.prepair.cancelDrillRun();
}
