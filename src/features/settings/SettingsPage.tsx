import { useEffect, useState } from "react";
import { isTauri } from "@tauri-apps/api/core";
import { Check, CircleHelp, Cpu, Settings2 } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { PageHeading } from "../../components/PageHeading";
import { useAuth } from "../../auth/useAuth";
import { useTheme, type ThemePreference } from "../../app/themeContext";
import { useCompilerAvailability } from "../../hooks/useCompilerAvailability";
import { useEditorPreferences } from "../editor/useEditorPreferences";
import type { ProgrammingLanguage } from "../../types/models";

const languages: { value: ProgrammingLanguage; label: string }[] = [
  { value: "rust", label: "Rust" },
  { value: "cpp", label: "C++20" },
  { value: "python", label: "Python 3" },
  { value: "java", label: "Java" },
  { value: "javascript", label: "JavaScript (Node.js)" },
];

function initialLanguage(): ProgrammingLanguage {
  const saved = localStorage.getItem("coding-arena-language");
  return languages.some((language) => language.value === saved)
    ? (saved as ProgrammingLanguage)
    : "rust";
}

export function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [language, setLanguage] = useState(initialLanguage);
  const [saved, setSaved] = useState(false);
  const compilerQuery = useCompilerAvailability();
  const { preferences, updatePreferences } = useEditorPreferences();

  useEffect(() => {
    if (!saved) return;
    const timeout = window.setTimeout(() => setSaved(false), 1800);
    return () => window.clearTimeout(timeout);
  }, [saved]);

  function handleLanguageChange(value: string) {
    setLanguage(value as ProgrammingLanguage);
    localStorage.setItem("coding-arena-language", value);
    setSaved(true);
  }

  return (
    <div className="page-content settings-page">
      <PageHeading
        title="Settings"
        description="Set your appearance and editor defaults, then check this device’s toolchain."
      />
      <section className="settings-section">
        <div className="settings-section-heading">
          <div>
            <h2>Appearance</h2>
            <p>Choose a theme for this device. System follows your operating system setting.</p>
          </div>
        </div>
        <div className="settings-row">
          <div className="settings-label">
            <strong>Color theme</strong>
            <span>Saved locally and applied across the workspace.</span>
          </div>
          <div className="settings-control">
            <select
              aria-label="Color theme"
              value={theme}
              onChange={(event) => setTheme(event.target.value as ThemePreference)}
            >
              <option value="system">System</option>
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </div>
        </div>
      </section>
      <section className="settings-section">
        <div className="settings-section-heading">
          <div>
            <h2>Code editor</h2>
            <p>Monaco display preferences stay on this device and follow the selected theme.</p>
          </div>
        </div>
        <div className="settings-row">
          <div className="settings-label">
            <strong>Font size</strong>
            <span>Adjust the code text without changing interface text.</span>
          </div>
          <div className="settings-control">
            <select
              aria-label="Editor font size"
              value={preferences.fontSize}
              onChange={(event) => updatePreferences({ fontSize: Number(event.target.value) })}
            >
              {[12, 13, 14, 15, 16, 18, 20, 22].map((size) => (
                <option value={size} key={size}>
                  {size}px
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="settings-row">
          <div className="settings-label">
            <strong>Tab size</strong>
            <span>Spaces inserted when you press Tab in the editor.</span>
          </div>
          <div className="settings-control">
            <select
              aria-label="Editor tab size"
              value={preferences.tabSize}
              onChange={(event) =>
                updatePreferences({ tabSize: Number(event.target.value) as 2 | 4 })
              }
            >
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
            </select>
          </div>
        </div>
        <div className="settings-row">
          <div className="settings-label">
            <strong>Minimap</strong>
            <span>Show a compact code overview beside the editor.</span>
          </div>
          <div className="settings-control">
            <label className="settings-checkbox-label">
              <input
                type="checkbox"
                checked={preferences.minimap}
                onChange={(event) => updatePreferences({ minimap: event.target.checked })}
              />
              <span>{preferences.minimap ? "Shown" : "Hidden"}</span>
            </label>
          </div>
        </div>
      </section>
      <section className="settings-section">
        <div className="settings-section-heading">
          <div>
            <h2>Editor defaults</h2>
            <p>These preferences stay on this device.</p>
          </div>
        </div>
        <div className="settings-row">
          <div className="settings-label">
            <strong>Default language</strong>
            <span>Used when opening a question in the editor.</span>
          </div>
          <div className="settings-control">
            <select
              aria-label="Default language"
              value={language}
              onChange={(event) => handleLanguageChange(event.target.value)}
            >
              {languages.map((option) => (
                <option value={option.value} key={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {saved && (
              <span className="saved-indicator">
                <Check size={13} /> Saved
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div>
            <h2>Local compilers</h2>
            <p>Run and judging tools are detected from your system PATH.</p>
          </div>
          <button
            className="subtle-refresh"
            type="button"
            onClick={() => void compilerQuery.refetch()}
          >
            <Cpu size={15} /> Check again
          </button>
        </div>
        {compilerQuery.isError && (
          <p className="inline-error" role="alert">
            {compilerQuery.error.message}
          </p>
        )}
        {compilerQuery.isPending && (
          <div className="loading-row">
            <span className="context-signal" /> Checking this device…
          </div>
        )}
        {compilerQuery.isSuccess && !isTauri() && (
          <div className="compiler-browser-note">
            <CircleHelp size={16} /> Open the desktop app to detect and run local compilers.
          </div>
        )}
        {compilerQuery.isSuccess && isTauri() && (
          <div className="compiler-list">
            {compilerQuery.data.map((compiler) => (
              <div className="compiler-row" key={compiler.language}>
                <div>
                  <span className={`compiler-indicator${compiler.available ? " available" : ""}`} />
                  <strong>
                    {languages.find((item) => item.value === compiler.language)?.label ??
                      compiler.language}
                  </strong>
                </div>
                <span className="compiler-command">
                  {compiler.command
                    ? `${compiler.command}${compiler.version ? ` · ${compiler.version}` : ""}`
                    : "Not found on PATH"}
                </span>
                <Badge tone={compiler.available ? "signal" : "danger"}>
                  {compiler.available ? "Ready" : "Missing"}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div>
            <h2>Account</h2>
            <p>Access comes from your KIIT account and lab assignment.</p>
          </div>
        </div>
        <div className="settings-row account-settings-row">
          <div className="settings-label">
            <strong>{user?.displayName}</strong>
            <span>{user?.email}</span>
          </div>
          <Badge tone={user?.role === "admin" ? "warning" : "quiet"}>
            <Settings2 size={13} /> {user?.role}
          </Badge>
        </div>
      </section>
    </div>
  );
}
