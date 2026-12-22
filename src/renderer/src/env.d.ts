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
    /** The left sidebar column's width when it is not a rail, set by App on the layout grid. */
    "--sidebar"?: string;
  }
}
