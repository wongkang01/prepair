// The questions of a graded recall match, opened from its result (MatchResult): each with the
// player's answer, how the judge marked it and the right answer, and a rail to move between them.
import { useState } from "react";
import type { AnswerGrade } from "../../../ai-host/grade";
import { Prose } from "../components/Prose";
import { type RailItem, RankedRail } from "../components/RankedRail";
import type { MatchResultView } from "./Match";

const MARKS: Record<AnswerGrade["mark"], { label: string; tone: string }> = {
  right: { label: "Right", tone: "plus" },
  partial: { label: "Partly right", tone: "warn" },
  wrong: { label: "Wrong", tone: "minus" },
};

export function MatchReview({
  result,
  onBack,
  onPractise,
}: {
  result: MatchResultView;
  onBack: () => void;
  /** Opens the subconcept. */
  onPractise: () => void;
}) {
  const { grade, name } = result;
  // It opens on the first answer that was not right.
  const [at, setAt] = useState(() =>
    Math.max(
      0,
      grade.answers.findIndex((a) => a.mark !== "right"),
    ),
  );
  const shown = grade.answers[at];
  const items = grade.answers.map(
    (answer, i): RailItem => ({
      key: String(i),
      group: "Questions",
      n: i + 1,
      name: answer.subskill.title,
      state: i === at ? "now" : "done",
      end: <span className={MARKS[answer.mark].tone}>{MARKS[answer.mark].label}</span>,
      onOpen: () => setAt(i),
    }),
  );
  return (
    <div className="gb" data-testid="match-review">
      <RankedRail
        title="Recall match review"
        crumb={name}
        clock={`${grade.overallPercent}%`}
        clockNote={grade.voided ? "voided" : ""}
        bar={null}
        items={items}
        stakes={[]}
      >
        <button type="button" className="btn sm" onClick={onBack}>
          Back to result
        </button>
      </RankedRail>
      <div className="gb-work">
        <div className="gb-wb">
          {shown && (
            <div className="drill ws recall-qa" data-testid="review-answer" data-mark={shown.mark}>
              <section>
                <h2>Question</h2>
                <p>
                  <Prose text={shown.question} />
                </p>
              </section>
              <section>
                <h2>Your answer</h2>
                <p>{shown.answer}</p>
                <div className="pmark" data-mark={shown.mark}>
                  <b>{MARKS[shown.mark].label}</b>
                  {shown.feedback && (
                    <span>
                      <Prose text={shown.feedback} />
                    </span>
                  )}
                </div>
              </section>
              <section>
                <h2>Correct answer</h2>
                <p data-testid="review-correct">
                  <Prose text={shown.correct} />
                </p>
              </section>
              <div className="gb-act">
                <span>
                  Practise{" "}
                  <button type="button" className="textlink" onClick={onPractise}>
                    {name}
                  </button>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
