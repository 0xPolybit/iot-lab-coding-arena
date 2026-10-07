import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  LOCAL_PREFERENCE_KEYS,
  readDefaultLanguage,
  readDisplayDensity,
  resetLayoutPreferences,
  saveDefaultLanguage,
  saveDisplayDensity,
} from "./localPreferences.ts";
import { readEditorPreferences, saveEditorPreferences } from "../editor/workspaceStorage.ts";

function createMemoryStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  };
}

const originalWindow = globalThis.window;

afterEach(() => {
  if (originalWindow === undefined) delete globalThis.window;
  else globalThis.window = originalWindow;
});

test("local preferences restore after creating a fresh settings reader", () => {
  globalThis.window = { localStorage: createMemoryStorage(), dispatchEvent: () => true };

  saveDefaultLanguage("java");
  saveDisplayDensity("compact");
  saveEditorPreferences({ fontSize: 18, tabSize: 2, minimap: true, wordWrap: false });

  assert.equal(readDefaultLanguage(), "java");
  assert.equal(readDisplayDensity(), "compact");
  assert.deepEqual(readEditorPreferences(), {
    fontSize: 18,
    tabSize: 2,
    minimap: true,
    wordWrap: false,
  });
});

test("reset clears layout preferences without deleting saved code drafts", () => {
  const localStorage = createMemoryStorage();
  globalThis.window = { localStorage, dispatchEvent: () => true };
  localStorage.setItem(LOCAL_PREFERENCE_KEYS.sidebarCollapsed, "true");
  localStorage.setItem(LOCAL_PREFERENCE_KEYS.problemPanelWidth, "460");
  localStorage.setItem(LOCAL_PREFERENCE_KEYS.executionPanelHeight, "300");
  localStorage.setItem("coding-arena:draft:uid:week:question:python", "print('saved')");

  resetLayoutPreferences();

  assert.equal(localStorage.getItem(LOCAL_PREFERENCE_KEYS.sidebarCollapsed), null);
  assert.equal(localStorage.getItem(LOCAL_PREFERENCE_KEYS.problemPanelWidth), null);
  assert.equal(localStorage.getItem(LOCAL_PREFERENCE_KEYS.executionPanelHeight), null);
  assert.equal(
    localStorage.getItem("coding-arena:draft:uid:week:question:python"),
    "print('saved')",
  );
});
