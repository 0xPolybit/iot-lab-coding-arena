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
        { token: "", foreground: "D4D4D4", background: "191919" },
        { token: "identifier", foreground: "D4D4D4" },
        { token: "comment", foreground: "949494", fontStyle: "italic" },
        { token: "keyword", foreground: "F5F5F5", fontStyle: "bold" },
        { token: "string.escape", foreground: "F5F5F5", fontStyle: "bold" },
        { token: "type", foreground: "F5F5F5" },
        { token: "function", foreground: "E6E6E6" },
        { token: "number", foreground: "C8C8C8" },
        { token: "constant", foreground: "C8C8C8" },
        { token: "predefined", foreground: "C8C8C8" },
        { token: "regexp", foreground: "C8C8C8", fontStyle: "italic" },
        { token: "string", foreground: "A6A6A6" },
        { token: "annotation", foreground: "A6A6A6", fontStyle: "italic" },
        { token: "attribute", foreground: "A6A6A6", fontStyle: "italic" },
        { token: "delimiter", foreground: "9E9E9E" },
        { token: "operator", foreground: "9E9E9E" },
        { token: "invalid", foreground: "F5F5F5", fontStyle: "underline" },
      ],
      colors: {
        "editor.background": "#191919",
        "editor.foreground": "#D4D4D4",
        "editorLineNumber.foreground": "#939393",
        "editorLineNumber.activeForeground": "#E6E6E6",
        "editorCursor.foreground": "#E6E6E6",
        "editor.selectionBackground": "#3D3D3D",
        "editor.inactiveSelectionBackground": "#303030",
        "editor.lineHighlightBackground": "#222222",
        "editor.lineHighlightBorder": "#00000000",
        "editor.findMatchBackground": "#5C5C5C",
        "editor.findMatchBorder": "#E6E6E6",
        "editor.findMatchHighlightBackground": "#333333",
        "editor.findMatchHighlightBorder": "#808080",
        "editor.wordHighlightBackground": "#2E2E2E",
        "editor.wordHighlightStrongBackground": "#383838",
        "editor.selectionHighlightBackground": "#2A2A2A",
        "editorGutter.background": "#191919",
        "editorBracketMatch.background": "#2E2E2E",
        "editorBracketMatch.border": "#808080",
        "editorBracketHighlight.foreground1": "#D4D4D4",
        "editorBracketHighlight.foreground2": "#A6A6A6",
        "editorBracketHighlight.foreground3": "#F5F5F5",
        "editorBracketHighlight.foreground4": "#D4D4D4",
        "editorBracketHighlight.foreground5": "#A6A6A6",
        "editorBracketHighlight.foreground6": "#F5F5F5",
        "editorBracketHighlight.unexpectedBracket.foreground": "#F5F5F5",
        "editorIndentGuide.background1": "#2A2A2A",
        "editorIndentGuide.activeBackground1": "#4D4D4D",
        "editorBracketPairGuide.background1": "#2A2A2A",
        "editorBracketPairGuide.activeBackground1": "#4D4D4D",
        "editorWidget.background": "#1F1F1F",
        "editorWidget.border": "#3A3A3A",
        "editorHoverWidget.background": "#1F1F1F",
        "editorHoverWidget.border": "#3A3A3A",
        "editorSuggestWidget.background": "#1F1F1F",
        "editorSuggestWidget.border": "#3A3A3A",
        "editorSuggestWidget.selectedBackground": "#2A2A2A",
        "editorSuggestWidget.highlightForeground": "#F5F5F5",
        "list.activeSelectionBackground": "#2A2A2A",
        "list.activeSelectionForeground": "#F5F5F5",
        focusBorder: "#D9D9D9",
        "inputOption.activeBorder": "#D9D9D9",
        "inputOption.activeBackground": "#3D3D3D",
        "input.background": "#191919",
        "input.border": "#3A3A3A",
        "editorError.foreground": "#F5F5F5",
        "editorWarning.foreground": "#A6A6A6",
        "editorInfo.foreground": "#808080",
        "editorOverviewRuler.errorForeground": "#E6E6E6",
        "editorOverviewRuler.warningForeground": "#A1A1A1",
        "editorOverviewRuler.findMatchForeground": "#BABABA",
        "editorOverviewRuler.selectionHighlightForeground": "#808080",
        "editorOverviewRuler.border": "#00000000",
        "minimap.findMatchHighlight": "#808080",
        "minimap.selectionHighlight": "#5C5C5C",
        "minimapSlider.background": "#80808033",
        "scrollbarSlider.background": "#80808059",
        "scrollbarSlider.hoverBackground": "#A1A1A180",
        "scrollbarSlider.activeBackground": "#BABABA99",
        "editorWhitespace.foreground": "#3A3A3A",
        "editorLink.activeForeground": "#F5F5F5",
      },
    });
    monaco.editor.defineTheme("instrument-bench-light", {
      base: "vs",
      inherit: false,
      rules: [
        { token: "", foreground: "2A2A2A", background: "F3F3F3" },
        { token: "identifier", foreground: "2A2A2A" },
        { token: "comment", foreground: "616161", fontStyle: "italic" },
        { token: "keyword", foreground: "0F0F0F", fontStyle: "bold" },
        { token: "string.escape", foreground: "0F0F0F", fontStyle: "bold" },
        { token: "type", foreground: "0F0F0F" },
        { token: "function", foreground: "1B1B1B" },
        { token: "number", foreground: "3B3B3B" },
        { token: "constant", foreground: "3B3B3B" },
        { token: "predefined", foreground: "3B3B3B" },
        { token: "regexp", foreground: "3B3B3B", fontStyle: "italic" },
        { token: "string", foreground: "575757" },
        { token: "annotation", foreground: "575757", fontStyle: "italic" },
        { token: "attribute", foreground: "575757", fontStyle: "italic" },
        { token: "delimiter", foreground: "5C5C5C" },
        { token: "operator", foreground: "5C5C5C" },
        { token: "invalid", foreground: "0F0F0F", fontStyle: "underline" },
      ],
      colors: {
        "editor.background": "#F3F3F3",
        "editor.foreground": "#2A2A2A",
        "editorLineNumber.foreground": "#666666",
        "editorLineNumber.activeForeground": "#1B1B1B",
        "editorCursor.foreground": "#1B1B1B",
        "editor.selectionBackground": "#D4D4D4",
        "editor.inactiveSelectionBackground": "#E0E0E0",
        "editor.lineHighlightBackground": "#E8E8E8",
        "editor.lineHighlightBorder": "#00000000",
        "editor.findMatchBackground": "#B5B5B5",
        "editor.findMatchBorder": "#1B1B1B",
        "editor.findMatchHighlightBackground": "#DDDDDD",
        "editor.findMatchHighlightBorder": "#737373",
        "editor.wordHighlightBackground": "#E3E3E3",
        "editor.wordHighlightStrongBackground": "#D9D9D9",
        "editor.selectionHighlightBackground": "#E6E6E6",
        "editorGutter.background": "#F3F3F3",
        "editorBracketMatch.background": "#E0E0E0",
        "editorBracketMatch.border": "#737373",
        "editorBracketHighlight.foreground1": "#2A2A2A",
        "editorBracketHighlight.foreground2": "#575757",
        "editorBracketHighlight.foreground3": "#0F0F0F",
        "editorBracketHighlight.foreground4": "#2A2A2A",
        "editorBracketHighlight.foreground5": "#575757",
        "editorBracketHighlight.foreground6": "#0F0F0F",
        "editorBracketHighlight.unexpectedBracket.foreground": "#0F0F0F",
        "editorIndentGuide.background1": "#E0E0E0",
        "editorIndentGuide.activeBackground1": "#ABABAB",
        "editorBracketPairGuide.background1": "#E0E0E0",
        "editorBracketPairGuide.activeBackground1": "#ABABAB",
        "editorWidget.background": "#F8F8F8",
        "editorWidget.border": "#C8C8C8",
        "editorHoverWidget.background": "#F8F8F8",
        "editorHoverWidget.border": "#C8C8C8",
        "editorSuggestWidget.background": "#F8F8F8",
        "editorSuggestWidget.border": "#C8C8C8",
        "editorSuggestWidget.selectedBackground": "#E3E3E3",
        "editorSuggestWidget.highlightForeground": "#0F0F0F",
        "list.activeSelectionBackground": "#E3E3E3",
        "list.activeSelectionForeground": "#0F0F0F",
        focusBorder: "#262626",
        "inputOption.activeBorder": "#262626",
        "inputOption.activeBackground": "#D4D4D4",
        "input.background": "#F8F8F8",
        "input.border": "#C8C8C8",
        "editorError.foreground": "#0F0F0F",
        "editorWarning.foreground": "#575757",
        "editorInfo.foreground": "#737373",
        "editorOverviewRuler.errorForeground": "#1B1B1B",
        "editorOverviewRuler.warningForeground": "#5A5A5A",
        "editorOverviewRuler.findMatchForeground": "#3D3D3D",
        "editorOverviewRuler.selectionHighlightForeground": "#737373",
        "editorOverviewRuler.border": "#00000000",
        "minimap.findMatchHighlight": "#737373",
        "minimap.selectionHighlight": "#B5B5B5",
        "minimapSlider.background": "#73737333",
        "scrollbarSlider.background": "#73737359",
        "scrollbarSlider.hoverBackground": "#5A5A5A80",
        "scrollbarSlider.activeBackground": "#3D3D3D99",
        "editorWhitespace.foreground": "#C8C8C8",
        "editorLink.activeForeground": "#0F0F0F",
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
