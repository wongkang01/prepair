import type { AssistantChoice } from "./types";

/**
 * The model of the examiner and the judges, and the assistant's until the player picks another.
 * Change it here and nowhere else.
 */
export const CLAUDE_MODEL = "claude-opus-5-5";

/** What the assistant runs on until the player picks something else. */
export const DEFAULT_ASSISTANT_CHOICE: AssistantChoice = { model: CLAUDE_MODEL, effort: "low" };

/** Oldest Claude Code that supports every SDK option the AI host passes (mcpServers over initialize). */
export const MIN_CLAUDE_VERSION = "2.1.326";

/**
 * Most answers a player may give. The examiner's prompt tells it to end the match after this
 * many, and the app ends the match itself if the examiner does not.
 */
export const MAX_PLAYER_ANSWERS = 6;

/**
 * Full marks on a subskill in one match: everything the questions asked for, right and without
 * help. The curriculum's level 5, holding it across spaced reviews, is not for one match to show.
 */
export const FULL_LEVEL = 4;
