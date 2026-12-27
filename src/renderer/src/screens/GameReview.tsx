// The answers of a finished ranked game, opened from its result (GameResultScreen): the
// game's own layout with every part marked as a drill is, and its rail to move between them.
// It goes with the result, so leaving to practise a part's subconcept asks first.
import { type ReactNode, useState } from "react";
import type { GameResult, GameReview } from "../../../shared/ipc";
import { ItemBody, isStaged, isStepped, Prompt, score } from "../components/Drill";
import { type RailItem, RankedRail } from "../components/RankedRail";
import { emptyDraft, programFiles } from "../drill";
import { creditTone, rankLabel, tierLabel, trackLabel } from "../rank";

type ReviewPart = GameReview["parts"][number];

/** The rail's title, and the noun its tier goes with. */
const NAMES: Record<GameResult["kind"], { title: string; game: string }> = {
  placement: { title: "Placement review", game: "probe" },
  promotion: { title: "Promotion review", game: "promotion game" },
  defence: { title: "Defence review", game: "rank defence" },
};

export function GameReviewScreen({
  result,
  review,
  busy,
  error,
  onBack,
  onPractise,
}: {
  result: GameResult;
  review: GameReview;
  /** The result is being put away. */
  busy: boolean;
  error: string | null;
  onBack: () => void;
  /** Puts the result away and opens the subconcept. */
  onPractise: (subconceptId: string) => void;
}) {
  // It opens on the first part that lost credit.
  const [at, setAt] = useState(() =>
    Math.max(
      0,
      result.parts.findIndex((p) => p.credit !== 1),
    ),
  );
  const [leavingFor, setLeavingFor] = useState<ReviewPart["subconcept"]>(null);
  const part = review.parts[at];
  const { title, game } = NAMES[result.kind];
  const rank = result.kind !== "placement" ? "Rank" : result.nextProbe ? "So far" : "Placed at";

  const items = result.parts.map((p, i): RailItem => {
    const pct = p.credit === null ? null : Math.round(p.credit * 100);
    return {
      key: p.title,
      group: `${tierLabel(result.tier)} ${game}`,
      n: i + 1,
      name: p.title,
      state: i === at ? "now" : "done",
      end: (
        <span className={`num ${creditTone(pct)}`}>{pct === null ? "not marked" : `${pct}%`}</span>
      ),
      onOpen: () => {
        setAt(i);
        setLeavingFor(null);
      },
    };
  });

  return (
    <div className="gb" data-testid="game-review">
      <RankedRail
        title={title}
        crumb={`${trackLabel(result.track)}, ${tierLabel(result.tier)} ${game}`}
        clock={`${result.percent}%`}
        clockNote={`pass above ${result.passPercent}`}
        bar={null}
        items={items}
        stakes={[[rank, rankLabel(result.after)]]}
      >
        {error && (
          <span className="minus" role="alert">
            {error}
          </span>
        )}
        {leavingFor ? (
          <div className="confirm">
            <span className="sub">
              Leave for {leavingFor.name}? This review cannot be opened again.
            </span>
            <span className="row">
              <button type="button" className="btn sm" onClick={() => setLeavingFor(null)}>
                Stay
              </button>
              <button
                type="button"
                className="btn sm danger"
                disabled={busy}
                onClick={() => onPractise(leavingFor.id)}
              >
                Leave review
              </button>
            </span>
          </div>
        ) : (
          <button type="button" className="btn sm" onClick={onBack}>
            Back to result
          </button>
        )}
      </RankedRail>
      <div className="gb-work">
        <div className="gb-wb">
          {part && (
            <PartReview key={at} part={part} onPractise={() => setLeavingFor(part.subconcept)} />
          )}
        </div>
      </div>
    </div>
  );
}

/** One part, locked, with its marks: laid out as the game's PartBody. */
function PartReview({ part, onPractise }: { part: ReviewPart; onPractise: () => void }) {
  const { item, answer, marks, subconcept } = part;
  const draft = answer ?? emptyDraft(item);
  const files = draft.kind === "code" ? programFiles(draft.program) : [];
  const [file, setFile] = useState(files[0]?.path ?? "main.py");
  const foot: ReactNode = (
    <div className="gb-act">
      {answer === null && <span className="sub">Not answered.</span>}
      {subconcept && (
        <span>
          Practise{" "}
          <button type="button" className="textlink" onClick={onPractise}>
            {subconcept.name}
          </button>
        </span>
      )}
      {marks && (
        <b className="num" data-testid="review-score">
          {score(marks.score.got)} / {marks.score.of}
        </b>
      )}
    </div>
  );
  const body = (
    <ItemBody
      view={item}
      draft={draft}
      set={() => undefined}
      locked
      result={marks}
      open={file}
      onOpen={setFile}
      actions={foot}
    />
  );
  if (item.kind !== "code") {
    return (
      <div
        className={isStaged(item) ? "drill ws staged" : "drill ws"}
        data-kind={item.kind}
        data-testid="review-part"
      >
        {body}
        {!isStepped(item) && foot}
      </div>
    );
  }
  return (
    <div className="gb-split" data-testid="review-part" data-kind="code">
      <div className="drill ws">
        <Prompt view={item} />
        {foot}
      </div>
      <div className="drill ws">{body}</div>
    </div>
  );
}
