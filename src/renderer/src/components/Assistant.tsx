// A thread tab of the sidebar: one conversation with the study assistant. What it may say
// follows the phase of the page (see ai-host/phase.ts). It can read the player's notes, and a
// note it cites shows as a chip that opens the note in a tab at the cited line.
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import type { AssistantContext, AssistantPhase } from "../../../shared/ipc";
import { ask, prepareThread, useThread } from "../assistant";
import { baseName, type NoteTarget } from "../notes";
import { IS_MAC } from "../platform";
import type { ThreadTab } from "../sidebar";
import { Icon } from "./Icon";
import { Markdown } from "./Markdown";

export const PHASE_LABEL: Record<AssistantPhase, string> = {
  learn: "Learn: answers allowed",
  practice: "Practice: hints only",
  testing: "Testing: locked",
};

/** Kept separate from ThreadView so typing never re-renders the Markdown transcript above it. */
function AssistantComposer({
  threadId,
  context,
  locked,
  readyToSend,
  takesFocus,
}: {
  threadId: string;
  context: AssistantContext;
  locked: boolean;
  readyToSend: boolean;
  takesFocus: boolean;
}) {
  const [draft, setDraft] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  const canSend = readyToSend && draft.trim() !== "";

  // A thread the player opens takes focus, unless they are working in the page.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only as it opens
  useEffect(() => {
    if (takesFocus && !document.activeElement?.closest("main")) box.current?.focus();
  }, []);

  function send(event?: FormEvent) {
    event?.preventDefault();
    if (!canSend) return;
    ask(threadId, draft, context);
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) send();
  }

  return (
    <form className="composer" onSubmit={send}>
      <textarea
        ref={box}
        aria-label="Ask the assistant"
        value={draft}
        disabled={locked}
        onFocus={() => {
          if (!locked) prepareThread(threadId, context);
        }}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
      />
      <div className="foot">
        <span className="sub">{locked ? "" : `${IS_MAC ? "⌘" : "Ctrl"} Enter sends`}</span>
        <button type="submit" className="btn primary" disabled={!canSend}>
          Send
        </button>
      </div>
    </form>
  );
}

export function ThreadView({
  tab,
  takesFocus,
  context,
  phase,
  page,
  onOpenNote,
}: {
  tab: ThreadTab;
  /** Whether it takes focus as it opens: not when it only appears beside the tab in use. */
  takesFocus: boolean;
  context: AssistantContext;
  /** The page's phase now. A thread from another phase shows nothing. */
  phase: AssistantPhase;
  /** The page, and its step, as the context line names it. */
  page: string;
  onOpenNote(target: NoteTarget): void;
}) {
  const stored = useThread(tab.threadId);
  const thread = stored?.phase === phase ? stored : undefined;
  const end = useRef<HTMLDivElement>(null);
  const locked = phase === "testing";
  const state = thread?.state ?? "idle";
  const readyToSend = !locked && thread !== undefined && state !== "thinking";
  const hasThread = thread !== undefined;

  // Warm the assistant session as soon as a thread tab is shown, without sending a request.
  useEffect(() => {
    if (!locked && hasThread) prepareThread(tab.threadId, context);
  }, [locked, hasThread, tab.threadId, context]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scrolls when the conversation grows
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [thread?.turns.length, thread?.streaming]);

  return (
    <>
      <div className="srow">
        <Icon name="chat" className="ic kind-thread" />
        <b className="title">{thread?.title ?? ""}</b>
        <span className="end muted">{PHASE_LABEL[phase]}</span>
      </div>
      <div className="sbody thread" data-state={state}>
        <div className="context">
          <span className="muted">Context</span>
          {context.note && (
            <button
              type="button"
              className="chip"
              title={context.note}
              onClick={() => context.note && onOpenNote({ path: context.note, line: null })}
            >
              <Icon name="note" />
              <span className="name">{baseName(context.note)}</span>
            </button>
          )}
          <span className="tag">{page}</span>
        </div>
        {thread?.turns.length === 0 && !thread.streaming && (
          <p className="muted">
            {locked
              ? "Off during tests. It opens again on Learn and Practice steps."
              : "Ask about this page or your notes."}
          </p>
        )}
        {thread?.turns.map((turn, i) =>
          turn.role === "assistant" ? (
            // Turns are append-only, so the index is stable.
            // biome-ignore lint/suspicious/noArrayIndexKey: append-only list
            <div key={i} className="reply md" data-role="assistant">
              <Markdown text={turn.text} base="" chips onOpenNote={onOpenNote} />
            </div>
          ) : (
            // biome-ignore lint/suspicious/noArrayIndexKey: append-only list
            <p key={i} className="ask" data-role="you">
              {turn.text}
            </p>
          ),
        )}
        {thread?.streaming && <div className="reply streaming">{thread.streaming}</div>}
        {state === "failed" && (
          <p className="error" data-testid="assistant-error">
            {thread?.error}
          </p>
        )}
        <div ref={end} />
      </div>
      <AssistantComposer
        threadId={tab.threadId}
        context={context}
        locked={locked}
        readyToSend={readyToSend}
        takesFocus={takesFocus}
      />
    </>
  );
}
