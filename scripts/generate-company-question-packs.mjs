import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import * as prettier from "prettier";

const root = fileURLToPath(new URL("../questions/", import.meta.url));
const output = new URL("../src/data/companyQuestionPacks.json", import.meta.url);
const versionOutput = new URL("../src/data/companyQuestionCatalogVersion.json", import.meta.url);
const snippetsPath = fileURLToPath(new URL("../src/data/leetcodeSnippets.json", import.meta.url));
const rulesPath = fileURLToPath(new URL("../firestore.rules", import.meta.url));
const generatedRulesStart = "    // BEGIN GENERATED COMPANY CATALOG RULES";
const generatedRulesEnd = "    // END GENERATED COMPANY CATALOG RULES";
const supportedLanguages = ["rust", "cpp", "python", "java", "javascript"];
const comparisonStrategyByQuestionId = new Map([
  ["gray-code", "gray-code"],
  ["all-paths-from-source-to-target", "unordered-outer"],
  ["generate-parentheses", "unordered-outer"],
  ["letter-case-permutation", "unordered-outer"],
  ["n-queens", "unordered-outer"],
  ["palindrome-partitioning", "unordered-outer"],
  ["permutations", "unordered-outer"],
  ["restore-ip-addresses", "unordered-outer"],
  ["word-break-ii", "unordered-outer"],
  ["combination-sum", "unordered-deep"],
  ["combination-sum-ii", "unordered-deep"],
  ["combination-sum-iii", "unordered-deep"],
  ["subsets", "unordered-deep"],
  ["subsets-ii", "unordered-deep"],
]);
const difficultyPoints = { easy: 10, medium: 30, hard: 50 };
const generatedQuestionEntries = () =>
  packs.flatMap((pack) => pack.questions.map((question) => ({ pack, question })));

function pythonParameterCount(code) {
  const header = /^\s*def\s+[A-Za-z_$][\w$]*\s*\(/.exec(code);
  if (!header) return null;
  let depth = 0;
  let start = header.index + header[0].length;
  const parts = [];
  for (let index = start; index < code.length; index += 1) {
    const character = code[index];
    if ("([{".includes(character)) depth += 1;
    else if (")]}".includes(character)) {
      if (depth === 0) {
        parts.push(code.slice(start, index));
        break;
      }
      depth -= 1;
    } else if (character === "," && depth === 0) {
      parts.push(code.slice(start, index));
      start = index + 1;
    }
  }
  return parts
    .map((part) => part.trim().split(/[:=]/, 1)[0].trim())
    .filter((name) => name && name !== "self" && !name.startsWith("*")).length;
}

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

// Markdown is read as LF so parsing and the description rewrite see the same text on a CRLF
// checkout (Windows) and an LF checkout (Linux CI).
const readMarkdown = async (path) => (await readFile(path, "utf8")).replace(/\r\n/g, "\n");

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

function signatureFor(markdown, company, folder) {
  // These canonical LeetCode APIs are in-place/real-valued even though older company
  // copies of their repository prompt described the output differently. Keep the
  // generated harness contract aligned with the cached editor snippets.
  if (folder === "merge-sorted-array") {
    return {
      mode: "function",
      className: "Solution",
      methodName: "merge",
      parameters: [
        { name: "nums1", type: "integer[]" },
        { name: "m", type: "integer" },
        { name: "nums2", type: "integer[]" },
        { name: "n", type: "integer" },
      ],
      returnType: "void",
    };
  }
  if (folder === "median-of-two-sorted-arrays") {
    return {
      mode: "function",
      className: "Solution",
      methodName: "findMedianSortedArrays",
      parameters: [
        { name: "nums1", type: "integer[]" },
        { name: "nums2", type: "integer[]" },
      ],
      returnType: "double",
    };
  }

  const methodName = markdown.match(/^\s*-\s*\*\*Method:\*\*\s*`?([A-Za-z_$][\w$]*)`?/m)?.[1];
  const argumentBlock = section(markdown, "Input");
  const returnMatch = argumentBlock.match(/Return type:\s*([^\r\n]+)/i);
  const parameterBlock = argumentBlock.split(/Function arguments:\s*/i)[1] ?? "";
  const parameters = [...parameterBlock.matchAll(/^\s*-\s*`([^`]+)`:\s*([^\r\n]+)$/gm)].map(
    (match) => ({ name: match[1], type: match[2].trim() }),
  );
  if (returnMatch && parameters.length) {
    return {
      mode: "function",
      className: "Solution",
      methodName: methodName ?? "solve",
      parameters,
      returnType: returnMatch[1].trim().replace(/\.$/, ""),
    };
  }

  const custom = {
    "Activision/decode-string": {
      parameters: [{ name: "s", type: "string" }],
      returnType: "string",
    },
    "Activision/number-of-divisible-triplet-sums": {
      parameters: [
        { name: "nums", type: "integer[]" },
        { name: "d", type: "integer" },
      ],
      returnType: "integer",
    },
    "Activision/reformat-phone-number": {
      parameters: [{ name: "number", type: "string" }],
      returnType: "string",
    },
    "Riot Games/better-compression-of-string": {
      parameters: [{ name: "compressed", type: "string" }],
      returnType: "string",
    },
    "Riot Games/valid-sudoku": {
      parameters: [{ name: "board", type: "character[][]" }],
      returnType: "boolean",
    },
    "Riot Games/sudoku-solver": {
      parameters: [{ name: "board", type: "character[][]" }],
      returnType: "void",
    },
    "Riot Games/game-of-life": {
      parameters: [{ name: "board", type: "integer[][]" }],
      returnType: "void",
    },
    "Riot Games/teemo-attacking": {
      parameters: [
        { name: "timeSeries", type: "integer[]" },
        { name: "duration", type: "integer" },
      ],
      returnType: "integer",
    },
  }[`${company}/${folder}`];
  if (custom) {
    return { mode: "function", className: "Solution", methodName: "solve", ...custom };
  }

  // SQL and design-problem fixtures do not map cleanly to a normal method signature.
  // Keep them callable and testable with one JSON fixture string and a raw JSON return.
  return {
    mode: "raw",
    className: "Solution",
    methodName: "solve",
    parameters: [{ name: "input", type: "string" }],
    returnType: "string",
  };
}

function legacyCase(company, folder, input, expectedOutput) {
  const text = input.replace(/\r\n/g, "\n");
  const output = expectedOutput.replace(/\r\n/g, "\n").trimEnd();
  if (company === "Activision" && folder === "decode-string") {
    return { input: JSON.stringify([text.trim()]), expectedOutput: JSON.stringify(output) };
  }
  if (company === "Activision" && folder === "reformat-phone-number") {
    return { input: JSON.stringify([text.trim()]), expectedOutput: JSON.stringify(output) };
  }
  if (company === "Activision" && folder === "number-of-divisible-triplet-sums") {
    const [header = "", values = ""] = text.trim().split("\n");
    const [, divisor] = header.trim().split(/\s+/).map(Number);
    const nums = values.trim().split(/\s+/).filter(Boolean).map(Number);
    return {
      input: JSON.stringify([nums, divisor]),
      expectedOutput: JSON.stringify(Number(output)),
    };
  }
  if (company === "Riot Games" && folder === "better-compression-of-string") {
    return { input: JSON.stringify([text.trim()]), expectedOutput: JSON.stringify(output) };
  }
  if (company === "Riot Games" && folder === "valid-sudoku") {
    const board = text
      .trim()
      .split("\n")
      .map((line) => [...line.trim()]);
    return { input: JSON.stringify([board]), expectedOutput: JSON.stringify(output === "true") };
  }
  if (company === "Riot Games" && folder === "sudoku-solver") {
    const board = text
      .trim()
      .split("\n")
      .map((line) => [...line.trim()]);
    const solved = output.split("\n").map((line) => [...line.trim()]);
    return { input: JSON.stringify([board]), expectedOutput: JSON.stringify(solved) };
  }
  if (company === "Riot Games" && folder === "game-of-life") {
    const rows = text.trim().split("\n").slice(1);
    const board = rows.map((line) => line.trim().split(/\s+/).map(Number));
    const expected = output.split("\n").map((line) => line.trim().split(/\s+/).map(Number));
    return { input: JSON.stringify([board]), expectedOutput: JSON.stringify(expected) };
  }
  if (company === "Riot Games" && folder === "teemo-attacking") {
    const [header = "", values = ""] = text.trim().split("\n");
    const [, duration] = header.trim().split(/\s+/).map(Number);
    const times = values.trim().split(/\s+/).filter(Boolean).map(Number);
    return {
      input: JSON.stringify([times, duration]),
      expectedOutput: JSON.stringify(Number(output)),
    };
  }
  return { input, expectedOutput };
}

const packs = [];
let leetcodeSnippets = {};
try {
  leetcodeSnippets = JSON.parse(await readFile(snippetsPath, "utf8"));
} catch {
  console.warn("LeetCode snippet cache is missing; using generated starters and solve().");
}
const snippetEntries = new Map(
  Object.entries(leetcodeSnippets).filter(([slug]) => slug !== "_failed"),
);
const snippetStats = {
  withAllFive: 0,
  withMethodName: 0,
  withAnySnippet: 0,
  snippetsByLanguage: Object.fromEntries(supportedLanguages.map((language) => [language, 0])),
  fallbackQuestions: 0,
  fallbackLanguages: Object.fromEntries(supportedLanguages.map((language) => [language, 0])),
  parameterMismatches: new Map(),
};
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
    ? await readMarkdown(join(base, "README.md"))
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
      readMarkdown(join(directoryPath, "problem.md")),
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

    const functionSignature = signatureFor(markdown, company, folder);
    const snippetEntry = snippetEntries.get(questionId);
    let starterSnippets;
    if (snippetEntry?.snippets) {
      starterSnippets = {};
      for (const language of supportedLanguages) {
        const snippet = snippetEntry.snippets[language];
        if (typeof snippet === "string" && snippet.trim()) {
          starterSnippets[language] = snippet;
          snippetStats.snippetsByLanguage[language] += 1;
        } else {
          snippetStats.fallbackLanguages[language] += 1;
        }
      }
      if (snippetEntry.methodName) {
        functionSignature.methodName = snippetEntry.methodName;
        snippetStats.withMethodName += 1;
      }
      snippetStats.withAnySnippet += 1;
      if (supportedLanguages.every((language) => starterSnippets[language])) {
        snippetStats.withAllFive += 1;
      } else {
        snippetStats.fallbackQuestions += 1;
      }
      const pythonSnippet = snippetEntry.snippets.python;
      const pythonParameters = pythonSnippet ? pythonParameterCount(pythonSnippet) : null;
      if (pythonParameters !== null && pythonParameters !== functionSignature.parameters.length) {
        snippetStats.parameterMismatches.set(questionId, {
          python: pythonParameters,
          signature: functionSignature.parameters.length,
        });
      }
    } else {
      snippetStats.fallbackQuestions += 1;
      for (const language of supportedLanguages) {
        snippetStats.fallbackLanguages[language] += 1;
      }
    }
    const [rawSamples, rawJudgeTests] = await Promise.all([
      readPairs(directoryPath, fileNames, "sample"),
      readPairs(directoryPath, fileNames, "judge"),
    ]);
    const adaptTest = ({ id, input, expectedOutput }) => ({
      id,
      ...legacyCase(company, folder, input, expectedOutput),
    });
    const samples = rawSamples.map(adaptTest);
    const judgeTests = rawJudgeTests.map(adaptTest);
    const plainInlineCode = (text) => text.replace(/`([^`]+)`/g, "$1");
    const constraints = section(markdown, "Constraints")
      .split(/\r?\n/)
      .map((line) => plainInlineCode(line.replace(/^\s*-\s*/, "").trim()))
      .filter(Boolean);
    const description = section(markdown, "Problem");
    const parameterSummary = functionSignature.parameters
      .map(({ name, type }) => `\`${name}\` (${type})`)
      .join(", ");
    const inputFormat = `The local harness passes ${parameterSummary || "the provided input"} directly to Solution.${functionSignature.methodName ?? "solve"}(...). Test fixtures are adapted automatically.`;
    const outputFormat =
      functionSignature.mode === "raw"
        ? "Return the expected JSON result as a string. The harness compares the returned JSON value."
        : `Return a value of type ${functionSignature.returnType}. The harness checks the returned value; do not read stdin or print the answer.`;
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
      description: description.replace(
        /\n\nThis repository uses a JSON stdin\/stdout adapter[^\n]*/,
        "\n\nImplement the requested function in the solution editor. Inputs are passed as function parameters and the returned value is checked against the test cases.",
      ),
      inputFormat,
      outputFormat,
      difficulty,
      topics: topicLine
        .split(",")
        .map((topic) => topic.trim())
        .filter(Boolean),
      constraints,
      examples: samples.map(({ input, expectedOutput }) => ({ input, expectedOutput })),
      functionSignature,
      ...(comparisonStrategyByQuestionId.has(questionId)
        ? { comparisonStrategy: comparisonStrategyByQuestionId.get(questionId) }
        : {}),
      ...(starterSnippets ? { starterSnippets } : {}),
      judgeTests,
      allowedLanguages: supportedLanguages,
      order: questions.length + 1,
      points: difficultyPoints[difficulty],
      timeLimitMs: 3000,
      outputLimitBytes: 1048576,
    });
  }

  const companyLogoUrl = companyFiles.includes("logo.png")
    ? `data:image/png;base64,${(await readFile(join(base, "logo.png"))).toString("base64")}`
    : null;

  packs.push({
    id: `company-${slugify(company)}`,
    title: `${company} Interview Questions`,
    company,
    companyLogoUrl,
    description: `Company interview practice questions for ${company}.`,
    questions,
  });
}

const packIds = new Set();
for (const pack of packs) {
  if (!/^company-[a-z0-9-]+$/.test(pack.id) || packIds.has(pack.id)) {
    throw new Error(`Company sheet ID is invalid or duplicated: ${pack.id}`);
  }
  packIds.add(pack.id);
  const questionIds = new Set();
  for (const question of pack.questions) {
    if (
      !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(question.id) ||
      question.id.length > 80 ||
      questionIds.has(question.id)
    ) {
      throw new Error(`Question ID is invalid or duplicated: ${pack.id}/${question.id}`);
    }
    questionIds.add(question.id);
  }
}

await mkdir(fileURLToPath(new URL("../src/data/", import.meta.url)), { recursive: true });
const catalogVersion = createHash("sha256").update(JSON.stringify(packs)).digest("hex");
const catalogPrettierConfig = (await prettier.resolveConfig(fileURLToPath(output))) ?? {};
const formattedCatalog = await prettier.format(JSON.stringify(packs, null, 2), {
  ...catalogPrettierConfig,
  parser: "json",
});
await writeFile(output, formattedCatalog);
const versionPrettierConfig =
  (await prettier.resolveConfig(fileURLToPath(versionOutput))) ?? catalogPrettierConfig;
await writeFile(
  versionOutput,
  await prettier.format(JSON.stringify({ version: catalogVersion }, null, 2), {
    ...versionPrettierConfig,
    parser: "json",
  }),
);
const rules = await readFile(rulesPath, "utf8");
const questionEntries = generatedQuestionEntries();
const difficultyBySlug = new Map();
for (const { pack, question } of questionEntries) {
  const existing = difficultyBySlug.get(question.id);
  if (existing && existing.difficulty !== question.difficulty) {
    throw new Error(
      `Question slug ${question.id} is ${existing.difficulty} in ${existing.packId} but ${question.difficulty} in ${pack.id}; one slug must have one difficulty.`,
    );
  }
  if (!existing) {
    difficultyBySlug.set(question.id, {
      difficulty: question.difficulty,
      packId: pack.id,
    });
  }
}
// Firestore rules cap one regular expression at 4096 characters. Each company has a small exact
// question set, so point lookup is generated per sheet and doubles as the question allowlist.
// Slugs only contain [a-z0-9-], so they need no regex escaping; the format check enforces that.
const regexChunkLimit = 4000;
const slugFormat = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const anchoredAlternation = (slugs) => `'^(?:${slugs.join("|")})$'`;
function alternationChunks(slugs) {
  const chunks = [];
  let current = [];
  for (const slug of slugs) {
    if (!slugFormat.test(slug)) {
      throw new Error(`Question slug cannot be matched in the rules: ${slug}`);
    }
    const candidate = [...current, slug];
    if (current.length > 0 && anchoredAlternation(candidate).length > regexChunkLimit) {
      chunks.push(current);
      current = [slug];
    } else {
      current = candidate;
    }
  }
  if (current.length > 0) chunks.push(current);
  return chunks;
}
const difficultyMatch = (slugs) =>
  slugs.length === 0
    ? "false"
    : alternationChunks(slugs)
        .map((chunk) => `questionId.matches(${anchoredAlternation(chunk)})`)
        .join(" || ");
const pointsMatchForQuestions = (questions) => {
  const matchDifficulty = (difficulty) =>
    difficultyMatch(
      questions.filter((question) => question.difficulty === difficulty).map((q) => q.id),
    );
  return `(${matchDifficulty("hard")} ? 50 : (${matchDifficulty("easy")} ? 10 : (${matchDifficulty("medium")} ? 30 : 0)))`;
};
const generatedRules = [
  generatedRulesStart,
  `    // Catalog SHA-256: ${catalogVersion}`,
  "    function isGitHubCompanySheet(weekId) {",
  `      return weekId is string && weekId in [${packs.map(({ id }) => `'${id}'`).join(", ")}];`,
  "    }",
  "",
  // Points are exact per sheet/question; zero means the question is not in this catalog snapshot.
  // This rejects retired questions even when the slug remains active in another company pack.
  "    function isGitHubCompanyQuestion(weekId, questionId) {",
  "      return isGitHubCompanySheet(weekId) && questionId is string",
  "        && questionId.size() <= 80",
  "        && githubQuestionPoints(weekId, questionId) > 0;",
  "    }",
  "",
  "    function githubQuestionPoints(weekId, questionId) {",
  `      return weekId is string && questionId is string ? (${packs
    .map(({ id, questions }) => `weekId == '${id}' ? ${pointsMatchForQuestions(questions)} :`)
    .join(" ")} 0) : 0;`,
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
// Recomputed from the current catalog on every run, so slugs left in the snippet cache after a
// catalog change never inflate the count.
const catalogSlugs = [...new Set(questionEntries.map(({ question }) => question.id))];
const failedSlugs = catalogSlugs.filter((slug) => !snippetEntries.get(slug)?.snippets);
console.log(
  `LeetCode snippets: ${snippetStats.withAnySnippet} questions matched, ${snippetStats.withAllFive} with all five, ${snippetStats.withMethodName} with a method name, ${snippetStats.fallbackQuestions} using at least one generated starter, ${failedSlugs.length} fetch/name failures.`,
);
console.log(
  `Per language: ${supportedLanguages.map((language) => `${language}=${snippetStats.snippetsByLanguage[language]} (fallbacks ${snippetStats.fallbackLanguages[language]})`).join(", ")}.`,
);
if (snippetStats.parameterMismatches.size > 0) {
  console.warn(
    `Parameter count mismatches (Python snippet vs signature): ${[
      ...snippetStats.parameterMismatches,
    ]
      .map(([slug, counts]) => `${slug} python=${counts.python} signature=${counts.signature}`)
      .join("; ")}`,
  );
} else {
  console.log("Parameter counts: every Python snippet matches its function signature.");
}
