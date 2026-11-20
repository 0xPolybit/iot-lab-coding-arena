import type { CompanySheet, Question, TestCase } from "../types/models";
import { createFunctionStarter } from "../lib/functionRunner";
import { loadCompanyQuestionCatalog } from "../data/companyQuestionCatalog";
import type {
  BundledCompanyQuestion,
  BundledCompanyQuestionPack,
} from "../data/companyQuestionPacks";

// Company sheets and problems come only from the public GitHub-backed catalog.
// Nothing is read from or written to Firestore for sheet content.

const repositoryRecordDate = new Date(0);
const repositoryActor = "github-catalog";

function toCompanySheet(pack: BundledCompanyQuestionPack): CompanySheet {
  return {
    id: pack.id,
    title: pack.title,
    company: pack.company,
    companyLogoUrl: pack.companyLogoUrl,
    description: pack.description,
    status: "published",
    createdBy: repositoryActor,
    createdAt: repositoryRecordDate,
    updatedAt: repositoryRecordDate,
  };
}

function toQuestion(sheetId: string, question: BundledCompanyQuestion): Question {
  return {
    ...question,
    starterCode: Object.fromEntries(
      question.allowedLanguages.map((language) => [
        language,
        createFunctionStarter(
          question.functionSignature,
          language,
          question.starterSnippets?.[language],
        ),
      ]),
    ),
    weekId: sheetId,
    published: true,
    archived: false,
    createdBy: repositoryActor,
    createdAt: repositoryRecordDate,
    updatedAt: repositoryRecordDate,
  };
}

function toJudgeTests(question: BundledCompanyQuestion): TestCase[] {
  return question.judgeTests.map((test, index) => ({
    ...test,
    isHidden: true,
    order: index,
    timeLimitMs: question.timeLimitMs,
    createdBy: repositoryActor,
    createdAt: repositoryRecordDate,
    updatedAt: repositoryRecordDate,
  }));
}

function findPack(
  packs: BundledCompanyQuestionPack[],
  sheetId: string,
): BundledCompanyQuestionPack | undefined {
  return packs.find((pack) => pack.id === sheetId);
}

export async function listCompanySheets(): Promise<CompanySheet[]> {
  const packs = await loadCompanyQuestionCatalog();
  return packs.map(toCompanySheet).sort((left, right) => {
    const companyOrder = left.company.localeCompare(right.company, "en", { sensitivity: "base" });
    if (companyOrder !== 0) return companyOrder;
    return left.title.localeCompare(right.title, "en", { sensitivity: "base" });
  });
}

export async function getCompanySheet(sheetId: string): Promise<CompanySheet | null> {
  const pack = findPack(await loadCompanyQuestionCatalog(), sheetId);
  return pack ? toCompanySheet(pack) : null;
}

export async function listQuestionsForSheet(sheetId: string): Promise<Question[]> {
  const pack = findPack(await loadCompanyQuestionCatalog(), sheetId);
  if (!pack) return [];
  return pack.questions
    .map((question) => toQuestion(pack.id, question))
    .sort((left, right) => left.order - right.order || left.id.localeCompare(right.id));
}

/** Count of the questions listQuestionsForSheet returns for a sheet. */
export async function countQuestionsForSheet(sheetId: string): Promise<number> {
  return findPack(await loadCompanyQuestionCatalog(), sheetId)?.questions.length ?? 0;
}

export async function getQuestion(sheetId: string, questionId: string): Promise<Question | null> {
  const pack = findPack(await loadCompanyQuestionCatalog(), sheetId);
  const question = pack?.questions.find((entry) => entry.id === questionId);
  return pack && question ? toQuestion(pack.id, question) : null;
}

/** Judge tests come from the repository catalog, as the local judge needs them on the device. */
export async function listJudgeTestsForQuestion(
  sheetId: string,
  questionId: string,
): Promise<TestCase[]> {
  const pack = findPack(await loadCompanyQuestionCatalog(), sheetId);
  const question = pack?.questions.find((entry) => entry.id === questionId);
  return question ? toJudgeTests(question) : [];
}
