import sourcePacks from "./companyQuestionPacks.json";
import type { Difficulty, ProgrammingLanguage, QuestionExample } from "../types/models";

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
  judgeTests: BundledJudgeTest[];
  starterCode: Partial<Record<ProgrammingLanguage, string>>;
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

export const companyQuestionPacks = sourcePacks as unknown as BundledCompanyQuestionPack[];

export const companyQuestionPacksRevision = companyQuestionPacks
  .reduce((hash, pack) => {
    for (const character of JSON.stringify(pack)) {
      hash = Math.imul(hash ^ character.charCodeAt(0), 16_777_619);
    }
    return hash;
  }, 2_166_136_261)
  .toString(16);
