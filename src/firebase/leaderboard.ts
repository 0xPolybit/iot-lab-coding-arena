import {
  documentId,
  getDoc,
  getDocs,
  getDocsFromServer,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  where,
  writeBatch,
} from "firebase/firestore";
import type { QueryDocumentSnapshot } from "firebase/firestore";
import type {
  Attempt,
  LeaderboardQuestionStat,
  LeaderboardSnapshotEntry,
  LeaderboardSnapshotMetadata,
  LeaderboardSnapshotResult,
  PublicProfile,
  UserRole,
} from "../types/models";
import {
  canonicalQuestionKey,
  companyQuestionPacks,
  equivalentQuestionSheetIds,
  questionIdsForSheet,
} from "../data/companyQuestionPacks";
import { elapsedMsForAttempt, maxAttemptElapsedMs } from "./attempts";
import {
  attemptsCollection,
  leaderboardSnapshotDocument,
  leaderboardSnapshotEntriesCollection,
  leaderboardSnapshotEntryDocument,
  publicProfilesCollection,
} from "./collections";
import { listCompanySheets } from "./questions";
import {
  rankLeaderboardAttempts,
  selectLeaderboardQuestionAttempts,
  accumulatedElapsedMs,
} from "../features/leaderboard/ranking.js";
import { filterAttemptsToCatalog } from "../features/leaderboard/catalogFilter.js";

const attemptPageSize = 500;
const profileBatchSize = 30;
export const maxLeaderboardSnapshotParticipants = 1_000;
export const maxLeaderboardSnapshotSheets = 100;
export const maxLeaderboardSnapshotQuestionsPerParticipant = 1_000;
const maxSnapshotEntryBytes = 500_000;

function assertSnapshotUpdatedAt(value: unknown): value is Date | { toMillis: () => number } {
  return (
    value instanceof Date ||
    (typeof value === "object" &&
      value !== null &&
      "toMillis" in value &&
      typeof value.toMillis === "function")
  );
}

function isUserRole(value: unknown): value is UserRole {
  return value === "guest" || value === "member" || value === "admin";
}

function isLeaderboardSnapshotMetadata(value: unknown): value is LeaderboardSnapshotMetadata {
  if (typeof value !== "object" || value === null) return false;
  const metadata = value as Record<string, unknown>;
  return (
    Object.keys(metadata).length === 7 &&
    metadata.id === "overall" &&
    metadata.scopeId === "overall" &&
    metadata.schemaVersion === 1 &&
    typeof metadata.generation === "string" &&
    /^[a-z0-9-]{1,80}$/.test(metadata.generation) &&
    Number.isSafeInteger(metadata.participantCount) &&
    (metadata.participantCount as number) >= 0 &&
    (metadata.participantCount as number) <= maxLeaderboardSnapshotParticipants &&
    Array.isArray(metadata.sheetIds) &&
    metadata.sheetIds.length <= maxLeaderboardSnapshotSheets &&
    metadata.sheetIds.every(
      (sheetId) => typeof sheetId === "string" && /^company-[a-z0-9-]{1,72}$/.test(sheetId),
    ) &&
    new Set(metadata.sheetIds).size === metadata.sheetIds.length &&
    assertSnapshotUpdatedAt(metadata.updatedAt)
  );
}

function isQuestionStat(value: unknown, sheetIds: Set<string>): value is LeaderboardQuestionStat {
  if (typeof value !== "object" || value === null) return false;
  const stat = value as Record<string, unknown>;
  return (
    Object.keys(stat).length === 6 &&
    typeof stat.sheetId === "string" &&
    sheetIds.has(stat.sheetId) &&
    typeof stat.questionId === "string" &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(stat.questionId) &&
    questionIdsForSheet(stat.sheetId).includes(stat.questionId) &&
    typeof stat.canonicalKey === "string" &&
    stat.canonicalKey.length <= 160 &&
    stat.canonicalKey === canonicalQuestionKey(stat.sheetId, stat.questionId) &&
    Number.isSafeInteger(stat.score) &&
    (stat.score as number) >= 0 &&
    (stat.score as number) <= 50 &&
    Number.isSafeInteger(stat.elapsedMs) &&
    (stat.elapsedMs as number) >= 0 &&
    (stat.elapsedMs as number) <= maxAttemptElapsedMs &&
    typeof stat.solved === "boolean"
  );
}

function isLeaderboardSnapshotEntry(
  value: unknown,
  uid: string,
  sheetIds: Set<string>,
): value is LeaderboardSnapshotEntry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Record<string, unknown>;
  if (
    Object.keys(entry).length !== 7 ||
    entry.uid !== uid ||
    typeof entry.displayName !== "string" ||
    entry.displayName.length < 1 ||
    entry.displayName.length > 120 ||
    !(
      entry.photoURL === null ||
      (typeof entry.photoURL === "string" &&
        entry.photoURL.length <= 2048 &&
        entry.photoURL.startsWith("https://"))
    ) ||
    !(entry.role === null || isUserRole(entry.role)) ||
    !Array.isArray(entry.questionStats) ||
    entry.questionStats.length > maxLeaderboardSnapshotQuestionsPerParticipant ||
    typeof entry.sheetRanks !== "object" ||
    entry.sheetRanks === null ||
    Array.isArray(entry.sheetRanks) ||
    !assertSnapshotUpdatedAt(entry.updatedAt)
  ) {
    return false;
  }
  const questionStats = entry.questionStats as unknown[];
  if (
    !questionStats.every((stat) => isQuestionStat(stat, sheetIds)) ||
    new Set(
      questionStats.map((stat) => {
        const questionStat = stat as LeaderboardQuestionStat;
        return `${questionStat.sheetId}/${questionStat.questionId}`;
      }),
    ).size !== questionStats.length
  ) {
    return false;
  }
  const sheetRanks = entry.sheetRanks as Record<string, unknown>;
  if (
    Object.keys(sheetRanks).length > maxLeaderboardSnapshotSheets ||
    Object.entries(sheetRanks).some(
      ([sheetId, rank]) =>
        !sheetIds.has(sheetId) ||
        !Number.isSafeInteger(rank) ||
        (rank as number) < 1 ||
        (rank as number) > maxLeaderboardSnapshotParticipants,
    )
  ) {
    return false;
  }
  return new TextEncoder().encode(JSON.stringify(value)).byteLength <= maxSnapshotEntryBytes;
}

class InvalidLeaderboardSnapshot extends Error {}

function requireSnapshotMetadata(value: unknown): LeaderboardSnapshotMetadata {
  if (!isLeaderboardSnapshotMetadata(value)) {
    throw new InvalidLeaderboardSnapshot(
      "The published leaderboard snapshot has an invalid format. Ask an admin to republish it.",
    );
  }
  return value;
}

/** Sheets added since the last publish have no standings yet, so only a full miss is an error. */
function assertSnapshotCoversSheets(
  metadata: LeaderboardSnapshotMetadata,
  sheetIds: string[],
): void {
  const included = new Set(metadata.sheetIds);
  if (!sheetIds.some((sheetId) => included.has(sheetId))) {
    throw new InvalidLeaderboardSnapshot(
      "The leaderboard snapshot is missing a selected company sheet. Ask an admin to republish it.",
    );
  }
}

async function readLeaderboardSnapshotMetadata(): Promise<LeaderboardSnapshotMetadata | null> {
  const snapshot = await getDoc(leaderboardSnapshotDocument());
  return snapshot.exists() ? requireSnapshotMetadata(snapshot.data()) : null;
}

export function canUseLeaderboardBootstrap(error: unknown): boolean {
  return (
    error instanceof InvalidLeaderboardSnapshot ||
    (typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "permission-denied")
  );
}

async function listSnapshotEntries(
  metadata: LeaderboardSnapshotMetadata,
): Promise<LeaderboardSnapshotEntry[]> {
  if (metadata.participantCount === 0) return [];
  const result = await getDocs(
    query(
      leaderboardSnapshotEntriesCollection(metadata.generation),
      orderBy(documentId(), "asc"),
      limit(maxLeaderboardSnapshotParticipants),
    ),
  );
  if (result.size !== metadata.participantCount) {
    throw new InvalidLeaderboardSnapshot(
      "The published leaderboard snapshot is incomplete. Ask an admin to republish it.",
    );
  }
  const sheetIds = new Set(metadata.sheetIds);
  return result.docs.map((snapshot) => {
    const entry = snapshot.data();
    if (!isLeaderboardSnapshotEntry(entry, snapshot.id, sheetIds)) {
      throw new InvalidLeaderboardSnapshot(
        "A published leaderboard entry has an invalid format. Ask an admin to republish it.",
      );
    }
    return entry;
  });
}

function attemptsFromSnapshot(
  entries: LeaderboardSnapshotEntry[],
  sheetIds: Set<string>,
): Attempt[] {
  const attempts: Attempt[] = [];
  for (const entry of entries) {
    for (const stat of entry.questionStats) {
      if (!sheetIds.has(stat.sheetId)) continue;
      const solvedAt = stat.solved ? new Date(1) : null;
      attempts.push({
        uid: entry.uid,
        id: `${entry.uid}~${stat.sheetId}~${stat.questionId}`,
        weekId: stat.sheetId,
        questionId: stat.questionId,
        elapsedMs: stat.elapsedMs,
        solvedAt,
        failedSubmissions: 0,
        score: stat.score,
        scoreAt: solvedAt,
        status: stat.solved ? "solved" : "in_progress",
        language: "python",
      });
    }
  }
  return attempts;
}

function profilesFromSnapshot(entries: LeaderboardSnapshotEntry[]): Map<string, PublicProfile> {
  return new Map(
    entries.map((entry) => [
      entry.uid,
      {
        uid: entry.uid,
        displayName: entry.displayName,
        photoURL: entry.photoURL,
        role: entry.role ?? "guest",
        updatedAt: entry.updatedAt,
      },
    ]),
  );
}

/** Read a shared compact snapshot and rank the requested subset on-device. */
export async function getLeaderboardSnapshot(
  sheetIds: string[],
): Promise<LeaderboardSnapshotResult> {
  const targetSheetIds = [...new Set(sheetIds)];
  if (targetSheetIds.length === 0) return { standings: [], updatedAt: null, available: true };
  const metadata = await readLeaderboardSnapshotMetadata();
  if (!metadata) return { standings: [], updatedAt: null, available: false };
  assertSnapshotCoversSheets(metadata, targetSheetIds);
  const entries = await listSnapshotEntries(metadata);
  const selectedSheets = new Set(targetSheetIds);
  const attempts = attemptsFromSnapshot(entries, selectedSheets);
  const profiles = profilesFromSnapshot(entries);
  const standings = rankLeaderboardAttempts(attempts, profiles, null, 0, (attempt) =>
    canonicalQuestionKey(attempt.weekId, attempt.questionId),
  );
  return { standings, updatedAt: metadata.updatedAt, available: true };
}

/** Bootstrap from bounded queries while no shared snapshot is available. */
export async function loadLeaderboardBootstrap(sheetIds: string[]) {
  if (sheetIds.length === 0) return { attempts: [], profiles: new Map<string, PublicProfile>() };
  // Firestore `in` accepts at most 30 values.
  const sheetBatches = Array.from(
    { length: Math.ceil(sheetIds.length / profileBatchSize) },
    (_, i) => sheetIds.slice(i * profileBatchSize, (i + 1) * profileBatchSize),
  );
  const results = await Promise.all(
    sheetBatches.map((sheetBatch) =>
      getDocsFromServer(
        query(
          attemptsCollection(),
          where("weekId", "in", sheetBatch),
          orderBy(documentId(), "asc"),
          limit(attemptPageSize),
        ),
      ),
    ),
  );
  // A full page may be incomplete. Never calculate ranks from a partial population.
  if (results.some((result) => result.size >= attemptPageSize)) {
    throw new Error(
      "Ask an administrator to publish standings for this catalog from the Admin page.",
    );
  }
  const stored = results.flatMap((result) => result.docs.map((snapshot) => snapshot.data()));
  const current = normalizeCatalogAttempts(stored);
  const attempts = addSolvedCopiesForSheets(current, sheetIds);
  return { attempts, profiles: await getPublicProfiles(attempts.map(({ uid }) => uid)) };
}

export function rankLeaderboardBootstrap(
  data: Awaited<ReturnType<typeof loadLeaderboardBootstrap>>,
  sheetIds: string[],
) {
  const selected = new Set(sheetIds);
  return rankLeaderboardAttempts(
    data.attempts.filter((attempt) => selected.has(attempt.weekId)),
    data.profiles,
    null,
    0,
    (attempt) => canonicalQuestionKey(attempt.weekId, attempt.questionId),
  );
}

/** Read only the signed-in student's precomputed rank for one sheet. */
export async function getMyLeaderboardRank(uid: string, sheetId: string): Promise<number | null> {
  const metadata = await readLeaderboardSnapshotMetadata();
  if (!metadata) return null;
  assertSnapshotCoversSheets(metadata, [sheetId]);
  const snapshot = await getDoc(leaderboardSnapshotEntryDocument(metadata.generation, uid));
  if (!snapshot.exists()) return null;
  const entry = snapshot.data();
  if (!isLeaderboardSnapshotEntry(entry, uid, new Set(metadata.sheetIds))) {
    throw new Error(
      "Your published leaderboard entry has an invalid format. Ask an admin to republish it.",
    );
  }
  return entry.sheetRanks[sheetId] ?? null;
}

async function listAttemptsForSheets(sheetIds: string[]): Promise<Attempt[]> {
  const attempts: Attempt[] = [];
  // Firestore `in` accepts at most 30 values. Chunking sheet IDs avoids a
  // collection-wide attempt scan and keeps the admin publish within visible sheet scopes.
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

export async function listAttemptsForLeaderboardSheets(
  targetSheetIds: string[],
): Promise<Attempt[]> {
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

export async function getPublicProfiles(uids: string[]): Promise<Map<string, PublicProfile>> {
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

function validateSnapshotQuestionStats(
  stats: LeaderboardQuestionStat[],
  sheetIds: Set<string>,
): void {
  if (stats.length > maxLeaderboardSnapshotQuestionsPerParticipant) {
    throw new Error(
      `A participant has more than ${maxLeaderboardSnapshotQuestionsPerParticipant} active question records; no snapshot was published.`,
    );
  }
  if (!stats.every((stat) => isQuestionStat(stat, sheetIds))) {
    throw new Error(
      "A question record is outside the validated snapshot format; no snapshot was published.",
    );
  }
}

/**
 * Admin-triggered, Spark-compatible publisher. Writes a fresh immutable generation first,
 * then switches the single metadata pointer only after every bounded entry is ready.
 */
export async function publishLeaderboardSnapshot(): Promise<LeaderboardSnapshotMetadata> {
  const sheetIds = [...new Set((await listCompanySheets()).map((sheet) => sheet.id))];
  if (sheetIds.length === 0 || sheetIds.length > maxLeaderboardSnapshotSheets) {
    throw new Error(
      `The active company catalog must contain 1–${maxLeaderboardSnapshotSheets} sheets to publish standings.`,
    );
  }
  const sheetIdSet = new Set(sheetIds);
  const storedAttempts = await listAttemptsForLeaderboardSheets(sheetIds);
  const currentCatalogAttempts = normalizeCatalogAttempts(storedAttempts);
  const attempts = addSolvedCopiesForSheets(currentCatalogAttempts, sheetIds).filter((attempt) =>
    sheetIdSet.has(attempt.weekId),
  );
  const participants = new Set(attempts.map((attempt) => attempt.uid));
  if (participants.size > maxLeaderboardSnapshotParticipants) {
    throw new Error(
      `There are more than ${maxLeaderboardSnapshotParticipants} participants; no leaderboard snapshot was published.`,
    );
  }
  const profiles = await getPublicProfiles([...participants]);
  const questionStatsByUid = new Map<string, LeaderboardQuestionStat[]>();
  for (const sheetId of sheetIds) {
    const selectedAttempts = selectLeaderboardQuestionAttempts(attempts, sheetId);
    for (const [uid, questions] of selectedAttempts) {
      const stats = questionStatsByUid.get(uid) ?? [];
      for (const attempt of questions.values()) {
        stats.push({
          sheetId,
          questionId: attempt.questionId,
          canonicalKey: canonicalQuestionKey(sheetId, attempt.questionId),
          score: Math.max(0, Math.floor(attempt.score ?? 0)),
          elapsedMs: accumulatedElapsedMs(attempt),
          solved: attempt.status === "solved" && attempt.solvedAt !== null,
        });
      }
      questionStatsByUid.set(uid, stats);
    }
  }

  const rankBySheetAndUid = new Map<string, Map<string, number>>();
  for (const sheetId of sheetIds) {
    const ranks = new Map(
      rankLeaderboardAttempts(attempts, profiles, sheetId, 0).map(({ uid, rank }) => [uid, rank]),
    );
    rankBySheetAndUid.set(sheetId, ranks);
  }

  const generation = `${Date.now().toString(36)}-${crypto.randomUUID()}`;
  const entries = [...questionStatsByUid].map(([uid, questionStats]) => {
    validateSnapshotQuestionStats(questionStats, sheetIdSet);
    const profile = profiles.get(uid);
    const sheetRanks = Object.fromEntries(
      sheetIds.flatMap((sheetId) => {
        const rank = rankBySheetAndUid.get(sheetId)?.get(uid);
        return rank === undefined ? [] : [[sheetId, rank]];
      }),
    );
    const entry: LeaderboardSnapshotEntry = {
      uid,
      displayName: profile?.displayName || "KIIT student",
      photoURL: profile?.photoURL ?? null,
      role: profile?.role ?? null,
      questionStats,
      sheetRanks,
      updatedAt: new Date(),
    };
    if (!isLeaderboardSnapshotEntry(entry, uid, sheetIdSet)) {
      throw new Error(
        "A participant entry exceeds the validated leaderboard snapshot shape; no snapshot was published.",
      );
    }
    return entry;
  });

  const batchSize = 450;
  for (let offset = 0; offset < entries.length; offset += batchSize) {
    const batch = writeBatch(leaderboardSnapshotDocument().firestore);
    for (const entry of entries.slice(offset, offset + batchSize)) {
      batch.set(leaderboardSnapshotEntryDocument(generation, entry.uid), {
        ...entry,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  }

  const metadata = {
    id: "overall" as const,
    scopeId: "overall" as const,
    schemaVersion: 1 as const,
    generation,
    participantCount: entries.length,
    sheetIds,
    updatedAt: serverTimestamp(),
  };
  await setDoc(leaderboardSnapshotDocument(), metadata);
  return { ...metadata, updatedAt: new Date() };
}

export function normalizeCatalogAttempts(attempts: Attempt[]): Attempt[] {
  const questionPoints = new Map(
    companyQuestionPacks.flatMap(({ id, questions }) =>
      questions.map((question) => [`${id}/${question.id}`, question.points] as const),
    ),
  );
  return filterAttemptsToCatalog(attempts, companyQuestionPacks).map((attempt) => {
    const points = questionPoints.get(`${attempt.weekId}/${attempt.questionId}`) ?? 0;
    if (attempt.status === "solved" && attempt.score === undefined) {
      return { ...attempt, score: points, scoreAt: attempt.solvedAt };
    }
    if (attempt.score !== undefined && attempt.score > points) {
      return { ...attempt, score: points };
    }
    return attempt;
  });
}
