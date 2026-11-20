import sourcePacks from "./companyQuestionPacks.json";
import type {
  Difficulty,
  FunctionSignature,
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
