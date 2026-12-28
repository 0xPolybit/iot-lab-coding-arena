import type { Attempt, Question } from "../../types/models";
import {
  marathonDates,
  toMillis,
  type Marathon,
  type MarathonStanding,
} from "../events/marathons.ts";

export interface Certificate {
  title: string;
  name: string;
  result: string;
  date: string;
  /** Lowercase letters, digits and hyphens only: the desktop app rejects anything else. */
  fileName: string;
}

/**
 * When the last problem on a sheet was first solved, or null while any is unsolved.
 * `equivalentSheetIds` lists the sheets whose copy of a problem also counts.
 */
export function sheetCompletedAt(
  sheetId: string,
  questions: Pick<Question, "id">[],
  attempts: Attempt[],
  equivalentSheetIds: (sheetId: string, questionId: string) => string[],
): number | null {
  const firstSolves = questions.map(({ id }) => {
    const sheetIds = equivalentSheetIds(sheetId, id);
    return Math.min(
      ...attempts.flatMap((attempt) =>
        attempt.questionId === id &&
        attempt.status === "solved" &&
        attempt.solvedAt &&
        sheetIds.includes(attempt.weekId)
          ? [toMillis(attempt.solvedAt)]
          : [],
      ),
    );
  });
  const completedAt = Math.max(...firstSolves);
  return Number.isFinite(completedAt) ? completedAt : null;
}

function problems(count: number): string {
  return `${count} problem${count === 1 ? "" : "s"}`;
}

export function sheetCertificate(input: {
  name: string;
  sheetId: string;
  sheetTitle: string;
  questionCount: number;
  completedAt: number;
}): Certificate {
  return {
    title: "Certificate of completion",
    name: input.name,
    result: `Solved all ${problems(input.questionCount)} in ${input.sheetTitle}`,
    date: new Intl.DateTimeFormat("en-IN", { dateStyle: "long" }).format(input.completedAt),
    fileName: `certificate-${input.sheetId}`,
  };
}

export function marathonCertificate(
  name: string,
  marathon: Marathon,
  { rank, solvedCount, solvedBefore }: MarathonStanding,
  participantCount: number,
): Certificate {
  const before = solvedBefore > 0 ? `, and ${solvedBefore} before it` : "";
  return {
    title: marathon.title,
    name,
    result: `Rank ${rank} of ${participantCount}, with ${problems(solvedCount)} solved during the event${before}`,
    date: marathonDates(marathon),
    fileName: `certificate-${marathon.id}`,
  };
}
