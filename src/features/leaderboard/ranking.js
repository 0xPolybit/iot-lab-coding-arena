import { selectFeaturedSheet } from "../questions/sheetSelection.js";

/** @param {import("../../types/models").FirestoreDate} value */
function toMillis(value) {
  return value instanceof Date ? value.getTime() : value.toMillis();
}

/** @param {import("../../types/models").Attempt} attempt */
export function accumulatedElapsedMs(attempt) {
  if (typeof attempt.elapsedMs === "number" && Number.isFinite(attempt.elapsedMs)) {
    return Math.max(0, attempt.elapsedMs);
  }
  const scoredAt = attempt.scoreAt ?? (attempt.status === "solved" ? attempt.solvedAt : null);
  return attempt.startedAt && scoredAt
    ? Math.max(0, toMillis(scoredAt) - toMillis(attempt.startedAt))
    : 0;
}

/**
 * Derive standings from the per-question attempts. Attempts are client-reported
 * local-judge results; this function is a display calculation, not verification.
 *
 * @param {import("../../types/models").Attempt[]} attempts
 * @param {Map<string, import("../../types/models").PublicProfile>} profiles
 * @param {string | null} weekId Sheet ID to scope standings to, or null for all sheets.
 * @param {number} penaltyMinutes Legacy parameter retained for callers; score ranking uses elapsed time only.
 * @param {(attempt: import("../../types/models").Attempt) => string} [sharedElapsedKey]
 *   Optional key that makes interconnected questions across sheets count once: for score, solved
 *   count and elapsed time in overall standings.
 * @returns {import("../../types/models").LeaderboardStanding[]}
 */
export function rankLeaderboardAttempts(
  attempts,
  profiles,
  weekId,
  penaltyMinutes,
  sharedElapsedKey,
) {
  void penaltyMinutes;
  const attemptsByUser = selectLeaderboardQuestionAttempts(attempts, weekId, sharedElapsedKey);
  const standings = [...attemptsByUser].map(([uid, questions]) => {
    const profile = profiles.get(uid);
    const solvedAttempts = [...questions.values()].filter(
      (attempt) => attempt.status === "solved" && attempt.solvedAt !== null,
    );
    let score = 0;
    const elapsedByQuestion = new Map();

    for (const [questionKey, attempt] of questions) {
      score += Math.max(0, Math.floor(attempt.score ?? 0));
      const elapsedKey = sharedElapsedKey ? sharedElapsedKey(attempt) : questionKey;
      const elapsedMs = accumulatedElapsedMs(attempt);
      const previousElapsedMs = elapsedByQuestion.get(elapsedKey);
      if (previousElapsedMs === undefined || elapsedMs < previousElapsedMs) {
        elapsedByQuestion.set(elapsedKey, elapsedMs);
      }
    }
    const totalElapsedMs = [...elapsedByQuestion.values()].reduce(
      (total, elapsedMs) => total + elapsedMs,
      0,
    );

    return {
      uid,
      weekId: weekId ?? "all",
      displayName: profile?.displayName || "KIIT student",
      photoURL: profile?.photoURL ?? null,
      role: profile?.role ?? null,
      score,
      solvedCount: solvedAttempts.length,
      totalElapsedMs,
    };
  });

  standings.sort((a, b) => {
    if (a.score !== b.score) return b.score - a.score;
    if (a.totalElapsedMs !== b.totalElapsedMs) return a.totalElapsedMs - b.totalElapsedMs;
    const byName = a.displayName.localeCompare(b.displayName, "en", { sensitivity: "base" });
    return byName || a.uid.localeCompare(b.uid);
  });

  return standings.map((entry, index) => ({ ...entry, rank: index + 1 }));
}

/** Select the same best attempt per user/question that the standings calculation uses. */
export function selectLeaderboardQuestionAttempts(attempts, weekId, sharedQuestionKey) {
  /** @type {Map<string, Map<string, import("../../types/models").Attempt>>} */
  const attemptsByUser = new Map();

  for (const attempt of attempts) {
    if (
      (weekId && weekId !== "all" && attempt.weekId !== weekId) ||
      !attempt.uid ||
      !attempt.questionId
    )
      continue;
    let questions = attemptsByUser.get(attempt.uid);
    if (!questions) {
      questions = new Map();
      attemptsByUser.set(attempt.uid, questions);
    }

    const questionKey =
      weekId === null || weekId === "all"
        ? sharedQuestionKey
          ? sharedQuestionKey(attempt)
          : `${attempt.weekId}/${attempt.questionId}`
        : attempt.questionId;
    const current = questions.get(questionKey);
    const attemptIsSolved = attempt.status === "solved" && attempt.solvedAt !== null;
    const currentIsSolved = current?.status === "solved" && current.solvedAt !== null;
    const attemptScore = Math.max(0, Math.floor(attempt.score ?? 0));
    const currentScore = Math.max(0, Math.floor(current?.score ?? 0));
    const attemptScoredAt = attempt.scoreAt ?? (attemptIsSolved ? attempt.solvedAt : null);
    const currentScoredAt = current?.scoreAt ?? (currentIsSolved ? current.solvedAt : null);
    const attemptElapsed =
      attempt.elapsedMs !== undefined
        ? accumulatedElapsedMs(attempt)
        : attemptScoredAt && attempt.startedAt
          ? Math.max(0, toMillis(attemptScoredAt) - toMillis(attempt.startedAt))
          : Number.POSITIVE_INFINITY;
    const currentElapsed =
      current?.elapsedMs !== undefined
        ? accumulatedElapsedMs(current)
        : currentScoredAt && current?.startedAt
          ? Math.max(0, toMillis(currentScoredAt) - toMillis(current.startedAt))
          : Number.POSITIVE_INFINITY;
    if (
      !current ||
      attemptScore > currentScore ||
      (attemptScore === currentScore && attemptElapsed < currentElapsed) ||
      (attemptScore === currentScore &&
        attemptElapsed === currentElapsed &&
        attemptIsSolved &&
        !currentIsSolved)
    ) {
      questions.set(questionKey, attempt);
    }
  }
  return attemptsByUser;
}

/**
 * @param {import("../../types/models").CompanySheet[]} sheets
 * @param {string} requestedWeekId
 */
export function selectLeaderboardWeek(sheets, requestedWeekId) {
  return sheets.find((sheet) => sheet.id === requestedWeekId) ?? selectFeaturedSheet(sheets);
}

/**
 * @param {import("../../types/models").LeaderboardStanding[]} standings
 * @param {"all" | "member" | "guest"} roleFilter
 */
export function filterLeaderboardStandings(standings, roleFilter) {
  if (roleFilter === "all") return standings;
  return standings.filter((entry) => entry.role === roleFilter);
}
