import {
  companyQuestionPacks as bundledCompanyQuestionPacks,
  type BundledCompanyQuestion,
  type BundledCompanyQuestionPack,
} from "./companyQuestionPacks";

const catalogUrl =
  "https://raw.githubusercontent.com/0xPolybit/iot-lab-coding-arena/main/src/data/companyQuestionPacks.json";
const refreshIntervalMs = 5 * 60 * 1000;
const fetchTimeoutMs = 8_000;

let cachedPacks: BundledCompanyQuestionPack[] | null = null;
let cachedAt = 0;
let inFlight: Promise<BundledCompanyQuestionPack[]> | null = null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isQuestion(value: unknown): value is BundledCompanyQuestion {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.slug === "string" &&
    typeof value.description === "string" &&
    typeof value.inputFormat === "string" &&
    typeof value.outputFormat === "string" &&
    ["easy", "medium", "hard"].includes(String(value.difficulty)) &&
    (value.comparisonStrategy === undefined ||
      ["unordered-outer", "unordered-deep", "gray-code"].includes(
        String(value.comparisonStrategy),
      )) &&
    Array.isArray(value.topics) &&
    Array.isArray(value.constraints) &&
    Array.isArray(value.examples) &&
    Array.isArray(value.judgeTests) &&
    (value.starterCode === undefined || isRecord(value.starterCode)) &&
    (value.starterSnippets === undefined || isRecord(value.starterSnippets)) &&
    (isRecord(value.starterCode) || isRecord(value.starterSnippets)) &&
    (value.functionSignature === undefined ||
      (isRecord(value.functionSignature) &&
        (value.functionSignature.methodName === undefined ||
          typeof value.functionSignature.methodName === "string"))) &&
    Array.isArray(value.allowedLanguages) &&
    typeof value.order === "number" &&
    typeof value.points === "number" &&
    typeof value.timeLimitMs === "number" &&
    typeof value.outputLimitBytes === "number"
  );
}

function isCompanyQuestionPack(value: unknown): value is BundledCompanyQuestionPack {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    value.id.startsWith("company-") &&
    typeof value.title === "string" &&
    typeof value.company === "string" &&
    (typeof value.companyLogoUrl === "string" || value.companyLogoUrl === null) &&
    typeof value.description === "string" &&
    Array.isArray(value.questions) &&
    value.questions.every(isQuestion)
  );
}

function parsePacks(value: unknown): BundledCompanyQuestionPack[] | null {
  if (!Array.isArray(value) || !value.every(isCompanyQuestionPack)) return null;
  return value;
}

async function fetchPacks(): Promise<BundledCompanyQuestionPack[]> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), fetchTimeoutMs);

  try {
    const response = await fetch(catalogUrl, {
      cache: "no-cache",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Company catalog request failed (${response.status}).`);

    const remotePacks = parsePacks(await response.json());
    if (!remotePacks) throw new Error("The company catalog has an invalid format.");
    return remotePacks;
  } catch {
    return bundledCompanyQuestionPacks;
  } finally {
    window.clearTimeout(timeout);
  }
}

/** Fetches the public repository catalog, with a packaged copy available offline. */
export function loadCompanyQuestionCatalog(): Promise<BundledCompanyQuestionPack[]> {
  if (cachedPacks && Date.now() - cachedAt < refreshIntervalMs) {
    return Promise.resolve(cachedPacks);
  }
  if (inFlight) return inFlight;

  inFlight = fetchPacks().then((packs) => {
    cachedPacks = packs;
    cachedAt = Date.now();
    inFlight = null;
    return packs;
  });
  return inFlight;
}
