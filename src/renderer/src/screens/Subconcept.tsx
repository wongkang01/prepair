// The subconcept page. The overview is an outline of five collapsible sections (Learn, Drills,
// Recall match, the LeetCode set or question set, Review), one row per item. Opening a row is a
// history entry that shows a split view: a narrow outline beside the item, which folds away when
// the pane is too narrow for both. Notes live in the right sidebar; a finished section nudges the
// player to update them.
import { useState } from "react";
import { notePathFor } from "../../../shared/notes";
import type {
  ArraySetViz,
  SectionId,
  SubconceptItem,
  SubconceptPlace,
  SubconceptSection,
  SubconceptView,
} from "../../../shared/view-models";
import { recheckClaude, useClaudeStatus } from "../claude";
import { ClaudeGuidance } from "../components/Claude";
import { DrillPane } from "../components/Drill";
import { History } from "../components/History";
import { Icon } from "../components/Icon";
import { Prose } from "../components/Prose";
import { dismissNotesNudge, markRead, nextItem, subconceptPlace, useSubconcept } from "../data";
import { tierLabel, trackLabel } from "../rank";
import { useAppShell } from "../shell";
import { openNote, pageKey, setOpen } from "../sidebar";
import { findItem } from "../steps";

/** The step-through visualisation. The player moves it; nothing plays on its own. */
function StepThrough({ viz }: { viz: ArraySetViz }) {
  const [index, setIndex] = useState(0);
  const frame = viz.frames[index];
  if (!frame) return null;
  const last = viz.frames.length - 1;
  return (
    <div className="panel">
      <div className="viz">
        <pre className="code">
          {viz.code.map((line, i) => (
            // Code lines never reorder; the line number is their identity.
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed code listing
            <div key={`${i}-${line}`} className={i + 1 === frame.line ? "hl" : undefined}>
              <span className="ln">{i + 1}</span>
              {line}
            </div>
          ))}
        </pre>
        <div className="state">
          <span className="sub">{viz.arrayLabel}</span>
          <div className="cells">
            {viz.array.map((value, i) => (
              // Cells are array positions; the index is their identity.
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed positions
              <span key={`${i}-${value}`} className={i === frame.pointer ? "p" : undefined}>
                {value}
              </span>
            ))}
          </div>
          <span className="sub">{viz.setLabel}</span>
          <div className="setrow">
            {frame.set.map((value) => (
              <b key={value} className={value === frame.hit ? "hit" : undefined}>
                {value}
              </b>
            ))}
          </div>
        </div>
      </div>
      <div className="stepbar">
        <button
          type="button"
          className="ibtn"
          aria-label="Back"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          <Icon name="left" />
        </button>
        <button
          type="button"
          className="ibtn"
          aria-label="Forward"
          disabled={index === last}
          onClick={() => setIndex(index + 1)}
        >
          <Icon name="right" />
        </button>
        <span className="cap" aria-live="polite">
          {frame.caption}
        </span>
        <span className="num muted" data-testid="frame-counter">
          {index + 1} / {viz.frames.length}
        </span>
      </div>
    </div>
  );
}

function Crumb({ place }: { place: SubconceptPlace }) {
  const { go } = useAppShell();
  return (
    <span className="crumb">
      <button type="button" onClick={() => go({ screen: "ladder", track: place.track })}>
        Ladder
      </button>
      , {trackLabel(place.track)}, {tierLabel(place.tier)}, {place.pattern}
    </span>
  );
}

/** A subconcept whose page is loading, or that the curriculum lists with no content yet. */
function Unwritten({ id, loading }: { id: string; loading: boolean }) {
  const place = subconceptPlace(id);
  return (
    <section className="screen">
      <header className="page">
        <History />
        <h1>{place?.name ?? "Unknown subconcept"}</h1>
        {place && <Crumb place={place} />}
      </header>
      <p className="muted">
        {loading ? "Loading" : "The content for this subconcept is not written yet."}
      </p>
    </section>
  );
}

/** Rows done and RR earned, of the rows given. */
function tally(items: SubconceptItem[]) {
  const done = items.filter((item) => item.done);
  return {
    done: done.length,
    of: items.length,
    rr: done.reduce((n, item) => n + item.rr, 0),
    rrOf: items.reduce((n, item) => n + item.rr, 0),
    percent: items.length ? Math.round((done.length / items.length) * 100) : 0,
  };
}

function Bar({ percent }: { percent: number }) {
  return (
    <span className="bar">
      <i style={{ width: `${percent}%` }} />
    </span>
  );
}

function Mark({ done }: { done: boolean }) {
  return <span className="mark">{done && <Icon name="check" />}</span>;
}

type RowState = "done" | "next" | "todo" | "locked";

function rowState(item: SubconceptItem, section: SubconceptSection, next: string | null): RowState {
  if (section.locked) return "locked";
  if (item.done) return "done";
  return item.key === next ? "next" : "todo";
}

/** The overview's sections, each a header that collapses it and its rows. */
function Overview({
  view,
  next,
  isOpen,
  toggle,
}: {
  view: SubconceptView;
  next: string | null;
  isOpen(section: SubconceptSection): boolean;
  toggle(section: SubconceptSection): void;
}) {
  const { go } = useAppShell();
  function writeNotes() {
    openNote(pageKey({ screen: "subconcept", id: view.id }), notePathFor(view.id));
    setOpen(true);
    dismissNotesNudge(view.id);
  }
  return (
    <div className="outline">
      {view.sections.map((section) => {
        const t = tally(section.items);
        const open = isOpen(section);
        return (
          <section key={section.id} className="osec" data-locked={section.locked ? "" : undefined}>
            <button
              type="button"
              className="ohead"
              aria-expanded={open}
              onClick={() => toggle(section)}
            >
              <Icon name="right" className="ic chev" />
              <span className="name">{section.title}</span>
              <span className="muted">
                {t.done} of {t.of}
              </span>
              {section.locked && <span className="lock">{section.locked}</span>}
              <Bar percent={t.percent} />
              <span className="pct">{t.percent}%</span>
              <span className="rr num">
                {t.rr} / {t.rrOf} RR
              </span>
            </button>
            {open && (
              <div className="orows">
                {section.items.map((item) => {
                  const state = rowState(item, section, next);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      className="orow"
                      data-state={state}
                      data-ref={"ref" in item ? `${item.ref.section}/${item.ref.id}` : undefined}
                      disabled={state === "locked"}
                      onClick={() => go({ screen: "subconcept", id: view.id, item: item.key })}
                    >
                      <Mark done={item.done} />
                      <span className="title">
                        <Prose text={item.title} />
                      </span>
                      {state === "next" && <span className="next">Continue</span>}
                      <span className="kind num">{item.label}</span>
                      <span className="score num">{item.score ?? item.meta}</span>
                      <span className="rr num">{item.done ? `+${item.rr}` : `${item.rr} RR`}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {section.notesNudge && (
              <div className="nudge" role="status">
                <span>{section.title} is done. Write what you took from it in your notes.</span>
                <button type="button" className="btn primary xs" onClick={writeNotes}>
                  Write notes
                </button>
                <button
                  type="button"
                  className="btn xs quiet"
                  onClick={() => dismissNotesNudge(view.id)}
                >
                  Later
                </button>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

/** The split view's narrow outline. Only "All sections" stays when the pane is narrow. */
function SideOutline({
  view,
  current,
  isOpen,
  toggle,
}: {
  view: SubconceptView;
  current: string;
  isOpen(section: SubconceptSection): boolean;
  toggle(section: SubconceptSection): void;
}) {
  const { go } = useAppShell();
  return (
    <nav className="souter" aria-label="Sections">
      <button
        type="button"
        className="allsec"
        onClick={() => go({ screen: "subconcept", id: view.id })}
      >
        <Icon name="left" />
        All sections
      </button>
      {view.sections.map((section) => {
        const t = tally(section.items);
        const here = section.items.some((item) => item.key === current);
        const open = here || isOpen(section);
        return (
          <div key={section.id} className="ssec" data-locked={section.locked ? "" : undefined}>
            <button
              type="button"
              className="shead"
              aria-expanded={open}
              onClick={() => toggle(section)}
            >
              <Icon name="right" className="ic chev" />
              <span className="name">{section.title}</span>
              <span className="muted">
                {t.done} of {t.of}
              </span>
              <Bar percent={t.percent} />
              <span className="pct">{t.percent}%</span>
            </button>
            {open &&
              section.items.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className="srow"
                  aria-current={item.key === current ? "page" : undefined}
                  disabled={section.locked !== null}
                  onClick={() => go({ screen: "subconcept", id: view.id, item: item.key })}
                >
                  <Mark done={item.done} />
                  <span className="title">
                    <Prose text={item.title} />
                  </span>
                  <span className="meta num">{item.score}</span>
                </button>
              ))}
          </div>
        );
      })}
    </nav>
  );
}

/** Marks a Learn row read, or says it is. */
function ReadFoot({ view, item }: { view: SubconceptView; item: SubconceptItem }) {
  return (
    <div className="ifoot">
      {item.done ? (
        <span className="plus row">
          <Icon name="check" />
          Read
        </span>
      ) : (
        <button
          type="button"
          className="btn primary sm"
          onClick={() => markRead(view.id, item.key)}
        >
          Mark as read
        </button>
      )}
    </div>
  );
}

function MatchBody({ view, item }: { view: SubconceptView; item: SubconceptItem }) {
  const claude = useClaudeStatus();
  const ready = claude?.state === "ready";
  const { startMatch } = useAppShell();
  return (
    <>
      <p className="prose">
        One question at a time, closed book. The examiner has your notes and the rubric; you see
        neither. The sidebar locks until the match ends.
      </p>
      <div className="row">
        <button
          type="button"
          className="btn primary"
          disabled={!ready}
          onClick={() => startMatch(view.id)}
        >
          Start recall match
        </button>
        <span className="num muted">up to +{item.rr} RR</span>
        {item.done && <span className="plus">Passed</span>}
      </div>
      {claude && !ready && (
        <>
          <ClaudeGuidance status={claude} />
          <div>
            <button type="button" className="btn xs" onClick={recheckClaude}>
              Check again
            </button>
          </div>
        </>
      )}
      <div className="levels">
        <h3>Subskill levels</h3>
        {view.subskills.map((subskill) => (
          <div key={subskill.title} className="lvrow">
            <span>{subskill.title}</span>
            <span className="lv" role="img" aria-label={`Level ${subskill.level} of 5`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <i key={n} className={n <= subskill.level ? "on" : undefined} />
              ))}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

const REVIEW_TEXT = {
  reimplement:
    "The day after the set, rewrite one of its solutions from memory in the app editor, before opening anything new.",
  spaced:
    "Problems from this subconcept come back on a schedule, without the pattern name. A failed review costs RR.",
} as const;

/** What an open row shows below its title. */
function ItemBody({ view, item }: { view: SubconceptView; item: SubconceptItem }) {
  switch (item.kind) {
    case "lesson":
      return (
        <>
          {item.rest && (
            <p className="prose">
              <Prose text={item.rest} />
            </p>
          )}
          {item.code.map((code) => (
            <pre key={code} className="block num">
              {code.replace(/\n$/, "")}
            </pre>
          ))}
          <ReadFoot view={view} item={item} />
        </>
      );
    case "visual":
      return (
        <>
          <StepThrough viz={item.viz} />
          <ReadFoot view={view} item={item} />
        </>
      );
    case "reading":
      return (
        <>
          {[
            { title: "Primer", links: item.links },
            { title: "Reference", links: item.references },
          ].map(
            (group) =>
              group.links.length > 0 && (
                <div key={group.title} className="links">
                  <h3>{group.title}</h3>
                  {group.links.map((link) => (
                    <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
                      <span className="t">{link.title}</span>
                      {link.note && <span className="muted">{link.note}</span>}
                      <Icon name="external" className="ic muted" />
                    </a>
                  ))}
                </div>
              ),
          )}
          <ReadFoot view={view} item={item} />
        </>
      );
    case "drill":
    case "exercise":
    case "question": {
      const rows = view.sections.flatMap((section) => section.items);
      const readFirst = item.readFirst.flatMap((key) => rows.filter((row) => row.key === key));
      // Keyed by row, so moving to the next item starts its own pane.
      return <DrillPane key={item.key} subconceptId={view.id} item={item} readFirst={readFirst} />;
    }
    case "match":
      return <MatchBody view={view} item={item} />;
    case "problem":
      return (
        <div className="row">
          <a className="btn primary" href={item.problem.url} target="_blank" rel="noreferrer">
            Open on LeetCode
            <Icon name="external" />
          </a>
        </div>
      );
    case "review":
      return (
        <>
          <p className="prose">{REVIEW_TEXT[item.review]}</p>
          <p className="ifoot muted">Not playable yet.</p>
        </>
      );
  }
}

/**
 * An open row: where it sits, previous and next, its title and body. A drill or exercise keeps
 * its title on the row of where it sits, leaving the height to the item.
 */
function ItemPane({
  view,
  section,
  item,
}: {
  view: SubconceptView;
  section: SubconceptSection;
  item: SubconceptItem;
}) {
  const { go } = useAppShell();
  // Previous and next move through the rows that are open to the player.
  const reachable = view.sections.filter((s) => !s.locked).flatMap((s) => s.items);
  const at = reachable.findIndex((row) => row.key === item.key);
  const prev = at > 0 ? reachable[at - 1] : undefined;
  const next = at >= 0 ? reachable[at + 1] : undefined;
  const open = (row: SubconceptItem | undefined) =>
    row && go({ screen: "subconcept", id: view.id, item: row.key });
  // A question's title is its prompt, so the body does not repeat it.
  const shownTitle = item.kind === "question" ? "" : item.title;
  const title = shownTitle && (
    <h2 className="ititle">
      <Prose text={shownTitle} />
    </h2>
  );
  const played = item.kind === "drill" || item.kind === "exercise";
  return (
    <div className="ipane">
      <div className={played ? "imeta titled" : "imeta"}>
        {played && title}
        <span className="muted where">
          {section.title}, {section.items.indexOf(item) + 1} of {section.items.length}
        </span>
        <span className="num muted">{item.label}</span>
        <span className="num muted">{item.rr} RR</span>
        {item.done && <span className="plus">Done</span>}
        <span className="end">
          <button type="button" className="btn sm" disabled={!prev} onClick={() => open(prev)}>
            Previous
          </button>
          <button type="button" className="btn sm" disabled={!next} onClick={() => open(next)}>
            Next
          </button>
        </span>
      </div>
      {!played && title}
      {section.locked ? (
        <p className="muted">This section {section.locked}.</p>
      ) : (
        <ItemBody view={view} item={item} />
      )}
    </div>
  );
}

export function Subconcept({ id, item }: { id: string; item: string | undefined }) {
  const view = useSubconcept(id);
  // Sections the player has opened or closed; the rest are open until they are finished.
  const [toggled, setToggled] = useState<Partial<Record<SectionId, boolean>>>({});
  if (!view) return <Unwritten id={id} loading={view === undefined} />;

  const isOpen = (section: SubconceptSection) =>
    toggled[section.id] ?? section.items.some((row) => !row.done);
  const toggle = (section: SubconceptSection) =>
    setToggled({ ...toggled, [section.id]: !isOpen(section) });
  const all = tally(view.sections.flatMap((section) => section.items));
  // The row Today points to when this subconcept is next.
  const next = nextItem(view.sections)?.item.key ?? null;
  const found = findItem(view, item);

  return (
    <section className="screen subc">
      <header className="page">
        <History />
        <h1>{view.name}</h1>
        <Crumb place={view} />
        <span className="end">
          <b>
            {all.done} of {all.of} done
          </b>
          <Bar percent={all.percent} />
          <span className="num">
            {all.rr} / {all.rrOf} RR
          </span>
        </span>
      </header>
      {found ? (
        <div className="split">
          <SideOutline view={view} current={found.item.key} isOpen={isOpen} toggle={toggle} />
          <ItemPane view={view} section={found.section} item={found.item} />
        </div>
      ) : (
        <Overview view={view} next={next} isOpen={isOpen} toggle={toggle} />
      )}
    </section>
  );
}
