import { getDoc, getDocs, limit, orderBy, query, startAfter, where } from "firebase/firestore";
import type { QueryDocumentSnapshot } from "firebase/firestore";
import type { Question, TestCase, Week } from "../types/models";
import {
  judgeTestsCollection,
  questionDocument,
  questionsCollection,
  weekDocument,
  weeksCollection,
} from "./collections";

const competitionWeekPageSize = 52;

export interface CompetitionWeeksPage {
  weeks: Week[];
  cursor: QueryDocumentSnapshot<Week> | null;
  hasMore: boolean;
}

export async function listPublishedWeeks(): Promise<Week[]> {
  const result = await getDocs(
    query(
      weeksCollection(),
      where("status", "in", ["published", "scheduled", "active", "completed"]),
      orderBy("number", "desc"),
    ),
  );
  return result.docs.map((snapshot) => snapshot.data());
}

export async function listCompetitionWeeks(
  cursor: QueryDocumentSnapshot<Week> | null = null,
): Promise<CompetitionWeeksPage> {
  let weeksQuery = query(
    weeksCollection(),
    where("status", "in", ["published", "scheduled", "active", "completed", "archived"]),
    orderBy("startsAt", "desc"),
  );
  if (cursor) weeksQuery = query(weeksQuery, startAfter(cursor));
  const result = await getDocs(query(weeksQuery, limit(competitionWeekPageSize)));
  const lastDocument = result.docs.at(-1) ?? null;
  return {
    weeks: result.docs.map((snapshot) => snapshot.data()),
    cursor: lastDocument,
    hasMore: result.docs.length === competitionWeekPageSize,
  };
}

export async function getAccessibleWeek(weekId: string): Promise<Week | null> {
  const result = await getDoc(weekDocument(weekId));
  return result.exists() && result.data().status !== "draft" ? result.data() : null;
}

export async function listQuestionsForWeek(weekId: string): Promise<Question[]> {
  const result = await getDocs(
    query(questionsCollection(weekId), where("published", "==", true), orderBy("order", "asc")),
  );
  return result.docs.map((snapshot) => snapshot.data());
}

export async function getQuestion(weekId: string, questionId: string): Promise<Question | null> {
  const snapshot = await getDoc(questionDocument(weekId, questionId));
  return snapshot.exists() ? snapshot.data() : null;
}

/** Judge tests are fetched only for submission and are never shown in the UI. */
export async function listJudgeTestsForQuestion(
  weekId: string,
  questionId: string,
): Promise<TestCase[]> {
  const result = await getDocs(judgeTestsCollection(weekId, questionId));
  return result.docs
    .map((snapshot) => snapshot.data())
    .sort(
      (left, right) => (left.order ?? 0) - (right.order ?? 0) || left.id.localeCompare(right.id),
    );
}
