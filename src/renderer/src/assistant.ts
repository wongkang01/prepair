// Assistant threads: each sidebar thread tab's conversation, kept here by thread id so it
// survives switching tabs, and the page context every question is sent with.
// A thread belongs to one phase. The sidebar replaces a page's threads when its phase changes
// (see sidebar.ts), and a thread never sends or shows under another phase.
// A session is the model's memory of a thread. Stopping a reply or rewinding ends it, and the next
// question starts a fresh one that is given exactly the turns the thread still shows.
import { useMemo, useSyncExternalStore } from "react";
import { assistantPhase } from "../../ai-host/phase";
import type {
  AssistantChoice,
  AssistantContext,
  AssistantModels,
  AssistantPhase,
  AssistantQuestion,
  AssistantTurn,
  ItemView,
} from "../../shared/ipc";
import { notePathFor } from "../../shared/notes";
import { useDrills, useSubconcept } from "./data";
import { questionText } from "./question";
import type { Route } from "./routes";
import { assistantStep, findItem } from "./steps";

/** idle before the first question, thinking while a reply streams, ready after it. */
export type AssistantState = "idle" | "thinking" | "ready" | "failed";

export interface Thread {
  id: string;
  phase: AssistantPhase;
  /** The page's title until the first question, then that question, shortened. */
  title: string;
  turns: AssistantTurn[];
  streaming: string;
  state: AssistantState;
  error: string | null;
}

/** An item as the page shows it before an answer: its prompt, its program and what it asks. */
function itemText(item: ItemView): string {
  const program = "program" in item ? item.program : "starter" in item ? item.starter : "";
  const files =
    typeof program === "string" ? [program] : program.map((f) => `# ${f.path}\n${f.code}`);
  return [
    `${item.title}: ${item.prompt.join(" ")}`,
    ...files.filter(Boolean).map((code) => `\`\`\`python\n${code}\n\`\`\``),
    ...("checkpoints" in item ? item.checkpoints.map((c) => `Asked: ${c.question}`) : []),
  ].join("\n");
}

/**
 * What the assistant may know about the page: public content and the page's note path. An open
 * drill, exercise or question is sent as the drill engine's public view of its prompt, never the
 * player's answer or a result, which holds the recorded answers.
 */
export function useAssistantContext(route: Route): AssistantContext {
  const id = route.screen === "subconcept" ? route.id : "";
  const view = useSubconcept(id);
  const drills = useDrills(id);
  const key = route.screen === "subconcept" ? route.item : undefined;
  return useMemo((): AssistantContext => {
    if (route.screen === "subconcept" && view) {
      const step = assistantStep(view, key);
      const items = view.sections.flatMap((section) => section.items);
      const open = findItem(view, key)?.item;
      const ref = open && "ref" in open ? open.ref : null;
      const task =
        ref && drills && "drills" in drills
          ? drills.drills.items.find((v) => v.ref.section === ref.section && v.ref.id === ref.id)
          : undefined;
      return {
        page: "subconcept",
        note: notePathFor(view.id),
        subconcept: {
          name: view.name,
          track: view.track,
          tier: view.tier,
          pattern: view.pattern,
          step,
          primer: items
            .flatMap((item) =>
              item.kind === "lesson"
                ? [`${item.title.replace(/[^.?!]$/, "$&.")} ${item.rest}`.trim(), ...item.code]
                : [],
            )
            .join("\n\n")
            .replaceAll("`", ""),
          problems: items.flatMap((item) => (item.kind === "problem" ? [item.problem.title] : [])),
          drills: task ? [itemText(task)] : [],
        },
      };
    }
    const page = route.screen === "subconcept" || route.screen === "setup" ? "today" : route.screen;
    return { page };
  }, [route.screen, view, drills, key]);
}

const threads = new Map<string, Thread>();
/** The live session of each thread that has started or warmed. */
const sessions = new Map<string, { id: string; phase: AssistantPhase }>();
/** In-flight startAssistant calls, so prepareThread and ask share one startup. */
const starting = new Map<string, Promise<{ id: string; phase: AssistantPhase } | null>>();
/** What is typed in each thread's box and not sent. */
const drafts = new Map<string, string>();
/** Streamed text not shown yet, by thread: it is added to the thread once a frame. */
const incoming = new Map<string, string>();
const listeners = new Set<() => void>();
let nextId = 0;
let listening = false;

function emit(): void {
  for (const listener of listeners) listener();
}

function update(id: string, change: (t: Thread) => Partial<Thread>): void {
  const thread = threads.get(id);
  if (!thread) return;
  threads.set(id, { ...thread, ...change(thread) });
  emit();
}

function message(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/** Shows the streamed text that has arrived since the last frame. */
function showIncoming(): void {
  for (const [id, text] of incoming) update(id, (t) => ({ streaming: t.streaming + text }));
  incoming.clear();
}

function listen(): void {
  if (listening) return;
  listening = true;
  window.prepair.on("assistantEvent", ({ sessionId, event }) => {
    const id = [...sessions].find(([, s]) => s.id === sessionId)?.[0];
    if (!id) return;
    switch (event.type) {
      case "assistant_delta":
        if (incoming.size === 0) requestAnimationFrame(showIncoming);
        incoming.set(id, (incoming.get(id) ?? "") + event.text);
        break;
      case "assistant_message":
        incoming.delete(id);
        update(id, (t) => ({
          streaming: "",
          turns: [...t.turns, { role: "assistant", text: event.text }],
        }));
        break;
      case "assistant_ready":
        update(id, () => ({ state: "ready" }));
        break;
      case "assistant_failed": {
        const thread = threads.get(id);
        sessions.delete(id);
        incoming.delete(id);
        // Ignore a silent failure from a pre-started session before the player has asked anything.
        if (thread?.state === "thinking") {
          update(id, () => ({ streaming: "", state: "failed", error: event.message }));
        }
        break;
      }
    }
  });
}

/** Starts an empty thread for one phase. Returns its id, which its sidebar tab uses. */
export function createThread(phase: AssistantPhase, title: string): string {
  listen();
  nextId += 1;
  const id = `thread-${nextId}`;
  threads.set(id, { id, phase, title, turns: [], streaming: "", state: "idle", error: null });
  emit();
  return id;
}

/** Ends a thread's session, or the one it is starting, with any reply in progress. */
function endSession(id: string): void {
  const session = sessions.get(id);
  sessions.delete(id);
  starting.delete(id);
  incoming.delete(id);
  if (session) void window.prepair.closeAssistant(session.id).catch(() => undefined);
}

/** Ends a thread's session and forgets its conversation. Called when its tab closes. */
export function closeThread(id: string): void {
  endSession(id);
  threads.delete(id);
  drafts.delete(id);
  emit();
}

/**
 * Clears every conversation, as a recall match starts. Main has already ended their sessions,
 * and the book stays closed: nothing said before the match is shown after it.
 */
export function clearThreads(): void {
  drafts.clear();
  starting.clear();
  incoming.clear();
  for (const id of threads.keys()) {
    sessions.delete(id);
    update(id, () => ({ turns: [], streaming: "", state: "idle", error: null }));
  }
}

function ensureSession(
  id: string,
  context: AssistantContext,
): Promise<{ id: string; phase: AssistantPhase } | null> {
  const existing = sessions.get(id);
  if (existing) return Promise.resolve(existing);
  const pending = starting.get(id);
  if (pending) return pending;
  // A thread that already has turns is getting a session to replace one that was closed. The new
  // session is given the conversation so far, without the question being asked.
  const thread = threads.get(id);
  const turns = thread?.turns ?? [];
  const earlier = thread?.state === "thinking" ? turns.slice(0, -1) : turns;
  const run = window.prepair.startAssistant(context, earlier).then((started) => {
    const current = threads.get(id);
    // The tab closed, the reply was stopped, the thread rewound or a recall match began while it
    // was starting: drop the session.
    if (starting.get(id) !== run || !current || current.phase !== started.phase) {
      void window.prepair.closeAssistant(started.sessionId).catch(() => undefined);
      return null;
    }
    const session = { id: started.sessionId, phase: started.phase };
    sessions.set(id, session);
    return session;
  });
  starting.set(id, run);
  void run
    .catch(() => undefined)
    .finally(() => {
      if (starting.get(id) === run) starting.delete(id);
    });
  return run;
}

/**
 * Starts the thread's assistant session ahead of the first Send so CLI startup overlaps with
 * typing. Sends no model request; failures are ignored until the player actually asks.
 */
export function prepareThread(id: string, context: AssistantContext): void {
  const thread = threads.get(id);
  const phase = assistantPhase(context);
  if (!thread || phase === "testing" || phase !== thread.phase) return;
  if (sessions.has(id) || starting.has(id)) return;
  void ensureSession(id, context).catch(() => undefined);
}

const TITLE_LENGTH = 40;

function titleFrom(question: string): string {
  const line = question.replace(/\s+/g, " ").trim();
  return line.length > TITLE_LENGTH ? `${line.slice(0, TITLE_LENGTH - 1).trimEnd()}…` : line;
}

/**
 * Asks a question in a thread with the page the player is on. Ignored when the page is now in
 * another phase than the thread, or in Testing.
 */
export function ask(id: string, question: AssistantQuestion, context: AssistantContext): void {
  const thread = threads.get(id);
  const phase = assistantPhase(context);
  if (!thread || phase === "testing" || phase !== thread.phase) return;
  const asked: AssistantTurn = { role: "you", ...question };
  update(id, (t) => ({
    title: t.turns.length === 0 ? titleFrom(questionText(question)) : t.title,
    turns: [...t.turns, asked],
    state: "thinking",
    error: null,
  }));
  // False once the player has stopped the reply, or the thread is cleared or closed.
  const waiting = () => threads.get(id)?.turns.at(-1) === asked;
  void (async () => {
    try {
      // A model picked just before asking applies to this question.
      await choosing;
      if (!waiting()) return;
      const session = await ensureSession(id, context);
      if (!session) return;
      try {
        await window.prepair.askAssistant(session.id, question, context);
      } catch (e) {
        // Main closes idle assistant sessions after a timeout or past its cap. Start a new one,
        // which is given the conversation so far.
        if (!message(e).includes("No assistant session") || !waiting()) throw e;
        sessions.delete(id);
        const fresh = await ensureSession(id, context);
        if (!fresh) return;
        await window.prepair.askAssistant(fresh.id, question, context);
      }
    } catch (e) {
      if (waiting()) update(id, () => ({ state: "failed", error: message(e) }));
    }
  })();
}

/** Stops the reply in progress. What was said so far stays, and the thread can go on. */
export function stop(id: string): void {
  if (threads.get(id)?.state !== "thinking") return;
  showIncoming();
  endSession(id);
  update(id, (t) => ({
    turns: [...t.turns, { role: "assistant", text: t.streaming.trim(), stopped: true }],
    streaming: "",
    state: "ready",
  }));
}

/** Stops every reply in progress, as a ranked game opens. */
export function stopReplies(): void {
  for (const id of threads.keys()) stop(id);
}

/**
 * Drops one of the player's messages and everything after it, and puts the message back in the
 * box. The model forgets them too: its session ends, and the next is given only the turns kept.
 */
export function rewind(id: string, index: number): void {
  const thread = threads.get(id);
  const turn = thread?.turns[index];
  if (!thread || turn?.role !== "you" || thread.state === "thinking") return;
  endSession(id);
  drafts.set(id, questionText(turn));
  const state = index === 0 ? "idle" : "ready";
  update(id, (t) => ({ turns: t.turns.slice(0, index), state, error: null }));
}

export function setDraft(id: string, text: string): void {
  drafts.set(id, text);
  emit();
}

export function useDraft(id: string): string {
  return useSyncExternalStore(subscribe, () => drafts.get(id) ?? "");
}

let models: AssistantModels | null = null;
/** The save of the latest pick, which the next question waits for. */
let choosing: Promise<void> = Promise.resolve();

/** Loads what the assistant can run on. Called again when Claude Code may have changed. */
export function loadModels(): void {
  window.prepair.getAssistantModels().then(
    (loaded) => {
      models = loaded;
      emit();
    },
    () => undefined,
  );
}

/** Picks the model and effort of every thread's next question. */
export function chooseModel(choice: AssistantChoice): void {
  if (!models) return;
  models = { ...models, choice };
  emit();
  const save = choosing
    .then(() => window.prepair.setAssistantChoice(choice))
    .then(
      (saved) => {
        if (choosing !== save) return;
        models = saved;
        emit();
      },
      // Refused: show what it really runs on.
      loadModels,
    );
  choosing = save;
}

/** The assistant's models and choice, or null until loaded. */
export function useModels(): AssistantModels | null {
  return useSyncExternalStore(subscribe, () => models);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** A thread's conversation, or undefined once it is closed. */
export function useThread(id: string): Thread | undefined {
  return useSyncExternalStore(subscribe, () => threads.get(id));
}
