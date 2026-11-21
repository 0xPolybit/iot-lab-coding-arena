import { documentId, getDocs, limit, orderBy, query, startAfter, where } from "firebase/firestore";
import type { Attempt, LeaderboardStanding } from "../types/models";
import type { QueryDocumentSnapshot } from "firebase/firestore";
import {
  canonicalQuestionKey,
  equivalentQuestionSheetIds,
  questionIdsForSheet,
} from "../data/companyQuestionPacks";
import { elapsedMsForAttempt } from "./attempts";
import { attemptsCollection, publicProfilesCollection } from "./collections";
import { listQuestionsForSheet } from "./questions";
import { rankLeaderboardAttempts } from "../features/leaderboard/ranking.js";

const attemptPageSize = 500;
const profileBatchSize = 30;

async function listAttemptsForSheets(sheetIds: string[]): Promise<Attempt[]> {
  const attempts: Attempt[] = [];
  // Firestore `in` accepts at most 30 values. Chunking sheet IDs avoids a
  // collection-wide attempt scan and keeps all reads inside visible sheet scopes.
  for (let offset = 0; offset < sheetIds.length; offset += profileBatchSize) {
    const sheetBatch = sheetIds.slice(offset, offset + profileBatchSize);
    let cursor: QueryDocumentSnapshot<Attempt> | null = null;

    while (true) {
      const sheetFilter =
        sheetBatch.length === 1
          ? where("weekId", "==", sheetBatch[0])
          : where("weekId", "in", sheetBatch);
      let attemptsQuery = query(
        attemptsCollection(),
        sheetFilter,
        orderBy(documentId(), "asc"),
        limit(attemptPageSize),
      );
      if (cursor) attemptsQuery = query(attemptsQuery, startAfter(cursor));

      const page = await getDocs(attemptsQuery);
      attempts.push(...page.docs.map((snapshot) => snapshot.data()));
      if (page.docs.length < attemptPageSize) break;
      cursor = page.docs.at(-1) ?? null;
    }
  }
  return attempts;
}

function isMissingIndexError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    String(error.code) === "failed-precondition"
  );
}

async function listAttemptsForQuestionIds(
  sheetId: string,
  questionIds: string[],
): Promise<Attempt[]> {
  const uniqueQuestionIds = [...new Set(questionIds)];
  if (uniqueQuestionIds.length === 0) return [];

  try {
    const attempts: Attempt[] = [];
    for (let offset = 0; offset < uniqueQuestionIds.length; offset += profileBatchSize) {
      const questionBatch = uniqueQuestionIds.slice(offset, offset + profileBatchSize);
      let cursor: QueryDocumentSnapshot<Attempt> | null = null;

      while (true) {
        let attemptsQuery = query(
          attemptsCollection(),
          where("weekId", "==", sheetId),
          where("questionId", "in", questionBatch),
          orderBy(documentId(), "asc"),
          limit(attemptPageSize),
        );
        if (cursor) attemptsQuery = query(attemptsQuery, startAfter(cursor));

        const page = await getDocs(attemptsQuery);
        attempts.push(...page.docs.map((snapshot) => snapshot.data()));
        if (page.docs.length < attemptPageSize) break;
        cursor = page.docs.at(-1) ?? null;
      }
    }
    return attempts;
  } catch (error) {
    if (!isMissingIndexError(error)) throw error;
    const questionIdSet = new Set(uniqueQuestionIds);
    return (await listAttemptsForSheets([sheetId])).filter((attempt) =>
      questionIdSet.has(attempt.questionId),
    );
  }
}

async function listAttemptsForLeaderboardSheets(targetSheetIds: string[]): Promise<Attempt[]> {
  const targetIds = [...new Set(targetSheetIds)];
  const targetIdSet = new Set(targetIds);
  const relatedQuestionIdsBySheet = new Map<string, Set<string>>();

  for (const targetSheetId of targetIds) {
    for (const questionId of questionIdsForSheet(targetSheetId)) {
      for (const relatedSheetId of equivalentQuestionSheetIds(targetSheetId, questionId)) {
        if (targetIdSet.has(relatedSheetId)) continue;
        const questionIds = relatedQuestionIdsBySheet.get(relatedSheetId) ?? new Set<string>();
        questionIds.add(questionId);
        relatedQuestionIdsBySheet.set(relatedSheetId, questionIds);
      }
    }
  }

  const [targetAttempts, ...relatedAttempts] = await Promise.all([
    listAttemptsForSheets(targetIds),
    ...[...relatedQuestionIdsBySheet].map(([sheetId, questionIds]) =>
      listAttemptsForQuestionIds(sheetId, [...questionIds]),
    ),
  ]);
  return [...targetAttempts, ...relatedAttempts.flat()];
}

function preferredSolvedAttempt(current: Attempt | undefined, candidate: Attempt): Attempt {
  if (!current) return candidate;
  const currentScore = Math.max(0, Math.floor(current.score ?? 0));
  const candidateScore = Math.max(0, Math.floor(candidate.score ?? 0));
  if (candidateScore !== currentScore) return candidateScore > currentScore ? candidate : current;
  return elapsedMsForAttempt(candidate) < elapsedMsForAttempt(current) ? candidate : current;
}

function addSolvedCopiesForSheets(attempts: Attempt[], targetSheetIds: string[]): Attempt[] {
  const solvedByUserAndQuestion = new Map<string, Map<string, Attempt>>();
  const solvedKeysAlreadyInTarget = new Set<string>();

  for (const attempt of attempts) {
    if (attempt.status !== "solved" || attempt.solvedAt === null) continue;
    const canonicalKey = canonicalQuestionKey(attempt.weekId, attempt.questionId);
    const solvedByQuestion = solvedByUserAndQuestion.get(attempt.uid) ?? new Map();
    solvedByQuestion.set(
      canonicalKey,
      preferredSolvedAttempt(solvedByQuestion.get(canonicalKey), attempt),
    );
    solvedByUserAndQuestion.set(attempt.uid, solvedByQuestion);
    if (targetSheetIds.includes(attempt.weekId)) {
      solvedKeysAlreadyInTarget.add(
        `${attempt.uid}\u0000${attempt.weekId}\u0000${attempt.questionId}`,
      );
    }
  }

  const copies: Attempt[] = [];
  for (const sheetId of targetSheetIds) {
    for (const questionId of questionIdsForSheet(sheetId)) {
      const canonicalKey = canonicalQuestionKey(sheetId, questionId);
      for (const [uid, solvedByQuestion] of solvedByUserAndQuestion) {
        const source = solvedByQuestion.get(canonicalKey);
        if (!source || source.weekId === sheetId) continue;
        const targetKey = `${uid}\u0000${sheetId}\u0000${questionId}`;
        if (solvedKeysAlreadyInTarget.has(targetKey)) continue;
        copies.push({
          ...source,
          id: `${uid}~${sheetId}~${questionId}`,
          weekId: sheetId,
          questionId,
        });
        solvedKeysAlreadyInTarget.add(targetKey);
      }
    }
  }

  return [...attempts, ...copies];
}

async function getPublicProfiles(uids: string[]) {
  const uniqueUids = [...new Set(uids)];
  const batches = Array.from({ length: Math.ceil(uniqueUids.length / profileBatchSize) }, (_, i) =>
    uniqueUids.slice(i * profileBatchSize, (i + 1) * profileBatchSize),
  );
  const snapshots = await Promise.all(
    batches.map((batch) =>
      getDocs(query(publicProfilesCollection(), where(documentId(), "in", batch))),
    ),
  );
  return new Map(
    snapshots.flatMap((snapshot) =>
      snapshot.docs.map((profile) => [profile.id, profile.data()] as const),
    ),
  );
}

export async function getLeaderboardEntry(
  weekId: string,
  uid: string,
  penaltyMinutes = 0,
): Promise<LeaderboardStanding | null> {
  const standings = await getLeaderboard(weekId, penaltyMinutes);
  return standings.find((entry) => entry.uid === uid) ?? null;
}

export async function getLeaderboard(
  weekId: string,
  penaltyMinutes: number,
): Promise<LeaderboardStanding[]> {
  const storedAttempts = await listAttemptsForLeaderboardSheets([weekId]);
  const hydratedAttempts = await hydrateLegacyScores(storedAttempts);
  const attempts = addSolvedCopiesForSheets(hydratedAttempts, [weekId]);
  const targetAttempts = attempts.filter((attempt) => attempt.weekId === weekId);
  const profiles = await getPublicProfiles(targetAttempts.map(({ uid }) => uid));
  return rankLeaderboardAttempts(attempts, profiles, weekId, penaltyMinutes);
}

export async function getOverallLeaderboard(sheetIds: string[]): Promise<LeaderboardStanding[]> {
  if (sheetIds.length === 0) return [];
  const targetSheetIds = [...new Set(sheetIds)];
  const targetSheetIdSet = new Set(targetSheetIds);
  const storedAttempts = await listAttemptsForLeaderboardSheets(targetSheetIds);
  const hydratedAttempts = await hydrateLegacyScores(storedAttempts);
  const attempts = addSolvedCopiesForSheets(hydratedAttempts, targetSheetIds).filter((attempt) =>
    targetSheetIdSet.has(attempt.weekId),
  );
  const targetAttempts = attempts;
  const profiles = await getPublicProfiles(targetAttempts.map(({ uid }) => uid));
  return rankLeaderboardAttempts(attempts, profiles, null, 0, (attempt) =>
    canonicalQuestionKey(attempt.weekId, attempt.questionId),
  );
}

async function hydrateLegacyScores(attempts: Attempt[]): Promise<Attempt[]> {
  const legacySheetIds = [
    ...new Set(
      attempts
        .filter((attempt) => attempt.status === "solved" && attempt.score === undefined)
        .map((attempt) => attempt.weekId),
    ),
  ];
  if (legacySheetIds.length === 0) return attempts;

  const questionsBySheet = await Promise.all(
    legacySheetIds.map(async (sheetId) => [sheetId, await listQuestionsForSheet(sheetId)] as const),
  );
  const questionPoints = new Map(
    questionsBySheet.flatMap(([sheetId, questions]) =>
      questions.map((question) => [`${sheetId}/${question.id}`, question.points] as const),
    ),
  );
  return attempts.map((attempt) =>
    attempt.status === "solved" && attempt.score === undefined
      ? {
          ...attempt,
          score: questionPoints.get(`${attempt.weekId}/${attempt.questionId}`) ?? 0,
          scoreAt: attempt.solvedAt,
        }
      : attempt,
  );
}
