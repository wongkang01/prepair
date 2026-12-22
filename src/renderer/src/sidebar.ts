// Both sidebars' widths, and the right sidebar's state: open or not and its width (both kept in localStorage), and the tabs
// of each page, kept in memory while the app is open. Pages are keyed by pageKey: a subconcept's
// steps share one set of tabs, and its threads are replaced when the step changes phase.
import { useSyncExternalStore } from "react";
import type { AssistantPhase } from "../../shared/ipc";
import { closeThread, createThread } from "./assistant";
import type { Route } from "./routes";

/** A note tab. While folder is set, the tab shows that folder of the bundle in place. */
export interface NoteTab {
  kind: "note";
  id: string;
  /** The note shown, or null for a tab that was opened to pick or create a note. */
  path: string | null;
  folder: { path: string; naming: boolean } | null;
  mode: "rendered" | "source";
  /** A line to scroll to, from a cited link. */
  line: number | null;
  /** Bumped on each open at a line, so the same line scrolls into view again. */
  reveal: number;
}

/** A thread tab. Its conversation lives in assistant.ts under threadId. */
export interface ThreadTab {
  kind: "thread";
  id: string;
  threadId: string;
}

/**
 * The partner's notes, read only: their tree while path is null or folder is set, else one note.
 * There is one per page at most.
 */
export interface PartnerTab {
  kind: "partner";
  id: string;
  path: string | null;
  /** The folder in view while browsing; null shows the note. */
  folder: string | null;
}

export type SidebarTab = NoteTab | ThreadTab | PartnerTab;

export interface PageTabs {
  tabs: SidebarTab[];
  active: string;
  /** The phase the page's threads were started in. */
  phase: AssistantPhase;
}

interface SidebarState {
  open: boolean;
  width: number;
  pages: Record<string, PageTabs>;
}

export const MIN_WIDTH = 320;
export const MAX_WIDTH = 680;
const DEFAULT_WIDTH = 440;
const OPEN_KEY = "prepair.sidebar.open";
const WIDTH_KEY = "prepair.sidebar.width";

export function clampWidth(width: number): number {
  return Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, width)));
}

export interface SidebarLayout {
  open: boolean;
  width: number;
}

let state: SidebarState = {
  open: localStorage.getItem(OPEN_KEY) === "true",
  width: clampWidth(Number(localStorage.getItem(WIDTH_KEY)) || DEFAULT_WIDTH),
  pages: {},
};
let layout: SidebarLayout = { open: state.open, width: state.width };
const listeners = new Set<() => void>();
const layoutListeners = new Set<() => void>();
let nextTab = 0;

function set(next: SidebarState): void {
  const layoutChanged = next.open !== state.open || next.width !== state.width;
  if (next.open !== state.open) localStorage.setItem(OPEN_KEY, String(next.open));
  if (next.width !== state.width) localStorage.setItem(WIDTH_KEY, String(next.width));
  state = next;
  if (layoutChanged) layout = { open: next.open, width: next.width };
  for (const listener of listeners) listener();
  if (layoutChanged) {
    for (const listener of layoutListeners) listener();
  }
}

function setPage(key: string, page: PageTabs | null): void {
  const { [key]: _old, ...rest } = state.pages;
  set({ ...state, pages: page ? { ...rest, [key]: page } : rest });
}

function tabId(): string {
  nextTab += 1;
  return `tab-${nextTab}`;
}

export function useSidebar(): SidebarState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
  );
}

/** Subscribes only to open/width changes so tab switches do not re-render the outer app shell. */
export function useSidebarLayout(): SidebarLayout {
  return useSyncExternalStore(
    (listener) => {
      layoutListeners.add(listener);
      return () => layoutListeners.delete(listener);
    },
    () => layout,
  );
}

// The left sidebar's width when it is not folded to a rail, kept in localStorage. The width the
// player chose is kept as chosen; the width shown gives way to the page, which keeps
// MAIN_MIN_WIDTH between the two sidebars in a narrow window or beside a wide right sidebar.
export const NAV_MIN_WIDTH = 200;
export const NAV_MAX_WIDTH = 360;
const NAV_DEFAULT_WIDTH = 232;
const NAV_WIDTH_KEY = "prepair.nav.width";
const MAIN_MIN_WIDTH = 400;
/** The right sidebar's strip when it is closed: --side-strip in tokens.css. */
const SIDE_STRIP = 48;

/** The widest the left sidebar may be now, given the window and the right sidebar. */
function navRoom(): number {
  const right = state.open ? state.width : SIDE_STRIP;
  const room = window.innerWidth - right - MAIN_MIN_WIDTH;
  return Math.min(NAV_MAX_WIDTH, Math.max(NAV_MIN_WIDTH, room));
}

export function clampNavWidth(width: number): number {
  return Math.round(Math.min(navRoom(), Math.max(NAV_MIN_WIDTH, width)));
}

let navWidth = Math.round(
  Math.min(
    NAV_MAX_WIDTH,
    Math.max(NAV_MIN_WIDTH, Number(localStorage.getItem(NAV_WIDTH_KEY)) || NAV_DEFAULT_WIDTH),
  ),
);
const navListeners = new Set<() => void>();

/** The left sidebar's width as shown: the player's, or less where the page needs the room. */
export function useNavWidth(): number {
  return useSyncExternalStore(
    (listener) => {
      navListeners.add(listener);
      layoutListeners.add(listener);
      window.addEventListener("resize", listener);
      return () => {
        navListeners.delete(listener);
        layoutListeners.delete(listener);
        window.removeEventListener("resize", listener);
      };
    },
    () => Math.min(navWidth, navRoom()),
  );
}

export function setNavWidth(width: number): void {
  const next = clampNavWidth(width);
  if (next === navWidth) return;
  navWidth = next;
  localStorage.setItem(NAV_WIDTH_KEY, String(next));
  for (const listener of navListeners) listener();
}

/** Which tab set a route uses: one per screen, and one per subconcept for all its steps. */
export function pageKey(route: Route): string {
  return route.screen === "subconcept" ? `subconcept:${route.id}` : route.screen;
}

export function setOpen(open: boolean): void {
  set({ ...state, open });
}

export function setWidth(width: number): void {
  set({ ...state, width: clampWidth(width) });
}

export function noteTab(path: string | null, line: number | null = null): NoteTab {
  return { kind: "note", id: tabId(), path, folder: null, mode: "rendered", line, reveal: 0 };
}

export function threadTab(phase: AssistantPhase, title: string): ThreadTab {
  return { kind: "thread", id: tabId(), threadId: createThread(phase, title) };
}

/** Gives a page its first tabs, the first of them active, unless it has tabs already. */
export function openPage(key: string, phase: AssistantPhase, tabs: () => SidebarTab[]): void {
  if (state.pages[key]) return;
  const first = tabs();
  const active = first[0];
  if (active) setPage(key, { tabs: first, active: active.id, phase });
}

export function activate(key: string, id: string): void {
  const page = state.pages[key];
  if (page?.tabs.some((t) => t.id === id)) setPage(key, { ...page, active: id });
}

/** Adds a tab after the others and makes it active. */
export function addTab(key: string, tab: SidebarTab): void {
  const page = state.pages[key];
  if (page) setPage(key, { ...page, tabs: [...page.tabs, tab], active: tab.id });
}

/** Changes one note tab in place. */
export function updateNoteTab(
  key: string,
  id: string,
  change: Partial<Omit<NoteTab, "kind">>,
): void {
  const page = state.pages[key];
  if (!page) return;
  const tabs = page.tabs.map((t) => (t.id === id && t.kind === "note" ? { ...t, ...change } : t));
  setPage(key, { ...page, tabs });
}

/**
 * Shows a note: activates the tab that already shows it, or else adds a tab for it. A line
 * scrolls the note to it.
 */
export function openNote(key: string, path: string, line: number | null = null): void {
  const page = state.pages[key];
  if (!page) return;
  const open = page.tabs.find((t) => t.kind === "note" && t.path === path);
  if (!open) {
    addTab(key, noteTab(path, line));
    return;
  }
  const tabs = page.tabs.map((t) =>
    t.id === open.id && t.kind === "note"
      ? { ...t, folder: null, line, reveal: t.reveal + 1, mode: line ? "rendered" : t.mode }
      : t,
  );
  setPage(key, { ...page, tabs, active: open.id });
}

/**
 * Shows a note in a given tab, as a link inside a note does. If another tab already shows it,
 * that tab is activated instead, so a note is never open twice.
 */
export function showNoteIn(
  key: string,
  id: string,
  path: string,
  change: Partial<Pick<NoteTab, "line" | "mode">> = {},
): void {
  const page = state.pages[key];
  const other = page?.tabs.find((t) => t.kind === "note" && t.path === path && t.id !== id);
  if (other) {
    openNote(key, path, change.line ?? null);
    return;
  }
  const tab = page?.tabs.find((t) => t.id === id);
  const reveal = tab?.kind === "note" ? tab.reveal + 1 : 0;
  updateNoteTab(key, id, { path, folder: null, line: null, reveal, ...change });
}

/** Opens the sidebar on a note of the page, giving the page its first tab if it has none. */
export function openNoteOnPage(key: string, phase: AssistantPhase, path: string): void {
  if (state.pages[key]) openNote(key, path);
  else {
    const tab = noteTab(path);
    setPage(key, { tabs: [tab], active: tab.id, phase });
  }
  setOpen(true);
}

/** Changes the partner tab in place. */
export function updatePartnerTab(
  key: string,
  id: string,
  change: Partial<Pick<PartnerTab, "path" | "folder">>,
): void {
  const page = state.pages[key];
  if (!page) return;
  const tabs = page.tabs.map((t) =>
    t.id === id && t.kind === "partner" ? { ...t, ...change } : t,
  );
  setPage(key, { ...page, tabs });
}

/**
 * Opens the sidebar on the partner's notes: the page's partner tab if it has one, else a new
 * one browsing the whole tree. A page with no tabs yet starts with just this tab.
 */
export function openPartnerNotes(key: string, phase: AssistantPhase): void {
  const page = state.pages[key];
  const existing = page?.tabs.find((t) => t.kind === "partner");
  const tab: PartnerTab = { kind: "partner", id: tabId(), path: null, folder: "" };
  if (!page) setPage(key, { tabs: [tab], active: tab.id, phase });
  else if (existing) setPage(key, { ...page, active: existing.id });
  else addTab(key, tab);
  setOpen(true);
}

/** Closes every partner tab, on every page: there is no partner to show any more. */
export function closePartnerTabs(): void {
  for (const [key, page] of Object.entries(state.pages)) {
    for (const tab of page.tabs) if (tab.kind === "partner") closeTab(key, tab.id);
  }
}

/** Closes a tab and ends its thread. The left neighbour takes over; the last closes the sidebar. */
export function closeTab(key: string, id: string): void {
  const page = state.pages[key];
  const index = page?.tabs.findIndex((t) => t.id === id) ?? -1;
  const closing = page?.tabs[index];
  if (!page || !closing) return;
  if (closing.kind === "thread") closeThread(closing.threadId);
  const tabs = page.tabs.filter((t) => t.id !== id);
  const next = tabs[Math.max(0, index - 1)];
  if (!next) {
    setPage(key, null);
    setOpen(false);
    return;
  }
  setPage(key, { ...page, tabs, active: page.active === id ? next.id : page.active });
}

/**
 * Moves a page to a new phase: its threads end and one fresh thread takes the place of the
 * first, so no conversation crosses phases.
 */
export function changePhase(key: string, phase: AssistantPhase, title: string): void {
  const page = state.pages[key];
  if (!page || page.phase === phase) return;
  let fresh: ThreadTab | null = null;
  const tabs: SidebarTab[] = [];
  for (const tab of page.tabs) {
    if (tab.kind !== "thread") {
      tabs.push(tab);
      continue;
    }
    closeThread(tab.threadId);
    if (!fresh) {
      fresh = threadTab(phase, title);
      tabs.push(fresh);
    }
  }
  const keep = tabs.some((t) => t.id === page.active);
  setPage(key, { tabs, phase, active: keep ? page.active : (fresh?.id ?? tabs[0]?.id ?? "") });
}
