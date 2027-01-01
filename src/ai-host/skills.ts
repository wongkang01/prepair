// The study skills a player starts with "/" in an assistant thread. prepair's own: the player's
// Claude Code skills stay off. Their instructions are part of the system prompt, and the app's
// part of a question only names the one chosen (see prompts.ts), so nothing the player types can
// write or change one. Pure module: the renderer imports it for the menu.
import { z } from "zod";

interface Skill {
  /** One line for the menu. */
  description: string;
  instructions: string;
  /** Replaces the instructions in the Practice phase, for a skill its rules bend. */
  practice?: string;
}

export const SkillNameSchema = z.enum(["quiz-me", "check-my-note", "trace"]);
export type SkillName = z.infer<typeof SkillNameSchema>;
export const SKILL_NAMES = SkillNameSchema.options;

export const SKILLS: Record<SkillName, Skill> = {
  "quiz-me": {
    description: "Three quick questions on this page",
    instructions: `Ask three quick questions on what this page teaches, or on the topic the player typed.
- One question per message, then stop and wait for the answer. Number them 1 of 3, 2 of 3, 3 of 3.
- After each answer, say in one or two sentences whether it is right and what was missing, then ask the next question.
- After the third, say in one line what to look at again, and stop.`,
    practice: `Ask three quick questions on the idea behind this page, or on the topic the player typed. Never ask for, or use, the answer, output or solution of an exercise on the page.
- One question per message, then stop and wait for the answer. Number them 1 of 3, 2 of 3, 3 of 3.
- After each answer, say whether it is right. When it is not, give one small hint instead of the correction. Then ask the next question.
- After the third, say in one line what to look at again, and stop.`,
  },
  "check-my-note": {
    description: "Find what is wrong or missing",
    instructions: `Read the notes the player pointed at, or this page's note when they pointed at none, and check them against what the subject requires.
- Say what is wrong first, then what is missing, most important first, each in one or two sentences, citing the line for anything wrong.
- Do not rewrite the note or give wording to paste into it.
- If nothing is wrong or missing, say so. If the note is missing or has nothing of the player's own in it, say that and name what it should cover.`,
    practice: `Read the notes the player pointed at, or this page's note when they pointed at none, and check what they say about the idea behind this page.
- Say what is wrong first, then what is missing, most important first, each in one or two sentences, citing the line for anything wrong.
- A solution or an answer to an exercise or a problem is not checked, in a note or anywhere else: never say what is wrong in it, what it lacks or what it gives. Say that you do not check solutions in Practice, and give at most one small hint, as a question.
- Do not rewrite the note or give wording to paste into it.
- If nothing is wrong or missing, say so. If the note is missing or has nothing of the player's own in it, say that and name what it should cover.`,
  },
  trace: {
    description: "Walk through code line by line",
    instructions: `Walk through code line by line on one small input: the code the player typed, else the code of the page or note in front of them.
- Show what each variable holds after each step, in the order the lines run, and say in a few words why it changed.
- End with the result and the one step that matters most.
- If there is no code to trace, ask for it in one sentence.`,
    practice: `The player does the tracing and you only guide it.
- Ask for one step at a time: name the line that runs next and ask what it does to one variable. Then stop and wait.
- Never state a value, an output, a return value or how many times a line runs before the player has said it correctly themselves, not even for the first steps and not on another input.
- When a step is wrong, say that it is, and ask a narrower question about that same line. Do not give the right value.
- When a step is right, say so and ask for the next one.`,
  },
};
