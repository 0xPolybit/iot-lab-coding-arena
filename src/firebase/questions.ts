import { getDoc, getDocs, query, where } from "firebase/firestore";
import type { Question, TestCase, Week } from "../types/models";
import {
  judgeTestsCollection,
  questionDocument,
  questionsCollection,
  weekDocument,
  weeksCollection,
} from "./collections";

function timestampMillis(value: Week["startsAt"]): number {
  return value instanceof Date ? value.getTime() : value.toMillis();
}

export async function listPublishedWeeks(): Promise<Week[]> {
  const result = await getDocs(
    query(
      weeksCollection(),
      where("status", "in", ["published", "scheduled", "active", "completed"]),
    ),
  );
  return result.docs
    .map((snapshot) => snapshot.data())
    .sort((left, right) => right.number - left.number || left.id.localeCompare(right.id));
}

export async function listCompetitionWeeks(): Promise<Week[]> {
  // Fetch the small week catalog using only a single-field filter. Keeping ordering
  // client-side avoids requiring a composite index for status + startsAt.
  const result = await getDocs(
    query(
      weeksCollection(),
      where("status", "in", ["published", "scheduled", "active", "completed", "archived"]),
    ),
  );
  const weeks = result.docs.map((snapshot) => snapshot.data());
  weeks.sort((left, right) => {
    const startsAtDifference = timestampMillis(right.startsAt) - timestampMillis(left.startsAt);
    return startsAtDifference || right.number - left.number || left.id.localeCompare(right.id);
  });
  return weeks;
}

export async function getAccessibleWeek(weekId: string): Promise<Week | null> {
  const result = await getDoc(weekDocument(weekId));
  return result.exists() && result.data().status !== "draft" ? result.data() : null;
}

export async function listQuestionsForWeek(weekId: string): Promise<Question[]> {
  const result = await getDocs(
    // Keep this to a single-field query so the app works before optional
    // composite indexes are deployed; a weekly question set is small enough to sort locally.
    query(questionsCollection(weekId), where("published", "==", true)),
  );
  return result.docs
    .map((snapshot) => snapshot.data())
    .sort((left, right) => left.order - right.order || left.id.localeCompare(right.id));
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
