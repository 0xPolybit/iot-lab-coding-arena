import { getDoc, getDocs, query, where } from "firebase/firestore";
import type { CompanySheet, Question, TestCase } from "../types/models";
import { withFirestoreTimeout } from "../lib/async";
import {
  judgeTestsCollection,
  questionDocument,
  questionsCollection,
  companySheetDocument,
  companySheetsCollection,
} from "./collections";

function timestampMillis(value: CompanySheet["createdAt"]): number {
  return value instanceof Date ? value.getTime() : value.toMillis();
}

export async function listPublishedCompanySheets(): Promise<CompanySheet[]> {
  const result = await withFirestoreTimeout(
    getDocs(
      query(
        companySheetsCollection(),
        where("status", "in", ["published", "scheduled", "active", "completed"]),
      ),
    ),
    "Loading company sheets",
  );
  return result.docs
    .map((snapshot) => snapshot.data())
    .sort(
      (left, right) =>
        left.company.localeCompare(right.company) || left.title.localeCompare(right.title),
    );
}

export async function listCompanySheets(): Promise<CompanySheet[]> {
  // This single-field status query supports both current sheets and archived sheets
  // without depending on a schedule or a composite index.
  const result = await withFirestoreTimeout(
    getDocs(
      query(
        companySheetsCollection(),
        where("status", "in", ["published", "scheduled", "active", "completed", "archived"]),
      ),
    ),
    "Loading company sheets",
  );
  return result.docs
    .map((snapshot) => snapshot.data())
    .sort((left, right) => {
      const companyOrder = left.company.localeCompare(right.company, "en", { sensitivity: "base" });
      if (companyOrder !== 0) return companyOrder;
      const titleOrder = left.title.localeCompare(right.title, "en", { sensitivity: "base" });
      if (titleOrder !== 0) return titleOrder;
      return timestampMillis(right.createdAt) - timestampMillis(left.createdAt);
    });
}

/** Legacy names remain exported so older modules and local data continue to work. */
export const listPublishedWeeks = listPublishedCompanySheets;
export const listCompetitionWeeks = listCompanySheets;

export async function getCompanySheet(sheetId: string): Promise<CompanySheet | null> {
  const result = await withFirestoreTimeout(
    getDoc(companySheetDocument(sheetId)),
    "Loading this company sheet",
  );
  return result.exists() && result.data().status !== "draft" ? result.data() : null;
}

export const getAccessibleWeek = getCompanySheet;

export async function listQuestionsForSheet(sheetId: string): Promise<Question[]> {
  const result = await withFirestoreTimeout(
    getDocs(
      // Keep this to a single-field query so the app works without a composite
      // index; each company sheet is small enough to sort locally.
      query(questionsCollection(sheetId), where("published", "==", true)),
    ),
    "Loading this sheet's questions",
  );
  return result.docs
    .map((snapshot) => snapshot.data())
    .sort((left, right) => left.order - right.order || left.id.localeCompare(right.id));
}

export const listQuestionsForWeek = listQuestionsForSheet;

export async function getQuestion(weekId: string, questionId: string): Promise<Question | null> {
  const snapshot = await withFirestoreTimeout(
    getDoc(questionDocument(weekId, questionId)),
    "Loading this question",
  );
  return snapshot.exists() ? snapshot.data() : null;
}

/** Judge tests are fetched only for submission and are never shown in the UI. */
export async function listJudgeTestsForQuestion(
  weekId: string,
  questionId: string,
): Promise<TestCase[]> {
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
