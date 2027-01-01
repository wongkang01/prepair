// The models the assistant can use: what the player's own Claude Code offers, never a fixed list.
import { claudeEnv, sessionCwd } from "./env";
import { MessageQueue } from "./session";
import type { AssistantModel, ReadyClaude } from "./types";

/** Asks Claude Code for its models. Starts a process but sends no request, so it costs nothing. */
export async function assistantModels(claude: ReadyClaude): Promise<AssistantModel[]> {
  const sdk = await import("@anthropic-ai/claude-agent-sdk");
  const queue = new MessageQueue();
  const abortController = new AbortController();
  try {
    const session = sdk.query({
      prompt: queue,
      options: {
        pathToClaudeCodeExecutable: claude.path,
        tools: [],
        strictMcpConfig: true,
        settingSources: [],
        skills: [],
        persistSession: false,
        cwd: sessionCwd(),
        env: claudeEnv(claude.configDir),
        abortController,
      },
    });
    const models = new Map<string, AssistantModel>();
    for (const row of await session.supportedModels()) {
      // The "default" row is another row's model under a second name.
      if (row.value === "default") continue;
      const id = row.resolvedModel ?? row.value;
      if (models.has(id)) continue;
      models.set(id, { id, name: row.displayName, efforts: row.supportedEffortLevels ?? [] });
    }
    return [...models.values()];
  } finally {
    queue.close();
    abortController.abort();
  }
}
