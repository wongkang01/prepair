import { app, type BrowserWindow } from "electron";

/**
 * Set by the end-to-end tests: windows open behind the others and never take the keyboard, so
 * what someone types on this computer stays out of them. A covered window still draws.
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
  if (IN_BACKGROUND) window.showInactive();
  else window.show();
}

/** Brings the app to the front from another app, such as the browser. */
export function bringToFront(window: BrowserWindow): void {
  if (window.isMinimized()) window.restore();
  showWindow(window);
  if (!IN_BACKGROUND) app.focus({ steal: true });
}
