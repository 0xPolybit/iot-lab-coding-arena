import sourcePacks from "./companyQuestionPacks.json";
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
 * Resume a score from difficulty rather than the fetched catalog's `points`
 * field: the catalog is refreshed from GitHub at runtime and may lag the
 * Rules' point scale, which would make an otherwise valid submission fail.
 */
export function pointsForDifficulty(difficulty: Difficulty): number {
  return pointsByDifficulty[difficulty];
}

export const companyQuestionPacks = sourcePacks as unknown as BundledCompanyQuestionPack[];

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
