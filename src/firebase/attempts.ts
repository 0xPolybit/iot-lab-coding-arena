import {
  doc,
  getDocs,
  increment,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import type { Attempt, ProgrammingLanguage } from "../types/models";
import { attemptsCollection, attemptDocument } from "./collections";
import { auth } from "./client";

export async function createAttempt(input: {
  uid: string;
  weekId: string;
  questionId: string;
  language: ProgrammingLanguage;
}): Promise<string> {
  if (auth.currentUser?.uid !== input.uid) {
    throw new Error("You can only start an attempt for your own account.");
  }

  const attemptRef = doc(attemptsCollection());
  await setDoc(attemptRef, {
    id: attemptRef.id,
    ...input,
    startedAt: serverTimestamp(),
    solvedAt: null,
    failedSubmissions: 0,
    status: "in_progress",
  });
  return attemptRef.id;
}

export async function updateAttempt(
  attemptId: string,
  input: {
    status: Attempt["status"];
    language: ProgrammingLanguage;
    failed: boolean;
  },
): Promise<void> {
  const attemptRef = attemptDocument(attemptId);
  const update = {
    status: input.status,
    language: input.language,
    solvedAt: input.status === "solved" ? serverTimestamp() : null,
  };
  if (input.failed) {
    await updateDoc(attemptRef, { ...update, failedSubmissions: increment(1) });
  } else {
    await updateDoc(attemptRef, update);
  }
}

export async function listMyAttempts(uid: string): Promise<Attempt[]> {
  if (auth.currentUser?.uid !== uid) {
    throw new Error("You can only view attempts for your own account.");
  }

  const results = await getDocs(
    query(attemptsCollection(), where("uid", "==", uid), orderBy("startedAt", "desc")),
  );
  return results.docs.map((snapshot) => snapshot.data());
}

export async function listMyAttemptsForWeek(uid: string, weekId: string): Promise<Attempt[]> {
  if (auth.currentUser?.uid !== uid) {
    throw new Error("You can only view attempts for your own account.");
  }

  const results = await getDocs(
    query(
      attemptsCollection(),
      where("uid", "==", uid),
      where("weekId", "==", weekId),
      orderBy("startedAt", "desc"),
    ),
  );
  return results.docs.map((snapshot) => snapshot.data());
}
