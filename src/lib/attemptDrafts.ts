import type { AttemptDrafts, ProgrammingLanguage } from "../types/models";

/** Languages that may hold a saved draft. Must match the allowlist in firestore.rules. */
export const attemptDraftLanguages: readonly ProgrammingLanguage[] = [
  "rust",
  "cpp",
  "python",
  "java",
  "javascript",
];

/**
 * Longest saved draft, counted in JavaScript string length. Firestore Rules count characters,
 * which is never more than that, so every draft accepted here is accepted by the rules too.
 */
export const maxAttemptDraftLength = 60_000;

export function isAttemptDraftLanguage(value: string): value is ProgrammingLanguage {
  return (attemptDraftLanguages as readonly string[]).includes(value);
}

/** Keeps only supported languages whose stored text is within the limit. */
export function sanitizeAttemptDrafts(value: unknown): AttemptDrafts {
  const drafts: AttemptDrafts = {};
  if (typeof value !== "object" || value === null || Array.isArray(value)) return drafts;
  const stored = value as Record<string, unknown>;
  for (const language of attemptDraftLanguages) {
    const draft = stored[language];
    if (typeof draft === "string" && draft.length <= maxAttemptDraftLength) {
      drafts[language] = draft;
    }
  }
  return drafts;
}

/** Explains why a draft map would be refused, or returns null when every entry may be saved. */
export function attemptDraftsProblem(drafts: Record<string, unknown>): string | null {
  for (const [language, draft] of Object.entries(drafts)) {
    if (!isAttemptDraftLanguage(language)) return `Unknown draft language: ${language}.`;
    if (typeof draft !== "string") return `The ${language} draft must be text.`;
    if (draft.length > maxAttemptDraftLength) {
      return `The ${language} draft is longer than ${maxAttemptDraftLength} characters.`;
    }
  }
  return null;
}
