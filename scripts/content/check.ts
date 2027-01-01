// bun run content:check [file ...]
// Parses each content file with the schema, checks it against src/content/map.ts and
// CURRICULUM.md, and runs its code. Prints one line per failure and exits 1 if there are any.
// With no arguments it checks every content file and fails for each v1 subconcept with none.
import { contentPath, type Subconcept } from "../../src/content/schema";
import { readCurriculum } from "./curriculum";
import { calcChecks, executionChecks, type Failure } from "./execution";
import { contentFiles, type Loaded, loadContent, ROOT } from "./load";
import { authoringChecks, inV1, linkAgreement, mapEntries, ruleChecks } from "./rules";

const started = performance.now();
const args = process.argv.slice(2);
const files = await contentFiles(args);
const entries = mapEntries();
const map = new Map(entries.map((e) => [e.id, e]));
const outlines = readCurriculum(ROOT);

// Every content file in the tree, then the files named, each loaded once.
const everyFile = [...new Set([...(await contentFiles([])), ...files])];
const loaded = new Map<string, Loaded>(
  await Promise.all(everyFile.map(async (f) => [f, await loadContent(f)] as const)),
);
// Every subconcept by id, for the checks that compare files with each other. A file named on
// the command line stands in for the tree's file with the same id.
const all = new Map<string, Subconcept>();
for (const l of loaded.values()) if (l.ok) all.set(l.subconcept.id, l.subconcept);

async function checkFile(file: string): Promise<Failure[]> {
  const l = loaded.get(file);
  if (!l) return [{ field: "(file)", message: "was not loaded" }];
  if (!l.ok) return l.problems;
  const s = l.subconcept;
  try {
    const failures = ruleChecks(s, file, map, outlines);
    failures.push(...authoringChecks(s), ...linkAgreement(s, all));
    failures.push(...(await (s.track === "dsa" ? executionChecks(s) : calcChecks(s))));
    return failures;
  } catch (e) {
    return [
      { field: "(file)", message: `the checker failed: ${e instanceof Error ? e.stack : e}` },
    ];
  }
}

const results = await Promise.all(
  files.map(async (file) => ({ file, failures: await checkFile(file) })),
);
let count = 0;
for (const { file, failures } of results) {
  for (const f of failures.sort((a, b) => a.field.localeCompare(b.field))) {
    console.log(`${file}: ${f.field}: ${f.message}`);
    count += 1;
  }
}

if (args.length === 0) {
  for (const e of entries) {
    const path = contentPath(e.track, e.tier, e.id);
    if (inV1(e) && !files.includes(path)) {
      console.log(`${path}: (file): no content file for v1 subconcept ${e.name}`);
      count += 1;
    }
  }
}

const seconds = ((performance.now() - started) / 1000).toFixed(1);
const checked = `${files.length} file${files.length === 1 ? "" : "s"} checked in ${seconds}s`;
console.log(
  count === 0 ? `\nOK: ${checked}.` : `\n${count} failure${count === 1 ? "" : "s"}: ${checked}.`,
);
process.exit(count === 0 ? 0 : 1);
