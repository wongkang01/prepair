// The assistant's input box: text that grows from two lines to eight, "@" for a menu of the
// player's notes and "/" at the start for one of the study skills, then the model and the send
// button, which stops the reply while one streams. Mentions and the skill are painted as tokens
// by a copy of the text that sits exactly under the real one.
import {
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { SKILLS } from "../../../ai-host/skills";
import type { AssistantContext } from "../../../shared/ipc";
import { ask, prepareThread, setDraft, stop, useDraft } from "../assistant";
import { baseName, dirOf, useNotesTree } from "../notes";
import {
  type Completion,
  completionAt,
  matchingNotes,
  matchingSkills,
  mentionable,
  parseQuestion,
  tokensIn,
} from "../question";
import { Icon, type IconName } from "./Icon";
import { ModelPicker } from "./ModelPicker";

interface Choice {
  /** What goes in the text, with its sign. */
  insert: string;
  icon: IconName;
  name: string;
  detail: string;
}

function choicesFor(
  { kind, query }: Completion,
  notes: readonly string[],
  own: string | undefined,
): Choice[] {
  if (kind === "skill") {
    return matchingSkills(query).map((name) => ({
      insert: `/${name}`,
      icon: "skill",
      name,
      detail: SKILLS[name].description,
    }));
  }
  return matchingNotes(notes, query, own).map((path) => ({
    insert: `@${path}`,
    icon: "note",
    name: baseName(path),
    detail: dirOf(path),
  }));
}

/** The list over the box. Focus stays in the text: the arrow keys move the highlight. */
function Menu({
  id,
  label,
  choices,
  active,
  onActive,
  onChoose,
}: {
  id: string;
  label: string;
  choices: Choice[];
  active: number;
  onActive(index: number): void;
  onChoose(choice: Choice): void;
}) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);
  return (
    <div ref={list} id={id} className="pop menu" role="listbox" aria-label={label}>
      {choices.map((choice, i) => (
        // biome-ignore lint/a11y/useKeyWithClickEvents: the text box takes the keys
        // biome-ignore lint/a11y/useFocusableInteractive: aria-activedescendant names the option
        <div
          key={choice.insert}
          id={`${id}-${i}`}
          role="option"
          aria-selected={i === active}
          className="opt"
          onMouseMove={() => i !== active && onActive(i)}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onChoose(choice)}
        >
          <Icon name={choice.icon} />
          <span className="name">{choice.name}</span>
          <span className="muted">{choice.detail}</span>
        </div>
      ))}
    </div>
  );
}

/** The text again, with its tokens marked, in the same place line for line. */
function Painted({ text, notes }: { text: string; notes: string[] }) {
  const parts = [];
  let from = 0;
  for (const token of tokensIn(text, notes)) {
    parts.push(
      text.slice(from, token.start),
      <mark key={token.start}>{text.slice(token.start, token.end)}</mark>,
    );
    from = token.end;
  }
  // A last empty line takes no height without something in it.
  return [...parts, text.slice(from), "\u200b"];
}

/** Kept separate from ThreadView so typing never re-renders the Markdown transcript above it. */
export function AskBox({
  box,
  threadId,
  context,
  locked,
  ready,
  thinking,
  takesFocus,
}: {
  box: RefObject<HTMLTextAreaElement | null>;
  threadId: string;
  context: AssistantContext;
  locked: boolean;
  /** The thread takes a question now. */
  ready: boolean;
  /** A reply is streaming, which the button stops. */
  thinking: boolean;
  takesFocus: boolean;
}) {
  const draft = useDraft(threadId);
  const tree = useNotesTree();
  const notes = useMemo(() => mentionable(tree), [tree]);
  const paint = useRef<HTMLDivElement>(null);
  const menuId = useId();
  /** Where the cursor is, or null while text is selected or focus is elsewhere. */
  const [caret, setCaret] = useState<number | null>(null);
  const [highlight, setHighlight] = useState({ query: "", index: 0 });
  /** The start of a completion the player closed with Escape. */
  const [dismissed, setDismissed] = useState<number | null>(null);
  const canSend = ready && draft.trim() !== "";

  const completion = caret === null || locked ? null : completionAt(draft, caret, notes);
  const open = completion && completion.start !== dismissed ? completion : null;
  const choices = open ? choicesFor(open, notes, context.note) : [];
  const query = open ? `${open.kind}:${open.query}` : "";
  const active = highlight.query === query ? Math.min(highlight.index, choices.length - 1) : 0;
  if (!completion && dismissed !== null) setDismissed(null);

  // A thread the player opens takes focus, unless they are working in the page.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only as it opens
  useEffect(() => {
    if (takesFocus && !document.activeElement?.closest("main")) box.current?.focus();
  }, []);

  function readCaret() {
    const text = box.current;
    if (text) setCaret(text.selectionStart === text.selectionEnd ? text.selectionStart : null);
  }

  /** Replaces what was typed of it, as an edit the player can undo. */
  function choose(choice: Choice) {
    const text = box.current;
    if (!text || !open) return;
    text.focus();
    text.setSelectionRange(open.start, open.start + 1 + open.query.length);
    const spaced = /^\s/.test(draft.slice(text.selectionEnd));
    document.execCommand("insertText", false, spaced ? choice.insert : `${choice.insert} `);
  }

  function send(event?: FormEvent) {
    event?.preventDefault();
    if (!canSend) return;
    ask(threadId, parseQuestion(draft, notes), context);
    setDraft(threadId, "");
    box.current?.focus();
  }

  /** True when the key was for the open menu. */
  function menuKey(event: KeyboardEvent): boolean {
    if (choices.length === 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
      return false;
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    const choice = choices[active];
    if (step) {
      setHighlight({ query, index: (active + step + choices.length) % choices.length });
    } else if ((event.key === "Enter" || event.key === "Tab") && choice) choose(choice);
    else if (event.key === "Escape") setDismissed(open?.start ?? null);
    else return false;
    return true;
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter and the arrows belong to an input method while it composes.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (menuKey(event)) {
      event.preventDefault();
      event.stopPropagation();
    } else if (event.key === "Enter" && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      send();
    } else if (event.key === "Backspace" && caret !== null) {
      // A token goes as a whole: selected here, and deleted by the key itself.
      const token = tokensIn(draft, notes).find((t) => t.end === caret);
      if (token) event.currentTarget.setSelectionRange(token.start, token.end);
    }
  }

  return (
    <form className="askbox" data-locked={locked ? "" : undefined} onSubmit={send}>
      {choices.length > 0 && open && (
        <Menu
          id={menuId}
          label={open.kind === "skill" ? "Skills" : "Notes"}
          choices={choices}
          active={active}
          onActive={(index) => setHighlight({ query, index })}
          onChoose={choose}
        />
      )}
      <div className="text">
        <div ref={paint} className="paint" aria-hidden="true">
          <Painted text={draft} notes={notes} />
        </div>
        <textarea
          ref={box}
          aria-label="Ask the assistant"
          aria-autocomplete="list"
          aria-controls={choices.length > 0 ? menuId : undefined}
          aria-activedescendant={choices.length > 0 ? `${menuId}-${active}` : undefined}
          placeholder={locked ? "" : "Ask anything. @ notes, / skills"}
          value={draft}
          disabled={locked}
          onFocus={() => {
            if (!locked) prepareThread(threadId, context);
            readCaret();
          }}
          onBlur={() => setCaret(null)}
          onChange={(event) => {
            setDraft(threadId, event.target.value);
            readCaret();
          }}
          onSelect={readCaret}
          onScroll={(event) => {
            if (paint.current) paint.current.scrollTop = event.currentTarget.scrollTop;
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      <div className="foot">
        {!locked && <ModelPicker onPicked={() => box.current?.focus()} />}
        {thinking ? (
          <button
            key="stop"
            type="button"
            className="send"
            aria-label="Stop"
            title="Stop"
            onClick={(event) => {
              // The second click of a double click on Send is not a wish to stop.
              if (event.detail > 1) return;
              stop(threadId);
              box.current?.focus();
            }}
          >
            <Icon name="stop" />
          </button>
        ) : (
          <button
            key="send"
            type="submit"
            className="send"
            aria-label="Send"
            title="Send"
            disabled={!canSend}
          >
            <Icon name="up" />
          </button>
        )}
      </div>
    </form>
  );
}
