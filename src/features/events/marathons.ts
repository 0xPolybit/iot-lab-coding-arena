import type { Attempt, FirestoreDate } from "../../types/models";

export interface Marathon {
  /** Also names the Firestore path that stores the winner, so never change it once published. */
  id: string;
  title: string;
  sheetId: string;
  startsAt: Date;
  /** Exclusive: the first moment that no longer counts. */
  endsAt: Date;
}

export interface MarathonStanding {
  uid: string;
  /** Solved during the marathon. This alone decides the rank. */
  solvedCount: number;
  /** Solved before it started, and not again during it. */
  solvedBefore: number;
  /** Every problem on the sheet is solved, counting both. */
  completed: boolean;
  /** Points from problems solved during the marathon. */
  score: number;
  /** Null when nothing was solved during the marathon. */
  lastSolvedAt: number | null;
  rank: number;
}

/** Newest first. Dates are in India time, and the last day counts in full. */
export const marathons: Marathon[] = [
  {
    id: "marathon-adobe-2026-12",
    title: "Adobe Marathon",
    sheetId: "company-adobe",
    startsAt: new Date("2026-12-18T00:00:00+05:30"),
    endsAt: new Date("2027-01-08T00:00:00+05:30"),
  },
];

export type MarathonPhase = "upcoming" | "live" | "ended";

export function marathonPhase(marathon: Marathon, now: number): MarathonPhase {
  if (now < marathon.startsAt.getTime()) return "upcoming";
  return now < marathon.endsAt.getTime() ? "live" : "ended";
}

/** "Ends in 14 days", rounded up so the last day reads as hours rather than zero days. */
export function marathonTiming(marathon: Marathon, now: number): string {
  const phase = marathonPhase(marathon, now);
  if (phase === "ended") return "Ended";
  const target = phase === "live" ? marathon.endsAt : marathon.startsAt;
  const hours = Math.ceil((target.getTime() - now) / 3_600_000);
  const [amount, unit] = hours > 24 ? [Math.ceil(hours / 24), "day"] : [hours, "hour"];
  return `${phase === "live" ? "Ends" : "Starts"} in ${amount} ${unit}${amount === 1 ? "" : "s"}`;
}

export function marathonDates(marathon: Marathon): string {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeZone: "Asia/Kolkata",
  }).formatRange(marathon.startsAt, new Date(marathon.endsAt.getTime() - 1));
}

export function toMillis(value: FirestoreDate): number {
  return value instanceof Date ? value.getTime() : value.toMillis();
}

/**
 * Ranks by problems solved during the marathon, then by who reached that count first. `attempts`
 * holds the sheet's problems, including copies solved on other sheets, which share a question ID.
 * Rules set solvedAt to server time and never let it change.
 */
export function rankMarathon(
  attempts: Attempt[],
  marathon: Marathon,
  questionCount: number,
): MarathonStanding[] {
  // Each problem keeps its earliest solve during the marathon, or null if only solved before it.
  const byUser = new Map<string, Map<string, { solvedAt: number; score: number } | null>>();
  for (const attempt of attempts) {
    if (attempt.status !== "solved" || !attempt.solvedAt) continue;
    const solvedAt = toMillis(attempt.solvedAt);
    const phase = marathonPhase(marathon, solvedAt);
    if (phase === "ended") continue;
    const solves = byUser.get(attempt.uid) ?? new Map();
    byUser.set(attempt.uid, solves);
    const current = solves.get(attempt.questionId) ?? null;
    const isEarlier = phase === "live" && (!current || solvedAt < current.solvedAt);
    solves.set(attempt.questionId, isEarlier ? { solvedAt, score: attempt.score ?? 0 } : current);
  }
  return [...byUser]
    .map(([uid, solves]) => {
      const during = [...solves.values()].filter((solve) => solve !== null);
      return {
        uid,
        solvedCount: during.length,
        solvedBefore: solves.size - during.length,
        completed: solves.size === questionCount,
        score: during.reduce((total, solve) => total + solve.score, 0),
        lastSolvedAt: during.length ? Math.max(...during.map((solve) => solve.solvedAt)) : null,
      };
    })
    .sort(
      (left, right) =>
        right.solvedCount - left.solvedCount ||
        (left.lastSolvedAt ?? 0) - (right.lastSolvedAt ?? 0) ||
        Number(right.completed) - Number(left.completed) ||
        left.uid.localeCompare(right.uid),
    )
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

/** Students who only solved problems before the marathon are left out of the standings. */
export function isMarathonParticipant(entry: MarathonStanding): boolean {
  return entry.solvedCount > 0 || entry.completed;
}

/** Finishing the sheet earns the badge at once; the most solves earns it when the marathon ends. */
export function earnsMarathonBadge(entry: MarathonStanding, phase: MarathonPhase): boolean {
  return entry.completed || (phase === "ended" && entry.rank === 1 && entry.solvedCount > 0);
}
