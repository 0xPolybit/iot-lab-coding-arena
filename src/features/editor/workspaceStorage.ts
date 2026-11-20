import type { ProgrammingLanguage } from "../../types/models";
import { LOCAL_PREFERENCE_KEYS } from "../settings/localPreferences.ts";

export interface EditorPreferences {
  fontSize: number;
  tabSize: number;
  minimap: boolean;
  wordWrap: boolean;
}

export const DEFAULT_EDITOR_PREFERENCES: EditorPreferences = {
  fontSize: 13,
  tabSize: 4,
  minimap: false,
  wordWrap: true,
};

const preferencesKey = LOCAL_PREFERENCE_KEYS.editor;
const preferencesChangedEvent = "coding-arena:editor-preferences-changed";

function readStoredValue(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function draftStorageKey(
  uid: string,
  weekId: string,
  questionId: string,
  language: ProgrammingLanguage,
): string {
  return ["coding-arena", "draft", uid, weekId, questionId, language]
    .map((part) => encodeURIComponent(part))
    .join(":");
}

export function loadDraft(key: string): string | null {
  return readStoredValue(key);
}

export function saveDraft(key: string, sourceCode: string): boolean {
  try {
    window.localStorage.setItem(key, sourceCode);
    return true;
  } catch {
    // Keep the editor usable if local storage is full or disabled.
    return false;
  }
}

export function isLegacyStdinProgram(sourceCode: string, language: ProgrammingLanguage): boolean {
  switch (language) {
    case "python":
      return (
        /if\s+__name__\s*==\s*["']__main__["']/.test(sourceCode) ||
        /def\s+main\s*\(/.test(sourceCode)
      );
    case "javascript":
      return /function\s+main\s*\(/.test(sourceCode) || /readFileSync\s*\(\s*0/.test(sourceCode);
    case "java":
      return /static\s+void\s+main\s*\(/.test(sourceCode) && !/class\s+Solution\b/.test(sourceCode);
    case "cpp":
      return /\bint\s+main\s*\(/.test(sourceCode) && !/class\s+Solution\b/.test(sourceCode);
    case "rust":
      return /\bfn\s+main\s*\(/.test(sourceCode) && !/impl\s+Solution\b/.test(sourceCode);
  }
}

export function preserveLegacyDraft(key: string, sourceCode: string): boolean {
  return saveDraft(`${key}:stdin-program-v1`, sourceCode);
}

function pendingElapsedKey(attemptId: string): string {
  return ["coding-arena", "pending-elapsed", attemptId]
    .map((part) => encodeURIComponent(part))
    .join(":");
}

/**
 * Keeps the newest unsaved total for an attempt. A window that closes before Firestore confirms
 * the write leaves this behind, and the next open takes the larger of the two totals.
 */
export function savePendingElapsed(attemptId: string, elapsedMs: number): void {
  try {
    window.localStorage.setItem(pendingElapsedKey(attemptId), String(Math.floor(elapsedMs)));
  } catch {
    // The Firestore write still runs; a missing copy only matters if the window closes first.
  }
}

export function loadPendingElapsed(attemptId: string): number | null {
  const stored = readStoredValue(pendingElapsedKey(attemptId));
  if (stored === null) return null;
  const value = Number(stored);
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

/** Forget the pending total once Firestore holds at least that much time. */
export function clearPendingElapsed(attemptId: string, savedElapsedMs: number): void {
  const pending = loadPendingElapsed(attemptId);
  if (pending === null || pending > savedElapsedMs) return;
  try {
    window.localStorage.removeItem(pendingElapsedKey(attemptId));
  } catch {
    // A stale copy is harmless: the next open never takes less time than the server holds.
  }
}

export function readEditorPreferences(): EditorPreferences {
  const stored = readStoredValue(preferencesKey);
  if (!stored) return DEFAULT_EDITOR_PREFERENCES;

  try {
    const value: unknown = JSON.parse(stored);
    if (typeof value !== "object" || value === null) return DEFAULT_EDITOR_PREFERENCES;
    const candidate = value as Partial<EditorPreferences>;
    return {
      fontSize:
        typeof candidate.fontSize === "number" && Number.isFinite(candidate.fontSize)
          ? Math.max(11, Math.min(22, Math.round(candidate.fontSize)))
          : DEFAULT_EDITOR_PREFERENCES.fontSize,
      tabSize: candidate.tabSize === 2 || candidate.tabSize === 4 ? candidate.tabSize : 4,
      minimap: typeof candidate.minimap === "boolean" ? candidate.minimap : false,
      wordWrap: typeof candidate.wordWrap === "boolean" ? candidate.wordWrap : true,
    };
  } catch {
    return DEFAULT_EDITOR_PREFERENCES;
  }
}

export function saveEditorPreferences(preferences: EditorPreferences): void {
  try {
    window.localStorage.setItem(preferencesKey, JSON.stringify(preferences));
    window.dispatchEvent(new Event(preferencesChangedEvent));
  } catch {
    // Preferences still apply to the active view if local storage is unavailable.
  }
}

export function subscribeToEditorPreferences(onChange: () => void): () => void {
  window.addEventListener(preferencesChangedEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(preferencesChangedEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}
