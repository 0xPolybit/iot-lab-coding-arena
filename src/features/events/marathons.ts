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
  solvedCount: number;
  score: number;
  lastSolvedAt: number;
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

function toMillis(value: FirestoreDate): number {
  return value instanceof Date ? value.getTime() : value.toMillis();
}

/**
 * Ranks the sheet's own solves made inside the marathon: most solved first, then whoever reached
 * that count first. Rules set solvedAt to server time and never let it change.
 */
export function rankMarathon(attempts: Attempt[], marathon: Marathon): MarathonStanding[] {
  const byUser = new Map<string, Omit<MarathonStanding, "rank">>();
  for (const attempt of attempts) {
    if (attempt.weekId !== marathon.sheetId || attempt.status !== "solved" || !attempt.solvedAt) {
      continue;
    }
    const solvedAt = toMillis(attempt.solvedAt);
    if (marathonPhase(marathon, solvedAt) !== "live") continue;
    const entry = byUser.get(attempt.uid) ?? {
      uid: attempt.uid,
      solvedCount: 0,
      score: 0,
      lastSolvedAt: 0,
    };
    entry.solvedCount += 1;
    entry.score += attempt.score ?? 0;
    entry.lastSolvedAt = Math.max(entry.lastSolvedAt, solvedAt);
    byUser.set(attempt.uid, entry);
  }
  return [...byUser.values()]
    .sort(
      (left, right) =>
        right.solvedCount - left.solvedCount ||
        left.lastSolvedAt - right.lastSolvedAt ||
        left.uid.localeCompare(right.uid),
    )
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}
