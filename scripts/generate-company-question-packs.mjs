import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import * as prettier from "prettier";

const root = fileURLToPath(new URL("../questions/", import.meta.url));
const output = new URL("../src/data/companyQuestionPacks.json", import.meta.url);
const rulesPath = fileURLToPath(new URL("../firestore.rules", import.meta.url));
const generatedRulesStart = "    // BEGIN GENERATED COMPANY CATALOG RULES";
const generatedRulesEnd = "    // END GENERATED COMPANY CATALOG RULES";
const rawRepositoryRoot = "https://raw.githubusercontent.com/0xPolybit/iot-lab-coding-arena/main";
const generatedQuestionEntries = () =>
  packs.flatMap((pack) => pack.questions.map((question) => ({ pack, question })));
const starterCode = {
  rust: `use std::io::{self, Read};\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    // TODO\n}\n`,
  cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // TODO\n    return 0;\n}\n`,
  python: `import sys\n\n\ndef main():\n    input = sys.stdin.readline\n    # TODO\n\n\nif __name__ == "__main__":\n    main()\n`,
  java: `import java.util.*;\n\npublic class Main {\n\tpublic static void main(String[] args) throws Exception {\n\t\tScanner sc = new Scanner(System.in);\n\t\t// TODO\n\t\tsc.close();\n\t}\n}\n`,
  javascript: `const fs = require("node:fs");\n\nfunction main() {\n  const input = fs.readFileSync(0, "utf8");\n  // TODO\n}\n\nmain();\n`,
};

function section(markdown, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const heading = new RegExp(`^## ${escaped}\\s*$`, "m").exec(markdown);
  if (!heading) return "";
  const start = heading.index + heading[0].length;
  const remainder = markdown.slice(start).replace(/^\r?\n/, "");
  const nextHeading = /^##\s/m.exec(remainder)?.index ?? remainder.length;
  return remainder.slice(0, nextHeading).trim();
}

function slugify(value) {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!slug) throw new Error(`Company folder name cannot produce a stable ID: ${value}`);
  return slug;
}

function foldersInReadmeOrder(readme) {
  return readme
    .split(/\r?\n/)
    .map((line) => line.match(/\]\(([^)]+\/problem\.md)\)/i)?.[1])
    .filter(Boolean)
    .map((path) => decodeURIComponent(path.replace(/\\/g, "/").split("/")[0]));
}

async function readPairs(directory, files, prefix) {
  const names = files
    .map((name) => name.match(new RegExp(`^${prefix}-(\\d+)\\.in$`)))
    .filter(Boolean)
    .sort((left, right) => Number(left[1]) - Number(right[1]));
  return Promise.all(
    names.map(async (match) => {
      const id = Number(match[1]);
      const inputPath = join(directory, `${prefix}-${String(id).padStart(2, "0")}.in`);
      const outputPath = join(directory, `${prefix}-${String(id).padStart(2, "0")}.out`);
      const [input, expectedOutput] = await Promise.all([
        readFile(inputPath, "utf8"),
        readFile(outputPath, "utf8"),
      ]);
      return {
        id: `${prefix}-${String(id).padStart(2, "0")}`,
        input: input.replace(/\r\n/g, "\n"),
        expectedOutput: expectedOutput.replace(/\r\n/g, "\n"),
      };
    }),
  );
}

const packs = [];
const companyFolders = (await readdir(root, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .sort((left, right) => left.name.localeCompare(right.name));

for (const companyFolder of companyFolders) {
  const company = companyFolder.name;
  const base = join(root, company);
  const companyFiles = await readdir(base);
  const childFolders = (await readdir(base, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  const questionFolders = [];
  for (const folder of childFolders) {
    if ((await readdir(join(base, folder))).includes("problem.md")) questionFolders.push(folder);
  }
  if (questionFolders.length === 0) continue;

  const companyReadme = companyFiles.includes("README.md")
    ? await readFile(join(base, "README.md"), "utf8")
    : "";
  const order = new Map(
    foldersInReadmeOrder(companyReadme).map((folder, index) => [folder, index]),
  );
  questionFolders.sort((left, right) => {
    const leftIndex = order.get(left) ?? Number.MAX_SAFE_INTEGER;
    const rightIndex = order.get(right) ?? Number.MAX_SAFE_INTEGER;
    return leftIndex - rightIndex || left.localeCompare(right);
  });
  const questions = [];
  const questionIds = new Set();

  for (const folder of questionFolders) {
    const directoryPath = join(base, folder);
    const [markdown, fileNames] = await Promise.all([
      readFile(join(directoryPath, "problem.md"), "utf8"),
      readdir(directoryPath),
    ]);
    const title = markdown.match(/^#\s+(.+)$/m)?.[1]?.trim();
    const difficulty = markdown
      .match(/\*\*Difficulty:\*\*\s*(Easy|Medium|Hard)/i)?.[1]
      ?.toLowerCase();
    const topicLine = markdown.match(/\*\*Topics:\*\*\s*(.+)$/m)?.[1] ?? "";
    if (!title || !difficulty)
      throw new Error(`Missing title or difficulty in ${company}/${folder}`);
    const questionId = slugify(folder);
    if (questionIds.has(questionId)) {
      throw new Error(`Question folder IDs collide after normalization in ${company}: ${folder}`);
    }
    questionIds.add(questionId);

    const [samples, judgeTests] = await Promise.all([
      readPairs(directoryPath, fileNames, "sample"),
      readPairs(directoryPath, fileNames, "judge"),
    ]);
    const plainInlineCode = (text) => text.replace(/`([^`]+)`/g, "$1");
    const constraints = section(markdown, "Constraints")
      .split(/\r?\n/)
      .map((line) => plainInlineCode(line.replace(/^\s*-\s*/, "").trim()))
      .filter(Boolean);
    const description = section(markdown, "Problem");
    const inputFormat = plainInlineCode(section(markdown, "Input"));
    const outputFormat = plainInlineCode(section(markdown, "Output"));
    if (
      !description ||
      !inputFormat ||
      !outputFormat ||
      samples.length === 0 ||
      judgeTests.length === 0
    ) {
      throw new Error(`Incomplete problem statement or tests in ${company}/${folder}`);
    }
    if (samples.length + judgeTests.length > 50) {
      throw new Error(`More than 50 total cases are not supported in ${company}/${folder}`);
    }

    questions.push({
      id: questionId,
      title,
      slug: questionId,
      description,
      inputFormat,
      outputFormat,
      difficulty,
      topics: topicLine
        .split(",")
        .map((topic) => topic.trim())
        .filter(Boolean),
      constraints,
      examples: samples.map(({ input, expectedOutput }) => ({ input, expectedOutput })),
      judgeTests,
      starterCode,
      allowedLanguages: Object.keys(starterCode),
      order: questions.length + 1,
      points: 100,
      timeLimitMs: 3000,
      outputLimitBytes: 1048576,
    });
  }

  packs.push({
    id: `company-${slugify(company)}`,
    title: `${company} Interview Questions`,
    company,
    companyLogoUrl: companyFiles.includes("logo.png")
      ? `${rawRepositoryRoot}/questions/${encodeURIComponent(company)}/logo.png`
      : null,
    description: `Company interview practice questions for ${company}.`,
    questions,
  });
}

await mkdir(fileURLToPath(new URL("../src/data/", import.meta.url)), { recursive: true });
const catalogPrettierConfig = (await prettier.resolveConfig(fileURLToPath(output))) ?? {};
const formattedCatalog = await prettier.format(JSON.stringify(packs, null, 2), {
  ...catalogPrettierConfig,
  parser: "json",
});
await writeFile(output, formattedCatalog);
const rules = await readFile(rulesPath, "utf8");
const questionEntries = generatedQuestionEntries();
const generatedRules = [
  generatedRulesStart,
  "    function isGitHubCompanySheet(weekId) {",
  `      return weekId is string && weekId in [${packs.map(({ id }) => `'${id}'`).join(", ")}];`,
  "    }",
  "",
  "    function isGitHubCompanyQuestion(weekId, questionId) {",
  "      return weekId is string && questionId is string",
  "        && (weekId + '/' + questionId) in [",
  questionEntries.map(({ pack, question }) => `          '${pack.id}/${question.id}'`).join(",\n"),
  "        ];",
  "    }",
  "",
  "    function githubQuestionPoints(weekId, questionId) {",
  "      let questionKey = weekId + '/' + questionId;",
  questionEntries
    .map(
      ({ pack, question }, index) =>
        `${index === 0 ? "      return " : "        : "}questionKey == '${pack.id}/${question.id}' ? ${question.points}`,
    )
    .join("\n") + (questionEntries.length > 0 ? "\n        : 0;" : "      return 0;"),
  "    }",
  generatedRulesEnd,
].join("\n");
const start = rules.indexOf(generatedRulesStart);
const end = rules.indexOf(generatedRulesEnd);
if (start < 0 || end < start) {
  throw new Error("Firestore rules are missing the generated company catalog markers.");
}
const updatedRules =
  rules.slice(0, start) + generatedRules + rules.slice(end + generatedRulesEnd.length);
if (updatedRules !== rules) await writeFile(rulesPath, updatedRules);
console.log(
  `Generated ${packs.reduce((total, pack) => total + pack.questions.length, 0)} questions across ${packs.length} company sheets.`,
);
