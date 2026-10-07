import Editor, { type BeforeMount, type OnMount } from "@monaco-editor/react";
import { useRef } from "react";
import { useTheme } from "../../app/themeContext";
import type { ProgrammingLanguage } from "../../types/models";
import type { EditorPreferences } from "./workspaceStorage";

const monacoLanguage: Record<ProgrammingLanguage, string> = {
  rust: "rust",
  cpp: "cpp",
  python: "python",
  java: "java",
  javascript: "javascript",
};

export function CodeEditor({
  language,
  value,
  onChange,
  preferences,
  onRun,
  onSubmit,
}: {
  language: ProgrammingLanguage;
  value: string;
  onChange: (value: string) => void;
  preferences: EditorPreferences;
  onRun: () => void;
  onSubmit: () => void;
}) {
  const { resolvedTheme } = useTheme();
  const editorTheme = resolvedTheme === "dark" ? "instrument-bench" : "instrument-bench-light";
  const actions = useRef({ onRun, onSubmit });
  actions.current = { onRun, onSubmit };

  const defineThemes: BeforeMount = (monaco) => {
    monaco.editor.defineTheme("instrument-bench", {
      base: "vs-dark",
      inherit: false,
      rules: [
        { token: "", foreground: "DDE8E8", background: "141A1F" },
        { token: "comment", foreground: "82948E", fontStyle: "italic" },
        { token: "keyword", foreground: "9DD9F2" },
        { token: "number", foreground: "E8BE82" },
        { token: "string", foreground: "A7DDB8" },
        { token: "type", foreground: "82CDB2" },
        { token: "delimiter", foreground: "B5C0C3" },
      ],
      colors: {
        "editor.background": "#141A1F",
        "editor.foreground": "#DDE8E8",
        "editorLineNumber.foreground": "#64727A",
        "editorLineNumber.activeForeground": "#B3C1C1",
        "editorCursor.foreground": "#8CE8C4",
        "editor.selectionBackground": "#294338",
        "editor.lineHighlightBackground": "#1A2227",
        "editorIndentGuide.background1": "#263139",
        "editorIndentGuide.activeBackground1": "#43534F",
        "editorWidget.background": "#192126",
        "editorWidget.border": "#36434A",
        "editorGutter.background": "#141A1F",
        "scrollbarSlider.background": "#43505880",
        "scrollbarSlider.hoverBackground": "#65757d90",
      },
    });
    monaco.editor.defineTheme("instrument-bench-light", {
      base: "vs",
      inherit: false,
      rules: [
        { token: "", foreground: "1D2C31", background: "F7F9FA" },
        { token: "comment", foreground: "62746D", fontStyle: "italic" },
        { token: "keyword", foreground: "155C84" },
        { token: "number", foreground: "8A5710" },
        { token: "string", foreground: "287447" },
        { token: "type", foreground: "147452" },
        { token: "delimiter", foreground: "4B5A5E" },
      ],
      colors: {
        "editor.background": "#F7F9FA",
        "editor.foreground": "#1D2C31",
        "editorLineNumber.foreground": "#87969B",
        "editorLineNumber.activeForeground": "#405156",
        "editorCursor.foreground": "#147452",
        "editor.selectionBackground": "#B9E7D2",
        "editor.lineHighlightBackground": "#EAF0F1",
        "editorIndentGuide.background1": "#D6E0E2",
        "editorIndentGuide.activeBackground1": "#AABBB5",
        "editorWidget.background": "#FFFFFF",
        "editorWidget.border": "#C7D4D7",
        "editorGutter.background": "#F7F9FA",
        "scrollbarSlider.background": "#AAB8BC80",
        "scrollbarSlider.hoverBackground": "#82959B90",
      },
    });
  };

  const handleMount: OnMount = (editor, monaco) => {
    editor.addAction({
      id: "coding-arena.run",
      label: "Run code",
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
      run: () => actions.current.onRun(),
    });
    editor.addAction({
      id: "coding-arena.submit",
      label: "Submit solution",
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter],
      run: () => actions.current.onSubmit(),
    });
  };

  return (
    <Editor
      height="100%"
      language={monacoLanguage[language]}
      value={value}
      onChange={(nextValue) => onChange(nextValue ?? "")}
      beforeMount={defineThemes}
      onMount={handleMount}
      theme={editorTheme}
      options={{
        accessibilitySupport: "auto",
        ariaLabel: "Solution code editor",
        automaticLayout: true,
        bracketPairColorization: { enabled: true },
        cursorBlinking: "smooth",
        guides: { bracketPairs: true, indentation: true },
        fontFamily: '"IBM Plex Mono", monospace',
        fontLigatures: true,
        fontSize: preferences.fontSize,
        lineHeight: 22,
        lineNumbersMinChars: 3,
        minimap: { enabled: preferences.minimap, scale: 1 },
        padding: { top: 14, bottom: 18 },
        quickSuggestions: true,
        suggestOnTriggerCharacters: true,
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        tabSize: preferences.tabSize,
        wordWrap: preferences.wordWrap ? "on" : "off",
      }}
    />
  );
}
