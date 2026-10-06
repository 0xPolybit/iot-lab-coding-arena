import { collection, doc, getDoc, getDocs, orderBy, query, where } from "firebase/firestore";
import type { Question, Week } from "../types/models";
import { db } from "./client";

export async function listPublishedWeeks(): Promise<Week[]> {
  const weeks = await getDocs(
    query(collection(db, "weeks"), where("published", "==", true), orderBy("number", "desc")),
  );
  return weeks.docs.map((week) => ({ id: week.id, ...week.data() }) as Week);
}

export async function listQuestionsForWeek(weekId: string): Promise<Question[]> {
  const questions = await getDocs(
    query(
      collection(db, "questions"),
      where("weekId", "==", weekId),
      where("published", "==", true),
      orderBy("order", "asc"),
    ),
  );
  return questions.docs.map((question) => ({ id: question.id, ...question.data() }) as Question);
}

export async function getQuestion(questionId: string): Promise<Question | null> {
  const snapshot = await getDoc(doc(db, "questions", questionId));
  return snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as Question) : null;
}
