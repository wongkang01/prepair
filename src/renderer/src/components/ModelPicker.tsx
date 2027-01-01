// The assistant's model and effort: one button in the input box, and a popup with a column for
// each. What is on offer comes from the player's Claude Code (see main/ai.ts).
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import type { AssistantChoice, AssistantModel, Effort } from "../../../shared/ipc";
import { chooseModel, loadModels, useModels } from "../assistant";
import { useClaudeStatus } from "../claude";
import { Icon } from "./Icon";

const EFFORT_LABEL: Record<Effort, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  xhigh: "Extra high",
  max: "Max",
};

const BAR_BOX = 14;
const TALLEST_BAR = 12;

/** Rising bars, one per level of the model, filled up to the given one. */
function EffortBars({ efforts, effort }: { efforts: Effort[]; effort: Effort }) {
  const filled = efforts.indexOf(effort) + 1;
  const width = efforts.length * 4 - 2;
  return (
    <svg
      className="bars"
      width={width}
      height={BAR_BOX}
      viewBox={`0 0 ${width} ${BAR_BOX}`}
      aria-hidden="true"
    >
      {efforts.map((level, i) => {
        const height = TALLEST_BAR - (efforts.length - 1 - i) * 2;
        return (
          <rect
            key={level}
            x={i * 4}
            y={TALLEST_BAR - height}
            width={2}
            height={height}
            opacity={i < filled ? 1 : 0.35}
          />
        );
      })}
    </svg>
  );
}

/** Up and Down move within a column, Left and Right between the columns. */
function moveFocus(event: KeyboardEvent<HTMLElement>): void {
  const columns = [...event.currentTarget.querySelectorAll('[role="radiogroup"]')].map((group) => [
    ...group.querySelectorAll<HTMLElement>('[role="radio"]'),
  ]);
  const focused = document.activeElement;
  if (!(focused instanceof HTMLElement)) return;
  const at = columns.findIndex((rows) => rows.includes(focused));
  const rows = columns[at];
  if (!rows) return;
  const index = rows.indexOf(focused);
  const side = (column: HTMLElement[] | undefined) =>
    column?.find((row) => row.tabIndex === 0) ?? column?.[0];
  const next = {
    ArrowDown: rows[Math.min(index + 1, rows.length - 1)],
    ArrowUp: rows[Math.max(index - 1, 0)],
    ArrowLeft: side(columns[at - 1]),
    ArrowRight: side(columns[at + 1]),
  }[event.key];
  if (!event.key.startsWith("Arrow")) return;
  event.preventDefault();
  next?.focus();
}

function Popup({
  models,
  choice,
  onDone,
}: {
  models: AssistantModel[];
  choice: AssistantChoice;
  /** Called once an effort is picked, or a model that has none. */
  onDone(): void;
}) {
  const popup = useRef<HTMLDivElement>(null);
  const current = models.find((m) => m.id === choice.model);
  const efforts = current?.efforts ?? [];
  useEffect(() => {
    popup.current?.querySelector<HTMLElement>('[role="radio"][tabindex="0"]')?.focus();
  }, []);
  return (
    <div
      ref={popup}
      className="pop picker"
      role="dialog"
      aria-label="Model and effort"
      onKeyDown={moveFocus}
    >
      <div role="radiogroup" aria-label="Model">
        <div className="head">Model</div>
        {models.map((model, i) => (
          // biome-ignore lint/a11y/useSemanticElements: arrow keys move here without choosing
          <button
            key={model.id}
            type="button"
            role="radio"
            className="opt"
            aria-checked={model === current}
            tabIndex={model === current || (!current && i === 0) ? 0 : -1}
            onClick={() => {
              chooseModel({ model: model.id, effort: choice.effort });
              if (model.efforts.length === 0) onDone();
            }}
          >
            <span className="name">{model.name}</span>
            {model === current && <Icon name="check" className="ic on" />}
          </button>
        ))}
      </div>
      {efforts.length > 0 && (
        <div role="radiogroup" aria-label="Effort">
          <div className="head">Effort</div>
          {efforts.map((effort, i) => (
            // biome-ignore lint/a11y/useSemanticElements: arrow keys move here without choosing
            <button
              key={effort}
              type="button"
              role="radio"
              className="opt"
              aria-checked={effort === choice.effort}
              tabIndex={effort === choice.effort || (!choice.effort && i === 0) ? 0 : -1}
              onClick={() => {
                chooseModel({ model: choice.model, effort });
                onDone();
              }}
            >
              <EffortBars efforts={efforts} effort={effort} />
              <span className="name">{EFFORT_LABEL[effort]}</span>
              {effort === choice.effort && <Icon name="check" className="ic on" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Nothing until the models are known: without Claude Code there is nothing to pick. */
export function ModelPicker({ onPicked }: { onPicked(): void }) {
  const offered = useModels();
  const ready = useClaudeStatus()?.state === "ready";
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Again after each check of Claude Code: another profile folder can offer other models.
  useEffect(() => {
    if (ready) loadModels();
  }, [ready]);

  useEffect(() => {
    if (!open) return;
    function onDown(event: MouseEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  if (!offered) return null;
  const { models, choice } = offered;
  const model = models.find((m) => m.id === choice.model);
  const name = model?.name ?? choice.model;
  // A model without effort levels keeps the level picked before, for the next model.
  const level = model?.efforts.length ? choice.effort : null;
  const effort = level && EFFORT_LABEL[level];
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Escape closes from the button and the popup
    <div
      ref={root}
      className="model"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.stopPropagation();
        setOpen(false);
        button.current?.focus();
      }}
      onBlur={(event) => {
        // Tab out of the popup closes it.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={button}
        type="button"
        className="mbtn"
        aria-label={`Model and effort: ${[name, effort].filter(Boolean).join(", ")}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {model && level && <EffortBars efforts={model.efforts} effort={level} />}
        <span className="name">{name}</span>
        {effort && <span className="muted">{effort}</span>}
      </button>
      {open && (
        <Popup
          models={models}
          choice={choice}
          onDone={() => {
            setOpen(false);
            onPicked();
          }}
        />
      )}
    </div>
  );
}
