// A ranked game (placement probe, promotion game or rank defence) and its result. The game covers
// the pane with its own rail: the clock counting down from main's time left, every part in
// order, and the stakes. Parts are answered in order and each is locked in before the next. The
// rail names the part, so the pane has no header: lock-in sits with the part (PartBody). The
// result takes the whole window until the player has seen it (src/main/games.ts keeps it until
// then, across restarts).
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { GamePartCategory, GameResult, GameReview, GameView } from "../../../shared/ipc";
import {
  DEMOTE_BELOW_PERCENT,
  demoteCrossing,
  PLACEMENT_MINUTES,
  PROMOTION_COOLDOWN_MS,
  PROMOTION_MISS_RR,
  tierAbove,
  topPlacementSubtier,
} from "../../../shared/ladder";
import type { Track, TrackRank } from "../../../shared/view-models";
import { useClaudeStatus } from "../claude";
import { claudeStatusText } from "../components/Claude";
import { ItemBody, isStaged, isStepped, Prompt, ScratchRun } from "../components/Drill";
import { Icon } from "../components/Icon";
import { Emblem } from "../components/Rank";
import { type RailItem, RankedRail } from "../components/RankedRail";
import { dismissResult, startRankedGame, useMyActivity, useRanked, useShell } from "../data";
import { errorMessage } from "../drill";
import { dateTime, minutesSeconds } from "../format";
import {
  draftOf,
  endNow,
  flushAll,
  forgetGame,
  lockIn,
  openFile,
  run,
  setDraft,
  setFile,
  useGameSession,
} from "../game";
import { creditTone, rankLabel, tierLabel, trackLabel } from "../rank";
import type { Route } from "../routes";
import { useAppShell } from "../shell";
import { GameReviewScreen } from "./GameReview";

const GAME_TITLE = {
  placement: "Placement",
  promotion: "Promotion game",
  defence: "Rank defence",
} as const;

const CATEGORY_LABEL: Record<GamePartCategory, string> = {
  trace: "Tracing",
  trigger: "Scenarios",
  coding: "Coding",
  defence: "Defence",
};

/** The player's rank in the track, or the start of the tier when the track is not ranked. */
function useTrackRank(track: Track, tier: GameView["tier"]): TrackRank {
  const standing = useShell().me.tracks[track];
  return standing.state === "ranked" ? standing.rank : { tier, subtier: 1, rr: 0 };
}

/**
 * Milliseconds left, counted down once a second from main's time left (main's clock, not the
 * page's). Each new view from main sets it again.
 */
function useTimeLeft(view: GameView): number {
  const deadline = useRef({ left: view.timeLeftMs, at: Date.now() });
  if (deadline.current.left !== view.timeLeftMs) {
    deadline.current = { left: view.timeLeftMs, at: Date.now() };
  }
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return Math.max(0, deadline.current.left - (now - deadline.current.at));
}

/** What each outcome does, from the rules, for the rail's foot. */
function stakesOf(
  view: GameView,
  rank: TrackRank,
  nextProbe: GameView["tier"] | null,
): [string, string][] {
  const pass = view.passPercent;
  switch (view.kind) {
    case "promotion": {
      const above = tierAbove(view.tier);
      const hours = Math.round(PROMOTION_COOLDOWN_MS / 3_600_000);
      return [
        [`Above ${pass}%`, above ? rankLabel({ tier: above, subtier: 1 }) : "Promoted"],
        [`${DEMOTE_BELOW_PERCENT} to ${pass}%`, `-${PROMOTION_MISS_RR} RR, ${hours} h wait`],
        [
          `Below ${DEMOTE_BELOW_PERCENT}%`,
          rankLabel({ tier: rank.tier, subtier: rank.subtier === 3 ? 2 : 1 }),
        ],
      ];
    }
    case "defence":
      return [
        [`Above ${pass}%`, `${rankLabel(rank)} held`],
        [`${pass}% or below`, rankLabel(demoteCrossing(view.track, rank))],
      ];
    case "placement":
      return [
        [
          `Above ${pass}%`,
          nextProbe
            ? `${tierLabel(nextProbe)} probe`
            : rankLabel({ tier: view.tier, subtier: topPlacementSubtier(view.startedAt) }),
        ],
        [`${pass}% or below`, rankLabel({ tier: view.tier, subtier: 1 })],
      ];
  }
}

function crumbOf(view: GameView, rank: TrackRank): string {
  const track = trackLabel(view.track);
  if (view.kind === "placement") return `${track}, ${tierLabel(view.tier)} probe`;
  if (view.kind === "defence") return `${track}, ${rankLabel(rank)}`;
  const above = tierAbove(view.tier);
  return `${track}, ${tierLabel(view.tier)}${above ? ` to ${tierLabel(above)}` : ""}`;
}

/** The game in progress. It covers the pane until it ends. */
export function GameScreen({ view }: { view: GameView }) {
  const session = useGameSession(view);
  const rank = useTrackRank(view.track, view.tier);
  const placement = useRanked()?.tracks[view.track].placement ?? null;
  const claude = useClaudeStatus();
  const left = useTimeLeft(view);
  const [ending, setEnding] = useState(false);
  const over = left === 0;
  const total = view.endsAt - view.startedAt;
  const at = session.at;
  const part = view.parts[at];
  const draft = draftOf(session, view, at);
  const last = at === view.parts.length - 1;
  const locked = session.busy || over;

  // As time runs out, drafts still waiting are saved; once it is out, main is asked for the game,
  // which finishes it if its own timer has not.
  const flushed = useRef(false);
  useEffect(() => {
    if (left > 2000 || flushed.current) return;
    flushed.current = true;
    flushAll(view.id);
  }, [left, view.id]);
  useEffect(() => {
    if (!over) return;
    const timer = window.setTimeout(() => {
      void window.prepair.getGame().catch(() => undefined);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [over]);

  // Following probes are listed after a placement probe's parts.
  const following = placement?.probes[0] === view.tier ? placement.probes.slice(1, 3) : [];
  const items: RailItem[] = [
    ...view.parts.map(
      (p): RailItem => ({
        key: `part-${p.index}`,
        group:
          view.kind === "placement" ? `${tierLabel(view.tier)} probe` : CATEGORY_LABEL[p.category],
        n: p.index + 1,
        name: p.title,
        state: p.index < at ? "done" : p.index === at ? "now" : "later",
      }),
    ),
    ...following.map(
      (tier, i): RailItem => ({
        key: `probe-${tier}`,
        group: `${tierLabel(tier)} probe`,
        n: null,
        name: i === 0 ? "If you pass" : "If you pass both",
        state: "later",
      }),
    ),
  ];
  const judgeMissing = part?.category === "defence" && claude !== null && claude.state !== "ready";

  return (
    <div className="gb" data-testid="game" data-kind={view.kind} data-part={at}>
      <RankedRail
        title={GAME_TITLE[view.kind]}
        crumb={crumbOf(view, rank)}
        clock={minutesSeconds(left)}
        clockNote={`left of ${minutesSeconds(total)}`}
        bar={total > 0 ? left / total : 0}
        items={items}
        stakes={stakesOf(view, rank, following[0] ?? null)}
      >
        {ending ? (
          <div className="confirm">
            <span className="sub">End now? Parts not locked in score 0.</span>
            <span className="row">
              <button type="button" className="btn sm" onClick={() => setEnding(false)}>
                Keep playing
              </button>
              <button
                type="button"
                className="btn sm danger"
                disabled={session.busy}
                onClick={() => void endNow(view)}
              >
                End game
              </button>
            </span>
          </div>
        ) : (
          <button
            type="button"
            className="btn sm"
            disabled={locked}
            onClick={() => setEnding(true)}
          >
            End game
          </button>
        )}
      </RankedRail>

      <div className="gb-work">
        <div className="gb-wb">
          {judgeMissing && (
            <p className="warn" data-testid="game-needs-judge">
              {claudeStatusText(claude)}. This part cannot be marked without it.
            </p>
          )}
          {part && draft && (
            <PartBody
              key={part.index}
              view={view}
              index={part.index}
              locked={locked}
              actions={
                <div className="gb-act" data-testid="game-actions">
                  {session.error && (
                    <span className="minus" role="alert">
                      {session.error}
                    </span>
                  )}
                  <span className="sub">
                    {over ? "Time is up." : "Locked in answers cannot be reopened."}
                  </span>
                  <button
                    type="button"
                    className="btn primary"
                    disabled={locked}
                    onClick={() => void lockIn(view)}
                  >
                    {session.busy && last ? "Marking" : last ? "Finish game" : "Lock in, next"}
                  </button>
                </div>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * One part: its prompt and inputs; a coding part splits the statement from the editor. `actions`
 * (lock-in) go where the part ends: in a stepped part's question row, beside a coding part's Run,
 * and under the others.
 */
function PartBody({
  view,
  index,
  locked,
  actions,
}: {
  view: GameView;
  index: number;
  locked: boolean;
  actions: ReactNode;
}) {
  const session = useGameSession(view);
  const part = view.parts[index];
  const draft = draftOf(session, view, index);
  if (!part || !draft) return null;
  const item = part.item;
  const body = (
    <ItemBody
      view={item}
      draft={draft}
      set={(next) => setDraft(view, index, next)}
      locked={locked}
      result={null}
      open={openFile(session, draft, index)}
      onOpen={(path) => setFile(view.id, index, path)}
      actions={actions}
    />
  );
  if (item.kind !== "code") {
    return (
      <div
        className={isStaged(item) ? "drill ws staged" : "drill ws"}
        data-kind={item.kind}
        data-testid="game-part"
      >
        {body}
        {!isStepped(item) && actions}
      </div>
    );
  }
  const state = session.runs[index];
  return (
    <div className="gb-split" data-testid="game-part" data-kind="code">
      <div className="drill ws">
        <Prompt view={item} />
        <p className="hidden-tests">
          <Icon name="lock" className="ic sm" />
          {item.tests} hidden {item.tests === 1 ? "test runs" : "tests run"} when the game ends.
        </p>
      </div>
      <div className="drill ws">
        {body}
        <div className="row">
          <button
            type="button"
            className="btn sm"
            disabled={locked || state?.state === "running"}
            onClick={() => void run(view, index)}
          >
            Run
          </button>
          <span className="sub">Ungraded.</span>
          {actions}
        </div>
        {state && <ScratchRun run={state} />}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// The result

type Outcome = "promoted" | "missed" | "demoted" | "held" | "dropped" | "probe-passed" | "placed";

function outcomeOf(result: GameResult): Outcome {
  switch (result.kind) {
    case "promotion":
      return result.passed ? "promoted" : result.rrChange < 0 ? "missed" : "demoted";
    case "defence":
      return result.passed ? "held" : "dropped";
    case "placement":
      return result.nextProbe ? "probe-passed" : "placed";
  }
}

/** Placement probes played in the track, oldest first, from the activity feed. */
function usePlacementProbes(track: Track) {
  return useMyActivity()
    .flatMap((a) =>
      a.event.kind === "game" && a.event.game === "placement" && a.event.track === track
        ? [a.event]
        : [],
    )
    .reverse();
}

/** The game's review, once main has read it; null when it has none. */
function useReview({ gameId }: GameResult): GameReview | null {
  const [review, setReview] = useState<GameReview | null>(null);
  useEffect(() => {
    window.prepair
      .getGameReview(gameId)
      .then(setReview, (e: unknown) => console.error("The review did not load:", errorMessage(e)));
  }, [gameId]);
  return review;
}

/**
 * What a finished game did, full window, until the player continues. Its answers can be reviewed
 * from it (GameReview.tsx) until then.
 */
export function GameResultScreen({ result }: { result: GameResult }) {
  const { go } = useAppShell();
  const ranked = useRanked();
  const probes = usePlacementProbes(result.track);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const review = useReview(result);
  const [reviewing, setReviewing] = useState(false);
  const outcome = outcomeOf(result);
  const track = trackLabel(result.track);
  const after = rankLabel(result.after);
  const otherTrack = result.track === "dsa" ? "system-design" : "dsa";
  const otherPlacement = ranked?.tracks[otherTrack].placement ?? null;

  const headline: Record<Outcome, string> = {
    promoted: `Promoted to ${after}`,
    missed: `${after}, ${result.after.rr} RR`,
    demoted: `Demoted to ${after}`,
    held: `${after} held`,
    dropped: `Dropped to ${after}`,
    "probe-passed": `${tierLabel(result.tier)} probe passed`,
    placed: `Placed at ${after}`,
  };
  const nextDrop = ranked?.tracks[result.track].nextDropAt ?? null;
  const detail: Record<Outcome, string> = {
    promoted: `${tierLabel(result.after.tier)} subconcepts are open.`,
    missed: result.cooldownUntil
      ? `Next try from ${dateTime(result.cooldownUntil)}, at 100 RR.`
      : "Next try at 100 RR.",
    demoted: `Below ${DEMOTE_BELOW_PERCENT}%.`,
    held: nextDrop
      ? `Next drop ${dateTime(nextDrop)} without ranked work.`
      : "The week starts again.",
    dropped: `${result.passPercent}% or below.`,
    "probe-passed": `${after} so far. Next: the ${result.nextProbe ? `${tierLabel(result.nextProbe)} probe, ${PLACEMENT_MINUTES[result.nextProbe]} min` : "next probe"}.`,
    placed: `${tierLabel(result.after.tier)} is where you start.`,
  };
  const delta: Partial<Record<Outcome, [string, string]>> = {
    promoted: ["+1 tier", "plus"],
    missed: [`${result.rrChange} RR`, "minus"],
    demoted: ["-1 subtier", "minus"],
    held: ["+0 RR", "plus"],
    dropped: ["-1 subtier", "minus"],
  };
  const shownDelta = delta[outcome];

  /** Runs `next` (such as starting the next probe), then puts the result away and opens `to`. */
  async function act(next?: () => Promise<void>, to: Route = { screen: "today" }) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await next?.();
      forgetGame(result.gameId);
      go(to);
      await dismissResult(result.gameId);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  if (reviewing && review) {
    return (
      <GameReviewScreen
        result={result}
        review={review}
        busy={busy}
        error={error}
        onBack={() => setReviewing(false)}
        onPractise={(id) => void act(undefined, { screen: "subconcept", id })}
      />
    );
  }

  const moved = rankLabel(result.before) !== after;
  return (
    <section className="gb-cer" data-testid="game-result" data-outcome={outcome}>
      {result.kind === "placement" ? (
        <div className="gb-pl">
          {probes.map((p) => (
            <figure key={p.tier}>
              <Emblem rank={{ tier: p.tier, subtier: 1 }} />
              <span>{tierLabel(p.tier)} probe</span>
              <span className={p.passed ? "num plus" : "num"}>{p.percent}%</span>
            </figure>
          ))}
          <figure className="placed">
            <Emblem rank={result.after} />
            <b>{after}</b>
            <span className="sub">{outcome === "placed" ? "placed" : "so far"}</span>
          </figure>
          {result.nextProbe && (
            <figure className="later">
              <Emblem rank={{ tier: result.nextProbe, subtier: 1 }} />
              <span>{tierLabel(result.nextProbe)} probe</span>
              <span className="sub">next</span>
            </figure>
          )}
        </div>
      ) : (
        <div className="gb-trans">
          {moved && (
            <>
              <Emblem rank={result.before} className="rk from" />
              <Icon name="arrow" />
            </>
          )}
          <Emblem rank={result.after} className="rk to" />
        </div>
      )}
      <h1>{headline[outcome]}</h1>
      <p className="lede">
        {track}. {result.timedOut ? "Time ran out. " : ""}
        {detail[outcome]}
      </p>
      <div className="gb-score">
        <span className="big num" data-testid="game-percent">
          {result.percent}%
        </span>
        {shownDelta && <span className={`rr num ${shownDelta[1]}`}>{shownDelta[0]}</span>}
        <span className="sub">pass above {result.passPercent}</span>
      </div>
      <div className="panel gb-table">
        <div className="r hd">
          <span />
          <span>Part</span>
          <span />
          <span className="num score">Score</span>
        </div>
        {result.parts.map((p, i) => {
          const pct = p.credit === null ? null : Math.round(p.credit * 100);
          return (
            // Parts are fixed and titled uniquely ("Trace 1", "Problem").
            <div key={p.title} className="r" data-testid="game-result-part">
              <span className="num muted">{i + 1}</span>
              <span>
                {p.title}
                {p.topic && <span className="sub topic">{p.topic}</span>}
              </span>
              <div className="gbar">{pct !== null && <i style={{ width: `${pct}%` }} />}</div>
              <span className={`num score ${creditTone(pct)}`}>
                {pct === null ? "not marked" : `${pct}%`}
              </span>
              {p.feedback && <span className="fb sub">{p.feedback}</span>}
            </div>
          );
        })}
      </div>
      {error && (
        <p className="minus" role="alert">
          {error}
        </p>
      )}
      <div className="row">
        {review && (
          <button
            type="button"
            className="btn big"
            disabled={busy}
            onClick={() => setReviewing(true)}
          >
            Review answers
          </button>
        )}
        {outcome === "probe-passed" && result.nextProbe ? (
          <>
            <button type="button" className="btn big" disabled={busy} onClick={() => void act()}>
              Stop here
            </button>
            <button
              type="button"
              className="btn primary big"
              disabled={busy}
              onClick={() => void act(() => startRankedGame(result.track, "placement"))}
            >
              Start {tierLabel(result.nextProbe)} probe
            </button>
          </>
        ) : (
          <>
            {result.kind === "placement" && otherPlacement && (
              <button
                type="button"
                className="btn big"
                disabled={busy}
                onClick={() => void act(() => startRankedGame(otherTrack, "placement"))}
              >
                {trackLabel(otherTrack)} placement
              </button>
            )}
            <button
              type="button"
              className="btn primary big"
              disabled={busy}
              onClick={() => void act()}
            >
              Continue
            </button>
          </>
        )}
      </div>
    </section>
  );
}
