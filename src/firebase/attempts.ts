import {
  doc,
  getDocFromServer,
  getDocs,
  runTransaction,
  serverTimestamp,
  query,
  where,
  type WithFieldValue,
} from "firebase/firestore";
import type { Attempt, FirestoreDate, ProgrammingLanguage } from "../types/models";
import { equivalentQuestionSheetIds } from "../data/companyQuestionPacks";
import { attemptsCollection } from "./collections";
import { auth, db } from "./client";
import { withFirestoreTimeout } from "../lib/async";

export const maxAttemptElapsedMs = 31_536_000_000;

export function deterministicAttemptId(uid: string, weekId: string, questionId: string): string {
  return `${uid}~${weekId}~${questionId}`;
}

function assertCurrentUser(uid: string): void {
  if (auth.currentUser?.uid !== uid) {
    throw new Error("You can only save an attempt for your own account.");
  }
}

function assertAttemptIdentity(
  attempt: Attempt,
  input: { uid: string; weekId: string; questionId: string },
): void {
  if (
    attempt.uid !== input.uid ||
    attempt.weekId !== input.weekId ||
    attempt.questionId !== input.questionId
  ) {
    throw new Error("The stored attempt identity does not match this problem.");
  }
}

export function firestoreDateToMillis(value: FirestoreDate): number {
  return value instanceof Date ? value.getTime() : value.toMillis();
}

/** Read this attempt, or a solved copy from an equivalent company sheet. */
export async function getAttempt(input: {
  uid: string;
  weekId: string;
  questionId: string;
}): Promise<Attempt | null> {
  assertCurrentUser(input.uid);
  const attemptId = deterministicAttemptId(input.uid, input.weekId, input.questionId);
  const snapshot = await withFirestoreTimeout(
    getDocFromServer(doc(attemptsCollection(), attemptId)),
    "Loading problem progress",
  );
  const attempt = snapshot.exists() ? snapshot.data() : null;
  if (attempt) {
    assertAttemptIdentity(attempt, input);
    if (attempt.status === "solved") return attempt;
  }

  const equivalentSheetIds = equivalentQuestionSheetIds(input.weekId, input.questionId);
  if (equivalentSheetIds.length === 1) return attempt;

  const solvedCopy = (await listMyAttempts(input.uid))
    .filter(
      (candidate) =>
        candidate.questionId === input.questionId &&
        candidate.status === "solved" &&
        candidate.solvedAt !== null &&
        equivalentSheetIds.includes(candidate.weekId),
    )
    .sort(
      (left, right) =>
        (right.score ?? 0) - (left.score ?? 0) ||
        elapsedMsForAttempt(left) - elapsedMsForAttempt(right),
    )[0];

  return solvedCopy ?? attempt;
}

/**
 * Return the stored total. Legacy attempts are converted from their old clock
 * fields once, then subsequent writes persist only elapsed milliseconds.
 */
export function elapsedMsForAttempt(attempt: Attempt | null, now = Date.now()): number {
  if (!attempt) return 0;
  if (typeof attempt.elapsedMs === "number" && Number.isFinite(attempt.elapsedMs)) {
    return Math.max(0, Math.min(maxAttemptElapsedMs, Math.floor(attempt.elapsedMs)));
  }
  if (!attempt.startedAt) return 0;

  const end =
    attempt.status === "solved" && attempt.solvedAt ? firestoreDateToMillis(attempt.solvedAt) : now;
  return Math.max(
    0,
    Math.min(maxAttemptElapsedMs, Math.floor(end - firestoreDateToMillis(attempt.startedAt))),
  );
}

/** The first timer write that creates an attempt uses this shape. */
function newAttemptDocument(input: {
  attemptId: string;
  uid: string;
  weekId: string;
  questionId: string;
  language: ProgrammingLanguage;
  elapsedMs: number;
}): WithFieldValue<Attempt> {
  return {
    id: input.attemptId,
    uid: input.uid,
    weekId: input.weekId,
    questionId: input.questionId,
    elapsedMs: input.elapsedMs,
    solvedAt: null,
    failedSubmissions: 0,
    score: 0,
    scoreAt: null,
    status: "in_progress",
    language: input.language,
    lastSubmissionId: null,
    updatedAt: serverTimestamp(),
  };
}

/** Persist the cumulative time when a question closes. Repeating a close is idempotent. */
export async function saveAttemptElapsed(input: {
  uid: string;
  weekId: string;
  questionId: string;
  language: ProgrammingLanguage;
  elapsedMs: number;
}): Promise<void> {
  assertCurrentUser(input.uid);
  if (
    !Number.isSafeInteger(input.elapsedMs) ||
    input.elapsedMs < 0 ||
    input.elapsedMs > maxAttemptElapsedMs
  ) {
    throw new Error("The elapsed time is outside the supported range.");
  }

  const attemptId = deterministicAttemptId(input.uid, input.weekId, input.questionId);
  const attemptRef = doc(attemptsCollection(), attemptId);
  await withFirestoreTimeout(
    runTransaction(db, async (transaction) => {
      const snapshot = await transaction.get(attemptRef);
      if (snapshot.exists()) {
        const attempt = snapshot.data();
        assertAttemptIdentity(attempt, input);
        if (attempt.status === "abandoned") {
          throw new Error("This attempt has been closed and cannot be updated.");
        }
        if (attempt.status === "solved") return;

        transaction.update(attemptRef, {
          elapsedMs: Math.max(elapsedMsForAttempt(attempt), input.elapsedMs),
          language: input.language,
          updatedAt: serverTimestamp(),
        });
        return;
      }

      transaction.set(
        attemptRef,
        newAttemptDocument({
          attemptId,
          uid: input.uid,
          weekId: input.weekId,
          questionId: input.questionId,
          language: input.language,
          elapsedMs: input.elapsedMs,
        }),
      );
    }),
    "Saving problem time",
  );
}

function attemptSortTime(attempt: Attempt): number {
  const value = attempt.updatedAt ?? attempt.startedAt;
  return value ? firestoreDateToMillis(value) : 0;
}

export async function listMyAttempts(uid: string): Promise<Attempt[]> {
  assertCurrentUser(uid);
  const results = await getDocs(query(attemptsCollection(), where("uid", "==", uid)));
  return results.docs
    .map((snapshot) => snapshot.data())
    .sort((left, right) => attemptSortTime(right) - attemptSortTime(left));
}

export async function listMyAttemptsForSheet(uid: string, sheetId: string): Promise<Attempt[]> {
  assertCurrentUser(uid);
  const results = await getDocs(
    query(attemptsCollection(), where("uid", "==", uid), where("weekId", "==", sheetId)),
  );
  return results.docs
    .map((snapshot) => snapshot.data())
    .sort((left, right) => attemptSortTime(right) - attemptSortTime(left));
}
