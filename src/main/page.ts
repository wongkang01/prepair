// Projects a subconcept's content file onto the rows of the subconcept page: lessons split from
// the primer, the array-and-set drawing, the reading links, drills, the recall match, the
// LeetCode set, exercises or question set, and review. It runs in main, so content files never
// reach the renderer. Only public parts leave this module: drills, exercises and questions are
// rows with the ref the drill engine knows them by, and the engine serves their public views.
// Visualisations the page cannot draw yet are left out.
import { z } from "zod";
import { MAX_PLAYER_ANSWERS } from "../ai-host/config";
import type { Subconcept, ViewState } from "../content/schema";
import { subconceptContent } from "../shared/content";
import type { IpcHandlers } from "../shared/ipc";
import type {
  ArraySetFrame,
  ArraySetViz,
  ItemContent,
  PageSection,
  ReadingLink,
  SubconceptPage,
} from "../shared/view-models";

/**
 * The first sentence of a paragraph and the rest. A sentence ends at ". ", "? " or "! " outside
 * inline code, before a capital, a digit, a quote or code.
 */
function splitSentence(text: string): { first: string; rest: string } {
  let code = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "`") code = !code;
    if (code || (c !== "." && c !== "?" && c !== "!") || text[i + 1] !== " ") continue;
    if (/[A-Z0-9`"'(]/.test(text[i + 2] ?? "")) {
      return { first: text.slice(0, i + 1), rest: text.slice(i + 2) };
    }
  }
  return { first: text, rest: "" };
}

function words(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

/**
 * One lesson per primer paragraph, with the code blocks that follow it. Each paragraph states
 * one rule, so a paragraph is one idea; its first sentence is the title.
 */
function lessons(s: Subconcept): Extract<ItemContent, { kind: "lesson" }>[] {
  const out: Extract<ItemContent, { kind: "lesson" }>[] = [];
  for (const block of s.primer.body) {
    const last = out.at(-1);
    if (block.kind === "code") {
      if (last) last.code.push(block.code);
      continue;
    }
    const { first, rest } = splitSentence(block.text);
    out.push({
      kind: "lesson",
      key: `learn/lesson-${out.length + 1}`,
      title: first.replace(/\.$/, ""),
      label: "lesson",
      meta: `${Math.max(1, Math.round(words(block.text) / 200))} min`,
      rest,
      code: [],
    });
  }
  return out;
}

const STOP_WORDS = new Set(
  "the and for from with into than then that this when what which how why not are its can has have does each one two".split(
    " ",
  ),
);

/** Content words of a text, crudely stemmed, for matching subskills to lessons. */
function stems(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
      .map((w) => w.replace(/(ies|es|s|ing|ed)$/, ""))
      .filter((w) => w.length > 2),
  );
}

/**
 * The lessons that teach each subskill. The content does not link them, so each subskill goes to
 * the lessons whose words best match its title and statement: rarer shared words count more, and
 * title words double. A subskill with no clear match gets none.
 */
function lessonsBySubskill(
  s: Subconcept,
  taught: Extract<ItemContent, { kind: "lesson" }>[],
): Map<string, string[]> {
  const lessonWords = taught.map((lesson) => stems(`${lesson.title} ${lesson.rest}`));
  const spread = (word: string) => lessonWords.filter((ws) => ws.has(word)).length;
  const out = new Map<string, string[]>();
  for (const subskill of s.rubric.subskills) {
    const title = stems(subskill.title);
    const all = stems(`${subskill.title} ${subskill.statement}`);
    const scores = lessonWords.map((ws) =>
      [...all].filter((w) => ws.has(w)).reduce((n, w) => n + (title.has(w) ? 2 : 1) / spread(w), 0),
    );
    const best = Math.max(0, ...scores);
    out.set(
      subskill.id,
      best < 1 ? [] : taught.filter((_, i) => (scores[i] ?? 0) >= best * 0.75).map((l) => l.key),
    );
  }
  return out;
}

function numbers(values: readonly unknown[]): number[] | null {
  const out = values.filter((v): v is number => typeof v === "number");
  return out.length === values.length ? out : null;
}

/** One step of a sequence-plus-set preset as a frame, or null when it does not fit the drawing. */
function frame(line: number, caption: string, views: readonly ViewState[]): ArraySetFrame | null {
  const [sequence, mapping] = views;
  if (sequence?.type !== "sequence" || mapping?.type !== "mapping") return null;
  const array = sequence.arrays[0];
  const set = mapping.tables[0];
  if (
    sequence.arrays.length !== 1 ||
    mapping.tables.length !== 1 ||
    !array ||
    set?.kind !== "set"
  ) {
    return null;
  }
  const items = numbers(set.items);
  if (!items || array.pointers.length > 1) return null;
  const hit = set.highlight[0];
  return {
    line,
    caption,
    pointer: array.pointers[0]?.index ?? null,
    set: items,
    hit: typeof hit === "number" ? hit : null,
  };
}

/**
 * The array-and-set drawing for the first preset that is one array of numbers beside one set,
 * as a Learn row, or null when no preset is.
 */
function visual(s: Subconcept): Extract<ItemContent, { kind: "visual" }> | null {
  if (s.track !== "dsa") return null;
  const viz = s.visualisation;
  if (viz.views[0]?.type !== "sequence" || viz.views[1]?.type !== "mapping") return null;
  for (const preset of viz.presets) {
    const program = viz.programs.find((p) => p.id === preset.program);
    const first = preset.steps[0]?.views;
    const array = first?.[0]?.type === "sequence" ? first[0].arrays[0] : undefined;
    const set = first?.[1]?.type === "mapping" ? first[1].tables[0] : undefined;
    const cells = array ? numbers(array.cells) : null;
    const frames = preset.steps.map((step) => frame(step.line, step.caption, step.views));
    if (!program || !array || !set || !cells || frames.some((f) => f === null)) continue;
    const drawing: ArraySetViz = {
      code: program.code.replace(/\n$/, "").split("\n"),
      arrayLabel: array.name,
      setLabel: set.name,
      array: cells,
      frames: frames.filter((f): f is ArraySetFrame => f !== null),
    };
    return {
      kind: "visual",
      key: "learn/visual",
      title: `Step through ${preset.call ? `\`${preset.call}\`` : preset.label}`,
      label: "visual",
      meta: `${drawing.frames.length} steps`,
      viz: drawing,
    };
  }
  return null;
}

function link(l: { title: string; url: string; note?: string | undefined }): ReadingLink {
  return { title: l.title, url: l.url, note: l.note ?? null };
}

function reading(s: Subconcept): Extract<ItemContent, { kind: "reading" }> | null {
  const count = s.primer.links.length + s.primer.references.length;
  if (count === 0) return null;
  return {
    kind: "reading",
    key: "learn/reading",
    title: "Primer and reference links",
    label: "reading",
    meta: count === 1 ? "1 link" : `${count} links`,
    links: s.primer.links.map(link),
    references: s.primer.references.map(link),
  };
}

/** LeetCode problems and exercises for DSA, the question set for system design. */
function practice(s: Subconcept, readFirst: (subskills: string[]) => string[]): PageSection {
  if (s.track === "system-design") {
    const { multipleChoice, structured, design } = s.questions;
    // A question's title is its prompt, up to any code it shows. Questions come after the recall
    // match, closed book practice, so they point to no lessons. Sections may share an id.
    const question = (
      section: "multipleChoice" | "structured" | "design",
      id: string,
      title: string,
      label: string,
    ): ItemContent => ({
      kind: "question",
      key: `practice/${section}/${id}`,
      ref: { section, id },
      title: title.split("```")[0]?.trim() ?? title,
      label,
      meta: "",
      readFirst: [],
    });
    const items: ItemContent[] = [
      ...multipleChoice.map((q) => question("multipleChoice", q.id, q.question, "choice")),
      ...structured.map((q) => question("structured", q.id, q.prompt, "structured")),
      ...design.map((q) => question("design", q.id, q.prompt, "design")),
    ];
    return { id: "practice", title: "Question set", items };
  }
  const problems = [...s.problems].sort((a, b) => a.order - b.order);
  const items: ItemContent[] = [
    ...problems.map(
      (p): ItemContent => ({
        kind: "problem",
        key: `practice/problem-${p.number}`,
        title: `${p.number}. ${p.title}`,
        label: p.difficulty,
        meta: "",
        problem: { number: p.number, title: p.title, url: p.url, difficulty: p.difficulty },
      }),
    ),
    ...s.exercises.map(
      (e): ItemContent => ({
        kind: "exercise",
        key: `practice/${e.id}`,
        ref: { section: "exercises", id: e.id },
        title: e.title,
        label: e.kind,
        meta: "",
        readFirst: readFirst(e.subskills),
      }),
    ),
  ];
  const title =
    problems.length === 0
      ? "Exercises"
      : s.exercises.length === 0
        ? "LeetCode"
        : "LeetCode and exercises";
  return { id: "practice", title, items };
}

/** The page's sections and rows, in order. */
function sections(s: Subconcept): PageSection[] {
  const taught = lessons(s);
  const drawing = visual(s);
  const links = reading(s);
  const bySubskill = lessonsBySubskill(s, taught);
  /** The lessons a task's subskills point to (every lesson when none does), and the links. */
  const readFirst = (subskills: string[]) => {
    const keys = new Set(subskills.flatMap((id) => bySubskill.get(id) ?? []));
    const picked = taught.filter((l) => keys.has(l.key));
    return [...(picked.length ? picked : taught).map((l) => l.key), ...(links ? [links.key] : [])];
  };
  return [
    {
      id: "learn",
      title: "Learn",
      items: [...taught, ...(drawing ? [drawing] : []), ...(links ? [links] : [])],
    },
    {
      id: "drills",
      title: "Drills",
      items: s.drills.map(
        (d): ItemContent => ({
          kind: "drill",
          key: `drills/${d.id}`,
          ref: { section: "drills", id: d.id },
          title: d.title,
          label: d.type,
          meta: "",
          readFirst: readFirst(d.subskills),
        }),
      ),
    },
    {
      id: "recall",
      title: "Recall match",
      items: [
        {
          kind: "match",
          key: "recall/match",
          title: `Closed book, up to ${MAX_PLAYER_ANSWERS} questions with the examiner`,
          label: "match",
          meta: "",
        },
      ],
    },
    practice(s, readFirst),
    {
      id: "review",
      title: "Review",
      items: [
        ...(s.track === "dsa"
          ? [
              {
                kind: "review",
                key: "review/reimplement",
                title: "Rewrite a solution from memory, next day",
                label: "reimplement",
                meta: "",
                review: "reimplement",
              } satisfies ItemContent,
            ]
          : []),
        {
          kind: "review",
          key: "review/spaced",
          title: "Unlabelled review, one week on",
          label: "spaced",
          meta: "",
          review: "spaced",
        },
      ],
    },
  ];
}

/** The page of a subconcept with a content file. */
export function subconceptPage(s: Subconcept): SubconceptPage {
  return {
    id: s.id,
    name: s.name,
    track: s.track,
    tier: s.tier,
    pattern: s.pattern,
    sections: sections(s),
    subskills: s.rubric.subskills.map(({ id, title }) => ({ id, title })),
    easyProblems: s.track === "dsa" ? s.problems.filter((p) => p.difficulty === "easy").length : 0,
  };
}

export function pageHandlers(): Pick<IpcHandlers, "getSubconceptPage"> {
  return {
    getSubconceptPage: async (id) => {
      const s = await subconceptContent(z.string().min(1).max(200).parse(id));
      return s ? subconceptPage(s) : null;
    },
  };
}
