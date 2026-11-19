import { getCountFromServer, getDoc, getDocs, query, where } from "firebase/firestore";
import type { CompanySheet, Question, TestCase } from "../types/models";
import { createFunctionStarter } from "../lib/functionRunner";
import { withFirestoreTimeout } from "../lib/async";
import { loadCompanyQuestionCatalog } from "../data/companyQuestionCatalog";
import type {
  BundledCompanyQuestion,
  BundledCompanyQuestionPack,
} from "../data/companyQuestionPacks";
import {
  judgeTestsCollection,
  questionDocument,
  questionsCollection,
  companySheetDocument,
  companySheetsCollection,
} from "./collections";

const repositoryRecordDate = new Date(0);
const repositoryActor = "github-catalog";

function timestampMillis(value: CompanySheet["createdAt"]): number {
  return value instanceof Date ? value.getTime() : value.toMillis();
}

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

function toQuestion(packId: string, question: BundledCompanyQuestion): Question {
  return {
    ...question,
    starterCode: Object.fromEntries(
      question.allowedLanguages.map((language) => [
        language,
        createFunctionStarter(question.functionSignature, language),
      ]),
    ),
    weekId: packId,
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

function sortSheets(sheets: CompanySheet[]): CompanySheet[] {
  return sheets.sort((left, right) => {
    const companyOrder = left.company.localeCompare(right.company, "en", { sensitivity: "base" });
    if (companyOrder !== 0) return companyOrder;
    const titleOrder = left.title.localeCompare(right.title, "en", { sensitivity: "base" });
    if (titleOrder !== 0) return titleOrder;
    return timestampMillis(right.createdAt) - timestampMillis(left.createdAt);
  });
}

async function mergeCompanySheets(
  includedStatuses: CompanySheet["status"][],
): Promise<CompanySheet[]> {
  const result = await withFirestoreTimeout(
    getDocs(query(companySheetsCollection(), where("status", "in", includedStatuses))),
    "Loading company sheets",
  );
  const sheets = new Map(result.docs.map((snapshot) => [snapshot.id, snapshot.data()]));
  const packs = await loadCompanyQuestionCatalog();
  for (const pack of packs) sheets.set(pack.id, toCompanySheet(pack));
  return sortSheets([...sheets.values()]);
}

export async function listPublishedCompanySheets(): Promise<CompanySheet[]> {
  return mergeCompanySheets(["published", "scheduled", "active", "completed"]);
}

export async function listCompanySheets(): Promise<CompanySheet[]> {
  return mergeCompanySheets(["published", "scheduled", "active", "completed", "archived"]);
}

/** Legacy names remain exported so older modules and local data continue to work. */
export const listPublishedWeeks = listPublishedCompanySheets;
export const listCompetitionWeeks = listCompanySheets;

export async function getCompanySheet(sheetId: string): Promise<CompanySheet | null> {
  const packs = await loadCompanyQuestionCatalog();
  const pack = packs.find((entry) => entry.id === sheetId);
  if (pack) return toCompanySheet(pack);

  const result = await withFirestoreTimeout(
    getDoc(companySheetDocument(sheetId)),
    "Loading this company sheet",
  );
  return result.exists() && result.data().status !== "draft" ? result.data() : null;
}

export const getAccessibleWeek = getCompanySheet;

export async function listQuestionsForSheet(sheetId: string): Promise<Question[]> {
  const packs = await loadCompanyQuestionCatalog();
  const pack = packs.find((entry) => entry.id === sheetId);
  if (pack) {
    return pack.questions
      .map((question) => toQuestion(pack.id, question))
      .sort((left, right) => left.order - right.order || left.id.localeCompare(right.id));
  }

  const result = await withFirestoreTimeout(
    getDocs(
      // Keep custom sheets on this single-field query so they need no composite index.
      query(questionsCollection(sheetId), where("published", "==", true)),
    ),
    "Loading this sheet's questions",
  );
  return result.docs
    .map((snapshot) => snapshot.data())
    .sort((left, right) => left.order - right.order || left.id.localeCompare(right.id));
}

export const listQuestionsForWeek = listQuestionsForSheet;

/**
 * Count of the questions listQuestionsForSheet returns for a sheet. Keep the two in step: each
 * branch here counts exactly what the matching branch there lists.
 */
export async function countQuestionsForSheet(sheetId: string): Promise<number> {
  const packs = await loadCompanyQuestionCatalog();
  const pack = packs.find((entry) => entry.id === sheetId);
  if (pack) return pack.questions.length;

  const snapshot = await withFirestoreTimeout(
    getCountFromServer(query(questionsCollection(sheetId), where("published", "==", true))),
    "Counting this sheet's questions",
  );
  return snapshot.data().count;
}

export async function getQuestion(weekId: string, questionId: string): Promise<Question | null> {
  const packs = await loadCompanyQuestionCatalog();
  const pack = packs.find((entry) => entry.id === weekId);
  const bundledQuestion = pack?.questions.find((question) => question.id === questionId);
  if (pack && bundledQuestion) return toQuestion(pack.id, bundledQuestion);

  const snapshot = await withFirestoreTimeout(
    getDoc(questionDocument(weekId, questionId)),
    "Loading this question",
  );
  return snapshot.exists() ? snapshot.data() : null;
}

/** Judge tests come from the public repository catalog or a custom sheet's private subcollection. */
export async function listJudgeTestsForQuestion(
  weekId: string,
  questionId: string,
): Promise<TestCase[]> {
  const packs = await loadCompanyQuestionCatalog();
  const question = packs
    .find((pack) => pack.id === weekId)
    ?.questions.find((entry) => entry.id === questionId);
  if (question) return toJudgeTests(question);

  const result = await withFirestoreTimeout(
    getDocs(judgeTestsCollection(weekId, questionId)),
    "Loading judge test cases",
  );
  return result.docs
    .map((snapshot) => snapshot.data())
    .sort(
      (left, right) => (left.order ?? 0) - (right.order ?? 0) || left.id.localeCompare(right.id),
    );
}
