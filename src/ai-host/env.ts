import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Variables a parent Claude Code session sets for its own children. If prepair itself runs
 * inside Claude Code (as its tests do), passing them on would make the child think it is a
 * nested session.
 */
const PARENT_SESSION_VARS = [
  "CLAUDECODE",
  "AI_AGENT",
  "CLAUDE_PID",
  "CLAUDE_EFFORT",
  "CLAUDE_AGENT_SDK_VERSION",
  "CLAUDE_CODE_ENTRYPOINT",
  "CLAUDE_CODE_EXECPATH",
  "CLAUDE_CODE_SESSION_ID",
  "CLAUDE_CODE_CHILD_SESSION",
  "CLAUDE_CODE_CHILD_NOTES_DIR",
  "CLAUDE_CODE_SESSION_ATTENDED",
  "CLAUDE_CODE_MESSAGING_SOCKET",
  "CLAUDE_CODE_MESSAGING_TOKEN",
  "CLAUDE_CODE_STARTER_READS_FOLDER_SETTINGS",
  "CLAUDE_CODE_STARTUP_FAILURE_RESULTS",
  "CLAUDE_CODE_TASK_LIST_ID",
];

/**
 * Credentials that would make Claude Code bill an API key instead of the user's Claude login.
 * prepair only ever runs on the login.
 */
const API_KEY_VARS = ["ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN"];

/**
 * Environment for every `claude` process the AI host starts. `configDir` is the player's chosen
 * Claude Code folder, or null for Claude Code's default. A CLAUDE_CONFIG_DIR the app itself was
 * started with never counts: the setting is the only source, and the app's own environment is
 * never changed.
 */
export function claudeEnv(configDir: string | null): Record<string, string | undefined> {
  const env: Record<string, string | undefined> = { ...process.env };
  for (const name of [...PARENT_SESSION_VARS, ...API_KEY_VARS, "CLAUDE_CONFIG_DIR"]) {
    delete env[name];
  }
  return {
    ...env,
    ...(configDir ? { CLAUDE_CONFIG_DIR: configDir } : {}),
    // Context the user's install would otherwise add to every session.
    CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1",
    CLAUDE_CODE_DISABLE_CLAUDE_MDS: "1",
    CLAUDE_CODE_DISABLE_ATTACHMENTS: "1",
    // Claude in Chrome: its browser tools have no place in a match or an answer.
    CLAUDE_CODE_ENABLE_CFC: "0",
    CLAUDE_AGENT_SDK_CLIENT_APP: "prepair",
  };
}

/**
 * An empty working directory for sessions, so no project files, CLAUDE.md or .mcp.json
 * can be picked up from wherever the app was launched.
 */
export function sessionCwd(): string {
  const dir = join(tmpdir(), "prepair-ai-session");
  mkdirSync(dir, { recursive: true });
  return dir;
}
