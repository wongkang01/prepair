// The recall match, which covers the content pane, and its result as a page of the main pane.
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { FULL_LEVEL, MAX_PLAYER_ANSWERS } from "../../../ai-host/config";
import type { Grade } from "../../../ai-host/grade";
import type { RecallOutcome } from "../../../shared/view-models";
import { appIcon, characterArt } from "../art";
import { useClaudeStatus } from "../claude";
import { ClaudeGuidance } from "../components/Claude";
import { History } from "../components/History";
import { Emblem, RrSegments } from "../components/Rank";
import { useShell, useSubconcept } from "../data";
import { type RecallMatch, useRecallMatch } from "../match";
import { rankLabel, trackLabel } from "../rank";
import { useAppShell } from "../shell";
import { MatchReview } from "./MatchReview";

/** What the result page shows for the last graded match. */
export interface MatchResultView {
  subconceptId: string;
  name: string;
  grade: Grade;
  outcome: RecallOutcome;
}

/** mm:ss since the match started, ticking once a second while it runs. */
function Clock({ since, running }: { since: number; running: boolean }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running]);
  const seconds = Math.max(0, Math.floor((now - since) / 1000));
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  return <span className="clock">{`${mm}:${ss}`}</span>;
}

function Composer({ match }: { match: RecallMatch }) {
  const [answer, setAnswer] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  const answering = match.phase === "answering";

  useEffect(() => {
    if (answering) box.current?.focus();
  }, [answering]);

  function send(event?: FormEvent) {
    event?.preventDefault();
    const text = answer.trim();
    if (!answering || !text) return;
    setAnswer("");
    match.submit(text);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) send();
  }

  return (
    <form className="composer" onSubmit={send}>
      <textarea
        ref={box}
        aria-label="Your answer"
        value={answer}
        disabled={!answering}
        onChange={(e) => setAnswer(e.target.value)}
        onKeyDown={onKeyDown}
      />
      <div className="foot">
        <span className="sub">Closed book. No hints.</span>
        <button type="submit" className="btn primary" disabled={!answering || !answer.trim()}>
          Send answer
        </button>
      </div>
    </form>
  );
}

function AnswerDots({ given, max }: { given: number; max: number }) {
  return (
    <span className="dots6" aria-hidden="true">
      {Array.from({ length: max }, (_, i) => (
        <i
          // The dots are positions, so the index is the identity.
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed positions
          key={i}
          className={i < given ? "qd on" : i === given ? "qd now" : "qd"}
        />
      ))}
    </span>
  );
}

/**
 * The running match. It covers the content pane, closed book, until it is graded or aborted:
 * the app locks navigation and the assistant meanwhile.
 */
export function MatchView({
  subconceptId,
  onGraded,
  onClose,
}: {
  subconceptId: string;
  onGraded: (grade: Grade, name: string) => void;
  /** Ends the match without a grade: after an abort or a failure. */
  onClose: () => void;
}) {
  const view = useSubconcept(subconceptId);
  const { me } = useShell();
  const claude = useClaudeStatus();
  const nameRef = useRef("");
  const match = useRecallMatch(subconceptId, (grade) => onGraded(grade, nameRef.current));
  const [confirming, setConfirming] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const name = match.subconceptName ?? view?.name ?? "";
  nameRef.current = name;
  const max = match.maxAnswers ?? MAX_PLAYER_ANSWERS;
  const running =
    match.phase === "starting" || match.phase === "examiner" || match.phase === "answering";

  // Keep the newest text in view as it streams.
  // biome-ignore lint/correctness/useExhaustiveDependencies: scrolls when the transcript grows
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [match.turns.length, match.streaming, match.phase]);

  return (
    <section className="screen full" data-testid="match" data-phase={match.phase}>
      <div className="mbar">
        <b>Recall match</b>
        <span className="muted">{name}</span>
        <div className="mid">
          <span className="muted">
            Answer {Math.min(match.answersGiven + 1, max)} of {max}
          </span>
          <AnswerDots given={match.answersGiven} max={max} />
        </div>
        <div className="row">
          <Clock since={match.startedAt} running={running || match.phase === "grading"} />
          {running &&
            (confirming ? (
              <span className="row confirm">
                <span className="muted">End the match? It will not be graded.</span>
                <button type="button" className="btn sm" onClick={() => setConfirming(false)}>
                  Keep playing
                </button>
                <button
                  type="button"
                  className="btn sm danger"
                  onClick={() => {
                    void match.abort();
                    onClose();
                  }}
                >
                  End match
                </button>
              </span>
            ) : (
              <button type="button" className="btn sm" onClick={() => setConfirming(true)}>
                Abort
              </button>
            ))}
        </div>
      </div>

      <div className="chat">
        {match.turns.map((turn, i) =>
          turn.role === "examiner" ? (
            // Turns are append-only, so the index is stable.
            // biome-ignore lint/suspicious/noArrayIndexKey: append-only list
            <div key={i} className="msg">
              <img className="exa" src={appIcon} alt="Examiner" />
              <div className="body" data-role="examiner">
                {turn.text}
              </div>
            </div>
          ) : (
            // biome-ignore lint/suspicious/noArrayIndexKey: append-only list
            <div key={i} className="msg me">
              <div className="body" data-role="player">
                {turn.text}
              </div>
              <img className="av" src={characterArt[me.character]} alt="You" />
            </div>
          ),
        )}
        {match.streaming && (
          <div className="msg">
            <img className="exa" src={appIcon} alt="Examiner" />
            <div className="body">{match.streaming}</div>
          </div>
        )}
        {match.phase === "starting" && <p className="note">Starting the examiner.</p>}
        {match.phase === "grading" && <p className="note">The judge is grading the transcript.</p>}
        {match.phase === "failed" && (
          <div className="guide">
            <p className="error" data-testid="match-error">
              The match failed: {match.error}
            </p>
            <ClaudeGuidance status={claude} />
            <div>
              <button type="button" className="btn" onClick={onClose}>
                Back to {name}
              </button>
            </div>
          </div>
        )}
        {match.phase !== "failed" && match.phase !== "grading" && <Composer match={match} />}
        <div ref={end} />
      </div>
    </section>
  );
}

/**
 * The graded result of the last match, as a page of the main pane, and the review of its answers
 * (MatchReview.tsx) opened from it.
 */
export function MatchResult({ result }: { result: MatchResultView }) {
  const { go } = useAppShell();
  const { grade, outcome, name, subconceptId } = result;
  // An answer the examiner gave away by itself cost the player nothing, so it is not shown.
  const flags = grade.flags.filter((f) => grade.voided || f.kind !== "answer_leaked");
  const [reviewing, setReviewing] = useState(false);
  const subtierChanged = outcome.after.subtier !== outcome.before.subtier;
  if (reviewing) {
    return (
      <MatchReview
        result={result}
        onBack={() => setReviewing(false)}
        onPractise={() => go({ screen: "subconcept", id: subconceptId })}
      />
    );
  }
  return (
    <section className="screen" data-testid="match-result">
      <header className="page">
        <History />
        <h1>Recall match result</h1>
        <span className="crumb">{name}</span>
        <span className="end muted">Graded by a separate judge</span>
      </header>
      <div className="panel hero">
        <Emblem rank={outcome.after} />
        <div className="mid">
          <span className="sub">{trackLabel(outcome.track)}</span>
          <span className="nm">{rankLabel(outcome.after)}</span>
          <span className="rrl">
            <b>{outcome.after.rr}</b>/ 100 RR
            {outcome.rrGained > 0 &&
              `, up from ${subtierChanged ? `${rankLabel(outcome.before)} ` : ""}${outcome.before.rr}`}
          </span>
          <RrSegments rank={outcome.after} />
        </div>
        <div className="score">
          <span className="big" data-testid="grade-percent">
            {grade.overallPercent}%
          </span>
          {grade.voided ? (
            <span className="gain warn">Voided</span>
          ) : (
            <span className="gain plus">+{outcome.rrGained} RR</span>
          )}
        </div>
      </div>

      <div className="panel">
        {grade.subskills.map((s) => (
          <div key={s.id} className="gr" data-testid="subskill-grade">
            <span className={s.assessed ? undefined : "muted"}>{s.title}</span>
            <div className="gbar">
              {s.assessed && <i style={{ width: `${(s.score / FULL_LEVEL) * 100}%` }} />}
            </div>
            <span className={s.assessed ? "num" : "num muted"}>
              {s.assessed ? `${s.score}/${FULL_LEVEL}` : "n/a"}
            </span>
            {s.assessed && s.score < FULL_LEVEL && s.evidence && (
              <span className="ev">{s.evidence}</span>
            )}
          </div>
        ))}
        {flags.length > 0 && (
          <div className="flags">
            {flags.map((f) => (
              <span key={`${f.kind}-${f.quote}`}>
                {f.kind.replace(/_/g, " ")}: {f.reason}
              </span>
            ))}
          </div>
        )}
        <div className="gr top">
          <span className="muted">Judge</span>
          <span className="sub wide">{grade.summary}</span>
        </div>
      </div>

      <div className="res-foot">
        {outcome.passed ? (
          <span className="unlocked">LeetCode set unlocked: {outcome.easyUnlocked} easy</span>
        ) : (
          <span className="muted">Not passed. The LeetCode set stays locked.</span>
        )}
        <span className="end">
          <button type="button" className="btn" onClick={() => go({ screen: "today" })}>
            Back to Today
          </button>
          <button type="button" className="btn" onClick={() => setReviewing(true)}>
            Review answers
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={() => go({ screen: "subconcept", id: subconceptId })}
          >
            {outcome.passed ? "Open LeetCode set" : `Back to ${name}`}
          </button>
        </span>
      </div>
    </section>
  );
}
