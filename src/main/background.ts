import { app, type BrowserWindow } from "electron";

/**
 * Set by the end-to-end tests: windows are transparent, let clicks through and never take the
 * keyboard, so the tests stay out of the way of whoever is using this computer, and the other way
 * round. Such a window still draws, and screenshots of it come out as usual.
 */
const IN_BACKGROUND = process.env.PREPAIR_BACKGROUND === "1";

/** Call before the app is ready. */
export function applyBackgroundMode(): void {
  if (!IN_BACKGROUND) return;
  app.setActivationPolicy?.("accessory");
  app.commandLine.appendSwitch("disable-backgrounding-occluded-windows");
  app.commandLine.appendSwitch("disable-renderer-backgrounding");
}

export function showWindow(window: BrowserWindow): void {
  if (!IN_BACKGROUND) {
    window.show();
    return;
  }
  window.setOpacity(0);
  window.setIgnoreMouseEvents(true);
  window.showInactive();
}

/** Brings the app to the front from another app, such as the browser. */
export function bringToFront(window: BrowserWindow): void {
  if (window.isMinimized()) window.restore();
  showWindow(window);
  if (!IN_BACKGROUND) app.focus({ steal: true });
}
