import { useState } from "react";
import { assistantPhase } from "../../../ai-host/phase";
import type { PlayerStanding } from "../../../shared/view-models";
import { openAccountSheet, type SyncLine, syncLine } from "../account";
import { appIcon, characterArt } from "../art";
import { useAssistantContext } from "../assistant";
import { useClaudeStatus } from "../claude";
import {
  useAccountState,
  useNotesSyncStatus,
  useShell,
  useSyncStatus,
  useUpdateStatus,
} from "../data";
import { errorMessage } from "../drill";
import { rankLabel } from "../rank";
import type { Navigate, Route, SidebarScreen } from "../routes";
import { openSettings } from "../settings";
import {
  clampNavWidth,
  NAV_MAX_WIDTH,
  NAV_MIN_WIDTH,
  openPartnerNotes,
  pageKey,
  setNavWidth,
  useNavWidth,
} from "../sidebar";
import { claudeStatusText } from "./Claude";
import { Icon } from "./Icon";
import { Emblem } from "./Rank";
import { ResizeEdge } from "./ResizeEdge";

const ENTRIES: { screen: SidebarScreen; label: string }[] = [
  { screen: "today", label: "Today" },
  { screen: "ladder", label: "Ladder" },
  { screen: "pair", label: "Pair" },
];

/**
 * A player's place in the standings, as a button: the player's own opens the account sheet, the
 * partner's opens their notes. `line` is the short status under the rank.
 */
function Standing({
  player,
  collapsed,
  line,
  label,
  disabled,
  onClick,
}: {
  player: PlayerStanding;
  collapsed: boolean;
  line: SyncLine | null;
  label: string;
  disabled: boolean;
  onClick(): void;
}) {
  const dsa = player.tracks.dsa;
  const rank = dsa.state === "ranked" ? `${rankLabel(dsa.rank)}, ${dsa.rank.rr} RR` : "";
  if (collapsed) {
    return (
      <button
        type="button"
        className="pr rail-pr"
        aria-label={label}
        title={`${player.name}, ${rank}${line ? `. ${line.text}` : ""}`}
        disabled={disabled}
        onClick={onClick}
      >
        <img className="av" src={characterArt[player.character]} alt="" />
      </button>
    );
  }
  return (
    <button
      type="button"
      className="pr"
      aria-label={label}
      title={line?.title ?? undefined}
      disabled={disabled}
      onClick={onClick}
    >
      <img className="av" src={characterArt[player.character]} alt="" />
      <div>
        <b>{player.name}</b>
        {dsa.state === "ranked" && (
          <small>
            <Emblem rank={dsa.rank} size="small" />
            {rankLabel(dsa.rank)}
          </small>
        )}
        {line && (
          <span className={`line ${line.tone}`} data-testid="sync-line">
            {line.text}
          </span>
        )}
      </div>
      {dsa.state === "ranked" && <span className="num">{dsa.rank.rr}</span>}
    </button>
  );
}

/** The partner's place before there is a partner: it opens the sheet on pairing. */
function AddPartner({
  collapsed,
  disabled,
  onClick,
}: {
  collapsed: boolean;
  disabled: boolean;
  onClick(): void;
}) {
  return (
    <button
      type="button"
      className="addp"
      aria-label={collapsed ? "Add partner" : undefined}
      title={collapsed ? "Add partner" : undefined}
      disabled={disabled}
      onClick={onClick}
    >
      <span className="plus">
        <Icon name="plus" />
      </span>
      {!collapsed && "Add partner"}
    </button>
  );
}

/**
 * The update waiting to install, an icon at the end of the Settings row. Its click restarts into
 * the update or opens the download page (main's installUpdate, the update dialog's own action),
 * and its tooltip says which. Nothing shows when there is no update.
 */
function UpdateButton({ locked }: { locked: string | null }) {
  const update = useUpdateStatus();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!update) return null;
  const label =
    update.state === "ready"
      ? `Restart to update to ${update.version}`
      : `Download prepair ${update.version}`;
  function install() {
    setBusy(true);
    setError(null);
    window.prepair.installUpdate().then(
      // A ready update quits the app; the download page leaves it running.
      () => setBusy(false),
      (e: unknown) => {
        setError(errorMessage(e));
        setBusy(false);
      },
    );
  }
  return (
    <button
      type="button"
      className={error ? "ibtn sm update-entry failed" : "ibtn sm update-entry"}
      aria-label={label}
      title={locked ?? error ?? label}
      disabled={locked !== null || busy}
      data-testid="update-button"
      data-state={update.state}
      onClick={install}
    >
      <Icon name="update" />
    </button>
  );
}

/**
 * The left sidebar. Collapsed, it is an icon rail; the toggle switches between the two.
 * Locked during a recall match, a ranked game or due work: nothing in it can be used.
 */
export function Sidebar({
  route,
  current,
  go,
  collapsed,
  locked,
  onToggle,
}: {
  /** The page in view, whose right sidebar the partner's notes open in. */
  route: Route;
  current: SidebarScreen;
  go: Navigate;
  collapsed: boolean;
  /** Why everything in it is locked (a recall match, a ranked game, due work), or null. */
  locked: string | null;
  onToggle: () => void;
}) {
  const { me, partner, dueCount } = useShell();
  const { account } = useAccountState();
  const line = syncLine(useSyncStatus(), useNotesSyncStatus());
  const context = useAssistantContext(route);
  const claude = useClaudeStatus();
  // Settings carries a dot while Claude Code is not ready, and then opens on its section.
  const problem = claude !== null && claude.state !== "ready";
  const status = claudeStatusText(claude);
  const width = useNavWidth();
  return (
    <nav className={collapsed ? "side rail" : "side"} aria-label="Main">
      {/* The rail is one fixed width; only the full sidebar is resized, from its right edge, and
          not while it is locked. */}
      {!collapsed && locked === null && (
        <ResizeEdge
          side="left"
          label="Resize navigation"
          width={width}
          min={NAV_MIN_WIDTH}
          max={NAV_MAX_WIDTH}
          clamp={clampNavWidth}
          onSet={setNavWidth}
        />
      )}
      <div className="brand">
        <img src={appIcon} alt="" />
        {!collapsed && "prepair"}
        <button
          type="button"
          className="ibtn sm toggle"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          disabled={locked !== null}
          onClick={onToggle}
        >
          <Icon name="panelLeft" />
        </button>
      </div>
      {ENTRIES.map(({ screen, label }) => (
        <button
          key={screen}
          type="button"
          className="nav-item"
          aria-current={screen === current ? "page" : undefined}
          aria-label={collapsed ? label : undefined}
          title={locked ?? (collapsed ? label : undefined)}
          disabled={locked !== null}
          onClick={() => go({ screen })}
        >
          <Icon name={screen} />
          {!collapsed && label}
          {screen === "today" && dueCount > 0 && (
            <span className="count">
              {dueCount}
              <span className="hidden"> due</span>
            </span>
          )}
        </button>
      ))}
      <div className="standings">
        <Standing
          player={me}
          collapsed={collapsed}
          line={line}
          label={account ? "Account" : "Sign in"}
          disabled={locked !== null}
          onClick={() => openAccountSheet("account")}
        />
        {partner ? (
          <Standing
            player={partner}
            collapsed={collapsed}
            line={null}
            label={`${partner.name}'s notes`}
            disabled={locked !== null}
            onClick={() => openPartnerNotes(pageKey(route), assistantPhase(context))}
          />
        ) : (
          <AddPartner
            collapsed={collapsed}
            disabled={locked !== null}
            onClick={() => openAccountSheet("invite")}
          />
        )}
        <div className="side-foot">
          <button
            type="button"
            className="nav-item settings-entry"
            aria-label={collapsed ? "Settings" : undefined}
            title={locked ? locked : problem ? status : collapsed ? "Settings" : undefined}
            disabled={locked !== null}
            onClick={() => openSettings(problem ? "claude" : "profile")}
          >
            <Icon name="settings" />
            {!collapsed && "Settings"}
            {problem && (
              <span className="dot problem" data-testid="settings-problem">
                <span className="hidden">{status}</span>
              </span>
            )}
          </button>
          <UpdateButton locked={locked} />
        </div>
      </div>
    </nav>
  );
}
