import Editor, { loader, type BeforeMount, type OnMount } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import editorWorker from "monaco-editor/editor/editor.worker.js?worker";
import jsonWorker from "monaco-editor/language/json/json.worker.js?worker";
import cssWorker from "monaco-editor/language/css/css.worker.js?worker";
import htmlWorker from "monaco-editor/language/html/html.worker.js?worker";
import tsWorker from "monaco-editor/language/typescript/ts.worker.js?worker";
import { useRef } from "react";
import { useTheme } from "../../app/themeContext";
import type { ProgrammingLanguage } from "../../types/models";
import type { EditorPreferences } from "./workspaceStorage";

self.MonacoEnvironment = {
  getWorker(_workerId, label) {
    if (label === "json") return new jsonWorker();
    if (label === "css" || label === "scss" || label === "less") return new cssWorker();
    if (label === "html" || label === "handlebars" || label === "razor") return new htmlWorker();
    if (label === "typescript" || label === "javascript") return new tsWorker();
    return new editorWorker();
  },
};

// The default @monaco-editor/react loader downloads Monaco from jsDelivr.
// Bundle it with the app so packaged Tauri builds work offline and under CSP.
loader.config({ monaco });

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
        { token: "", foreground: "EDF2FF", background: "10192E" },
        { token: "comment", foreground: "8494B5", fontStyle: "italic" },
        { token: "keyword", foreground: "73C9E8" },
        { token: "number", foreground: "F3C477" },
        { token: "string", foreground: "8DD9B2" },
        { token: "type", foreground: "80A9FF" },
        { token: "delimiter", foreground: "BAC6DF" },
      ],
      colors: {
        "editor.background": "#10192E",
        "editor.foreground": "#EDF2FF",
        "editorLineNumber.foreground": "#7183A5",
        "editorLineNumber.activeForeground": "#C2CDE2",
        "editorCursor.foreground": "#79A2FF",
        "editor.selectionBackground": "#294B8C",
        "editor.lineHighlightBackground": "#18243D",
        "editorIndentGuide.background1": "#253451",
        "editorIndentGuide.activeBackground1": "#405273",
        "editorWidget.background": "#151F37",
        "editorWidget.border": "#354665",
        "editorGutter.background": "#10192E",
        "scrollbarSlider.background": "#53658180",
        "scrollbarSlider.hoverBackground": "#7185a290",
      },
    });
    monaco.editor.defineTheme("instrument-bench-light", {
      base: "vs",
      inherit: false,
      rules: [
        { token: "", foreground: "102143", background: "FBFBF9" },
        { token: "comment", foreground: "667692", fontStyle: "italic" },
        { token: "keyword", foreground: "15549C" },
        { token: "number", foreground: "88570F" },
        { token: "string", foreground: "23804D" },
        { token: "type", foreground: "245FC1" },
        { token: "delimiter", foreground: "465775" },
      ],
      colors: {
        "editor.background": "#FBFBF9",
        "editor.foreground": "#102143",
        "editorLineNumber.foreground": "#7988A5",
        "editorLineNumber.activeForeground": "#324568",
        "editorCursor.foreground": "#2460DA",
        "editor.selectionBackground": "#BDD0FF",
        "editor.lineHighlightBackground": "#F0F3FA",
        "editorIndentGuide.background1": "#E3E8F2",
        "editorIndentGuide.activeBackground1": "#B3C1DC",
        "editorWidget.background": "#FFFFFF",
        "editorWidget.border": "#D0D9EB",
        "editorGutter.background": "#FBFBF9",
        "scrollbarSlider.background": "#AAB7CF80",
        "scrollbarSlider.hoverBackground": "#7D8EAD90",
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
