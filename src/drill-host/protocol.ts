// Messages between the pool (pool.ts) and one interpreter's worker thread (worker.ts).

/** The Python sources every interpreter loads: the checker's runner and the drill harness. */
export interface PythonSources {
  /** scripts/content/pyrun.py: the content checker's own runner, imported as `pyrun`. */
  pyrun: string;
  /** src/drill-host/harness.py, imported as `harness`. */
  harness: string;
}

export interface WorkerInit {
  /**
   * "snapshot": boot Pyodide, load the harness, reply with the memory snapshot and stop.
   * "interpreter": start from `snapshot` (or boot fully when it is null) and run jobs.
   */
  mode: "snapshot" | "interpreter";
  python: PythonSources;
  /** One byte: the pool writes 2 (SIGINT) to interrupt the running Python code. */
  interrupt: SharedArrayBuffer;
  /** PYTHONHASHSEED, fixed so set order is the same for every player and every run. */
  hashSeed: string;
  /** Pyodide's memory with the harness loaded, shared by every interpreter. */
  snapshot: SharedArrayBuffer | null;
}

export interface WorkerRequest {
  id: number;
  job: HarnessJob;
}

export type WorkerReply =
  | { type: "snapshot"; snapshot: SharedArrayBuffer }
  | { type: "ready"; bootMs: number }
  | { type: "failed"; message: string }
  | { type: "result"; id: number; result: unknown; memoryBytes: number }
  | { type: "crashed"; id: number; message: string };

export interface PyFile {
  path: string;
  code: string;
}

/** A hidden test as the content file writes it. */
export type HiddenTest = { setup?: string | undefined; call: string } & (
  | { expected: string }
  | { raises: string }
);

/** A probe as pyrun.run_job takes it (see scripts/content/python.ts). */
export interface Probe {
  expr: string;
  expected: string;
  at?: {
    file?: string | undefined;
    line: number;
    when?: string | undefined;
    hit?: number | "last" | "all" | "deepest" | "count" | undefined;
    moment: "before" | "after";
  };
}

/** A typed value and what it is right against. */
export interface TypedValue {
  typed: string;
  /** Python expressions: the recorded answer, and the other values accepted. */
  expected: string;
  accept: string[];
  /** How many outer levels of brackets may be any (items.ts freeBrackets). */
  freeBrackets: number;
}

/** The jobs harness.py runs. */
export type HarnessJob =
  | { kind: "run"; files: PyFile[]; entry: string }
  | { kind: "trace"; files: PyFile[]; entry: string; probes: Probe[] }
  /** Writes a hidden test's files to a fresh workspace, outside the player's time limit. */
  | { kind: "prepare"; files: PyFile[] }
  /** Runs one hidden test in the workspace the last prepare job made. */
  | {
      kind: "test";
      single: boolean;
      /** Builtin names the reference solution also defines, which the solution may shadow. */
      keep: string[];
      /** Only what the call needs: the expected value never reaches player code. */
      test: { setup?: string | undefined; call: string };
    }
  /** Content only: returned values, as harness.encode wrote them, against expected expressions. */
  | { kind: "compare"; items: { got: unknown; expected: string }[] }
  /** Content only: the builtin names a reference solution defines. */
  | { kind: "names"; source: string }
  | { kind: "check"; files: PyFile[]; forbidden: string[] }
  /** Content only: typed answers against an expected value and the other values accepted. */
  | { kind: "values"; items: TypedValue[] };
