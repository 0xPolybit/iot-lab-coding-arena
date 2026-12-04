import type { Submission } from "../types/models";

/** Merges overlapping submittedAt and legacy createdAt queries by Firestore document ID. */
export function mergeSubmissionRanges(...ranges: readonly (readonly Submission[])[]): Submission[] {
  const byId = new Map<string, Submission>();
  for (const range of ranges) {
    for (const submission of range) byId.set(submission.id, submission);
  }
  return [...byId.values()];
}
