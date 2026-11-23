import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const packsPath = fileURLToPath(new URL("../src/data/companyQuestionPacks.json", import.meta.url));
const outputPath = fileURLToPath(new URL("../src/data/leetcodeSnippets.json", import.meta.url));
const endpoint = "https://leetcode.com/graphql";
const query =
  "query questionEditorData($titleSlug: String!) { question(titleSlug: $titleSlug) { questionId codeSnippets { lang langSlug code } } }";
const languageOrder = ["cpp", "java", "python3", "rust", "javascript"];
const outputLanguages = {
  cpp: "cpp",
  java: "java",
  python3: "python",
  rust: "rust",
  javascript: "javascript",
};
const requestDelayMs = 1600;
const retryDelayMs = 30_000;
const maxRetries = 3;

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function normalizeMethodName(name) {
  return name.replace(/[^a-z0-9]/gi, "").toLowerCase();
}

function methodNameFromPython(code) {
  return /^\s*def\s+([A-Za-z_$][\w$]*)\s*\(\s*self\b/m.exec(code)?.[1] ?? null;
}

const controlKeywords = new Set(["if", "for", "while", "switch", "catch", "return", "new"]);

function methodNamesFromBracedCode(code) {
  const names = [];
  for (const match of code.matchAll(/\b([A-Za-z_$][\w$]*)\s*\([^;{}]*\)\s*{/g)) {
    if (!controlKeywords.has(match[1])) names.push(match[1]);
  }
  return names;
}

function methodNamesFromJavascript(code) {
  const names = [...methodNamesFromBracedCode(code)].filter((name) => name !== "function");
  for (const match of code.matchAll(
    /\b(?:var|let|const)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?function\b/g,
  )) {
    names.push(match[1]);
  }
  for (const match of code.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g)) {
    names.push(match[1]);
  }
  return names;
}

async function readExisting() {
  try {
    const parsed = JSON.parse(await readFile(outputPath, "utf8"));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function save(cache) {
  const failures = (cache._failed ?? []).sort((left, right) => left.slug.localeCompare(right.slug));
  const ordered = {};
  for (const slug of [...Object.keys(cache)].filter((key) => key !== "_failed").sort()) {
    ordered[slug] = cache[slug];
  }
  ordered._failed = failures;
  await writeFile(outputPath, `${JSON.stringify(ordered, null, 2)}\n`);
}

async function requestSnippets(slug) {
  let attempt = 0;
  while (true) {
    let response;
    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Referer: `https://leetcode.com/problems/${slug}/`,
          "User-Agent": "Mozilla/5.0",
        },
        body: JSON.stringify({ query, variables: { titleSlug: slug } }),
        signal: AbortSignal.timeout(20_000),
      });
    } catch (error) {
      if (attempt >= maxRetries) return { error: `request failed: ${error.message}` };
      attempt += 1;
      await sleep(retryDelayMs);
      continue;
    }

    if (response.status === 429 || response.status >= 500) {
      if (attempt >= maxRetries)
        return { error: `HTTP ${response.status} after ${attempt} retries` };
      attempt += 1;
      await sleep(retryDelayMs);
      continue;
    }
    if (!response.ok) return { error: `HTTP ${response.status}` };

    let payload;
    try {
      payload = await response.json();
    } catch (error) {
      if (attempt >= maxRetries) return { error: `invalid JSON: ${error.message}` };
      attempt += 1;
      await sleep(retryDelayMs);
      continue;
    }
    if (payload.errors?.length) {
      return { error: `GraphQL error: ${JSON.stringify(payload.errors).slice(0, 200)}` };
    }
    const question = payload.data?.question;
    if (!question) return { error: "question not found" };

    const snippets = {};
    for (const language of languageOrder) {
      const snippet = question.codeSnippets?.find((entry) => entry.langSlug === language);
      if (snippet && typeof snippet.code === "string") {
        snippets[outputLanguages[language]] = snippet.code;
      }
    }
    if (!snippets.python) return { error: "missing Python 3 snippet" };

    const pythonName = methodNameFromPython(snippets.python);
    if (!pythonName) return { error: "cannot derive method name from Python 3 snippet" };
    const normalizedPythonName = normalizeMethodName(pythonName);
    const checks = [];
    if (snippets.cpp) checks.push(["cpp", methodNamesFromBracedCode(snippets.cpp)]);
    if (snippets.java) checks.push(["java", methodNamesFromBracedCode(snippets.java)]);
    if (snippets.javascript)
      checks.push(["javascript", methodNamesFromJavascript(snippets.javascript)]);
    if (snippets.rust) {
      checks.push([
        "rust",
        [...snippets.rust.matchAll(/\bfn\s+([A-Za-z_$][\w$]*)\s*\(/g)].map((match) => match[1]),
      ]);
    }
    if (checks.length === 0) return { error: "no non-Python snippet available for a name check" };
    const checked = checks.filter(([, names]) => names.length > 0);
    if (checked.length === 0) {
      return { error: "cannot derive a method name from any non-Python snippet" };
    }
    for (const [language, names] of checked) {
      if (!names.some((name) => normalizeMethodName(name) === normalizedPythonName)) {
        return {
          error: `method name mismatch: python ${pythonName} vs ${language} ${names.join("/")}`,
        };
      }
    }

    return {
      entry: {
        questionId: String(question.questionId ?? ""),
        methodName: pythonName,
        snippets,
      },
    };
  }
}

const packs = JSON.parse(await readFile(packsPath, "utf8"));
const slugs = [...new Set(packs.flatMap((pack) => pack.questions.map((question) => question.id)))];
const cache = await readExisting();
const failed = [];
let fetched = 0;
let cached = 0;
let index = 0;
for (const slug of slugs) {
  index += 1;
  if (cache[slug]?.snippets) {
    cached += 1;
    continue;
  }
  await sleep(requestDelayMs);
  const result = await requestSnippets(slug);
  if (result.entry) {
    cache[slug] = result.entry;
    fetched += 1;
    console.log(`[${index}/${slugs.length}] ${slug}: ok`);
  } else {
    failed.push({ slug, reason: result.error });
    console.log(`[${index}/${slugs.length}] ${slug}: FAILED (${result.error})`);
  }
  await save(cache);
}
const failedBySlug = new Map(failed.map((failure) => [failure.slug, failure]));
cache._failed = [
  ...(cache._failed ?? []).filter(
    (failure) =>
      slugs.includes(failure.slug) && !cache[failure.slug] && !failedBySlug.has(failure.slug),
  ),
  ...failed,
];
await save(cache);
console.log(
  `Done: ${slugs.length} unique slugs, ${fetched} fetched, ${cached} already cached, ${failed.length} failed this run, ${cache._failed.length} total recorded failures.`,
);
