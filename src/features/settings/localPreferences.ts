import type { ProgrammingLanguage } from "../../types/models";

export type DisplayDensity = "comfortable" | "compact";

export const LOCAL_PREFERENCE_KEYS = {
  theme: "coding-arena.theme",
  density: "coding-arena.density",
  editor: "coding-arena.editor-preferences",
  language: "coding-arena-language",
  sidebarCollapsed: "coding-arena.sidebar-collapsed",
  problemPanelWidth: "coding-arena.workspace.problem-width",
  executionPanelHeight: "coding-arena.workspace.execution-height",
} as const;

export const LOCAL_PREFERENCES_RESET_EVENT = "coding-arena:local-preferences-reset";

const defaultLanguage: ProgrammingLanguage = "python";
const languages: ProgrammingLanguage[] = ["rust", "cpp", "python", "java", "javascript"];

export function readDefaultLanguage(): ProgrammingLanguage {
  try {
    const saved = window.localStorage.getItem(LOCAL_PREFERENCE_KEYS.language);
    return languages.includes(saved as ProgrammingLanguage)
      ? (saved as ProgrammingLanguage)
      : defaultLanguage;
  } catch {
    return defaultLanguage;
  }
}

export function saveDefaultLanguage(language: ProgrammingLanguage): void {
  try {
    window.localStorage.setItem(LOCAL_PREFERENCE_KEYS.language, language);
  } catch {
    // The language selection still applies to the active editor session.
  }
}

export function readDisplayDensity(): DisplayDensity {
  try {
    return window.localStorage.getItem(LOCAL_PREFERENCE_KEYS.density) === "compact"
      ? "compact"
      : "comfortable";
  } catch {
    return "comfortable";
  }
}

export function saveDisplayDensity(density: DisplayDensity): void {
  try {
    window.localStorage.setItem(LOCAL_PREFERENCE_KEYS.density, density);
  } catch {
    // The selected density still applies for the current session.
  }
}

/** Reset layout-only choices while preserving language drafts and run input. */
export function resetLayoutPreferences(): void {
  try {
    window.localStorage.removeItem(LOCAL_PREFERENCE_KEYS.sidebarCollapsed);
    window.localStorage.removeItem(LOCAL_PREFERENCE_KEYS.problemPanelWidth);
    window.localStorage.removeItem(LOCAL_PREFERENCE_KEYS.executionPanelHeight);
  } catch {
    // Reset remains active for the current session if storage is unavailable.
  }
  window.dispatchEvent(new Event(LOCAL_PREFERENCES_RESET_EVENT));
}
