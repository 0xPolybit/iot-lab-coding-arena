import type { ProgrammingLanguage } from "../../types/models";

export interface EditorPreferences {
  fontSize: number;
  tabSize: number;
  minimap: boolean;
}

export const DEFAULT_EDITOR_PREFERENCES: EditorPreferences = {
  fontSize: 13,
  tabSize: 4,
  minimap: false,
};

const preferencesKey = "coding-arena.editor-preferences";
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

export function questionTimerKey(uid: string, weekId: string, questionId: string): string {
  return ["coding-arena", "timer", uid, weekId, questionId]
    .map((part) => encodeURIComponent(part))
    .join(":");
}

export function getOrCreateTimerStart(key: string, now = Date.now()): number {
  const stored = readStoredValue(key);
  if (stored) {
    const parsed = Number(stored);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  try {
    window.localStorage.setItem(key, String(now));
  } catch {
    // The timer falls back to this session if storage is unavailable.
  }
  return now;
}
