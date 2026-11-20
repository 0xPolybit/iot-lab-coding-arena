import type { AttemptDrafts, ProgrammingLanguage } from "../../types/models";

/** How often an open problem saves changed code while the user keeps working. */
export const draftSaveIntervalMs = 5 * 60 * 1000;

export interface DraftChangeInput {
  /** Languages that have an editor for this problem. */
  languages: readonly ProgrammingLanguage[];
  /** The text Firestore already holds per language, or the starter code when there is no draft. */
  baseline: AttemptDrafts;
  /** Current text for a language, or null when this window holds nothing for it. */
  codeFor: (language: ProgrammingLanguage) => string | null;
  /** True for legacy stdin programs, which must not replace a function starter in Firestore. */
  isLegacy: (language: ProgrammingLanguage, code: string) => boolean;
  /** Longest draft that Firestore accepts. */
  maxLength: number;
}

export interface DraftChanges {
  /** Only languages whose text differs from the baseline and fits the limit. */
  changes: AttemptDrafts;
  /** Languages that changed but are too long to save. */
  oversize: ProgrammingLanguage[];
}

export function collectDraftChanges(input: DraftChangeInput): DraftChanges {
  const changes: AttemptDrafts = {};
  const oversize: ProgrammingLanguage[] = [];
  for (const language of input.languages) {
    const code = input.codeFor(language);
    if (code === null || code === input.baseline[language]) continue;
    if (input.isLegacy(language, code)) continue;
    if (code.length > input.maxLength) {
      oversize.push(language);
      continue;
    }
    changes[language] = code;
  }
  return { changes, oversize };
}
