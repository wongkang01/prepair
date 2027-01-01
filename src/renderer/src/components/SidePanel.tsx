// The right sidebar: a strip when closed, else tabs of two kinds, notes and assistant threads,
// for the page in view. Split, it shows a tab of each kind at once, notes above or left of chat
// by its own width (a container query in app.css). Resized from its left edge. During a recall
// match it is a locked strip and every tab is hidden. "+" or Cmd T (Ctrl T on Windows) opens the new-tab menu: N for a note,
// T for a thread. The partner's notes open in a read-only tab of their own, from the left
// sidebar's standings.
import {
  Fragment,
  type KeyboardEvent,
  lazy,
  type PointerEvent,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { assistantPhase } from "../../../ai-host/phase";
import type { AssistantContext } from "../../../shared/ipc";
import type { PlayerIdentity } from "../../../shared/view-models";
import { characterArt } from "../art";
import { useAssistantContext, useThread } from "../assistant";
import { sessionBlocked, useAccountState, useSubconcept } from "../data";
import { stepLabel } from "../format";
import { baseName, dirOf, type NoteTarget, useNotesTree } from "../notes";
import { IS_MAC, shortcutKey } from "../platform";
import type { Route } from "../routes";
import {
  activate,
  addTab,
  changePhase,
  closePartnerTabs,
  closeTab,
  fillPane,
  HALF_SHARE,
  MAX_WIDTH,
  MIN_WIDTH,
  type NoteTab,
  noteTab,
  openNote,
  openPage,
  type Pane,
  type PartnerTab,
  pageKey,
  type SidebarTab,
  setOpen,
  setShare,
  setSplit,
  setWidth,
  threadTab,
  useSidebar,
} from "../sidebar";
import { Icon } from "./Icon";

// Load Markdown and the note and assistant views only when the sidebar is opened.
const NEW_TAB_KEYS = IS_MAC ? "Cmd T" : "Ctrl T";

const isNewTabKey = (event: globalThis.KeyboardEvent) =>
  shortcutKey(event) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "t";

const loadAssistant = () => import("./Assistant");
const loadNote = () => import("./Note");
const ThreadView = lazy(() => loadAssistant().then((m) => ({ default: m.ThreadView })));
const NoteTabView = lazy(() => loadNote().then((m) => ({ default: m.NoteTabView })));
const PartnerNotesView = lazy(() =>
  import("./PartnerNotes").then((m) => ({ default: m.PartnerNotesView })),
);

function preloadSidebarViews(): void {
  void loadNote();
  void loadAssistant();
}

const PAGE_TITLES: Record<AssistantContext["page"], string> = {
  today: "Today",
  ladder: "Ladder",
  pair: "Pair",
  result: "Recall match result",
  subconcept: "Subconcept",
};

/** A new thread's title: the page it was started on. */
function pageTitle(context: AssistantContext): string {
  return context.subconcept?.name ?? PAGE_TITLES[context.page];
}

function NoteTabLabel({ tab }: { tab: NoteTab }) {
  const tree = useNotesTree();
  const folder = tab.folder?.path ?? (tab.path ? null : "");
  const title =
    folder === null ? baseName(tab.path ?? "") : folder ? baseName(folder) : (tree?.name ?? "");
  return (
    <>
      <Icon name={folder === null ? "note" : "folder"} className="ic kind-note" />
      <span className="name">{title}</span>
    </>
  );
}

function ThreadTabLabel({ threadId }: { threadId: string }) {
  const thread = useThread(threadId);
  return (
    <>
      <Icon name="chat" className="ic kind-thread" />
      <span className="name">{thread?.title ?? ""}</span>
    </>
  );
}

/** The partner tab's label: their avatar, then their name or the note open. */
function PartnerTabLabel({ tab, partner }: { tab: PartnerTab; partner: PlayerIdentity | null }) {
  const title = tab.path && tab.folder === null ? baseName(tab.path) : (partner?.name ?? "Partner");
  return (
    <>
      {partner && <img className="ic av" src={characterArt[partner.character]} alt="" />}
      <span className="name">{title}</span>
    </>
  );
}

function tabTitle(tab: SidebarTab): string {
  if (tab.kind === "thread") return "thread";
  if (tab.kind === "partner") return "partner notes";
  return tab.path && !tab.folder ? baseName(tab.path) : "folder";
}

/**
 * The new-tab menu. N and T choose while it is open and no modifier is held. Closed by a key
 * without a choice, it gives the focus back to where it was.
 */
function NewTabMenu({
  onNote,
  onThread,
  onClose,
}: {
  onNote(): void;
  onThread(): void;
  onClose(): void;
}) {
  const menu = useRef<HTMLDivElement>(null);
  const before = useRef(document.activeElement);
  // Focus moves into the menu, so N and T never type into a text field behind it.
  useEffect(() => {
    menu.current?.querySelector("button")?.focus();
  }, []);
  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      if (sessionBlocked()) return;
      const plain = !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey;
      const key = event.key.toLowerCase();
      if (event.key === "Escape" || isNewTabKey(event)) {
        if (before.current instanceof HTMLElement) before.current.focus();
        onClose();
      } else if (plain && key === "n") onNote();
      else if (plain && key === "t") onThread();
      else return;
      event.preventDefault();
      event.stopPropagation();
    }
    function onDown(event: MouseEvent) {
      if (event.target instanceof Node && !menu.current?.parentElement?.contains(event.target)) {
        onClose();
      }
    }
    window.addEventListener("keydown", onKey, true);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.removeEventListener("mousedown", onDown);
    };
  }, [onNote, onThread, onClose]);
  return (
    <div className="newtab" role="menu" aria-label="New tab" ref={menu}>
      <div className="head">
        New tab<span className="num muted">{NEW_TAB_KEYS}</span>
      </div>
      <button type="button" role="menuitem" onClick={onNote}>
        <Icon name="note" className="ic kind-note" />
        Note<kbd>N</kbd>
      </button>
      <button type="button" role="menuitem" onClick={onThread}>
        <Icon name="chat" className="ic kind-thread" />
        Thread<kbd>T</kbd>
      </button>
    </div>
  );
}

/** Follows a pointer drag that starts on an element until it ends, then calls done if it moved. */
function followDrag(
  event: PointerEvent<HTMLElement>,
  onMove: (e: globalThis.PointerEvent) => void,
  done: () => void,
): void {
  event.preventDefault();
  const handle = event.currentTarget;
  handle.setPointerCapture(event.pointerId);
  let moved = false;
  const move = (e: globalThis.PointerEvent) => {
    moved = true;
    onMove(e);
  };
  const finish = () => {
    handle.removeEventListener("pointermove", move);
    handle.removeEventListener("pointerup", finish);
    handle.removeEventListener("pointercancel", finish);
    handle.removeEventListener("lostpointercapture", finish);
    if (moved) done();
  };
  handle.addEventListener("pointermove", move);
  handle.addEventListener("pointerup", finish);
  handle.addEventListener("pointercancel", finish);
  handle.addEventListener("lostpointercapture", finish);
}

function clamp(value: number, [min, max]: readonly [number, number]): number {
  return Math.min(max, Math.max(min, value));
}

/** Tells assistive tech where a separator is. Set on the element, so a drag renders nothing. */
function setRange(handle: HTMLElement, now: number, [min, max]: readonly [number, number]): void {
  handle.setAttribute("aria-valuenow", String(Math.round(now)));
  handle.setAttribute("aria-valuemin", String(Math.round(min)));
  handle.setAttribute("aria-valuemax", String(Math.round(max)));
}

/** The sidebar's width on screen, and the widths it can have beside the page in this window. */
function measureWidth(edge: HTMLElement) {
  const app = edge.closest<HTMLElement>(".app");
  const main = app?.querySelector<HTMLElement>(":scope > main");
  const now = edge.parentElement?.offsetWidth ?? MIN_WIDTH;
  const pageMin = Number.parseFloat(getComputedStyle(edge).getPropertyValue("--page-min"));
  const room = now + (main?.offsetWidth ?? 0) - pageMin;
  return { app, main, now, range: [MIN_WIDTH, clamp(room, [MIN_WIDTH, MAX_WIDTH])] as const };
}

/**
 * Drags or arrow keys on the sidebar's left edge set its width. Both start from the width on
 * screen, which a small window can hold below the remembered one (see .app in app.css).
 */
function ResizeEdge({ width }: { width: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const edge = ref.current;
    if (!edge) return;
    const observer = new ResizeObserver(() => {
      const { now, range } = measureWidth(edge);
      setRange(edge, now, range);
    });
    const { main } = measureWidth(edge);
    if (edge.parentElement) observer.observe(edge.parentElement);
    if (main) observer.observe(main);
    return () => observer.disconnect();
  }, []);
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    const { app, now, range } = measureWidth(event.currentTarget);
    let latest = now;
    followDrag(
      event,
      (e) => {
        latest = clamp(window.innerWidth - e.clientX, range);
        app?.style.setProperty("--right", `${latest}px`);
      },
      () => setWidth(latest),
    );
  }
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowLeft: 16, ArrowRight: -16 }[event.key];
    if (!step) return;
    event.preventDefault();
    const { now, range } = measureWidth(event.currentTarget);
    const next = clamp(now + step, range);
    if (next !== now) setWidth(next);
  }
  return (
    // biome-ignore lint/a11y/useSemanticElements: an hr cannot take pointer drags
    <div
      ref={ref}
      className="resize"
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize sidebar"
      aria-valuenow={width}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
    />
  );
}

/** The split as laid out now: its direction, and the notes pane's share and its limits. */
function measureSplit(divider: HTMLElement) {
  const panes = divider.parentElement;
  const notes = divider.previousElementSibling;
  const chat = divider.nextElementSibling;
  if (!panes || !notes || !chat) return null;
  const box = panes.getBoundingClientRect();
  const stacked = divider.offsetWidth > divider.offsetHeight;
  const start = stacked ? box.top : box.left;
  const size = stacked ? box.height : box.width;
  const shown = notes.getBoundingClientRect();
  const min = (pane: Element) => {
    const style = getComputedStyle(pane);
    return (Number.parseFloat(stacked ? style.minHeight : style.minWidth) / size) * 100;
  };
  return {
    panes,
    notes,
    stacked,
    start,
    size,
    now: ((stacked ? shown.height : shown.width) / size) * 100,
    range: [min(notes), 100 - min(chat)] as const,
  };
}

/** The line between the panes: a drag or the arrow keys move it, a double-click halves them. */
function Divider({ share }: { share: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const divider = ref.current;
    const first = divider && measureSplit(divider);
    if (!first) return;
    const observer = new ResizeObserver(() => {
      const split = measureSplit(divider);
      if (!split) return;
      divider.setAttribute("aria-orientation", split.stacked ? "horizontal" : "vertical");
      setRange(divider, split.now, split.range);
    });
    observer.observe(first.panes);
    observer.observe(first.notes);
    return () => observer.disconnect();
  }, []);
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    const split = measureSplit(event.currentTarget);
    if (!split) return;
    const { panes, stacked, start, size, range } = split;
    let latest = split.now;
    followDrag(
      event,
      (e) => {
        latest = clamp((((stacked ? e.clientY : e.clientX) - start) / size) * 100, range);
        panes.style.setProperty("--share", String(latest));
      },
      () => setShare(latest),
    );
  }
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const split = measureSplit(event.currentTarget);
    if (!split) return;
    const [less, more] = split.stacked ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
    if (event.key !== less && event.key !== more) return;
    event.preventDefault();
    const step = ((event.key === more ? 16 : -16) / split.size) * 100;
    setShare(clamp(split.now + step, split.range));
  }
  return (
    // biome-ignore lint/a11y/useSemanticElements: an hr cannot take pointer drags
    <div
      ref={ref}
      className="divider"
      role="separator"
      aria-label="Resize notes and chat"
      aria-valuenow={share}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      onDoubleClick={() => setShare(HALF_SHARE)}
    />
  );
}

export function SidePanel({
  route,
  locked,
}: {
  route: Route;
  /** Why it is locked (a recall match, a ranked game, due work): a locked strip, tabs hidden. */
  locked: string | null;
}) {
  const sidebar = useSidebar();
  const context = useAssistantContext(route);
  const key = pageKey(route);
  const page = sidebar.pages[key];
  const phase = assistantPhase(context);
  const title = pageTitle(context);
  const [menu, setMenu] = useState(false);
  const { split } = sidebar;
  const shown = sidebar.open && locked === null;
  const pair = useAccountState().pair;
  const partner = pair ? { name: pair.partner.name, character: pair.partner.character } : null;
  const paired = pair !== null;
  // Signed out, unpaired, or another account signed in: the partner's notes tabs go.
  useEffect(() => {
    if (!paired) closePartnerTabs();
  }, [paired]);

  /** The notes tab a split adds: the page's own note, or the notes folder on a page without one. */
  const firstNotes = useCallback(() => noteTab(context.note ?? null), [context.note]);

  // Opened on a page without tabs: its note and a thread on a subconcept, else one thread, with
  // the notes folder beside it when split. A subconcept gets its tabs once it has loaded, as only
  // then its note and name are known.
  const subconcept = useSubconcept(route.screen === "subconcept" ? route.id : "");
  const loading = route.screen === "subconcept" && subconcept === undefined;
  useLayoutEffect(() => {
    if (!shown || page || loading) return;
    openPage(key, phase, () => [
      ...(context.note ? [noteTab(context.note)] : []),
      threadTab(phase, title),
      ...(split && !context.note ? [firstNotes()] : []),
    ]);
  }, [shown, page, loading, key, phase, title, context.note, split, firstNotes]);

  // A new phase on the page: its threads are replaced by one fresh thread.
  useLayoutEffect(() => {
    if (page && page.phase !== phase) changePhase(key, phase, title);
  }, [page, key, phase, title]);

  // Cmd T toggles the new-tab menu, wherever focus is, while the sidebar is open.
  useEffect(() => {
    if (!shown) {
      setMenu(false);
      return;
    }
    // While the menu is open the key is the menu's.
    if (menu) return;
    function onKey(event: globalThis.KeyboardEvent) {
      if (sessionBlocked() || !isNewTabKey(event)) return;
      event.preventDefault();
      event.stopPropagation();
      setMenu(true);
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [shown, menu]);

  const openTarget = useCallback(
    (target: NoteTarget) => openNote(key, target.path, target.line),
    [key],
  );

  function newNote() {
    setMenu(false);
    const active = page?.tabs.find((t) => t.id === (split ? page.shown.notes : page.active));
    const from = active?.kind === "note" && active.path ? active.path : (context.note ?? null);
    addTab(key, { ...noteTab(null), folder: { path: from ? dirOf(from) : "", naming: true } });
  }

  function newThread() {
    setMenu(false);
    addTab(key, threadTab(phase, title));
  }

  function toggleSplit() {
    if (!split && page) {
      if (!page.shown.notes) fillPane(key, firstNotes());
      if (!page.shown.chat) fillPane(key, threadTab(phase, title));
    }
    setSplit(!split);
  }

  if (!shown) {
    return (
      <aside className="mpanel" aria-label="Sidebar">
        <div className="mstrip">
          {locked ? (
            <button
              type="button"
              className="ibtn"
              aria-label="Open sidebar"
              title={locked}
              disabled
            >
              <Icon name="lock" />
            </button>
          ) : (
            <button
              type="button"
              className="ibtn"
              aria-label="Open sidebar"
              onPointerEnter={preloadSidebarViews}
              onFocus={preloadSidebarViews}
              onClick={() => setOpen(true)}
            >
              <Icon name="panelRight" />
            </button>
          )}
        </div>
      </aside>
    );
  }

  const visible = (["notes", "chat"] as const).flatMap((pane: Pane) => {
    const tab = page?.tabs.find((t) => t.id === page.shown[pane]);
    return tab && (split || tab.id === page?.active) ? [{ pane, tab }] : [];
  });
  const isVisible = (tab: SidebarTab) => visible.some((v) => v.tab.id === tab.id);
  return (
    <aside className="mpanel spanel" aria-label="Sidebar">
      <ResizeEdge width={sidebar.width} />
      <div className="tabs">
        <div role="tablist" aria-label="Sidebar tabs" aria-multiselectable={split || undefined}>
          {page?.tabs.map((tab) => (
            <div key={tab.id} className="tab" data-active={isVisible(tab) ? "" : undefined}>
              <button
                type="button"
                role="tab"
                aria-selected={isVisible(tab)}
                onClick={() => activate(key, tab.id)}
              >
                {tab.kind === "note" ? (
                  <NoteTabLabel tab={tab} />
                ) : tab.kind === "partner" ? (
                  <PartnerTabLabel tab={tab} partner={partner} />
                ) : (
                  <ThreadTabLabel threadId={tab.threadId} />
                )}
              </button>
              <button
                type="button"
                className="x"
                aria-label={`Close ${tabTitle(tab)} tab`}
                onClick={() => closeTab(key, tab.id)}
              >
                <Icon name="close" />
              </button>
            </div>
          ))}
        </div>
        <span className="newwrap">
          <button
            type="button"
            className="tbtn"
            aria-label="New tab"
            title={`New tab (${NEW_TAB_KEYS})`}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <Icon name="plus" />
          </button>
          {menu && (
            <NewTabMenu onNote={newNote} onThread={newThread} onClose={() => setMenu(false)} />
          )}
        </span>
        <button
          type="button"
          className="tbtn end"
          aria-label="Show notes and chat together"
          title="Show notes and chat together"
          aria-pressed={split}
          // The press leaves focus, and the caret, where the player is typing.
          onMouseDown={(e) => e.preventDefault()}
          onClick={toggleSplit}
        >
          <Icon name="split" />
        </button>
        <button
          type="button"
          className="tbtn"
          aria-label="Close sidebar"
          onClick={() => setOpen(false)}
        >
          <Icon name="panelRight" />
        </button>
      </div>
      <div className="panes" style={{ "--share": sidebar.share }}>
        {visible.map(({ pane, tab }, i) => (
          <Fragment key={pane}>
            {i > 0 && <Divider share={sidebar.share} />}
            {/* biome-ignore lint/a11y/useSemanticElements: a fieldset groups form fields */}
            <div
              role="group"
              aria-label={pane === "notes" ? "Notes" : "Chat"}
              className={`pane ${pane}-pane`}
              onFocus={() => activate(key, tab.id)}
            >
              {/* A boundary each, so one pane loading never hides the other. */}
              <Suspense fallback={null}>
                {tab.kind === "note" && <NoteTabView key={tab.id} pageKey={key} tab={tab} />}
                {tab.kind === "partner" && (
                  <PartnerNotesView
                    key={tab.id}
                    pageKey={key}
                    tab={tab}
                    partner={partner?.name ?? "Partner"}
                  />
                )}
                {tab.kind === "thread" && (
                  <ThreadView
                    key={tab.id}
                    tab={tab}
                    takesFocus={tab.id === page?.active}
                    context={context}
                    phase={phase}
                    page={
                      context.subconcept
                        ? `${context.subconcept.name}, ${stepLabel(context.subconcept.step)}`
                        : title
                    }
                    onOpenNote={openTarget}
                  />
                )}
              </Suspense>
            </div>
          </Fragment>
        ))}
      </div>
    </aside>
  );
}
