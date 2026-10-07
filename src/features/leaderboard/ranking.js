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
 * @param {number} penaltyMinutes
 * @returns {import("../../types/models").LeaderboardStanding[]}
 */
export function rankLeaderboardAttempts(attempts, profiles, weekId, penaltyMinutes) {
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
    if (!current || (attemptIsSolved && !currentIsSolved)) {
      questions.set(attempt.questionId, attempt);
    } else if (
      attemptIsSolved &&
      currentIsSolved &&
      toMillis(attempt.solvedAt) < toMillis(current.solvedAt)
    ) {
      questions.set(attempt.questionId, attempt);
    }
  }

  const penaltyMs = Math.max(0, penaltyMinutes) * 60_000;
  const standings = [...attemptsByUser].map(([uid, questions]) => {
    const profile = profiles.get(uid);
    const solvedAttempts = [...questions.values()].filter(
      (attempt) => attempt.status === "solved" && attempt.solvedAt !== null,
    );
    let totalSolveTimeMs = 0;
    let totalPenaltyMs = 0;
    let finalSolveAtMs = null;

    for (const attempt of solvedAttempts) {
      const startedAtMs = toMillis(attempt.startedAt);
      const solvedAtMs = toMillis(attempt.solvedAt);
      const elapsedMs = Math.max(0, solvedAtMs - startedAtMs);
      totalSolveTimeMs += elapsedMs;
      totalPenaltyMs += elapsedMs + Math.max(0, attempt.failedSubmissions) * penaltyMs;
      finalSolveAtMs = Math.max(finalSolveAtMs ?? solvedAtMs, solvedAtMs);
    }

    return {
      uid,
      weekId,
      displayName: profile?.displayName || "KIIT student",
      photoURL: profile?.photoURL ?? null,
      role: profile?.role ?? null,
      solvedCount: solvedAttempts.length,
      totalPenaltyMs,
      totalSolveTimeMs,
      finalSolveAtMs,
    };
  });

  standings.sort((a, b) => {
    if (a.solvedCount !== b.solvedCount) return b.solvedCount - a.solvedCount;
    if (a.totalPenaltyMs !== b.totalPenaltyMs) return a.totalPenaltyMs - b.totalPenaltyMs;
    const aFinalSolve = a.finalSolveAtMs ?? Number.POSITIVE_INFINITY;
    const bFinalSolve = b.finalSolveAtMs ?? Number.POSITIVE_INFINITY;
    if (aFinalSolve !== bFinalSolve) return aFinalSolve - bFinalSolve;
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
