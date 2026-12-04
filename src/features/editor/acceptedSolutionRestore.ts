import type {
  AcceptedSolutionSnapshot,
  Attempt,
  AttemptDrafts,
  ProgrammingLanguage,
} from "../../types/models";

export interface RestoredSolutionSource {
  language: ProgrammingLanguage;
  sourceCode: string;
}

/** Prefer the immutable accepted source; older solved records fall back to their saved draft. */
export function resolveSolvedSource(
  attempt: Pick<Attempt, "status" | "language"> | null,
  accepted: AcceptedSolutionSnapshot | null,
  drafts: AttemptDrafts,
): RestoredSolutionSource | null {
  if (attempt?.status !== "solved") return null;
  if (accepted) {
    return { language: accepted.language, sourceCode: accepted.sourceCode };
  }
  const sourceCode = drafts[attempt.language];
  return sourceCode === undefined ? null : { language: attempt.language, sourceCode };
}
