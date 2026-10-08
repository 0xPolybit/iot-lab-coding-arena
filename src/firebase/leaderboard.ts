import { documentId, getDocs, limit, orderBy, query, startAfter, where } from "firebase/firestore";
import type { Attempt, LeaderboardStanding } from "../types/models";
import type { QueryDocumentSnapshot } from "firebase/firestore";
import { attemptsCollection, publicProfilesCollection } from "./collections";
import { listQuestionsForWeek } from "./questions";
import { rankLeaderboardAttempts } from "../features/leaderboard/ranking.js";

const attemptPageSize = 500;
const profileBatchSize = 30;

async function listWeekAttempts(weekId: string): Promise<Attempt[]> {
  const attempts: Attempt[] = [];
  let cursor: QueryDocumentSnapshot<Attempt> | null = null;

  while (true) {
    let attemptsQuery = query(
      attemptsCollection(),
      where("weekId", "==", weekId),
      orderBy(documentId(), "asc"),
      limit(attemptPageSize),
    );
    if (cursor) attemptsQuery = query(attemptsQuery, startAfter(cursor));

    const page = await getDocs(attemptsQuery);
    attempts.push(...page.docs.map((snapshot) => snapshot.data()));
    if (page.docs.length < attemptPageSize) return attempts;
    cursor = page.docs.at(-1) ?? null;
  }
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
  const hasLegacySolvedAttempts = storedAttempts.some(
    (attempt) => attempt.status === "solved" && attempt.score === undefined,
  );
  const [profiles, legacyQuestions] = await Promise.all([
    getPublicProfiles(storedAttempts.map(({ uid }) => uid)),
    hasLegacySolvedAttempts ? listQuestionsForWeek(weekId) : Promise.resolve([]),
  ]);
  const questionPoints = new Map(legacyQuestions.map((question) => [question.id, question.points]));
  const attempts = storedAttempts.map((attempt) =>
    attempt.status === "solved" && attempt.score === undefined
      ? {
          ...attempt,
          score: questionPoints.get(attempt.questionId) ?? 0,
          scoreAt: attempt.solvedAt,
        }
      : attempt,
  );
  return rankLeaderboardAttempts(attempts, profiles, weekId, penaltyMinutes);
}
