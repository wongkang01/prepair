// The study assistant: an on-demand chat in the app's sidebar threads. One session per phase,
// with the phase's rules in its system prompt, so a stricter phase never inherits a looser
// conversation. Same isolation as the examiner: no built-in tools, none of the user's
// settings. Its only tools read the player's notes; it has no way to write one.
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { claudeEnv, sessionCwd } from "./env";
import { assistantPhase } from "./phase";
import { assistantMessage, assistantSystemPrompt } from "./prompts";
import { MessageQueue, sessionInfo, textOf } from "./session";
import type {
  AssistantChoice,
  AssistantContext,
  AssistantInput,
  AssistantQuestion,
  AssistantSession,
  NotesReader,
  ReadyClaude,
  SessionInfo,
} from "./types";

const SERVER_NAME = "prepair";

/** The assistant's tool names as the session sees them. */
const ASSISTANT_TOOLS = ["list_notes", "read_note"].map((name) => `mcp__${SERVER_NAME}__${name}`);

type AgentSdk = typeof import("@anthropic-ai/claude-agent-sdk");

/** Read-only tools over the notes bundle, served in-process. */
function notesTools(sdk: AgentSdk, notes: NotesReader) {
  const text = (value: string) => ({ content: [{ type: "text" as const, text: value }] });
  return sdk.createSdkMcpServer({
    name: SERVER_NAME,
    alwaysLoad: true,
    tools: [
      sdk.tool(
        "list_notes",
        "Lists every note in the player's notes folder, one path per line, relative to the folder root.",
        {},
        async () => text((await notes.list()).join("\n") || "The notes folder is empty."),
        { annotations: { readOnlyHint: true } },
      ),
      sdk.tool(
        "read_note",
        "Returns one of the player's notes with numbered lines (line number, a tab, the line). Lines 1 onward include the YAML frontmatter.",
        {
          path: z
            .string()
            .describe(
              "The note's path as list_notes gives it, such as dsa/arrays/hash-tracking.md.",
            ),
        },
        async ({ path }) => {
          try {
            const content = await notes.read(path);
            if (content === null) return text(`There is no note at ${path}.`);
            return text(
              content
                .split("\n")
                .map((line, i) => `${i + 1}\t${line}`)
                .join("\n"),
            );
          } catch (error) {
            return text(
              `Cannot read ${path}: ${error instanceof Error ? error.message : String(error)}`,
            );
          }
        },
        { annotations: { readOnlyHint: true } },
      ),
    ],
  });
}

export function startAssistant(claude: ReadyClaude, input: AssistantInput): AssistantSession {
  const { phase, notes, onEvent } = input;
  if (phase === "testing") throw new Error("The assistant is locked during Testing");
  const id = randomUUID();
  const abortController = new AbortController();
  const queue = new MessageQueue();
  let busy = false;
  let closed = false;
  let lastPrimer: string | null = null;
  let earlier = input.earlier ?? [];
  let choice = input.choice;
  let resolveInfo: (info: SessionInfo) => void = () => {};
  let rejectInfo: (error: Error) => void = () => {};
  const info = new Promise<SessionInfo>((resolve, reject) => {
    resolveInfo = resolve;
    rejectInfo = reject;
  });
  // Callers that never read info must not see an unhandled rejection.
  info.catch(() => {});

  async function start() {
    const sdk = await import("@anthropic-ai/claude-agent-sdk");
    return sdk.query({
      prompt: queue,
      options: {
        pathToClaudeCodeExecutable: claude.path,
        model: choice.model,
        ...(choice.effort ? { effort: choice.effort } : {}),
        systemPrompt: assistantSystemPrompt(phase === "learn" ? "learn" : "practice"),
        // No built-in tools: no files, shell, web, subagents or skills. Only the notes tools.
        tools: [],
        mcpServers: { [SERVER_NAME]: notesTools(sdk, notes) },
        strictMcpConfig: true,
        allowedTools: ASSISTANT_TOOLS,
        permissionMode: "dontAsk",
        // None of the user's settings, CLAUDE.md, skills, plugins or hooks.
        settingSources: [],
        skills: [],
        persistSession: false,
        includePartialMessages: true,
        verbatimPrompts: true,
        cwd: sessionCwd(),
        env: claudeEnv(claude.configDir),
        abortController,
      },
    });
  }
  const live = start();

  /** Moves the running session to another model or effort. The conversation stays. */
  async function use(next: AssistantChoice): Promise<void> {
    const session = await live;
    if (next.model !== choice.model) await session.setModel(next.model);
    if (next.effort !== choice.effort) {
      await session.applyFlagSettings({ effortLevel: next.effort });
    }
    choice = next;
  }

  async function run(): Promise<void> {
    let turnText: string[] = [];
    for await (const message of await live) {
      if (abortController.signal.aborted) return;
      switch (message.type) {
        case "system":
          if (message.subtype === "init") resolveInfo(sessionInfo(message));
          break;
        case "stream_event": {
          const { event } = message;
          // Text after a tool call is a new paragraph, as in the finished message.
          if (
            event.type === "content_block_start" &&
            event.content_block.type === "text" &&
            turnText.length > 0
          ) {
            onEvent({ type: "assistant_delta", text: "\n\n" });
          } else if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            onEvent({ type: "assistant_delta", text: event.delta.text });
          }
          break;
        }
        case "assistant": {
          const text = textOf(message);
          if (text) turnText.push(text);
          break;
        }
        case "result": {
          if (message.subtype !== "success" || message.is_error) {
            const detail =
              message.subtype === "success" ? message.result : message.errors.join("; ");
            throw new Error(`Assistant failed (${message.subtype}): ${detail}`);
          }
          onEvent({ type: "assistant_message", text: turnText.join("\n\n").trim() });
          turnText = [];
          busy = false;
          onEvent({ type: "assistant_ready" });
          break;
        }
      }
    }
  }

  function fail(error: unknown): void {
    queue.close();
    const message = error instanceof Error ? error.message : String(error);
    rejectInfo(new Error(message));
    if (abortController.signal.aborted) return;
    // Claude Code may still run when only a change of model failed.
    abortController.abort();
    onEvent({ type: "assistant_failed", message });
  }
  run().catch(fail);

  return {
    id,
    phase,
    info,
    ask(question: AssistantQuestion, context: AssistantContext, next: AssistantChoice) {
      if (closed) throw new Error("The assistant session is closed");
      if (busy) throw new Error("The assistant is still answering");
      if (assistantPhase(context) !== phase) {
        throw new Error(`This page is in another phase than the session (${phase})`);
      }
      if (!question.text.trim() && !question.skill) throw new Error("The question is empty");
      busy = true;
      const primer = context.subconcept?.primer ?? null;
      const includePrimer = primer !== null && primer !== lastPrimer;
      if (primer !== null) lastPrimer = primer;
      const message = assistantMessage(question, context, includePrimer, earlier);
      earlier = [];
      use(next).then(() => queue.push(message, true), fail);
    },
    close() {
      closed = true;
      abortController.abort();
      queue.close();
    },
  };
}
