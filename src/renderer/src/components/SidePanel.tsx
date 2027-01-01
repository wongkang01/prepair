// The right sidebar: a strip when closed, else tabs of two kinds, notes and assistant threads,
// for the page in view. Resized from its left edge. During a recall match it is a locked strip
// and every tab is hidden. "+" or Cmd T (Ctrl T on Windows) opens the new-tab menu: N for a note,
// T for a thread. The partner's notes open in a read-only tab of their own, from the left
// sidebar's standings.
import {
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
  clampWidth,
  closePartnerTabs,
  closeTab,
  MAX_WIDTH,
  MIN_WIDTH,
  type NoteTab,
  noteTab,
  openNote,
  openPage,
  type PartnerTab,
  pageKey,
  type SidebarTab,
  setOpen,
  setWidth,
  threadTab,
  useSidebar,
} from "../sidebar";
import { Icon } from "./Icon";

// Load Markdown and the note and assistant views only when the sidebar is opened.
const NEW_TAB_KEYS = IS_MAC ? "Cmd T" : "Ctrl T";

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

/** The new-tab menu. N and T choose while it is open and no modifier is held. */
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
  // Focus moves into the menu, so N and T never type into a text field behind it.
  useEffect(() => {
    menu.current?.querySelector("button")?.focus();
  }, []);
  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      if (sessionBlocked()) return;
      const plain = !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey;
      const key = event.key.toLowerCase();
      if (event.key === "Escape") onClose();
      else if (plain && key === "n") onNote();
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

/** Drags or arrow keys on the sidebar's left edge set its width. */
function ResizeEdge({ width }: { width: number }) {
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    event.preventDefault();
    const edge = event.currentTarget;
    const app = edge.closest<HTMLElement>(".app");
    edge.setPointerCapture(event.pointerId);
    let latest = width;
    let moved = false;
    const move = (e: globalThis.PointerEvent) => {
      latest = clampWidth(window.innerWidth - e.clientX);
      moved = true;
      app?.style.setProperty("--right", `${latest}px`);
      edge.setAttribute("aria-valuenow", String(latest));
    };
    const finish = () => {
      edge.removeEventListener("pointermove", move);
      edge.removeEventListener("pointerup", finish);
      edge.removeEventListener("pointercancel", finish);
      edge.removeEventListener("lostpointercapture", finish);
      if (moved) setWidth(latest);
    };
    edge.addEventListener("pointermove", move);
    edge.addEventListener("pointerup", finish);
    edge.addEventListener("pointercancel", finish);
    edge.addEventListener("lostpointercapture", finish);
  }
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowLeft") setWidth(width + 16);
    else if (event.key === "ArrowRight") setWidth(width - 16);
    else return;
    event.preventDefault();
  }
  return (
    // biome-ignore lint/a11y/useSemanticElements: an hr cannot take pointer drags
    <div
      className="resize"
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize sidebar"
      aria-valuenow={width}
      aria-valuemin={MIN_WIDTH}
      aria-valuemax={MAX_WIDTH}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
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
  const shown = sidebar.open && locked === null;
  const pair = useAccountState().pair;
  const partner = pair ? { name: pair.partner.name, character: pair.partner.character } : null;
  const paired = pair !== null;
  // Signed out, unpaired, or another account signed in: the partner's notes tabs go.
  useEffect(() => {
    if (!paired) closePartnerTabs();
  }, [paired]);

  // Opened on a page without tabs: its note and a thread on a subconcept, else one thread. A
  // subconcept gets its tabs once it has loaded, as only then its note and name are known.
  const subconcept = useSubconcept(route.screen === "subconcept" ? route.id : "");
  const loading = route.screen === "subconcept" && subconcept === undefined;
  useLayoutEffect(() => {
    if (!shown || page || loading) return;
    openPage(key, phase, () => [
      ...(context.note ? [noteTab(context.note)] : []),
      threadTab(phase, title),
    ]);
  }, [shown, page, loading, key, phase, title, context.note]);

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
    function onKey(event: globalThis.KeyboardEvent) {
      if (sessionBlocked() || !shortcutKey(event) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== "t") return;
      event.preventDefault();
      event.stopPropagation();
      setMenu((open) => !open);
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [shown]);

  const openTarget = useCallback(
    (target: NoteTarget) => openNote(key, target.path, target.line),
    [key],
  );

  function newNote() {
    setMenu(false);
    const active = page?.tabs.find((t) => t.id === page.active);
    const from = active?.kind === "note" && active.path ? active.path : (context.note ?? null);
    addTab(key, { ...noteTab(null), folder: { path: from ? dirOf(from) : "", naming: true } });
  }

  function newThread() {
    setMenu(false);
    addTab(key, threadTab(phase, title));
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

  const active = page?.tabs.find((t) => t.id === page.active);
  return (
    <aside className="mpanel spanel" aria-label="Sidebar">
      <ResizeEdge width={sidebar.width} />
      <div className="tabs">
        <div role="tablist" aria-label="Sidebar tabs">
          {page?.tabs.map((tab) => (
            <div key={tab.id} className="tab" data-active={tab.id === page.active ? "" : undefined}>
              <button
                type="button"
                role="tab"
                aria-selected={tab.id === page.active}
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
          aria-label="Close sidebar"
          onClick={() => setOpen(false)}
        >
          <Icon name="panelRight" />
        </button>
      </div>
      <Suspense fallback={null}>
        {active?.kind === "note" && <NoteTabView key={active.id} pageKey={key} tab={active} />}
        {active?.kind === "partner" && (
          <PartnerNotesView
            key={active.id}
            pageKey={key}
            tab={active}
            partner={partner?.name ?? "Partner"}
          />
        )}
        {active?.kind === "thread" && (
          <ThreadView
            key={active.id}
            tab={active}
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
    </aside>
  );
}
