import { useCallback, useEffect, useState } from "react";
import {
  readEditorPreferences,
  saveEditorPreferences,
  subscribeToEditorPreferences,
  type EditorPreferences,
} from "./workspaceStorage";

export function useEditorPreferences() {
  const [preferences, setPreferences] = useState(readEditorPreferences);

  useEffect(() => subscribeToEditorPreferences(() => setPreferences(readEditorPreferences())), []);

  const updatePreferences = useCallback((update: Partial<EditorPreferences>) => {
    const next = { ...readEditorPreferences(), ...update };
    saveEditorPreferences(next);
    setPreferences(next);
  }, []);

  return { preferences, updatePreferences };
}
