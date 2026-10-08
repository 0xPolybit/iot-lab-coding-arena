import {
  doc,
  getDocFromServer,
  getDocs,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import type { Attempt, FirestoreDate, ProgrammingLanguage } from "../types/models";
import { attemptsCollection } from "./collections";
import { auth, db } from "./client";
import { estimateServerClockOffset } from "../features/editor/timerClock.js";

export interface AttemptClockSync {
  attempt: Attempt;
  serverOffsetMs: number;
}

export function deterministicAttemptId(uid: string, weekId: string, questionId: string): string {
  return `${uid}~${weekId}~${questionId}`;
}

function assertCurrentUser(uid: string): void {
  if (auth.currentUser?.uid !== uid) {
    throw new Error("You can only start an attempt for your own account.");
  }
}

export async function getOrCreateAttempt(input: {
  uid: string;
  weekId: string;
  questionId: string;
  language: ProgrammingLanguage;
}): Promise<AttemptClockSync> {
  assertCurrentUser(input.uid);
  const attemptId = deterministicAttemptId(input.uid, input.weekId, input.questionId);
  const attemptRef = doc(attemptsCollection(), attemptId);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(attemptRef);
    if (snapshot.exists()) {
      const attempt = snapshot.data();
      if (
        attempt.uid !== input.uid ||
        attempt.weekId !== input.weekId ||
        attempt.questionId !== input.questionId
      ) {
        throw new Error("The stored attempt identity does not match this question.");
      }
      return;
    }

    transaction.set(attemptRef, {
      id: attemptId,
      uid: input.uid,
      weekId: input.weekId,
      questionId: input.questionId,
      startedAt: serverTimestamp(),
      solvedAt: null,
      failedSubmissions: 0,
      score: 0,
      scoreAt: null,
      status: "in_progress",
      language: input.language,
      lastHeartbeatAt: serverTimestamp(),
      lastSubmissionId: null,
    });
  });

  return synchronizeAttemptClock(attemptId);
}

/**
 * Writes a low-frequency server timestamp heartbeat and estimates the local
 * clock offset from the request's round-trip midpoint. This never alters
 * startedAt, so reopening the app cannot restart the competition timer.
 */
export async function synchronizeAttemptClock(attemptId: string): Promise<AttemptClockSync> {
  const attemptRef = doc(attemptsCollection(), attemptId);
  const requestStartedAt = Date.now();
  await updateDoc(attemptRef, { lastHeartbeatAt: serverTimestamp() });
  const writeAcknowledgedAt = Date.now();
  const snapshot = await getDocFromServer(attemptRef);
  if (!snapshot.exists()) throw new Error("The competition attempt could not be loaded.");

  const attempt = snapshot.data();
  if (!attempt.lastHeartbeatAt) {
    throw new Error("The competition timer has no server timestamp yet.");
  }
  return {
    attempt,
    serverOffsetMs: estimateServerClockOffset(
      firestoreDateToMillis(attempt.lastHeartbeatAt),
      requestStartedAt,
      writeAcknowledgedAt,
    ),
  };
}

export function firestoreDateToMillis(value: FirestoreDate): number {
  return value instanceof Date ? value.getTime() : value.toMillis();
}

export async function listMyAttempts(uid: string): Promise<Attempt[]> {
  assertCurrentUser(uid);
  const results = await getDocs(
    query(attemptsCollection(), where("uid", "==", uid), orderBy("startedAt", "desc")),
  );
  return results.docs.map((snapshot) => snapshot.data());
}

export async function listMyAttemptsForWeek(uid: string, weekId: string): Promise<Attempt[]> {
  assertCurrentUser(uid);
  const results = await getDocs(
    // Query only by owner to use Firestore's single-field index. Filtering by
    // week locally avoids requiring an undeployed uid + weekId composite index.
    query(attemptsCollection(), where("uid", "==", uid)),
  );
  return results.docs
    .map((snapshot) => snapshot.data())
    .filter((attempt) => attempt.weekId === weekId)
    .sort(
      (left, right) =>
        firestoreDateToMillis(right.startedAt) - firestoreDateToMillis(left.startedAt),
    );
}
