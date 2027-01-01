import type { PrepairApi } from "../../shared/ipc";

declare global {
  interface Window {
    /** Exposed by src/preload/index.ts. */
    readonly prepair: PrepairApi;
  }
}

declare module "react" {
  interface CSSProperties {
    /** The right sidebar column's width, set by App on the layout grid. */
    "--right"?: string;
    /** The notes pane's share of a split sidebar in percent, set by SidePanel on the panes. */
    "--share"?: number;
  }
}
