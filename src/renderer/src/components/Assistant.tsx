// A thread tab of the sidebar: one conversation with the study assistant. What it may say
// follows the phase of the page (see ai-host/phase.ts). It can read the player's notes, and a
// note it cites shows as a chip that opens the note in a tab at the cited line. Each message can
// be copied, and the thread can be rewound to before any of the player's.
import { memo, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import type {
  AssistantContext,
  AssistantPhase,
  AssistantQuestion,
  AssistantTurn,
} from "../../../shared/ipc";
import { prepareThread, rewind, useThread } from "../assistant";
import { baseName, type NoteTarget } from "../notes";
import { mentionsIn, questionText } from "../question";
import type { ThreadTab } from "../sidebar";
import { AskBox } from "./AskBox";
import { CopyButton } from "./CopyButton";
import { Icon } from "./Icon";
import { Markdown } from "./Markdown";

export const PHASE_LABEL: Record<AssistantPhase, string> = {
  learn: "Learn: answers allowed",
  practice: "Practice: hints only",
  testing: "Testing: locked",
};

function NoteChip({ path, onOpenNote }: { path: string; onOpenNote(target: NoteTarget): void }) {
  return (
    <button
      type="button"
      className="chip"
      title={path}
      onClick={() => onOpenNote({ path, line: null })}
    >
      <Icon name="note" />
      <span className="name">{baseName(path)}</span>
    </button>
  );
}

/** A question as sent: its skill as a token, and its mentions as chips that open the note. */
function Question({
  question,
  onOpenNote,
}: {
  question: AssistantQuestion;
  onOpenNote(target: NoteTarget): void;
}) {
  const { text, skill, notes } = question;
  const parts: ReactNode[] = [];
  let from = 0;
  for (const token of mentionsIn(text, notes)) {
    if (token.kind !== "note") continue;
    parts.push(
      text.slice(from, token.start),
      <NoteChip key={token.start} path={token.path} onOpenNote={onOpenNote} />,
    );
    from = token.end;
  }
  return (
    <p className="ask" data-role="you">
      {skill && (
        <span className="tok">
          <Icon name="skill" />
          {skill}
        </span>
      )}
      {skill && text && " "}
      {parts}
      {text.slice(from)}
    </p>
  );
}

/** Hides a code fence still being typed out, so a code block never starts as raw backticks. */
function withoutPartialFence(text: string): string {
  return text.replace(/(^|\n)[ \t]*`{1,3}[^\n`]*$/, "$1");
}

/** One message with its buttons. `index` is its place in the thread. */
const Turn = memo(function Turn({
  turn,
  index,
  streaming,
  busy,
  onOpenNote,
  onRewind,
}: {
  turn: AssistantTurn;
  index: number;
  /** The reply is still coming in. */
  streaming: boolean;
  /** A reply is streaming somewhere in the thread, so it cannot be rewound. */
  busy: boolean;
  onOpenNote(target: NoteTarget): void;
  onRewind(index: number): void;
}) {
  if (turn.role === "you") {
    return (
      <div className="turn mine">
        <Question question={turn} onOpenNote={onOpenNote} />
        <div className="acts">
          <CopyButton text={questionText(turn)} label="Copy message" />
          <button
            type="button"
            className="iact"
            aria-label="Edit from here"
            title="Edit from here"
            disabled={busy}
            onClick={() => onRewind(index)}
          >
            <Icon name="pencil" />
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="turn">
      {turn.text && (
        <div className="reply md" data-role={streaming ? undefined : "assistant"}>
          <Markdown
            text={streaming ? withoutPartialFence(turn.text) : turn.text}
            base=""
            chips
            onOpenNote={onOpenNote}
          />
        </div>
      )}
      {turn.stopped && <p className="muted">Stopped</p>}
      {turn.text && !streaming && (
        <div className="acts">
          <CopyButton text={turn.text} label="Copy reply" />
        </div>
      )}
    </div>
  );
});

function RewindDialog({ onCancel, onRewind }: { onCancel(): void; onRewind(): void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  return (
    <dialog ref={dialog} className="confirm" aria-labelledby="rewind-title" onClose={onCancel}>
      <h2 id="rewind-title">Edit from here?</h2>
      <p>Rewinds the chat to before this message. Your message goes back in the box.</p>
      <div className="foot">
        <button type="button" className="btn sm" onClick={() => dialog.current?.close()}>
          Cancel
        </button>
        <button type="button" className="btn sm primary" onClick={onRewind}>
          Rewind
        </button>
      </div>
    </dialog>
  );
}

/** How near the end still counts as being at it, in px. */
const AT_END = 24;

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
  const box = useRef<HTMLTextAreaElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const talk = useRef<HTMLDivElement>(null);
  /** The view follows the end of the conversation until the player scrolls away from it. */
  const following = useRef(true);
  /** The message the player asked to rewind to, while the dialog is open. */
  const [rewinding, setRewinding] = useState<number | null>(null);
  const locked = phase === "testing";
  const state = thread?.state ?? "idle";
  const thinking = state === "thinking";
  const hasThread = thread !== undefined;
  const turns = thread?.turns ?? [];
  const shown: AssistantTurn[] = thread?.streaming
    ? [...turns, { role: "assistant", text: thread.streaming }]
    : turns;

  // Warm the assistant session as soon as a thread tab is shown, without sending a request.
  useEffect(() => {
    if (!locked && hasThread) prepareThread(tab.threadId, context);
  }, [locked, hasThread, tab.threadId, context]);

  // Asking always shows the question.
  const asking = turns.at(-1)?.role === "you";
  useLayoutEffect(() => {
    const view = scroller.current;
    if (!asking || !view) return;
    following.current = true;
    view.scrollTop = view.scrollHeight;
  }, [asking]);

  // Runs before each paint in which the conversation or its room changed size.
  useEffect(() => {
    const view = scroller.current;
    if (!view || !talk.current) return;
    const observer = new ResizeObserver(() => {
      if (following.current) view.scrollTop = view.scrollHeight;
    });
    observer.observe(view);
    observer.observe(talk.current);
    return () => observer.disconnect();
  }, []);

  function confirmRewind() {
    if (rewinding === null) return;
    rewind(tab.threadId, rewinding);
    setRewinding(null);
    // Once the dialog has gone and the message is in the box.
    requestAnimationFrame(() => {
      const text = box.current;
      text?.focus();
      text?.setSelectionRange(text.value.length, text.value.length);
    });
  }

  return (
    <>
      <div className="srow">
        <Icon name="chat" className="ic kind-thread" />
        <b className="title">{thread?.title ?? ""}</b>
        <span className="end muted">{PHASE_LABEL[phase]}</span>
      </div>
      <div
        ref={scroller}
        className="sbody thread"
        data-state={state}
        onScroll={(event) => {
          const view = event.currentTarget;
          following.current = view.scrollHeight - view.scrollTop - view.clientHeight < AT_END;
        }}
      >
        <div ref={talk} className="talk">
          <div className="context">
            <span className="muted">Context</span>
            {context.note && <NoteChip path={context.note} onOpenNote={onOpenNote} />}
            <span className="tag">{page}</span>
          </div>
          {thread && shown.length === 0 && (
            <p className="muted">
              {locked
                ? "Off during tests. It opens again on Learn and Practice steps."
                : "Ask about this page or your notes."}
            </p>
          )}
          {shown.map((turn, i) => (
            <Turn
              // Turns are only added and dropped at the end, so the index is stable.
              // biome-ignore lint/suspicious/noArrayIndexKey: see above
              key={i}
              turn={turn}
              index={i}
              streaming={i === turns.length}
              busy={thinking}
              onOpenNote={onOpenNote}
              onRewind={setRewinding}
            />
          ))}
          {thinking && !thread?.streaming && <p className="muted">Thinking</p>}
          {state === "failed" && (
            <p className="error" data-testid="assistant-error">
              {thread?.error}
            </p>
          )}
        </div>
      </div>
      <AskBox
        box={box}
        threadId={tab.threadId}
        context={context}
        locked={locked}
        ready={!locked && hasThread && !thinking}
        thinking={thinking}
        takesFocus={takesFocus}
      />
      {rewinding !== null && (
        <RewindDialog onCancel={() => setRewinding(null)} onRewind={confirmRewind} />
      )}
    </>
  );
}
