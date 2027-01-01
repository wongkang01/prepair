// The model and effort the player picked for the study assistant, kept in
// userData/assistant-choice.json for every thread on this computer. Null until they pick.
// src/main/ai.ts reads it once at start and owns it after.
import { readFileSync } from "node:fs";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { app } from "electron";
import { z } from "zod";
import type { AssistantChoice } from "../ai-host/types";

export const AssistantChoiceSchema = z.object({
  model: z.string().min(1).max(200),
  effort: z.enum(["low", "medium", "high", "xhigh", "max"]).nullable(),
});

function choicePath(): string {
  return join(app.getPath("userData"), "assistant-choice.json");
}

export function readAssistantChoice(): AssistantChoice | null {
  try {
    const parsed = AssistantChoiceSchema.safeParse(JSON.parse(readFileSync(choicePath(), "utf8")));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function saveAssistantChoice(choice: AssistantChoice): Promise<void> {
  const path = choicePath();
  await mkdir(app.getPath("userData"), { recursive: true });
  await writeFile(`${path}.tmp`, JSON.stringify(choice), "utf8");
  await rename(`${path}.tmp`, path);
}
