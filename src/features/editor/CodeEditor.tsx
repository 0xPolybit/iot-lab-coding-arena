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

const darkThemeName = "iot-lab-dark";
const lightThemeName = "iot-lab-light";

// A restrained syntax palette shared by both themes: blue keywords, green
// strings, amber numbers and constants, muted grey comments, teal types,
// purple functions. The editor background follows the app's surface token so
// the code panel reads as one surface.
const defineEditorThemes: BeforeMount = (monaco) => {
  monaco.editor.defineTheme(darkThemeName, {
    base: "vs-dark",
    inherit: false,
    rules: [
      { token: "", foreground: "E6E6E6" },
      { token: "comment", foreground: "7D838D", fontStyle: "italic" },
      { token: "keyword", foreground: "7FA6F2" },
      { token: "keyword.directive", foreground: "C0A6EE" },
      { token: "typeof", foreground: "7FA6F2" },
      { token: "string", foreground: "8FCB93" },
      { token: "string.escape", foreground: "E0B76A" },
      { token: "string.invalid", foreground: "E88A8A", fontStyle: "underline" },
      { token: "number", foreground: "E0B76A" },
      { token: "constant", foreground: "E0B76A" },
      { token: "predefined", foreground: "E0B76A" },
      { token: "regexp", foreground: "8FCB93" },
      { token: "type", foreground: "5FC2C0" },
      { token: "typeid", foreground: "5FC2C0" },
      { token: "typename", foreground: "5FC2C0" },
      { token: "typedef", foreground: "5FC2C0" },
      { token: "function", foreground: "C0A6EE" },
      { token: "identifier", foreground: "D8DCE2" },
      { token: "variable", foreground: "D8DCE2" },
      { token: "operator", foreground: "9AA1AB" },
      { token: "delimiter", foreground: "9AA1AB" },
      { token: "annotation", foreground: "C0A6EE", fontStyle: "italic" },
      { token: "attribute", foreground: "C0A6EE", fontStyle: "italic" },
      { token: "invalid", foreground: "E88A8A", fontStyle: "underline" },
    ],
    colors: {
      "editor.background": "#191919",
      "editor.foreground": "#E6E6E6",
      "editorLineNumber.foreground": "#7A7F87",
      "editorLineNumber.activeForeground": "#C9CDD3",
      "editorCursor.foreground": "#E6E6E6",
      "editor.selectionBackground": "#3A4555",
      "editor.inactiveSelectionBackground": "#2C333D",
      "editor.lineHighlightBackground": "#1F1F1F",
      "editor.lineHighlightBorder": "#00000000",
      "editor.findMatchBackground": "#5C5C5C",
      "editor.findMatchBorder": "#E6E6E6",
      "editor.findMatchHighlightBackground": "#333333",
      "editor.findMatchHighlightBorder": "#808080",
      "editor.wordHighlightBackground": "#262A2F",
      "editor.wordHighlightStrongBackground": "#31363C",
      "editor.selectionHighlightBackground": "#23272C",
      "editorGutter.background": "#191919",
      "editorBracketMatch.background": "#2E2E2E",
      "editorBracketMatch.border": "#808080",
      "editorBracketHighlight.foreground1": "#7FA6F2",
      "editorBracketHighlight.foreground2": "#5FC2C0",
      "editorBracketHighlight.foreground3": "#C0A6EE",
      "editorBracketHighlight.foreground4": "#E0B76A",
      "editorBracketHighlight.foreground5": "#8FCB93",
      "editorBracketHighlight.foreground6": "#9AA1AB",
      "editorBracketHighlight.unexpectedBracket.foreground": "#E88A8A",
      "editorIndentGuide.background1": "#242424",
      "editorIndentGuide.activeBackground1": "#4D4D4D",
      "editorBracketPairGuide.background1": "#242424",
      "editorBracketPairGuide.activeBackground1": "#4D4D4D",
      "editorWidget.background": "#1F1F1F",
      "editorWidget.border": "#3A3A3A",
      "editorHoverWidget.background": "#1F1F1F",
      "editorHoverWidget.border": "#3A3A3A",
      "editorSuggestWidget.background": "#1F1F1F",
      "editorSuggestWidget.border": "#3A3A3A",
      "editorSuggestWidget.selectedBackground": "#2A2A2A",
      "editorSuggestWidget.highlightForeground": "#E6E6E6",
      "list.activeSelectionBackground": "#2A2A2A",
      "list.activeSelectionForeground": "#E6E6E6",
      focusBorder: "#D9D9D9",
      "inputOption.activeBorder": "#D9D9D9",
      "inputOption.activeBackground": "#3D3D3D",
      "input.background": "#111111",
      "input.border": "#3A3A3A",
      "editorError.foreground": "#E88A8A",
      "editorWarning.foreground": "#E0B76A",
      "editorInfo.foreground": "#7FA6F2",
      "editorOverviewRuler.errorForeground": "#E88A8A",
      "editorOverviewRuler.warningForeground": "#E0B76A",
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
      "editorLink.activeForeground": "#7FA6F2",
    },
  });
  monaco.editor.defineTheme(lightThemeName, {
    base: "vs",
    inherit: false,
    rules: [
      { token: "", foreground: "1F1F1F" },
      { token: "comment", foreground: "5C636D", fontStyle: "italic" },
      { token: "keyword", foreground: "2A5FB8" },
      { token: "keyword.directive", foreground: "6A3FA0" },
      { token: "typeof", foreground: "2A5FB8" },
      { token: "string", foreground: "276A41" },
      { token: "string.escape", foreground: "8A5A06" },
      { token: "string.invalid", foreground: "B23A3A", fontStyle: "underline" },
      { token: "number", foreground: "8A5A06" },
      { token: "constant", foreground: "8A5A06" },
      { token: "predefined", foreground: "8A5A06" },
      { token: "regexp", foreground: "276A41" },
      { token: "type", foreground: "0F6F72" },
      { token: "typeid", foreground: "0F6F72" },
      { token: "typename", foreground: "0F6F72" },
      { token: "typedef", foreground: "0F6F72" },
      { token: "function", foreground: "6A3FA0" },
      { token: "identifier", foreground: "232323" },
      { token: "variable", foreground: "232323" },
      { token: "operator", foreground: "4A515A" },
      { token: "delimiter", foreground: "4A515A" },
      { token: "annotation", foreground: "6A3FA0", fontStyle: "italic" },
      { token: "attribute", foreground: "6A3FA0", fontStyle: "italic" },
      { token: "invalid", foreground: "B23A3A", fontStyle: "underline" },
    ],
    colors: {
      "editor.background": "#F3F3F3",
      "editor.foreground": "#1F1F1F",
      "editorLineNumber.foreground": "#6E6E6E",
      "editorLineNumber.activeForeground": "#1B1B1B",
      "editorCursor.foreground": "#1B1B1B",
      "editor.selectionBackground": "#C4C4C4",
      "editor.inactiveSelectionBackground": "#D8D8D8",
      "editor.lineHighlightBackground": "#EAEAEA",
      "editor.lineHighlightBorder": "#00000000",
      "editor.findMatchBackground": "#B5B5B5",
      "editor.findMatchBorder": "#1B1B1B",
      "editor.findMatchHighlightBackground": "#DDDDDD",
      "editor.findMatchHighlightBorder": "#737373",
      "editor.wordHighlightBackground": "#DDDDDD",
      "editor.wordHighlightStrongBackground": "#D4D4D4",
      "editor.selectionHighlightBackground": "#DFDFDF",
      "editorGutter.background": "#F3F3F3",
      "editorBracketMatch.background": "#DCDCDC",
      "editorBracketMatch.border": "#737373",
      "editorBracketHighlight.foreground1": "#2A5FB8",
      "editorBracketHighlight.foreground2": "#0F6F72",
      "editorBracketHighlight.foreground3": "#6A3FA0",
      "editorBracketHighlight.foreground4": "#8A5A06",
      "editorBracketHighlight.foreground5": "#276A41",
      "editorBracketHighlight.foreground6": "#4A515A",
      "editorBracketHighlight.unexpectedBracket.foreground": "#B23A3A",
      "editorIndentGuide.background1": "#D6D6D6",
      "editorIndentGuide.activeBackground1": "#ABABAB",
      "editorBracketPairGuide.background1": "#D6D6D6",
      "editorBracketPairGuide.activeBackground1": "#ABABAB",
      "editorWidget.background": "#F8F8F8",
      "editorWidget.border": "#C8C8C8",
      "editorHoverWidget.background": "#F8F8F8",
      "editorHoverWidget.border": "#C8C8C8",
      "editorSuggestWidget.background": "#F8F8F8",
      "editorSuggestWidget.border": "#C8C8C8",
      "editorSuggestWidget.selectedBackground": "#E3E3E3",
      "editorSuggestWidget.highlightForeground": "#1B1B1B",
      "list.activeSelectionBackground": "#E3E3E3",
      "list.activeSelectionForeground": "#1B1B1B",
      focusBorder: "#262626",
      "inputOption.activeBorder": "#262626",
      "inputOption.activeBackground": "#D4D4D4",
      "input.background": "#F8F8F8",
      "input.border": "#C8C8C8",
      "editorError.foreground": "#B23A3A",
      "editorWarning.foreground": "#8A5A06",
      "editorInfo.foreground": "#2A5FB8",
      "editorOverviewRuler.errorForeground": "#B23A3A",
      "editorOverviewRuler.warningForeground": "#8A5A06",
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
      "editorLink.activeForeground": "#2A5FB8",
    },
  });
};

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
  const { resolvedTheme, reduceMotion } = useTheme();
  const editorTheme = resolvedTheme === "dark" ? darkThemeName : lightThemeName;
  const actions = useRef({ onRun, onSubmit });
  actions.current = { onRun, onSubmit };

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
      beforeMount={defineEditorThemes}
      onMount={handleMount}
      theme={editorTheme}
      options={{
        accessibilitySupport: "auto",
        ariaLabel: "Solution code editor",
        automaticLayout: true,
        bracketPairColorization: { enabled: true },
        cursorBlinking: reduceMotion ? "solid" : "smooth",
        hideCursorInOverviewRuler: true,
        guides: { bracketPairs: true, indentation: true },
        fontFamily: '"IBM Plex Mono", monospace',
        fontLigatures: true,
        fontSize: preferences.fontSize,
        lineHeight: 22,
        lineNumbersMinChars: 3,
        minimap: { enabled: preferences.minimap, scale: 1 },
        padding: { top: 6, bottom: 18 },
        quickSuggestions: true,
        suggestOnTriggerCharacters: true,
        scrollBeyondLastLine: false,
        smoothScrolling: !reduceMotion,
        tabSize: preferences.tabSize,
        wordWrap: preferences.wordWrap ? "on" : "off",
      }}
    />
  );
}
