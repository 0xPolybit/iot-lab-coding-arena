import sourcePacks from "./companyQuestionPacks.json";
import sourceCatalogVersion from "./companyQuestionCatalogVersion.json";
import type {
  Difficulty,
  FunctionSignature,
  OutputComparisonStrategy,
  ProgrammingLanguage,
  QuestionExample,
} from "../types/models";

export interface BundledJudgeTest {
  id: string;
  input: string;
  expectedOutput: string;
}

export interface BundledCompanyQuestion {
  id: string;
  title: string;
  slug: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  difficulty: Difficulty;
  topics: string[];
  constraints: string[];
  examples: QuestionExample[];
  functionSignature: FunctionSignature;
  comparisonStrategy?: OutputComparisonStrategy;
  starterSnippets?: Partial<Record<ProgrammingLanguage, string>>;
  starterCode?: Partial<Record<ProgrammingLanguage, string>>;
  judgeTests: BundledJudgeTest[];
  allowedLanguages: ProgrammingLanguage[];
  order: number;
  points: number;
  timeLimitMs: number;
  outputLimitBytes: number;
}

export interface BundledCompanyQuestionPack {
  id: string;
  title: string;
  company: string;
  companyLogoUrl: string | null;
  description: string;
  questions: BundledCompanyQuestion[];
}

const supportedLanguages = new Set<ProgrammingLanguage>([
  "rust",
  "cpp",
  "python",
  "java",
  "javascript",
]);
const validQuestionId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function assertCompanyQuestionPacks(value: unknown): asserts value is BundledCompanyQuestionPack[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 100) {
    throw new Error("The bundled company catalog must contain 1–100 company sheets.");
  }
  const sheetIds = new Set<string>();
  for (const pack of value) {
    if (
      !isRecord(pack) ||
      typeof pack.id !== "string" ||
      !/^company-[a-z0-9-]+$/.test(pack.id) ||
      sheetIds.has(pack.id) ||
      typeof pack.title !== "string" ||
      typeof pack.company !== "string" ||
      typeof pack.description !== "string" ||
      !(pack.companyLogoUrl === null || typeof pack.companyLogoUrl === "string") ||
      !Array.isArray(pack.questions) ||
      pack.questions.length === 0
    ) {
      throw new Error("The bundled company catalog contains an invalid or duplicate sheet.");
    }
    sheetIds.add(pack.id);
    const questionIds = new Set<string>();
    for (const question of pack.questions) {
      if (
        !isRecord(question) ||
        typeof question.id !== "string" ||
        question.id.length > 80 ||
        !validQuestionId.test(question.id) ||
        questionIds.has(question.id) ||
        question.slug !== question.id ||
        typeof question.title !== "string" ||
        typeof question.description !== "string" ||
        typeof question.inputFormat !== "string" ||
        typeof question.outputFormat !== "string" ||
        !(["easy", "medium", "hard"] as unknown[]).includes(question.difficulty) ||
        question.points !== pointsByDifficulty[question.difficulty as Difficulty] ||
        !hasStringArray(question.topics) ||
        !hasStringArray(question.constraints) ||
        !Array.isArray(question.examples) ||
        question.examples.length === 0 ||
        !Array.isArray(question.judgeTests) ||
        question.judgeTests.length === 0 ||
        question.examples.length + question.judgeTests.length > 50 ||
        !Array.isArray(question.allowedLanguages) ||
        question.allowedLanguages.length === 0 ||
        !question.allowedLanguages.every((language) => supportedLanguages.has(language)) ||
        !Number.isSafeInteger(question.order) ||
        (question.order as number) < 1 ||
        !Number.isSafeInteger(question.timeLimitMs) ||
        (question.timeLimitMs as number) < 1 ||
        !Number.isSafeInteger(question.outputLimitBytes) ||
        (question.outputLimitBytes as number) < 1 ||
        !isRecord(question.functionSignature) ||
        !(["function", "raw"] as unknown[]).includes(question.functionSignature.mode) ||
        typeof question.functionSignature.className !== "string" ||
        typeof question.functionSignature.returnType !== "string" ||
        !Array.isArray(question.functionSignature.parameters) ||
        !question.functionSignature.parameters.every(
          (parameter) =>
            isRecord(parameter) &&
            typeof parameter.name === "string" &&
            typeof parameter.type === "string",
        ) ||
        !question.examples.every(
          (example) =>
            isRecord(example) &&
            typeof example.input === "string" &&
            typeof example.expectedOutput === "string",
        ) ||
        !question.judgeTests.every(
          (testCase) =>
            isRecord(testCase) &&
            typeof testCase.id === "string" &&
            typeof testCase.input === "string" &&
            typeof testCase.expectedOutput === "string",
        ) ||
        (question.comparisonStrategy !== undefined &&
          !(["unordered-outer", "unordered-deep", "gray-code"] as unknown[]).includes(
            question.comparisonStrategy,
          ))
      ) {
        throw new Error(`The bundled company catalog contains an invalid question in ${pack.id}.`);
      }
      questionIds.add(question.id);
    }
  }
}

/**
 * The single client-side point scale. It must match `difficultyPoints` in
 * scripts/generate-company-question-packs.mjs, which writes both the catalog
 * and the generated Firestore Rules point function.
 */
export const pointsByDifficulty: Record<Difficulty, number> = {
  easy: 10,
  medium: 30,
  hard: 50,
};

/**
 * Derive score awards from the same pinned difficulty scale that generated Firestore Rules.
 */
export function pointsForDifficulty(difficulty: Difficulty): number {
  return pointsByDifficulty[difficulty];
}

const catalogSnapshot: unknown = sourcePacks;
assertCompanyQuestionPacks(catalogSnapshot);
export const companyQuestionPacks: BundledCompanyQuestionPack[] = catalogSnapshot;
const catalogVersion = (sourceCatalogVersion as { version?: unknown }).version;
if (typeof catalogVersion !== "string" || !/^[a-f0-9]{64}$/.test(catalogVersion)) {
  throw new Error("The bundled company catalog has no valid SHA-256 version.");
}
export const companyQuestionCatalogVersion = catalogVersion;

const questionIdsBySheet = new Map(
  companyQuestionPacks.map((pack) => [pack.id, pack.questions.map((question) => question.id)]),
);

const questionOccurrences = new Map<
  string,
  Array<{ sheetId: string; normalizedTitle: string; difficulty: Difficulty }>
>();
for (const pack of companyQuestionPacks) {
  for (const question of pack.questions) {
    const occurrences = questionOccurrences.get(question.id) ?? [];
    occurrences.push({
      sheetId: pack.id,
      normalizedTitle: question.title
        .normalize("NFKC")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim(),
      difficulty: question.difficulty,
    });
    questionOccurrences.set(question.id, occurrences);
  }
}

const equivalentSheetsByQuestionId = new Map<string, string[]>();
for (const [questionId, occurrences] of questionOccurrences) {
  const firstOccurrence = occurrences[0];
  if (
    occurrences.length > 1 &&
    occurrences.every(
      (occurrence) =>
        occurrence.normalizedTitle === firstOccurrence.normalizedTitle &&
        occurrence.difficulty === firstOccurrence.difficulty,
    )
  ) {
    equivalentSheetsByQuestionId.set(
      questionId,
      occurrences.map((occurrence) => occurrence.sheetId),
    );
  }
}

/** Canonical slugs identify the same interview problem across company packs. */
export function questionIdsForSheet(sheetId: string): string[] {
  return questionIdsBySheet.get(sheetId) ?? [];
}

/** Sheets eligible to share completion for this question in the current sheet. */
export function equivalentQuestionSheetIds(sheetId: string, questionId: string): string[] {
  const equivalentSheets = equivalentSheetsByQuestionId.get(questionId);
  return equivalentSheets?.includes(sheetId) ? equivalentSheets : [sheetId];
}

/** A stable key for progress and standings, scoped to a sheet unless copies match safely. */
export function canonicalQuestionKey(sheetId: string, questionId: string): string {
  return equivalentQuestionSheetIds(sheetId, questionId).length > 1
    ? questionId
    : `${sheetId}/${questionId}`;
}
