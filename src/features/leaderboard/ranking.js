import { selectFeaturedWeek } from "../questions/weekSelection.js";

/** @param {import("../../types/models").FirestoreDate} value */
function toMillis(value) {
  return value instanceof Date ? value.getTime() : value.toMillis();
}

/**
 * Derive standings from the per-question attempts. Attempts are client-reported
 * local-judge results; this function is a display calculation, not verification.
 *
 * @param {import("../../types/models").Attempt[]} attempts
 * @param {Map<string, import("../../types/models").PublicProfile>} profiles
 * @param {string} weekId
 * @param {number} penaltyMinutes Legacy parameter retained for callers; score ranking uses elapsed time only.
 * @returns {import("../../types/models").LeaderboardStanding[]}
 */
export function rankLeaderboardAttempts(attempts, profiles, weekId, penaltyMinutes) {
  void penaltyMinutes;
  /** @type {Map<string, Map<string, import("../../types/models").Attempt>>} */
  const attemptsByUser = new Map();

  for (const attempt of attempts) {
    if (attempt.weekId !== weekId || !attempt.uid || !attempt.questionId) continue;
    let questions = attemptsByUser.get(attempt.uid);
    if (!questions) {
      questions = new Map();
      attemptsByUser.set(attempt.uid, questions);
    }

    const current = questions.get(attempt.questionId);
    const attemptIsSolved = attempt.status === "solved" && attempt.solvedAt !== null;
    const currentIsSolved = current?.status === "solved" && current.solvedAt !== null;
    const attemptScore = Math.max(0, Math.floor(attempt.score ?? 0));
    const currentScore = Math.max(0, Math.floor(current?.score ?? 0));
    const attemptScoredAt = attempt.scoreAt ?? (attemptIsSolved ? attempt.solvedAt : null);
    const currentScoredAt = current?.scoreAt ?? (currentIsSolved ? current.solvedAt : null);
    const attemptElapsed = attemptScoredAt
      ? Math.max(0, toMillis(attemptScoredAt) - toMillis(attempt.startedAt))
      : Number.POSITIVE_INFINITY;
    const currentElapsed = currentScoredAt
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
      questions.set(attempt.questionId, attempt);
    }
  }

  const standings = [...attemptsByUser].map(([uid, questions]) => {
    const profile = profiles.get(uid);
    const solvedAttempts = [...questions.values()].filter(
      (attempt) => attempt.status === "solved" && attempt.solvedAt !== null,
    );
    let score = 0;
    let totalElapsedMs = 0;

    for (const attempt of questions.values()) {
      const startedAtMs = toMillis(attempt.startedAt);
      score += Math.max(0, Math.floor(attempt.score ?? 0));
      const scoringTime =
        attempt.scoreAt ?? (attempt.status === "solved" ? attempt.solvedAt : null);
      if (scoringTime) totalElapsedMs += Math.max(0, toMillis(scoringTime) - startedAtMs);
    }

    return {
      uid,
      weekId,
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

/**
 * @param {import("../../types/models").Week[]} weeks
 * @param {string} requestedWeekId
 * @param {Date} now
 */
export function selectLeaderboardWeek(weeks, requestedWeekId, now = new Date()) {
  return weeks.find((week) => week.id === requestedWeekId) ?? selectFeaturedWeek(weeks, now);
}

/**
 * @param {import("../../types/models").LeaderboardStanding[]} standings
 * @param {"all" | "member" | "guest"} roleFilter
 */
export function filterLeaderboardStandings(standings, roleFilter) {
  if (roleFilter === "all") return standings;
  return standings.filter((entry) => entry.role === roleFilter);
}
