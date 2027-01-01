import type { FSWatcher } from "node:fs";
import { join } from "node:path";
import { app, BrowserWindow, Menu, type MenuItemConstructorOptions, shell } from "electron";
import { aiHandlers } from "./ai";
import { openDrills } from "./drills";
import { type Games, openGames } from "./games";
import { registerIpcHandlers } from "./ipc";
import { openLadder } from "./ladder";
import { notesHandlers, notesRoot, openNotesBundle, watchNotes } from "./notes";
import { type NotesSync, openNotesSync } from "./notes-sync";
import { pageHandlers } from "./page";
import { openSessionManager, type SessionManager } from "./session";
import { openSync } from "./sync";
import { startUpdates, updateHandlers, updateMenuItems } from "./updates";

/**
 * Set by the end-to-end tests: windows open behind the others and never take the keyboard, so
 * what someone types on this computer stays out of them. A covered window still draws.
 */
const IN_BACKGROUND = process.env.PREPAIR_BACKGROUND === "1";
if (IN_BACKGROUND) {
  app.setActivationPolicy?.("accessory");
  app.commandLine.appendSwitch("disable-backgrounding-occluded-windows");
  app.commandLine.appendSwitch("disable-renderer-backgrounding");
}

/**
 * Replaces Electron's default menu, which binds Cmd+R to reload: a reload would wipe a running
 * recall match. Developer tools stay in development only. Nothing here binds Cmd+T: the renderer owns it for the sidebar's new tab,
 * in text fields too.
 */
function appMenu(): Menu {
  const template: MenuItemConstructorOptions[] = [
    // The standard app menu, with "Check for Updates…" under About in the packaged app. Windows
    // has no Services or Hide.
    {
      label: app.name,
      submenu: [
        { role: "about" },
        ...updateMenuItems(),
        { type: "separator" },
        ...(process.platform === "darwin"
          ? ([
              { role: "services" },
              { type: "separator" },
              { role: "hide" },
              { role: "hideOthers" },
              { role: "unhide" },
              { type: "separator" },
            ] satisfies MenuItemConstructorOptions[])
          : []),
        { role: "quit" },
      ],
    },
    { role: "editMenu" },
    ...(app.isPackaged
      ? []
      : [
          {
            label: "Develop",
            submenu: [{ role: "toggleDevTools" as const }],
          },
        ]),
    { role: "windowMenu" },
  ];
  return Menu.buildFromTemplate(template);
}

function createWindow(notesSync: NotesSync, sessionManager: SessionManager): void {
  const window = new BrowserWindow({
    // The renderer is laid out for 1280 by 800 and stays usable down to the minimum.
    width: 1280,
    height: 800,
    minWidth: 1100,
    minHeight: 680,
    // The renderer's ground colour, so no white flashes before the first paint.
    backgroundColor: "#f6f9fc",
    show: false,
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  window.once("ready-to-show", () => (IN_BACKGROUND ? window.showInactive() : window.show()));
  // Flush debounced note edits when switching away while this computer holds the active session.
  window.on("blur", () => {
    if (sessionManager.canWrite()) void notesSync.flushNow();
  });

  // External links (LeetCode, Hello Interview) open in the default browser, never in the app.
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://")) void shell.openExternal(url);
    return { action: "deny" };
  });
  // The app is one page: no link, in a note or a reply, may navigate its window away.
  window.webContents.on("will-navigate", (event) => event.preventDefault());

  // electron-vite sets ELECTRON_RENDERER_URL to the Vite dev server during `electron-vite dev`.
  const devServerUrl = process.env.ELECTRON_RENDERER_URL;
  if (!app.isPackaged && devServerUrl) {
    void window.loadURL(devServerUrl);
  } else {
    void window.loadFile(join(__dirname, "../renderer/index.html"));
  }
}

void app.whenReady().then(async () => {
  // Missing starter notes are generated in the background so the window opens immediately; notes
  // IPC calls wait for notes.ready, and the file watcher starts once seeding finishes.
  const root = notesRoot();
  const notes = await openNotesBundle(root);
  // The ladder log behind rank and sync; drill attempts and graded matches are added to it.
  const ladder = openLadder();
  const sync = await openSync(ladder);
  const notesSync = openNotesSync(notes, sync.session);
  const sessionManager = openSessionManager(sync.session, {
    pendingAttempts: () => ladder.pendingCount(),
    pendingNotes: () => notesSync.pendingCount(),
    flushAttempts: () => sync.session.flushAttempts(),
    pullAttempts: () => sync.session.pullAttempts(),
    flushNotes: () => notesSync.flushNow(),
    pullNotes: () => notesSync.pullNow(),
  });
  sync.session.setBeforeSignOut(() => sessionManager.releaseBeforeSignOut());
  sync.session.setWriteGuard(() => sessionManager.assertCanWriteWhenReady());
  notesSync.setCanPush(() => sessionManager.canWrite());
  // Ranked play needs the drill engine and Claude; drills, matches and the assistant close while a
  // game runs, so each side reaches the other through `games`, set just below.
  let games: Games | null = null;
  const assertNoGame = () => games?.assertNoGame();
  const ai = aiHandlers(notes, ladder, () => sessionManager.assertCanWrite(), assertNoGame);
  const drills = openDrills(ai.claude, ladder, () => {
    sessionManager.assertCanWrite();
    assertNoGame();
  });
  games = openGames({
    ladder,
    engine: drills.engine,
    claude: ai.claude,
    canWrite: () => sessionManager.canWrite(),
    assertCanWrite: () => sessionManager.assertCanWrite(),
    onClockTick: () => sync.refresh(),
  });
  registerIpcHandlers({
    getAppInfo: () => ({
      name: app.getName(),
      version: app.getVersion(),
      electronVersion: process.versions.electron,
    }),
    ...ai.handlers,
    ...notesHandlers(notes, sessionManager),
    ...notesSync.handlers,
    ...sessionManager.handlers,
    ...pageHandlers(),
    ...drills.handlers,
    ...games.handlers,
    ...sync.handlers,
    // A restart from the sidebar's update row would cut a match or a game short.
    ...updateHandlers(() =>
      ai.claude.matchRunning()
        ? "A recall match is running"
        : games?.openGameId()
          ? "A ranked game is in progress"
          : null,
    ),
  });
  Menu.setApplicationMenu(appMenu());
  createWindow(notesSync, sessionManager);
  // Works out ranked status once: finishes a game that ran out while the app was closed.
  games.changed();
  sessionManager.onChange(() => games?.changed());
  startUpdates();
  let watcher: FSWatcher | null = null;
  let quitting = false;
  let quitReleased = false;
  app.on("before-quit", (event) => {
    if (quitReleased) return;
    if (!sessionManager.needsReleaseOnQuit()) {
      void notesSync.flushNow();
      return;
    }
    event.preventDefault();
    quitReleased = true;
    void sessionManager.releaseOnQuit().finally(() => app.quit());
  });
  app.on("will-quit", () => {
    quitting = true;
    watcher?.close();
    watcher = null;
    sessionManager.close();
    notesSync.close();
  });
  void notes.ready.then(
    () => {
      if (!quitting)
        watcher = watchNotes(root, notes, (paths) => notesSync.onExternalChange(paths));
    },
    (error: unknown) => console.error("Notes bundle generation failed:", error),
  );
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow(notesSync, sessionManager);
  });
});
