import type {
  ActivityItem,
  DueItem,
  NextStep,
  OverallStanding,
  PlayerStanding,
  Track,
  TrackStanding,
} from "../../../shared/view-models";
import { characterArt } from "../art";
import { History } from "../components/History";
import { Icon } from "../components/Icon";
import { Emblem, RrSegments } from "../components/Rank";
import { TrackAction, useTrackOffer } from "../components/TrackAction";
import { dismissDrops, useRanked, useToday } from "../data";
import { openDue } from "../due";
import { activityRr, activityText, ago, shortDate, stepNumber } from "../format";
import { nextGoal, rankLabel, tierLabel, trackLabel } from "../rank";
import { useAppShell } from "../shell";

function TrackCard({
  track,
  standing,
  large,
}: {
  track: Track;
  standing: TrackStanding;
  large: boolean;
}) {
  const offer = useTrackOffer(track);
  const label = trackLabel(track);
  if (standing.state === "locked") {
    return (
      <div className="panel rcard s">
        <Emblem rank={standing.opensAt} />
        <span className="lab">{label}</span>
        <span className="nm muted">Locked</span>
        <span className="sub">Opens at {rankLabel(standing.opensAt)} DSA</span>
      </div>
    );
  }
  const { rank, rrToday } = standing;
  const tone = offer?.tone === "go" ? " go" : offer?.tone === "due" ? " due" : "";
  return (
    <div className={`panel rcard${large ? "" : " s"}${tone}`} data-testid={`rank-${track}`}>
      <Emblem rank={rank} />
      <span className="lab">{label}</span>
      <span className="nm">{rankLabel(rank)}</span>
      <span className="rrl">
        <b>{rank.rr}</b>/ 100 RR
        {rrToday !== 0 && (
          <span className={rrToday > 0 ? "today" : "today minus"}>
            {rrToday > 0 ? "+" : ""}
            {rrToday} today
          </span>
        )}
      </span>
      <RrSegments rank={rank} />
      {offer ? (
        <TrackAction track={track} offer={offer} className="act" />
      ) : (
        <span className="sub">
          {100 - rank.rr} RR to {nextGoal(rank)}
        </span>
      )}
    </div>
  );
}

/** Weekly drops that happened while the player was away, until dismissed. */
function DropsNotice() {
  const tracks = useRanked()?.tracks;
  if (!tracks) return null;
  const lines = (Object.keys(tracks) as Track[]).flatMap((track) => {
    const drops = tracks[track].drops;
    const last = drops[drops.length - 1];
    if (!last) return [];
    const away = drops.length === 1 ? "a week" : `${drops.length} weeks`;
    return [`${trackLabel(track)}: dropped to ${rankLabel(last.rank)} after ${away} away.`];
  });
  if (lines.length === 0) return null;
  return (
    <div className="dropnote" data-testid="drops-notice" role="status">
      <Icon name="alert" />
      <span>{lines.join(" ")}</span>
      <button
        type="button"
        className="btn sm"
        onClick={() =>
          void dismissDrops().catch((e: unknown) => console.error("Drops not dismissed:", e))
        }
      >
        Dismiss
      </button>
    </div>
  );
}

function OverallCard({ overall }: { overall: OverallStanding }) {
  return (
    <div className="panel rcard s">
      <Emblem rank={overall.rank} />
      <span className="lab">Overall</span>
      <span className="nm">{rankLabel(overall.rank)}</span>
      {overall.cap && (
        <span className="sub">
          Capped at {tierLabel(overall.cap.tier)} by {trackLabel(overall.cap.by)}
        </span>
      )}
    </div>
  );
}

function dueTitle(item: DueItem): string {
  return item.kind === "reimplement" ? `Reimplement ${item.problem}` : "Spaced review";
}

function dueDetail(item: DueItem): string {
  return item.kind === "reimplement"
    ? "You solved it yesterday. Rewrite it from memory in the editor."
    : `Unlabelled, from a mastered ${tierLabel(item.fromTier)} subconcept`;
}

function dueRr(item: DueItem): string {
  return item.kind === "reimplement" ? `up to +${item.rrUpTo}` : `-${item.rrOnFail} on fail`;
}

function nextTitle(next: NextStep): string {
  return `${next.subconcept}: ${next.task.toLowerCase()}`;
}

function nextDetail(next: NextStep): string {
  return `${next.pattern}, step ${stepNumber(next.step)} of 7`;
}

/** The partner's standing and recent activity. Shown only when paired. */
function PartnerCard({ partner, activity }: { partner: PlayerStanding; activity: ActivityItem[] }) {
  const partnerDsa = partner.tracks.dsa;
  return (
    <div className="panel partner-card">
      <div className="head">
        <img className="av" src={characterArt[partner.character]} alt="" />
        <div>
          <b>{partner.name}</b>
          {partnerDsa.state === "ranked" && (
            <span className="sub">
              {rankLabel(partnerDsa.rank)}, {partnerDsa.rank.rr} RR. {100 - partnerDsa.rank.rr} RR
              from {nextGoal(partnerDsa.rank)}.
            </span>
          )}
        </div>
        <Emblem rank={partner.overall.rank} />
      </div>
      <ul className="list">
        {activity.map((item) => {
          const rr = activityRr(item.event);
          return (
            <li key={item.id}>
              <div>{activityText(item.event)}</div>
              <span className={rr ? "num plus" : "num muted"}>
                {rr === null ? "" : rr > 0 ? `+${rr}` : rr}
              </span>
              <span className="num muted">{ago(item.at)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Today() {
  const { go } = useAppShell();
  const { me, partner, due, next, partnerActivity } = useToday();
  const [featured, ...rest] = due;
  const openNext = next
    ? () => go({ screen: "subconcept", id: next.subconceptId, item: next.itemKey })
    : undefined;

  return (
    <section className="screen">
      <header className="page">
        <History />
        <h1>Today</h1>
        <span className="crumb">{shortDate(Date.now())}</span>
      </header>

      <DropsNotice />

      <div className="ranks">
        <TrackCard track="dsa" standing={me.tracks.dsa} large />
        <TrackCard track="system-design" standing={me.tracks["system-design"]} large={false} />
        <OverallCard overall={me.overall} />
      </div>

      {/* With no partner the sidebar's "Add partner" is the only prompt, and next work takes the row. */}
      <div className={partner ? "two" : undefined}>
        <div className="panel up">
          {featured ? (
            <>
              <span className="sub">Due now, 1 of {due.length}</span>
              <div className="t">{dueTitle(featured)}</div>
              <span className="muted">{dueDetail(featured)}</span>
              <div className="row">
                <button
                  type="button"
                  className="btn primary big"
                  data-testid="due-start"
                  onClick={() => openDue(due, 0)}
                >
                  Start
                </button>
                <span className="num muted">
                  {featured.kind === "reimplement"
                    ? `up to +${featured.rrUpTo} RR`
                    : `-${featured.rrOnFail} RR on a fail`}
                </span>
              </div>
            </>
          ) : next && openNext ? (
            <>
              <span className="sub">Next</span>
              <div className="t">{nextTitle(next)}</div>
              <span className="muted">{nextDetail(next)}</span>
              <div className="row">
                <button type="button" className="btn primary big" onClick={openNext}>
                  Start
                </button>
                {next.rrUpTo > 0 && <span className="num muted">up to +{next.rrUpTo} RR</span>}
              </div>
            </>
          ) : (
            next === null && <span className="muted">Nothing due.</span>
          )}
          {(rest.length > 0 || (featured && next)) && (
            <ul className="list">
              {rest.map((item, i) => (
                <li key={item.id} className="link">
                  <button type="button" className="rowlink" onClick={() => openDue(due, i + 1)}>
                    <div>
                      <b>{dueTitle(item)}</b>
                      <div className="sub">{dueDetail(item)}</div>
                    </div>
                    <span className={item.kind === "review" ? "num minus" : "num muted"}>
                      {dueRr(item)}
                    </span>
                    <Icon name="review" className="ic muted" />
                  </button>
                </li>
              ))}
              {featured && next && openNext && (
                <li className="link">
                  <button type="button" className="rowlink" onClick={openNext}>
                    <div>
                      <b>{nextTitle(next)}</b>
                      <div className="sub">{nextDetail(next)}</div>
                    </div>
                    <span className="num muted">{next.rrUpTo > 0 && `up to +${next.rrUpTo}`}</span>
                    <Icon name="right" className="ic muted" />
                  </button>
                </li>
              )}
            </ul>
          )}
        </div>

        {partner && <PartnerCard partner={partner} activity={partnerActivity} />}
      </div>
    </section>
  );
}
