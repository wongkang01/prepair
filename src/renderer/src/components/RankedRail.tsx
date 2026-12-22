// The rail inside the pane of a ranked game or of due work: title, a large clock, the items in
// order (done, on screen, later), what is at stake, and the way out at its foot.
import type { ReactNode } from "react";
import { Icon } from "./Icon";

export interface RailItem {
  key: string;
  /** The group heading the item sits under; a new heading starts where it changes. */
  group: string;
  /** Null for items not numbered, such as the probes that follow a placement probe. */
  n: number | null;
  name: string;
  state: "done" | "now" | "later";
  /** Makes the row a button, for a rail whose items can be moved between. */
  onOpen?: () => void;
  /** Shown at the row's end, such as the RR a done item changed; a check when done otherwise. */
  end?: ReactNode;
}

export function RankedRail({
  title,
  crumb,
  clock,
  clockNote,
  bar,
  items,
  stakes,
  children,
}: {
  title: string;
  crumb: string;
  clock: string;
  clockNote: string;
  /** The share of time left, 0 to 1, or null for no bar: an elapsed clock, or a score. */
  bar: number | null;
  items: RailItem[];
  /** Label and value rows. */
  stakes: [ReactNode, ReactNode][];
  /** Under the stakes: the way out. */
  children: ReactNode;
}) {
  return (
    <aside className="gb-rail" aria-label={title}>
      <div className="gb-head">
        <b>{title}</b>
        <span className="sub">{crumb}</span>
      </div>
      <div className={bar === null ? "gb-clock up" : "gb-clock"}>
        <span className="num" data-testid="rail-clock">
          {clock}
        </span>
        <span className="sub">{clockNote}</span>
      </div>
      {bar !== null && (
        <div className="gb-bar" aria-hidden="true">
          <i style={{ width: `${Math.round(bar * 100)}%` }} />
        </div>
      )}
      <ol className="gb-items">
        {items.map((item, i) => {
          const row = {
            className: `i ${item.state}`,
            "aria-current": item.state === "now" ? ("step" as const) : undefined,
            children: (
              <>
                <span className="n num">{item.n ?? ""}</span>
                <span>{item.name}</span>
                <span className="s">
                  {item.end ?? (item.state === "done" && <Icon name="check" className="ic sm" />)}
                </span>
              </>
            ),
          };
          return (
            <li key={item.key} className="gi">
              {item.group !== items[i - 1]?.group && <span className="h">{item.group}</span>}
              {item.onOpen ? (
                <button type="button" data-testid="rail-item" onClick={item.onOpen} {...row} />
              ) : (
                <span {...row} />
              )}
            </li>
          );
        })}
      </ol>
      <div className="gb-stakes">
        {stakes.map(([label, value], i) => (
          // The rows are fixed for the game; their order is their identity.
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed rows
          <div key={i}>
            <span>{label}</span>
            <span>{value}</span>
          </div>
        ))}
        {children}
      </div>
    </aside>
  );
}
