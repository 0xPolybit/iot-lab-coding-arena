/** Exclude historical attempts whose sheet/question pair is absent from the pinned catalog. */
export function filterAttemptsToCatalog(attempts, packs) {
  const questionsBySheet = new Map(
    packs.map((pack) => [pack.id, new Set(pack.questions.map((question) => question.id))]),
  );
  return attempts.filter((attempt) =>
    questionsBySheet.get(attempt.weekId)?.has(attempt.questionId),
  );
}
