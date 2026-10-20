import { documentId, getDocs, limit, orderBy, query, startAfter, where } from "firebase/firestore";
import type { Attempt, LeaderboardStanding } from "../types/models";
import type { QueryDocumentSnapshot } from "firebase/firestore";
import { attemptsCollection, publicProfilesCollection } from "./collections";
import { listQuestionsForSheet } from "./questions";
import { rankLeaderboardAttempts } from "../features/leaderboard/ranking.js";

const attemptPageSize = 500;
const profileBatchSize = 30;

async function listWeekAttempts(weekId: string): Promise<Attempt[]> {
  return listAttemptsForSheets([weekId]);
}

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
  const storedAttempts = await listWeekAttempts(weekId);
  const attempts = await hydrateLegacyScores(storedAttempts);
  const profiles = await getPublicProfiles(storedAttempts.map(({ uid }) => uid));
  return rankLeaderboardAttempts(attempts, profiles, weekId, penaltyMinutes);
}

export async function getOverallLeaderboard(sheetIds: string[]): Promise<LeaderboardStanding[]> {
  if (sheetIds.length === 0) return [];
  const storedAttempts = await listAttemptsForSheets([...new Set(sheetIds)]);
  const [attempts, profiles] = await Promise.all([
    hydrateLegacyScores(storedAttempts),
    getPublicProfiles(storedAttempts.map(({ uid }) => uid)),
  ]);
  return rankLeaderboardAttempts(attempts, profiles, null, 0);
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
