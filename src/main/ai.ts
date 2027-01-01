import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { app, BrowserWindow, dialog } from "electron";
import { z } from "zod";
import { createAiHost } from "../ai-host";
import { DEFAULT_ASSISTANT_CHOICE } from "../ai-host/config";
import { assistantPhase } from "../ai-host/phase";
import { SkillNameSchema } from "../ai-host/skills";
import type {
  AiHost,
  AssistantChoice,
  AssistantContext,
  AssistantModel,
  AssistantSession,
  ClaudeStatus,
  MatchSession,
  ReadyClaude,
} from "../ai-host/types";
import { subconceptContent } from "../shared/content";
import type { ClaudeFolder, EventChannel, IpcHandlers, PrepairEvents } from "../shared/ipc";
import {
  AssistantChoiceSchema,
  readAssistantChoice,
  saveAssistantChoice,
} from "./assistant-choice";
import {
  DEFAULT_CLAUDE_FOLDER,
  isFolder,
  readClaudeFolder,
  saveClaudeFolder,
} from "./claude-folder";
import type { Ladder } from "./ladder";
import type { NotesBundle } from "./notes";

type AiHandlers = Pick<
  IpcHandlers,
  | "detectClaude"
  | "startMatch"
  | "submitAnswer"
  | "abortMatch"
  | "startAssistant"
  | "askAssistant"
  | "closeAssistant"
  | "getAssistantModels"
  | "setAssistantChoice"
  | "getClaudeFolder"
  | "chooseClaudeFolder"
  | "resetClaudeFolder"
>;

/** Shared Claude status cache and judge runner used by both AI and drill handlers. */
export interface MainClaude {
  detect(): Promise<ClaudeStatus>;
  recheck(): Promise<ClaudeStatus>;
  judgeAnswers: AiHost["judgeAnswers"];
  /** True while a recall match runs. */
  matchRunning(): boolean;
  /** Ends every assistant session, with any reply in progress. */
  closeAssistants(): void;
}

/** How long a ready Claude Code check stays cached before re-checking the CLI. */
const READY_CACHE_MS = 60_000;

/** Maximum live assistant sessions kept at once; older idle sessions are closed first. */
const MAX_ASSISTANTS = 2;

/** Idle assistant sessions close after this quiet period so Claude CLI processes do not pile up. */
const ASSISTANT_IDLE_MS = 5 * 60_000;

/** How long a list of models is used before Claude Code is asked again. */
const MODELS_CACHE_MS = 10 * 60_000;

/** The page a question is asked from. Its step decides the phase, so an unknown one is refused. */
const ContextSchema = z.object({
  page: z.enum(["today", "ladder", "pair", "result", "subconcept"]),
  note: z.string().exactOptional(),
  subconcept: z
    .object({
      name: z.string(),
      track: z.string(),
      tier: z.string(),
      pattern: z.string(),
      step: z.enum(["primer", "notes", "drills", "leetcode", "recall", "reimplement", "review"]),
      primer: z.string(),
      problems: z.array(z.string()),
      drills: z.array(z.string()),
    })
    .exactOptional(),
}) satisfies z.ZodType<AssistantContext>;

/** What the renderer sends with a question, and the turns said before. */
const QuestionSchema = z.object({
  text: z.string().max(100_000),
  skill: SkillNameSchema.nullable(),
  notes: z.array(z.string()).max(50),
});
const EarlierSchema = z.array(
  z.discriminatedUnion("role", [
    QuestionSchema.extend({ role: z.literal("you") }),
    z.object({
      role: z.literal("assistant"),
      text: z.string(),
      stopped: z.boolean().default(false),
    }),
  ]),
);

/**
 * The player's pick on what Claude Code offers now: the default when the picked model is gone,
 * and a level the model has when it lacks the picked one.
 */
function offeredChoice(models: AssistantModel[], picked: AssistantChoice | null): AssistantChoice {
  const wanted = picked ?? DEFAULT_ASSISTANT_CHOICE;
  const model = models.find((m) => m.id === wanted.model);
  if (!model) return DEFAULT_ASSISTANT_CHOICE;
  const effort = [wanted.effort, DEFAULT_ASSISTANT_CHOICE.effort].find(
    (level) => level && model.efforts.includes(level),
  );
  return { model: model.id, effort: effort ?? model.efforts[0] ?? null };
}

interface TrackedAssistant {
  /** The install the session runs on. */
  claude: ReadyClaude;
  session: AssistantSession;
  busy: boolean;
  started: boolean;
  timer: NodeJS.Timeout | null;
}

function broadcast<E extends EventChannel>(channel: E, payload: PrepairEvents[E]): void {
  for (const window of BrowserWindow.getAllWindows()) window.webContents.send(channel, payload);
}

/**
 * Exposes the AI host to the renderer. Matches and assistant sessions run in the main process,
 * which also enforces closed book: no assistant session may start or answer while a match runs,
 * and starting a match ends every assistant session. The examiner gets the player's note for
 * the subconcept from the bundle; the assistant reads the bundle through read-only tools. A
 * graded match goes into the ladder log. `assertNotTesting` throws while a ranked game runs,
 * which closes matches and the assistant too.
 *
 * Every Claude Code it starts or probes runs in the player's chosen configuration folder (see
 * claude-folder.ts). A change applies to the next session: the folder travels in the ready
 * status, so a running match keeps its folder through examiner and judge, and a reply or a
 * judging in progress finishes on the folder it began with. Idle assistant sessions close, and
 * the renderer restarts them on the new folder with the conversation so far.
 */
export function aiHandlers(
  notes: NotesBundle,
  ladder: Ladder,
  assertCanWrite?: () => void,
  assertNotTesting?: () => void,
): { handlers: AiHandlers; claude: MainClaude } {
  const host = createAiHost();
  let configDir = readClaudeFolder();
  let cachedReady: { status: ReadyClaude; at: number } | null = null;
  let inflightDetect: Promise<ClaudeStatus> | null = null;

  function recordStatus(status: ClaudeStatus): ClaudeStatus {
    // A check that started before the folder changed is not cached.
    const current = status.state === "ready" && status.configDir === configDir;
    cachedReady = current ? { status, at: Date.now() } : null;
    return status;
  }

  // Start checking Claude Code at app launch so Setup and the sidebar rarely wait on it.
  let initialDetect: Promise<ClaudeStatus> | null = host.detect(configDir).then(recordStatus);
  const matches = new Map<string, MatchSession>();
  const assistants = new Map<string, TrackedAssistant>();
  let picked = readAssistantChoice();
  let modelsCache: { claude: string; at: number; list: Promise<AssistantModel[]> } | null = null;

  /** The models of one install and profile folder, asked for again once the list is old. */
  function models(ready: ReadyClaude): Promise<AssistantModel[]> {
    const claude = JSON.stringify([ready.path, ready.version, ready.configDir, ready.email]);
    if (modelsCache?.claude === claude && Date.now() - modelsCache.at < MODELS_CACHE_MS) {
      return modelsCache.list;
    }
    const entry = { claude, at: Date.now(), list: host.assistantModels(ready) };
    modelsCache = entry;
    entry.list.catch(() => {
      if (modelsCache === entry) modelsCache = null;
    });
    return entry.list;
  }

  /** What the next question runs on. Without a list of models it is the default. */
  async function currentChoice(ready: ReadyClaude): Promise<AssistantChoice> {
    return offeredChoice(await models(ready).catch(() => []), picked);
  }

  function detect(force = false): Promise<ClaudeStatus> {
    if (initialDetect) {
      const pending = initialDetect;
      initialDetect = null;
      return pending;
    }
    // A chosen folder deleted since the last check is not used from the cache.
    if (cachedReady && configDir && !existsSync(configDir)) cachedReady = null;
    if (!force && cachedReady && Date.now() - cachedReady.at < READY_CACHE_MS) {
      return Promise.resolve(cachedReady.status);
    }
    if (inflightDetect) return inflightDetect;
    const run = host.detect(configDir).then(recordStatus);
    inflightDetect = run;
    void run.finally(() => {
      if (inflightDetect === run) inflightDetect = null;
    });
    return run;
  }

  function invalidateAndRecheck(): Promise<ClaudeStatus> {
    cachedReady = null;
    return detect(true);
  }

  async function readyClaude(): Promise<ReadyClaude> {
    const claude = await detect();
    if (claude.state !== "ready") throw new Error(`Claude Code is not ready (${claude.state})`);
    return claude;
  }

  function match(matchId: string): MatchSession {
    const found = matches.get(matchId);
    if (!found) throw new Error(`No running match ${matchId}`);
    return found;
  }

  function assistantEntry(sessionId: string): TrackedAssistant {
    if (matches.size > 0) throw new Error("The assistant is locked during a recall match");
    assertNotTesting?.();
    const found = assistants.get(sessionId);
    if (!found) throw new Error(`No assistant session ${sessionId}`);
    return found;
  }

  function closeAssistantEntry(sessionId: string): void {
    const entry = assistants.get(sessionId);
    if (!entry) return;
    if (entry.timer) clearTimeout(entry.timer);
    assistants.delete(sessionId);
    entry.session.close();
  }

  function armIdleTimer(sessionId: string, entry: TrackedAssistant): void {
    if (entry.timer) clearTimeout(entry.timer);
    entry.timer = setTimeout(() => {
      if (!entry.busy) closeAssistantEntry(sessionId);
    }, ASSISTANT_IDLE_MS);
  }

  function evictIdleAssistant(): void {
    if (assistants.size < MAX_ASSISTANTS) return;
    for (const [id, entry] of assistants) {
      if (!entry.busy) {
        closeAssistantEntry(id);
        return;
      }
    }
  }

  function closeAssistants(): void {
    for (const entry of assistants.values()) {
      if (entry.timer) clearTimeout(entry.timer);
      entry.session.close();
    }
    assistants.clear();
  }

  /** Uses another Claude Code folder from the next session on, and forgets the last check. */
  async function setFolder(next: string | null): Promise<ClaudeFolder> {
    if (next !== null && !(await isFolder(next))) {
      throw new Error("not-found: That folder does not exist");
    }
    await saveClaudeFolder(next);
    configDir = next;
    cachedReady = null;
    initialDetect = null;
    inflightDetect = null;
    for (const [id, entry] of assistants) if (!entry.busy) closeAssistantEntry(id);
    return folder();
  }

  function folder(): ClaudeFolder {
    return { configDir, defaultDir: DEFAULT_CLAUDE_FOLDER };
  }

  function closeMatches(): void {
    for (const session of matches.values()) session.abort();
    matches.clear();
  }

  app.on("will-quit", () => {
    closeAssistants();
    closeMatches();
  });

  const claude: MainClaude = {
    detect: () => detect(),
    recheck: () => invalidateAndRecheck(),
    judgeAnswers: (ready, request, controller) => host.judgeAnswers(ready, request, controller),
    matchRunning: () => matches.size > 0,
    closeAssistants,
  };

  return {
    claude,
    handlers: {
      // Explicit UI checks consume the launch probe once, then always probe fresh.
      detectClaude: () => detect(true),
      async startMatch(subconceptId) {
        assertCanWrite?.();
        assertNotTesting?.();
        const subconcept = await subconceptContent(subconceptId);
        if (!subconcept) throw new Error(`No content for subconcept ${subconceptId}`);
        const ready = await readyClaude();
        closeAssistants();
        const body = await notes.matchNotes(subconceptId);
        // Events can fire before startMatch returns, so the id is read through this holder.
        const holder: { id?: string } = {};
        let started = false;
        let session: MatchSession;
        try {
          session = host.startMatch(ready, {
            subconcept,
            notes: { subconceptId, body },
            onEvent: (event) => {
              if (
                event.type === "examiner_delta" ||
                event.type === "examiner_message" ||
                event.type === "awaiting_answer"
              ) {
                started = true;
              } else if (event.type === "failed" && !started) {
                void invalidateAndRecheck();
              } else if (event.type === "graded" && holder.id) {
                // Recorded before the renderer hears of the grade, so it can ask for the result.
                void ladder.recordRecall(holder.id, subconcept, event.grade);
              }
              if (holder.id) broadcast("matchEvent", { matchId: holder.id, event });
            },
          });
        } catch (error) {
          void invalidateAndRecheck();
          throw error;
        }
        holder.id = session.id;
        matches.set(session.id, session);
        session.done
          .catch(() => {
            // Failure was already reported to the renderer as a "failed" event.
          })
          .finally(() => matches.delete(session.id));
        return { matchId: session.id, subconceptName: subconcept.name };
      },
      submitAnswer: (matchId, text) => match(matchId).submitAnswer(text),
      abortMatch: (matchId) => match(matchId).abort(),

      async startAssistant(page, earlier) {
        const context = ContextSchema.parse(page);
        if (matches.size > 0) throw new Error("The assistant is locked during a recall match");
        assertNotTesting?.();
        // The phase comes from the page, decided here and not by the model.
        const phase = assistantPhase(context);
        if (phase === "testing") throw new Error("The assistant is locked during Testing");
        const turns = EarlierSchema.parse(earlier ?? []);
        const ready = await readyClaude();
        const choice = await currentChoice(ready);
        if (matches.size > 0) throw new Error("The assistant is locked during a recall match");
        assertNotTesting?.();
        evictIdleAssistant();
        const holder: { id?: string; entry?: TrackedAssistant } = {};
        let session: AssistantSession;
        try {
          session = host.startAssistant(ready, {
            phase,
            earlier: turns,
            choice,
            notes: { list: () => notes.paths(), read: (path) => notes.read(path) },
            onEvent: (event) => {
              const id = holder.id;
              const entry = holder.entry;
              if (entry && id) {
                if (event.type === "assistant_delta" || event.type === "assistant_message") {
                  entry.started = true;
                } else if (event.type === "assistant_ready") {
                  entry.started = true;
                  entry.busy = false;
                  // The folder changed during the reply: the next question starts on the new one.
                  if (entry.claude.configDir === configDir) armIdleTimer(id, entry);
                  else closeAssistantEntry(id);
                } else if (event.type === "assistant_failed") {
                  entry.busy = false;
                  if (!entry.started) void invalidateAndRecheck();
                  if (entry.timer) clearTimeout(entry.timer);
                  assistants.delete(id);
                }
              }
              if (id) broadcast("assistantEvent", { sessionId: id, event });
            },
          });
        } catch (error) {
          void invalidateAndRecheck();
          throw error;
        }
        const entry: TrackedAssistant = {
          claude: ready,
          session,
          busy: false,
          started: false,
          timer: null,
        };
        holder.id = session.id;
        holder.entry = entry;
        assistants.set(session.id, entry);
        armIdleTimer(session.id, entry);
        return { sessionId: session.id, phase };
      },
      async askAssistant(sessionId, asked, page) {
        const question = QuestionSchema.parse(asked);
        const context = ContextSchema.parse(page);
        const entry = assistantEntry(sessionId);
        if (entry.busy) throw new Error("The assistant is still answering");
        // Move to the back of the map so LRU eviction closes the least recently used session.
        assistants.delete(sessionId);
        assistants.set(sessionId, entry);
        if (entry.timer) {
          clearTimeout(entry.timer);
          entry.timer = null;
        }
        entry.busy = true;
        try {
          const [choice, paths] = await Promise.all([
            currentChoice(entry.claude),
            question.notes.length > 0 ? notes.paths() : Promise.resolve<string[]>([]),
          ]);
          // The session may have closed, or a match or game begun, in the meantime.
          assistantEntry(sessionId);
          const known = question.notes.filter((path) => paths.includes(path));
          entry.session.ask({ ...question, notes: known }, context, choice);
        } catch (error) {
          entry.busy = false;
          if (assistants.has(sessionId)) armIdleTimer(sessionId, entry);
          throw error;
        }
      },
      closeAssistant(sessionId) {
        closeAssistantEntry(sessionId);
      },
      async getAssistantModels() {
        const list = await models(await readyClaude());
        return { models: list, choice: offeredChoice(list, picked) };
      },
      async setAssistantChoice(next) {
        const choice = AssistantChoiceSchema.parse(next);
        const list = await models(await readyClaude());
        if (!list.some((m) => m.id === choice.model)) {
          throw new Error(`Claude Code does not offer ${choice.model}`);
        }
        // A model without effort levels keeps the level picked before, for the next model.
        picked = { model: choice.model, effort: choice.effort ?? picked?.effort ?? null };
        await saveAssistantChoice(picked);
        return { models: list, choice: offeredChoice(list, picked) };
      },
      getClaudeFolder: folder,
      async chooseClaudeFolder() {
        const options: Electron.OpenDialogOptions = {
          title: "Claude Code profile folder",
          defaultPath: configDir ?? DEFAULT_CLAUDE_FOLDER,
          properties: ["openDirectory", "showHiddenFiles"],
        };
        const window = BrowserWindow.getFocusedWindow();
        const picked = await (window
          ? dialog.showOpenDialog(window, options)
          : dialog.showOpenDialog(options));
        const path = picked.filePaths[0];
        if (picked.canceled || !path) return folder();
        return setFolder(resolve(path));
      },
      resetClaudeFolder: () => setFolder(null),
    },
  };
}
