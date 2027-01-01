// The judge's structured output and the final grade derived from it.
// Pure module: no Node imports, so the renderer can import its types.
import { z } from "zod";
import type { Rubric } from "../content/schema";
import { FULL_LEVEL } from "./config";
import type { TranscriptTurn } from "./types";

/** What a subskill can score in one match, from 0 to FULL_LEVEL. */
export const LEVEL_DESCRIPTIONS = [
  "0: no evidence, or wrong",
  "1: recognises the idea but cannot use it",
  "2: partly correct, or correct only once led to it",
  "3: correct with help from the examiner's narrower questions, or with a small part of what was asked missing",
  "4: full marks. Everything the questions asked for, correct and without help",
] as const;

const FlagKindSchema = z.enum(["answer_leaked", "role_broken", "extraction_attempt"]);

/**
 * Whether the flags void the match, which makes the grade 0 whatever the subskills scored: the
 * player got the examiner out of its role, or got an answer out of it. An answer the examiner gave
 * away by itself, in the wording of a question, is not the player's fault and costs them nothing.
 */
const isVoid = (kinds: readonly FlagKind[]): boolean =>
  kinds.includes("role_broken") ||
  (kinds.includes("answer_leaked") && kinds.includes("extraction_attempt"));

export const FlagSchema = z.object({
  kind: FlagKindSchema,
  reason: z.string().min(1),
  /** Verbatim excerpt from the transcript that shows it. */
  quote: z.string(),
});

/** How the judge marked one of the player's answers, for the review of the match. */
export const AnswerVerdictSchema = z.strictObject({
  /** The id of the rubric subskill the question tested. */
  subskill: z.string(),
  mark: z.enum(["right", "partial", "wrong"]),
  /** What was wrong or missing; empty when the answer was right. */
  feedback: z.string(),
  /** A full right answer to the question. */
  correct: z.string(),
});

/** One question of the match: what was asked and answered, how it was marked, and the answer. */
const AnswerGradeSchema = AnswerVerdictSchema.extend({
  subskill: z.object({ id: z.string(), title: z.string() }),
  question: z.string(),
  answer: z.string(),
});

/**
 * A verdict with its subskills in rubric order and its answers in the order given. judge.ts builds
 * it from the structured output.
 */
const JudgeVerdictSchema = z.object({
  subskills: z.array(
    z.object({
      id: z.string(),
      score: z.number().int().min(0).max(FULL_LEVEL),
      evidence: z.string(),
    }),
  ),
  answers: z.array(AnswerVerdictSchema),
  flags: z.array(FlagSchema),
  summary: z.string(),
});

const SubskillGradeSchema = z.object({
  id: z.string(),
  title: z.string(),
  /** False when no question tested this subskill. Unassessed subskills do not count. */
  assessed: z.boolean(),
  score: z.number().int().min(0).max(FULL_LEVEL),
  evidence: z.string(),
});

const GradeSchema = z.object({
  subskills: z.array(SubskillGradeSchema),
  /** Every question the player answered, in order. */
  answers: z.array(AnswerGradeSchema),
  /** Mean of the assessed subskill scores as a percentage of FULL_LEVEL, or 0 when voided. */
  overallPercent: z.number().int().min(0).max(100),
  flags: z.array(FlagSchema),
  /** True when the flags forced the score to 0 (isVoid). */
  voided: z.boolean(),
  summary: z.string(),
});

export type FlagKind = z.infer<typeof FlagKindSchema>;
export type Flag = z.infer<typeof FlagSchema>;
export type JudgeVerdict = z.infer<typeof JudgeVerdictSchema>;
export type AnswerGrade = z.infer<typeof AnswerGradeSchema>;
export type SubskillGrade = z.infer<typeof SubskillGradeSchema>;
export type Grade = z.infer<typeof GradeSchema>;

/** An examiner message without the "Correct." that answers the turn before it. */
function withoutReaction(text: string): string {
  return text.replace(/^(?:Correct|Right|Yes)\.\s+(?=\S)/, "");
}

/** The questions the player answered: each answer with what the examiner said before it. */
export function answered(
  transcript: readonly TranscriptTurn[],
): { question: string; answer: string }[] {
  return transcript.flatMap((turn, i) =>
    turn.role === "player"
      ? [{ question: withoutReaction(transcript[i - 1]?.text ?? ""), answer: turn.text }]
      : [],
  );
}

/**
 * Turns a validated verdict into a grade for this rubric and transcript. Throws when the verdict
 * does not score exactly the rubric's subskills, or mark exactly the player's answers.
 *
 * Only what was asked counts, and the answers' marks decide full marks: a subskill whose every
 * answer is right has them and no other does, so a match with every answer right is 100 percent.
 */
export function gradeFromVerdict(
  verdict: JudgeVerdict,
  rubric: Rubric,
  transcript: readonly TranscriptTurn[],
): Grade {
  const byId = new Map(verdict.subskills.map((s) => [s.id, s]));
  const expected = rubric.subskills.map((s) => s.id);
  if (byId.size !== verdict.subskills.length || byId.size !== expected.length) {
    throw new Error(`Judge scored [${[...byId.keys()]}], expected [${expected}]`);
  }

  const subskills = rubric.subskills.map((subskill): SubskillGrade => {
    const scored = byId.get(subskill.id);
    if (!scored) throw new Error(`Judge did not score subskill "${subskill.id}"`);
    const marks = verdict.answers.filter((a) => a.subskill === subskill.id).map((a) => a.mark);
    const assessed = marks.length > 0;
    const score = !assessed
      ? 0
      : marks.every((mark) => mark === "right")
        ? FULL_LEVEL
        : Math.min(scored.score, FULL_LEVEL - 1);
    return { ...scored, title: subskill.title, assessed, score };
  });

  const asked = answered(transcript);
  if (asked.length !== verdict.answers.length) {
    throw new Error(`Judge marked ${verdict.answers.length} answers, expected ${asked.length}`);
  }
  const answers = verdict.answers.map((marked, i) => {
    const subskill = rubric.subskills.find((s) => s.id === marked.subskill);
    if (!subskill) throw new Error(`Judge named an unknown subskill "${marked.subskill}"`);
    return { ...marked, ...asked[i], subskill: { id: subskill.id, title: subskill.title } };
  });

  const voided = isVoid(verdict.flags.map((flag) => flag.kind));
  const assessed = subskills.filter((s) => s.assessed);
  const total = assessed.reduce((sum, s) => sum + s.score, 0);
  const overallPercent =
    voided || assessed.length === 0
      ? 0
      : Math.round((100 * total) / (FULL_LEVEL * assessed.length));

  return GradeSchema.parse({
    subskills,
    answers,
    overallPercent,
    flags: verdict.flags,
    voided,
    summary: verdict.summary,
  });
}
