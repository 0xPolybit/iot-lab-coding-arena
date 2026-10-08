import { getDoc, getDocs, query, where } from "firebase/firestore";
import type { Question, TestCase, Week } from "../types/models";
import { withFirestoreTimeout } from "../lib/async";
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
  const result = await withFirestoreTimeout(
    getDocs(
      query(
        weeksCollection(),
        where("status", "in", ["published", "scheduled", "active", "completed"]),
      ),
    ),
    "Loading competition weeks",
  );
  return result.docs
    .map((snapshot) => snapshot.data())
    .sort((left, right) => right.number - left.number || left.id.localeCompare(right.id));
}

export async function listCompetitionWeeks(): Promise<Week[]> {
  // Fetch the small week catalog using only a single-field filter. Keeping ordering
  // client-side avoids requiring a composite index for status + startsAt.
  const result = await withFirestoreTimeout(
    getDocs(
      query(
        weeksCollection(),
        where("status", "in", ["published", "scheduled", "active", "completed", "archived"]),
      ),
    ),
    "Loading competition weeks",
  );
  const weeks = result.docs.map((snapshot) => snapshot.data());
  weeks.sort((left, right) => {
    const startsAtDifference = timestampMillis(right.startsAt) - timestampMillis(left.startsAt);
    return startsAtDifference || right.number - left.number || left.id.localeCompare(right.id);
  });
  return weeks;
}

export async function getAccessibleWeek(weekId: string): Promise<Week | null> {
  const result = await withFirestoreTimeout(
    getDoc(weekDocument(weekId)),
    "Loading this challenge week",
  );
  return result.exists() && result.data().status !== "draft" ? result.data() : null;
}

export async function listQuestionsForWeek(weekId: string): Promise<Question[]> {
  const result = await withFirestoreTimeout(
    getDocs(
      // Keep this to a single-field query so the app works before optional
      // composite indexes are deployed; a weekly question set is small enough to sort locally.
      query(questionsCollection(weekId), where("published", "==", true)),
    ),
    "Loading questions for this week",
  );
  return result.docs
    .map((snapshot) => snapshot.data())
    .sort((left, right) => left.order - right.order || left.id.localeCompare(right.id));
}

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
