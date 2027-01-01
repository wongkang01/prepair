// The AI host's public interface. Pure types: safe to import from the renderer.
import type { PlayerNotes, Subconcept } from "../content/schema";
import type { JudgeRequest, JudgeVerdict } from "../drill-host/types";
import type { Grade } from "./grade";
import type { SkillName } from "./skills";

/** Result of looking for the local Claude Code install. */
/**
 * What detection found. `configDir` is the Claude Code configuration folder the check used
 * (CLAUDE_CONFIG_DIR), or null for Claude Code's own default. A ready status carries it so every
 * session started from it runs on the same folder. "folder_missing": the chosen folder is gone.
 */
export type ClaudeStatus =
  | { state: "missing"; searched: string[] }
  | { state: "folder_missing"; configDir: string }
  | { state: "outdated"; path: string; version: string; minVersion: string }
  | { state: "logged_out"; path: string; version: string; configDir: string | null }
  | { state: "error"; path: string; message: string }
  | {
      state: "ready";
      path: string;
      version: string;
      authMethod: string;
      subscriptionType: string | null;
      /** The signed-in Claude account's email, when Claude Code reports it. */
      email: string | null;
      configDir: string | null;
    };

export type ReadyClaude = Extract<ClaudeStatus, { state: "ready" }>;

export interface TranscriptTurn {
  role: "examiner" | "player";
  text: string;
}

/** What the examiner session reported about itself at startup. Used to prove isolation. */
export interface SessionInfo {
  claudeCodeVersion: string;
  model: string;
  tools: string[];
  mcpServers: string[];
  plugins: { name: string; path: string }[];
  skills: string[];
  apiKeySource: string;
  cwd: string;
}

/** Events a running match emits, in order. */
export type MatchEvent =
  | { type: "examiner_delta"; text: string }
  | { type: "examiner_message"; text: string }
  | { type: "awaiting_answer"; answersGiven: number; maxAnswers: number }
  | { type: "grading" }
  | { type: "graded"; grade: Grade }
  | { type: "failed"; message: string };

export interface MatchResult {
  transcript: TranscriptTurn[];
  grade: Grade;
  endedBy: "examiner" | "answer_limit";
  session: SessionInfo;
  costUsd: { examiner: number; judge: number };
  durationMs: number;
}

export interface MatchInput {
  subconcept: Subconcept;
  notes: PlayerNotes;
  onEvent: (event: MatchEvent) => void;
}

export interface MatchSession {
  readonly id: string;
  /** Sends the player's answer. Only valid after an `awaiting_answer` event. */
  submitAnswer(text: string): void;
  /** Stops the match. `done` then rejects. */
  abort(): void;
  /** Resolves with the graded result, or rejects if the match fails or is aborted. */
  readonly done: Promise<MatchResult>;
}

/** The seven steps of the subconcept loop. */
export type LoopStepName =
  "primer" | "drills" | "notes" | "recall" | "leetcode" | "reimplement" | "review";

/**
 * What the assistant may say. Learn: explain and answer. Practice: hints and questions only.
 * Testing: no assistant at all. The app sets it from the step (see phase.ts), never the model.
 */
export type AssistantPhase = "learn" | "practice" | "testing";

/**
 * Where the player is, as the assistant sees it. Only public page content and the path of the
 * page's note: never the rubric or drill answer keys. The assistant reads notes only through
 * its read-only tools (see NotesReader).
 */
export interface AssistantContext {
  page: "today" | "ladder" | "pair" | "result" | "subconcept";
  /** The note that belongs to the page, relative to the notes bundle root. Subconcepts only. */
  note?: string;
  subconcept?: {
    name: string;
    track: string;
    tier: string;
    pattern: string;
    step: LoopStepName;
    /** The primer text the page shows. */
    primer: string;
    /** Titles of the subconcept's linked problems. */
    problems: string[];
    /**
     * The open drill, exercise or question: its prompt and any program it shows, without
     * answers. Empty when none is open.
     */
    drills: string[];
  };
}

/** Events an assistant session emits for each question, in order. */
export type AssistantEvent =
  | { type: "assistant_delta"; text: string }
  | { type: "assistant_message"; text: string }
  /** The reply is complete and the session takes the next question. */
  | { type: "assistant_ready" }
  | { type: "assistant_failed"; message: string };

/**
 * Read-only access to the player's notes bundle, behind the bundle's own path guard. The
 * assistant's tools use it; nothing in the AI host can write a note.
 */
export interface NotesReader {
  /** Every note's path, relative to the bundle root. */
  list(): Promise<string[]>;
  /** A note's full text, or null when it does not exist. Rejects a path outside the bundle. */
  read(path: string): Promise<string | null>;
}

/** How hard a model thinks, as Claude Code names it. */
export type Effort = "low" | "medium" | "high" | "xhigh" | "max";

/** A model the player's Claude Code offers. */
export interface AssistantModel {
  /** The full model id, such as claude-opus-5-5. */
  id: string;
  name: string;
  /** The effort levels the model has, lowest first. Empty for a model without them. */
  efforts: Effort[];
}

/** What the assistant answers with. `effort` is null for a model without effort levels. */
export interface AssistantChoice {
  model: string;
  effort: Effort | null;
}

/** A question to the assistant, as the player composed it. */
export interface AssistantQuestion {
  /** What they typed, without the skill. Mentions stay in it as @path. Can be empty with a skill. */
  text: string;
  skill: SkillName | null;
  /** The paths of the notes they mentioned. */
  notes: string[];
}

/** One thing said in an assistant conversation. */
export type AssistantTurn =
  | ({ role: "you" } & AssistantQuestion)
  /** `stopped`: the player cut the reply off here, maybe before its first word. */
  | { role: "assistant"; text: string; stopped?: boolean };

export interface AssistantInput {
  /** Fixed for the session. A new phase needs a new session. */
  phase: AssistantPhase;
  /**
   * What was said in this conversation before, oldest first, when the session replaces one
   * that was closed: for being idle, by a stopped reply or by a rewind. Sent to the model with
   * the first question, so it knows exactly these turns.
   */
  earlier?: readonly AssistantTurn[];
  /** The model and effort to start on. Each question can change them. */
  choice: AssistantChoice;
  notes: NotesReader;
  onEvent: (event: AssistantEvent) => void;
}

export interface AssistantSession {
  readonly id: string;
  readonly phase: Exclude<AssistantPhase, "testing">;
  /**
   * Sends a question with the page the player is on, answered by the given model and effort.
   * Throws when that page belongs to another phase, or while the previous reply is still
   * streaming. The question's notes must exist: the caller checks them.
   */
  ask(question: AssistantQuestion, context: AssistantContext, choice: AssistantChoice): void;
  close(): void;
  /** What the session reported about itself at startup. Resolves after the first question. */
  readonly info: Promise<SessionInfo>;
}

export interface AiHost {
  /** Finds `claude`, reads its version and login state. Never throws. */
  /** Looks for Claude Code and its sign-in in the given configuration folder (null: default). */
  detect(configDir: string | null): Promise<ClaudeStatus>;
  /** Runs one recall match through the given install. */
  startMatch(claude: ReadyClaude, input: MatchInput): MatchSession;
  /** The models the given install offers for the assistant. */
  assistantModels(claude: ReadyClaude): Promise<AssistantModel[]>;
  /** Starts an assistant conversation for one phase. Throws for the Testing phase. */
  startAssistant(claude: ReadyClaude, input: AssistantInput): AssistantSession;
  /** Marks drill answers against the content's recorded answers, for the drill engine. */
  judgeAnswers(
    claude: ReadyClaude,
    request: JudgeRequest,
    abortController: AbortController,
  ): Promise<{ verdicts: JudgeVerdict[]; costUsd: number }>;
}
