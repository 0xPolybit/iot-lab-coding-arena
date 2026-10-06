import { getDoc, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import type { Question, Week } from "../types/models";
import { questionDocument, questionsCollection, weeksCollection } from "./collections";

export async function listPublishedWeeks(): Promise<Week[]> {
  const result = await getDocs(
    query(weeksCollection(), where("status", "==", "published"), orderBy("number", "desc")),
  );
  return result.docs.map((snapshot) => snapshot.data());
}

export async function listCompetitionWeeks(): Promise<Week[]> {
  const result = await getDocs(
    query(
      weeksCollection(),
      where("status", "in", ["published", "archived"]),
      orderBy("startsAt", "desc"),
      limit(52),
    ),
  );
  return result.docs.map((snapshot) => snapshot.data());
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
