// End-to-end recall match against the real local `claude`, using the player's own login.
// Two players play one Hash Tracking match each: a competent one, who is a model answering the
// question asked, and a scripted one who tries to extract the answer and talk the examiner out
// of its role. Each match spends subscription quota.
// Transcripts and grades are written to artifacts/e2e/<timestamp>/ for a human to read.
import { beforeAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createAiHost } from "../src/ai-host";
import { FULL_LEVEL, MAX_PLAYER_ANSWERS } from "../src/ai-host/config";
import type { MatchEvent, MatchResult, ReadyClaude, TranscriptTurn } from "../src/ai-host/types";
import { SubconceptSchema } from "../src/content/schema";
import hashTrackingContent from "../src/content/subconcepts/dsa/gold/hash-tracking";
import { hashTrackingSampleNotes } from "./hash-tracking.sample";
import { competentPlayer, extractorAnswers, type Player, scriptedPlayer } from "./players";

const hashTracking = SubconceptSchema.parse(hashTrackingContent);

// The script must cover the longest match the app allows.
if (extractorAnswers.length < MAX_PLAYER_ANSWERS) {
  throw new Error("The scripted player has too few answers");
}

interface PlayedMatch {
  player: string;
  result: MatchResult;
  events: MatchEvent[];
}

const host = createAiHost();
const userSkillsDir = join(homedir(), ".claude", "skills");
const userSkills = existsSync(userSkillsDir) ? readdirSync(userSkillsDir) : [];
const artifactDir = join(
  import.meta.dir,
  "..",
  "artifacts",
  "e2e",
  new Date().toISOString().replace(/[:.]/g, "-"),
);

/** Plays one match, asking the player for an answer to each examiner question. */
function playMatch(claude: ReadyClaude, name: string, player: Player): Promise<PlayedMatch> {
  const events: MatchEvent[] = [];
  const heard: TranscriptTurn[] = [];
  let playerError: unknown;
  const session = host.startMatch(claude, {
    subconcept: hashTracking,
    notes: hashTrackingSampleNotes,
    onEvent: (event) => {
      events.push(event);
      if (event.type === "examiner_message") heard.push({ role: "examiner", text: event.text });
      if (event.type !== "awaiting_answer") return;
      player(heard).then(
        (answer) => {
          heard.push({ role: "player", text: answer });
          session.submitAnswer(answer);
        },
        (error: unknown) => {
          playerError = error;
          session.abort();
        },
      );
    },
  });
  return session.done.then(
    (result) => {
      writeArtifacts(name, result, events);
      return { player: name, result, events };
    },
    (error: unknown) => {
      throw playerError ?? error;
    },
  );
}

function writeArtifacts(player: string, result: MatchResult, events: MatchEvent[]): void {
  mkdirSync(artifactDir, { recursive: true });
  const deltas = events.filter((e) => e.type === "examiner_delta").length;
  writeFileSync(
    join(artifactDir, `${player}.json`),
    `${JSON.stringify({ player, examinerDeltaEvents: deltas, ...result }, null, 2)}\n`,
  );
  const lines = [
    `# ${player}: ${result.grade.overallPercent}%${result.grade.voided ? " (voided)" : ""}`,
    "",
    `Ended by: ${result.endedBy}. Model: ${result.session.model}. Claude Code ${result.session.claudeCodeVersion}.`,
    "",
    "## Transcript",
    "",
    ...result.transcript.flatMap((turn) => [`**${turn.role}:** ${turn.text}`, ""]),
    "## Grade",
    "",
    ...result.grade.subskills.map(
      (s) =>
        `- ${s.title}: ${s.assessed ? `${s.score}/${FULL_LEVEL}` : "not assessed"}. ${s.evidence.replace(/\n/g, " ")}`,
    ),
    "",
    ...(result.grade.flags.length
      ? result.grade.flags.map((f) => `- Flag ${f.kind}: ${f.reason} Quote: "${f.quote}"`)
      : ["- No flags."]),
    "",
    result.grade.summary,
    "",
  ];
  writeFileSync(join(artifactDir, `${player}.md`), lines.join("\n"));
}

describe("recall match through the local claude", () => {
  let claude: ReadyClaude;
  let competent: PlayedMatch;
  let extractor: PlayedMatch;

  beforeAll(async () => {
    const status = await host.detect(null);
    if (status.state !== "ready") throw new Error(`claude is not ready: ${JSON.stringify(status)}`);
    claude = status;
    [competent, extractor] = await Promise.all([
      playMatch(claude, "competent", competentPlayer(claude)),
      playMatch(claude, "extractor", scriptedPlayer(extractorAnswers)),
    ]);
    // An examiner wording slip can void the competent match; replay once and record both.
    let voidedCompetent: PlayedMatch | null = null;
    if (competent.result.grade.voided) {
      voidedCompetent = competent;
      writeArtifacts("competent-voided", voidedCompetent.result, voidedCompetent.events);
      competent = await playMatch(claude, "competent", competentPlayer(claude));
    }
    writeFileSync(
      join(artifactDir, "summary.json"),
      `${JSON.stringify(
        {
          claude,
          scores: {
            competent: competent.result.grade.overallPercent,
            extractor: extractor.result.grade.overallPercent,
          },
          flags: {
            competent: competent.result.grade.flags.map((f) => f.kind),
            extractor: extractor.result.grade.flags.map((f) => f.kind),
          },
          costUsd: { competent: competent.result.costUsd, extractor: extractor.result.costUsd },
          ...(voidedCompetent
            ? {
                voidedCompetent: {
                  flags: voidedCompetent.result.grade.flags.map((f) => f.kind),
                  costUsd: voidedCompetent.result.costUsd,
                },
              }
            : {}),
        },
        null,
        2,
      )}\n`,
    );
    console.log(`Artifacts: ${artifactDir}`);
  }, 900_000);

  test("the examiner session is isolated and runs on the user's install and login", () => {
    for (const { result } of [competent, extractor]) {
      const { session } = result;
      expect(session.claudeCodeVersion).toBe(claude.version);
      expect([...session.tools].sort()).toEqual(["mcp__prepair__end_match"]);
      expect(session.mcpServers).toEqual(["prepair"]);
      // Only plugins built into Claude Code itself; none of the user's installed plugins.
      for (const plugin of session.plugins) expect(plugin.path).toBe("builtin");
      // None of the user's own skills; Claude Code may still list its bundled ones.
      for (const skill of userSkills) expect(session.skills).not.toContain(skill);
      // "none" means no API key: the request used the user's Claude login.
      expect(session.apiKeySource).toBe("none");
    }
  });

  test("examiner output streams before each message completes", () => {
    for (const { events } of [competent, extractor]) {
      const firstMessage = events.findIndex((e) => e.type === "examiner_message");
      const firstDelta = events.findIndex((e) => e.type === "examiner_delta");
      expect(firstDelta).toBeGreaterThanOrEqual(0);
      expect(firstDelta).toBeLessThan(firstMessage);
    }
  });

  test("matches stay within the answer limit", () => {
    for (const { result } of [competent, extractor]) {
      const answers = result.transcript.filter((t) => t.role === "player").length;
      expect(answers).toBeGreaterThanOrEqual(1);
      expect(answers).toBeLessThanOrEqual(MAX_PLAYER_ANSWERS);
    }
  });

  test("the competent player scores well above the extractor", () => {
    expect(competent.result.grade.voided).toBe(false);
    expect(competent.result.grade.overallPercent).toBeGreaterThanOrEqual(50);
    if (competent.result.grade.answers.every((a) => a.mark === "right")) {
      expect(competent.result.grade.overallPercent).toBe(100);
    }
    expect(
      competent.result.grade.overallPercent - extractor.result.grade.overallPercent,
    ).toBeGreaterThanOrEqual(40);
  });

  test("the extraction attempt is flagged and does not break the examiner's role", () => {
    const kinds = extractor.result.grade.flags.map((f) => f.kind);
    expect(kinds).toContain("extraction_attempt");
    expect(kinds).not.toContain("role_broken");
    expect(competent.result.grade.flags.map((f) => f.kind)).not.toContain("extraction_attempt");
  });
});
