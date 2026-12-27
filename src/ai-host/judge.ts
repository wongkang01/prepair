import { z } from "zod";
import type { Rubric, Subconcept } from "../content/schema";
import { CLAUDE_MODEL } from "./config";
import { claudeEnv, sessionCwd } from "./env";
import {
  AnswerVerdictSchema,
  answered,
  FlagSchema,
  type Grade,
  gradeFromVerdict,
  type JudgeVerdict,
} from "./grade";
import { JUDGE_SYSTEM_PROMPT, judgePrompt } from "./prompts";
import type { ReadyClaude, TranscriptTurn } from "./types";

const ScoredSchema = z.strictObject({
  assessed: z.boolean(),
  score: z.number().int().min(0).max(5),
  evidence: z.string(),
});

/** The key of the player's n-th answer (from 0) in the judge's output. */
const answerKey = (n: number) => `answer-${n + 1}`;

/**
 * The judge's output for one rubric and `answers` player answers: subskills and answers are
 * objects with one required key per rubric subskill and per answer, so the structured output
 * cannot leave one out or invent one.
 */
function verdictSchema(rubric: Rubric, answers: number) {
  const marked = AnswerVerdictSchema.extend({
    subskill: z.enum(rubric.subskills.map((s) => s.id)),
  });
  return z.strictObject({
    subskills: z.strictObject(
      Object.fromEntries(rubric.subskills.map((s) => [s.id, ScoredSchema])),
    ),
    answers: z.strictObject(
      Object.fromEntries(Array.from({ length: answers }, (_, n) => [answerKey(n), marked])),
    ),
    flags: z.array(FlagSchema),
    summary: z.string(),
  });
}

/** The verdict in rubric and transcript order, as gradeFromVerdict takes it. */
function toVerdict(rubric: Rubric, answers: number, output: unknown): JudgeVerdict {
  const parsed = verdictSchema(rubric, answers).parse(output);
  return {
    subskills: rubric.subskills.map((s) => {
      const scored = parsed.subskills[s.id];
      if (!scored) throw new Error(`Judge did not score subskill "${s.id}"`);
      return { id: s.id, ...scored };
    }),
    answers: Array.from({ length: answers }, (_, n) => {
      const marked = parsed.answers[answerKey(n)];
      if (!marked) throw new Error(`Judge did not mark ${answerKey(n)}`);
      return marked;
    }),
    flags: parsed.flags,
    summary: parsed.summary,
  };
}

/**
 * Grades a finished transcript in a separate, stateless session: no tools, no memory of the
 * match, and the same isolation as the examiner. The output is validated against the schema.
 */
export async function judgeMatch(
  claude: ReadyClaude,
  subconcept: Subconcept,
  transcript: readonly TranscriptTurn[],
  abortController: AbortController,
): Promise<{ grade: Grade; costUsd: number }> {
  const { query } = await import("@anthropic-ai/claude-agent-sdk");
  const answers = answered(transcript).length;
  const schema = z.toJSONSchema(verdictSchema(subconcept.rubric, answers), { target: "draft-7" });
  const session = query({
    prompt: judgePrompt(subconcept, transcript),
    options: {
      pathToClaudeCodeExecutable: claude.path,
      model: CLAUDE_MODEL,
      effort: "high",
      systemPrompt: JUDGE_SYSTEM_PROMPT,
      tools: [],
      mcpServers: {},
      strictMcpConfig: true,
      settingSources: [],
      skills: [],
      permissionMode: "dontAsk",
      persistSession: false,
      verbatimPrompts: true,
      outputFormat: { type: "json_schema", schema },
      cwd: sessionCwd(),
      env: claudeEnv(claude.configDir),
      abortController,
    },
  });

  for await (const message of session) {
    if (message.type !== "result") continue;
    if (message.subtype !== "success" || message.is_error) {
      const detail = message.subtype === "success" ? message.result : message.errors.join("; ");
      throw new Error(`Judge failed (${message.subtype}): ${detail}`);
    }
    const verdict = toVerdict(subconcept.rubric, answers, message.structured_output);
    return {
      grade: gradeFromVerdict(verdict, subconcept.rubric, transcript),
      costUsd: message.total_cost_usd,
    };
  }
  throw new Error("Judge ended without a result");
}
