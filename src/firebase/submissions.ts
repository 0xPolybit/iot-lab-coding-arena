import {
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import type { ProgrammingLanguage, Submission } from "../types/models";
import { submissionDocument, submissionsCollection } from "./collections";
import { auth } from "./client";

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
  if (auth.currentUser?.uid !== input.uid) {
    throw new Error("You can only save a submission for your own account.");
  }

  const submissionRef = doc(submissionsCollection());
  await setDoc(submissionRef, {
    id: submissionRef.id,
    ...input,
    status: "local",
    createdAt: serverTimestamp(),
  });
  return submissionRef.id;
}

export async function listMySubmissions(uid: string): Promise<Submission[]> {
  if (auth.currentUser?.uid !== uid) {
    throw new Error("You can only view submissions for your own account.");
  }

  const results = await getDocs(
    query(submissionsCollection(), where("uid", "==", uid), orderBy("createdAt", "desc")),
  );
  return results.docs.map((snapshot) => snapshot.data());
}

export async function getSubmission(submissionId: string): Promise<Submission | null> {
  const snapshot = await getDoc(submissionDocument(submissionId));
  return snapshot.exists() ? snapshot.data() : null;
}
