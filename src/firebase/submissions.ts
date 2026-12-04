import {
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from "firebase/firestore";
import type {
  Attempt,
  JudgeSubmissionStatus,
  ProgrammingLanguage,
  Submission,
} from "../types/models";
import { elapsedMsForAttempt, maxAttemptElapsedMs } from "./attempts";
import {
  acceptedSolutionDocument,
  attemptDocument,
  submissionDocument,
  submissionsCollection,
} from "./collections";
import { auth, db } from "./client";
import { maxAcceptedSolutionSourceBytes } from "./acceptedSolutions";
import { getActivityDateRange } from "../lib/activityDateRange";
import { mergeSubmissionRanges } from "../lib/submissionHistory";

export interface LocalSubmissionInput {
  uid: string;
  attemptId: string;
  questionId: string;
  weekId: string;
  language: ProgrammingLanguage;
  sourceCode: string;
  status: JudgeSubmissionStatus;
  runtimeMs: number;
  elapsedMs: number;
  score: number;
  failedTests: number;
  passedTests: number;
  totalTests: number;
}

/**
 * Appends an immutable local-judge result and advances its attempt in one
 * Firestore transaction. The client result remains user-reported data.
 */
export async function recordLocalSubmission(input: LocalSubmissionInput): Promise<string> {
  if (auth.currentUser?.uid !== input.uid) {
    throw new Error("You can only save a submission for your own account.");
  }
  if (
    input.totalTests < 1 ||
    !Number.isSafeInteger(input.elapsedMs) ||
    input.elapsedMs < 0 ||
    input.elapsedMs > maxAttemptElapsedMs ||
    !Number.isInteger(input.score) ||
    input.score < 0 ||
    input.failedTests < 0 ||
    input.passedTests < 0 ||
    (input.status === "COMPILE_ERROR"
      ? input.failedTests !== 0 || input.passedTests !== 0 || input.score !== 0
      : input.failedTests + input.passedTests !== input.totalTests) ||
    (input.status === "ACCEPTED" &&
      (input.failedTests !== 0 || input.passedTests !== input.totalTests)) ||
    (input.status !== "ACCEPTED" && input.status !== "COMPILE_ERROR" && input.failedTests === 0)
  ) {
    throw new Error("The local judge returned invalid test totals.");
  }
  if (
    input.status === "ACCEPTED" &&
    new TextEncoder().encode(input.sourceCode).byteLength > maxAcceptedSolutionSourceBytes
  ) {
    throw new Error("The accepted solution is too large to save to your account.");
  }

  const attemptRef = attemptDocument(input.attemptId);
  const submissionRef = doc(submissionsCollection());
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(attemptRef);
    const attempt: Attempt = snapshot.exists()
      ? snapshot.data()
      : {
          id: input.attemptId,
          uid: input.uid,
          weekId: input.weekId,
          questionId: input.questionId,
          elapsedMs: 0,
          solvedAt: null,
          failedSubmissions: 0,
          score: 0,
          scoreAt: null,
          status: "in_progress",
          language: input.language,
          lastSubmissionId: null,
        };
    if (
      attempt.uid !== input.uid ||
      attempt.weekId !== input.weekId ||
      attempt.questionId !== input.questionId
    ) {
      throw new Error("This submission does not match the active attempt.");
    }
    if (attempt.status === "abandoned") {
      throw new Error("This attempt has been closed and cannot accept submissions.");
    }
    if (attempt.status === "solved" && input.status !== "ACCEPTED") {
      throw new Error("A solved attempt cannot add failed submissions.");
    }

    const accepted = input.status === "ACCEPTED";
    const currentScore = attempt.score ?? 0;
    const scoreAt =
      input.score > currentScore || (accepted && !attempt.scoreAt)
        ? serverTimestamp()
        : (attempt.scoreAt ?? null);
    const solvedAt = accepted ? (attempt.solvedAt ?? serverTimestamp()) : attempt.solvedAt;
    const nextStatus: Attempt["status"] =
      attempt.status === "solved" || accepted ? "solved" : "in_progress";
    const elapsedMs = Math.max(
      elapsedMsForAttempt(snapshot.exists() ? attempt : null),
      input.elapsedMs,
    );

    transaction.set(submissionRef, {
      id: submissionRef.id,
      attemptId: input.attemptId,
      uid: input.uid,
      weekId: input.weekId,
      questionId: input.questionId,
      language: input.language,
      status: input.status,
      runtimeMs: Math.max(0, Math.floor(input.runtimeMs)),
      elapsedMs,
      score: input.score,
      failedTests: input.failedTests,
      passedTests: input.passedTests,
      totalTests: input.totalTests,
      submittedAt: serverTimestamp(),
    });
    if (accepted) {
      transaction.set(acceptedSolutionDocument(input.uid, submissionRef.id), {
        submissionId: submissionRef.id,
        attemptId: input.attemptId,
        uid: input.uid,
        weekId: input.weekId,
        questionId: input.questionId,
        language: input.language,
        status: "ACCEPTED",
        sourceCode: input.sourceCode,
        runtimeMs: Math.max(0, Math.floor(input.runtimeMs)),
        score: input.score,
        passedTests: input.passedTests,
        totalTests: input.totalTests,
        submittedAt: serverTimestamp(),
      });
    }
    const nextAttempt = {
      elapsedMs,
      updatedAt: serverTimestamp(),
      status: nextStatus,
      solvedAt,
      failedSubmissions: attempt.failedSubmissions + (accepted ? 0 : 1),
      score: Math.max(currentScore, input.score),
      scoreAt,
      language: input.language,
      lastSubmissionId: submissionRef.id,
    };
    if (snapshot.exists()) transaction.update(attemptRef, nextAttempt);
    else {
      transaction.set(attemptRef, {
        ...attempt,
        ...nextAttempt,
      });
    }
  });

  return submissionRef.id;
}

export async function listMySubmissions(uid: string): Promise<Submission[]> {
  if (auth.currentUser?.uid !== uid) {
    throw new Error("You can only view submissions for your own account.");
  }

  const { start, endExclusive } = getActivityDateRange();
  const collection = submissionsCollection();
  const [submittedAtResults, legacyCreatedAtResults] = await Promise.all([
    getDocs(
      query(
        collection,
        where("uid", "==", uid),
        where("submittedAt", ">=", start),
        where("submittedAt", "<", endExclusive),
        orderBy("submittedAt", "desc"),
      ),
    ),
    getDocs(
      query(
        collection,
        where("uid", "==", uid),
        where("createdAt", ">=", start),
        where("createdAt", "<", endExclusive),
        orderBy("createdAt", "desc"),
      ),
    ),
  ]);
  return mergeSubmissionRanges(
    submittedAtResults.docs.map((snapshot) => snapshot.data()),
    legacyCreatedAtResults.docs.map((snapshot) => snapshot.data()),
  );
}

export async function getSubmission(submissionId: string): Promise<Submission | null> {
  const snapshot = await getDoc(submissionDocument(submissionId));
  return snapshot.exists() ? snapshot.data() : null;
}
