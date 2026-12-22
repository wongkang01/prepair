// The draggable inner edge of a sidebar. Dragging it, or the arrow keys while it has focus, sets
// the sidebar's width: the app's grid follows the pointer through a CSS variable, and the width
// is stored once, when the drag ends.
import { type KeyboardEvent, type PointerEvent, useEffect, useRef } from "react";

export function ResizeEdge({
  side,
  label,
  width,
  min,
  max,
  clamp,
  onSet,
}: {
  /** Which sidebar the edge belongs to: the left one grows rightwards, the right one leftwards. */
  side: "left" | "right";
  /** The edge's accessible name, which tells the two sidebars' edges apart. */
  label: string;
  width: number;
  min: number;
  max: number;
  clamp: (width: number) => number;
  onSet: (width: number) => void;
}) {
  const variable = side === "left" ? "--sidebar" : "--right";
  // The drag in progress, if any. The edge can go away mid-drag (the left sidebar folds to a
  // rail when a game starts), and the width on screen must still be the width stored.
  const drag = useRef<(() => void) | null>(null);
  useEffect(() => () => drag.current?.(), []);
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    event.preventDefault();
    const edge = event.currentTarget;
    const app = edge.closest<HTMLElement>(".app");
    edge.setPointerCapture(event.pointerId);
    // The width follows how far the pointer has moved, so it does not jump to the pointer when
    // the edge is grabbed off its centre.
    const startX = event.clientX;
    const outward = side === "left" ? 1 : -1;
    let latest = width;
    let moved = false;
    const move = (e: globalThis.PointerEvent) => {
      latest = clamp(width + outward * (e.clientX - startX));
      moved = true;
      app?.style.setProperty(variable, `${latest}px`);
      edge.setAttribute("aria-valuenow", String(latest));
    };
    const finish = () => {
      drag.current = null;
      edge.removeEventListener("pointermove", move);
      edge.removeEventListener("pointerup", finish);
      edge.removeEventListener("pointercancel", finish);
      edge.removeEventListener("lostpointercapture", finish);
      if (moved) onSet(latest);
    };
    drag.current = finish;
    edge.addEventListener("pointermove", move);
    edge.addEventListener("pointerup", finish);
    edge.addEventListener("pointercancel", finish);
    edge.addEventListener("lostpointercapture", finish);
  }
  function onKeyDown(event: KeyboardEvent) {
    // The arrow that points away from the sidebar's own side widens it.
    const wider = side === "left" ? "ArrowRight" : "ArrowLeft";
    const narrower = side === "left" ? "ArrowLeft" : "ArrowRight";
    if (event.key === wider) onSet(width + 16);
    else if (event.key === narrower) onSet(width - 16);
    else return;
    event.preventDefault();
  }
  return (
    // biome-ignore lint/a11y/useSemanticElements: an hr cannot take pointer drags
    <div
      className="resize"
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={width}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
    />
  );
}
