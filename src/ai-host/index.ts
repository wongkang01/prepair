// The AI host: runs recall matches and the study assistant through the player's local Claude Code install.
// Plain Node, no Electron imports (enforced by Biome), so it can later run as a standalone
// companion process behind the same interface.
import { judgeAnswers } from "./answer-judge";
import { startAssistant } from "./assistant";
import { detectClaude } from "./detect";
import { startMatch } from "./match";
import { assistantModels } from "./models";
import type { AiHost } from "./types";

export function createAiHost(): AiHost {
  return { detect: detectClaude, startMatch, assistantModels, startAssistant, judgeAnswers };
}

export type * from "./types";
