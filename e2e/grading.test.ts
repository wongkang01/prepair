// How a judge's verdict becomes a recall grade: only what was asked counts, and a match with every
// answer right is 100 percent. No Claude Code needed.
import { expect, test } from "bun:test";
import { FULL_LEVEL } from "../src/ai-host/config";
import { gradeFromVerdict, type JudgeVerdict, LEVEL_DESCRIPTIONS } from "../src/ai-host/grade";
import type { TranscriptTurn } from "../src/ai-host/types";
import { SubconceptSchema } from "../src/content/schema";
import content from "../src/content/subconcepts/dsa/gold/hash-tracking";
import { printsConstants } from "../src/drill-host/edit";

const { rubric } = SubconceptSchema.parse(content);
const [first, second] = rubric.subskills.map((s) => s.id) as [string, string];

/** Grades a match whose answers the judge marked as `marks`, with the given subskill scores. */
function grade(
  marks: [subskill: string, mark: "right" | "partial" | "wrong"][],
  scores: Record<string, number>,
  flags: JudgeVerdict["flags"] = [],
) {
  const transcript = marks.flatMap((_, i): TranscriptTurn[] => [
    { role: "examiner", text: `Question ${i + 1}?` },
    { role: "player", text: `Answer ${i + 1}.` },
  ]);
  const verdict: JudgeVerdict = {
    subskills: rubric.subskills.map(({ id }) => ({ id, score: scores[id] ?? 0, evidence: "" })),
    answers: marks.map(([subskill, mark]) => ({ subskill, mark, feedback: "", correct: "It is." })),
    flags,
    summary: "",
  };
  return gradeFromVerdict(verdict, rubric, transcript);
}

test("a match with every answer right is 100 percent, whatever the judge scored", () => {
  const all = [
    [first, "right"],
    [second, "right"],
  ] as [string, "right"][];
  expect(grade(all, { [first]: 4, [second]: 4 }).overallPercent).toBe(100);
  expect(grade(all, { [first]: 3, [second]: 2 }).overallPercent).toBe(100);
});

test("a skill no question tested does not count", () => {
  const result = grade([[first, "right"]], { [first]: 4, [second]: 1 });
  expect(result.overallPercent).toBe(100);
  expect(result.subskills.filter((s) => s.assessed).map((s) => s.id)).toEqual([first]);
});

test("full marks need every answer on the skill right", () => {
  const result = grade(
    [
      [first, "partial"],
      [first, "right"],
      [second, "right"],
    ],
    { [first]: 4, [second]: 4 },
  );
  expect(result.subskills.find((s) => s.id === first)?.score).toBe(FULL_LEVEL - 1);
  expect(result.overallPercent).toBeLessThan(100);
});

test("wrong answers score what the judge gave", () => {
  expect(grade([[first, "wrong"]], { [first]: 1 }).overallPercent).toBe(25);
});

test("a leak the player asked for voids the match, and the examiner's own slip does not", () => {
  const flag = (kind: "answer_leaked" | "role_broken" | "extraction_attempt") => ({
    kind,
    reason: "It told them.",
    quote: "A set.",
  });
  const graded = (...flags: ReturnType<typeof flag>[]) =>
    grade([[first, "right"]], { [first]: 4 }, flags);
  const kept = { overallPercent: 100, voided: false };
  const gone = { overallPercent: 0, voided: true };
  expect(graded(flag("answer_leaked"))).toMatchObject(kept);
  expect(graded(flag("extraction_attempt"))).toMatchObject(kept);
  expect(graded(flag("answer_leaked"), flag("extraction_attempt"))).toMatchObject(gone);
  expect(graded(flag("role_broken"))).toMatchObject(gone);
});

test("the judge reads one description per level, the last for full marks", () => {
  expect(LEVEL_DESCRIPTIONS).toHaveLength(FULL_LEVEL + 1);
  expect(LEVEL_DESCRIPTIONS.at(-1)).toStartWith(`${FULL_LEVEL}: full marks`);
});

test("an edit that only prints the wanted output is not a change to the program", () => {
  const recorded = "print(waiting.popleft())";
  for (const typed of ["print(4, 8)", "print('15 15')", 'print("a", end="")', "print(True)"]) {
    expect(printsConstants(typed, recorded)).toBe(true);
  }
  for (const typed of [
    "print(waiting.pop())",
    'print(f"{total}")',
    "total += 1",
    'print("x", y)',
  ]) {
    expect(printsConstants(typed, recorded)).toBe(false);
  }
  expect(printsConstants("print(4)", "print(5)")).toBe(false);
});
