import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import type { ProgrammingLanguage } from "../types/models";
import { db } from "./client";

export interface LocalSubmissionInput {
  uid: string;
  questionId: string;
  weekId: string;
  language: ProgrammingLanguage;
  sourceCode: string;
  score: number;
  passedCount: number;
  totalCount: number;
}

export async function saveLocalSubmission(input: LocalSubmissionInput): Promise<string> {
  const result = await addDoc(collection(db, "submissions"), {
    ...input,
    status: "local",
    createdAt: serverTimestamp(),
  });
  return result.id;
}
