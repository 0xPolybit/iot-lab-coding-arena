import { useMemo, useState, type ReactNode } from "react";
import { getTauriVersion, getVersion } from "@tauri-apps/api/app";
import { isTauri } from "@tauri-apps/api/core";
import { useQuery } from "@tanstack/react-query";
import { getDocFromServer } from "firebase/firestore";
import { CircleHelp, Info, LogOut, RefreshCw, RotateCcw, ShieldCheck } from "lucide-react";
import packageMetadata from "../../../package.json";
import { useAuth } from "../../auth/useAuth";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { PageHeading } from "../../components/PageHeading";
import { useTheme, type ThemePreference } from "../../app/themeContext";
import { appSettingsDocument } from "../../firebase/collections";
import { firebaseAuthConfig } from "../../firebase/client";
import { useCompilerAvailability } from "../../hooks/useCompilerAvailability";
import { useToast } from "../../components/toastContext";
import { useCompetitionWeeks } from "../questions/useWeeklyQuestions";
import { getWeekLifecycle, selectFeaturedWeek } from "../questions/weekSelection.js";
import { DEFAULT_EDITOR_PREFERENCES } from "../editor/workspaceStorage";
import { useEditorPreferences } from "../editor/useEditorPreferences";
import {
  readDefaultLanguage,
  resetLayoutPreferences,
  saveDefaultLanguage,
  type DisplayDensity,
} from "./localPreferences";
import type { FirestoreDate, ProgrammingLanguage, UserRole, Week } from "../../types/models";

const languages: { value: ProgrammingLanguage; label: string }[] = [
  { value: "rust", label: "Rust" },
  { value: "cpp", label: "C++20" },
  { value: "python", label: "Python 3" },
  { value: "java", label: "Java" },
  { value: "javascript", label: "JavaScript (Node.js)" },
];
const emptyWeeks: Week[] = [];

const roleTone: Record<UserRole, "quiet" | "signal" | "warning"> = {
  guest: "quiet",
  member: "signal",
  admin: "warning",
};

function asDate(value: FirestoreDate): Date {
  return value instanceof Date ? value : value.toDate();
}

function formatDate(value: FirestoreDate): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(asDate(value));
}

function platformName(): string {
  if (!isTauri()) return "Browser preview";
  const agent = navigator.userAgent.toLowerCase();
  if (agent.includes("windows")) return "Windows";
  if (agent.includes("mac os") || agent.includes("macintosh")) return "macOS";
  if (agent.includes("linux")) return "Linux";
  return "Desktop platform";
}

function weekLabel(week: Week | null): string {
  if (!week) return "No competition week configured";
  const lifecycle = getWeekLifecycle(week);
  return `${week.title} · ${week.company} · ${lifecycle}`;
}

function AccountAvatar({ name, photoURL }: { name: string; photoURL: string | null }) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  return (
    <span className="settings-avatar" aria-hidden="true">
      {photoURL && !failed ? (
        <img src={photoURL} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        initials.toUpperCase() || "KI"
      )}
    </span>
  );
}

function SettingsRow({
  title,
  description,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`settings-row ${className}`.trim()}>
      <div className="settings-label">
        <strong>{title}</strong>
        {description && <span>{description}</span>}
      </div>
      <div className="settings-control">{children}</div>
    </div>
  );
}

export function SettingsPage() {
  const { user, signOut } = useAuth();
  const { pushToast } = useToast();
  const { theme, setTheme, density, setDensity } = useTheme();
  const { preferences, updatePreferences } = useEditorPreferences();
  const [language, setLanguage] = useState(readDefaultLanguage);
  const [confirmReset, setConfirmReset] = useState(false);
  const compilerQuery = useCompilerAvailability();
  const weeksQuery = useCompetitionWeeks();
  const weeks = weeksQuery.data ?? emptyWeeks;
  const currentWeek = useMemo(() => selectFeaturedWeek(weeks), [weeks]);

  const connectivityQuery = useQuery({
    queryKey: ["firebase-connectivity", user?.uid],
    queryFn: async () => {
      await getDocFromServer(appSettingsDocument());
      return Date.now();
    },
    enabled: Boolean(user?.uid),
    staleTime: 120_000,
    refetchInterval: 5 * 60_000,
    refetchOnWindowFocus: false,
    retry: 0,
  });

  const runtimeQuery = useQuery({
    queryKey: ["application-runtime-info"],
    queryFn: async () => {
      if (!isTauri()) {
        return { appVersion: packageMetadata.version, tauriVersion: "Unavailable in browser" };
      }
      const [appVersion, tauriVersion] = await Promise.all([getVersion(), getTauriVersion()]);
      return { appVersion, tauriVersion };
    },
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });

  async function handleSignOut() {
    try {
      await signOut();
    } catch {
      pushToast({
        title: "Could not sign out",
        message: "Your session is still active. Please try again.",
        tone: "error",
      });
    }
  }

  function handleLanguageChange(value: string) {
    const next = value as ProgrammingLanguage;
    setLanguage(next);
    saveDefaultLanguage(next);
  }

  function handleReset() {
    setTheme("system");
    setDensity("comfortable");
    updatePreferences(DEFAULT_EDITOR_PREFERENCES);
    handleLanguageChange("python");
    resetLayoutPreferences();
    setConfirmReset(false);
    pushToast({
      title: "Preferences reset",
      message: "Your code drafts and sign-in session were preserved.",
      tone: "success",
    });
  }

  return (
    <div className="page-content settings-page">
      <PageHeading
        title="Settings"
        description="Tune the workspace for this device and inspect its local toolchain."
      />

      <section className="settings-section" aria-labelledby="settings-profile-title">
        <div className="settings-section-heading">
          <div>
            <h2 id="settings-profile-title">Profile</h2>
            <p>Your identity comes from your verified Google account and Firestore role.</p>
          </div>
        </div>
        <div className="settings-row settings-profile-row">
          <div className="settings-profile-identity">
            <AccountAvatar
              name={user?.displayName ?? "KIIT student"}
              photoURL={user?.photoURL ?? null}
            />
            <div className="settings-label">
              <strong>{user?.displayName ?? "KIIT student"}</strong>
              <span>{user?.email ?? "No authenticated account"}</span>
            </div>
          </div>
          <div className="settings-profile-actions">
            {user && (
              <Badge tone={roleTone[user.role]}>
                <ShieldCheck size={13} aria-hidden="true" /> {user.role}
              </Badge>
            )}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => void handleSignOut()}
            >
              <LogOut size={14} aria-hidden="true" /> Sign out
            </Button>
          </div>
        </div>
      </section>

      <section className="settings-section" aria-labelledby="settings-appearance-title">
        <div className="settings-section-heading">
          <div>
            <h2 id="settings-appearance-title">Appearance</h2>
            <p>These choices are saved on this device and applied across the workspace.</p>
          </div>
        </div>
        <SettingsRow
          title="Color theme"
          description="System follows your operating system setting."
        >
          <select
            aria-label="Color theme"
            value={theme}
            onChange={(event) => setTheme(event.target.value as ThemePreference)}
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
            <option value="system">System</option>
          </select>
        </SettingsRow>
        <SettingsRow
          title="Workspace density"
          description="Adjust spacing in question, ranking, and settings lists."
        >
          <select
            aria-label="Workspace density"
            value={density}
            onChange={(event) => setDensity(event.target.value as DisplayDensity)}
          >
            <option value="comfortable">Comfortable</option>
            <option value="compact">Compact</option>
          </select>
        </SettingsRow>
      </section>

      <section className="settings-section" aria-labelledby="settings-editor-title">
        <div className="settings-section-heading">
          <div>
            <h2 id="settings-editor-title">Editor</h2>
            <p>Monaco reads these preferences when a question workspace is open.</p>
          </div>
        </div>
        <SettingsRow title="Font size" description="Code text size in pixels.">
          <select
            aria-label="Editor font size"
            value={preferences.fontSize}
            onChange={(event) => updatePreferences({ fontSize: Number(event.target.value) })}
          >
            {[11, 12, 13, 14, 15, 16, 18, 20, 22].map((size) => (
              <option value={size} key={size}>
                {size}px
              </option>
            ))}
          </select>
        </SettingsRow>
        <SettingsRow title="Tab size" description="Spaces inserted when you press Tab.">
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
        </SettingsRow>
        <SettingsRow title="Word wrap" description="Wrap long code lines inside the editor.">
          <label className="settings-checkbox-label">
            <input
              type="checkbox"
              checked={preferences.wordWrap}
              onChange={(event) => updatePreferences({ wordWrap: event.target.checked })}
            />
            <span>{preferences.wordWrap ? "On" : "Off"}</span>
          </label>
        </SettingsRow>
        <SettingsRow title="Minimap" description="Show a compact code overview beside the editor.">
          <label className="settings-checkbox-label">
            <input
              type="checkbox"
              checked={preferences.minimap}
              onChange={(event) => updatePreferences({ minimap: event.target.checked })}
            />
            <span>{preferences.minimap ? "Shown" : "Hidden"}</span>
          </label>
        </SettingsRow>
        <SettingsRow
          title="Default language"
          description="Used when opening a question without a saved draft."
        >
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
        </SettingsRow>
      </section>

      <section className="settings-section" aria-labelledby="settings-compilers-title">
        <div className="settings-section-heading">
          <div>
            <h2 id="settings-compilers-title">Compilers</h2>
            <p>Detected from this machine’s PATH; availability is local to this device.</p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={compilerQuery.isFetching || !isTauri()}
            onClick={() => void compilerQuery.refetch()}
          >
            <RefreshCw
              size={14}
              className={compilerQuery.isFetching ? "settings-spin" : undefined}
            />
            Refresh compiler detection
          </Button>
        </div>
        {compilerQuery.isError && (
          <p className="inline-error" role="alert">
            Could not detect compilers: {compilerQuery.error.message}
          </p>
        )}
        {compilerQuery.isPending && (
          <div className="loading-row" role="status">
            <span className="context-signal" /> Checking local toolchains…
          </div>
        )}
        {compilerQuery.isSuccess && !isTauri() && (
          <div className="compiler-browser-note">
            <CircleHelp size={16} /> Open the desktop app to detect local compilers.
          </div>
        )}
        {compilerQuery.isSuccess && isTauri() && (
          <div className="compiler-list" aria-label="Detected languages">
            {compilerQuery.data.map((compiler) => (
              <div className="compiler-row" key={compiler.language}>
                <div>
                  <span className={`compiler-indicator${compiler.available ? " available" : ""}`} />
                  <strong>{compiler.name}</strong>
                </div>
                <span
                  className="compiler-command"
                  title={compiler.diagnostic ?? compiler.command ?? "No executable found"}
                >
                  {compiler.command ??
                    (compiler.language === "cpp"
                      ? "No compatible C++ toolchain found"
                      : "Compiler or interpreter not found on PATH")}
                </span>
                <div className="compiler-status-cell">
                  <span className="compiler-version">
                    {compiler.version ?? "Version unavailable"}
                  </span>
                  <Badge tone={compiler.available ? "signal" : "danger"}>
                    {compiler.available ? "Available" : "Unavailable"}
                  </Badge>
                </div>
                {compiler.diagnostic && (
                  <small className="compiler-diagnostic">{compiler.diagnostic}</small>
                )}
              </div>
            ))}
          </div>
        )}
        <p className="settings-footnote">
          Detection checks that a small program can compile; it does not verify every library a
          challenge may need.
        </p>
      </section>

      <section className="settings-section" aria-labelledby="settings-application-title">
        <div className="settings-section-heading">
          <div>
            <h2 id="settings-application-title">Application</h2>
            <p>Runtime status and the active competition context.</p>
          </div>
        </div>
        <SettingsRow title="Application version">
          <span className="settings-value">
            {runtimeQuery.isError
              ? packageMetadata.version
              : (runtimeQuery.data?.appVersion ?? packageMetadata.version)}
          </span>
        </SettingsRow>
        <SettingsRow
          title="Firebase connectivity"
          description="Checked against Firestore; no credentials are shown."
        >
          <span
            className={`settings-connectivity${connectivityQuery.isSuccess ? " is-online" : ""}`}
          >
            <span aria-hidden="true" />
            {connectivityQuery.isPending
              ? "Checking…"
              : connectivityQuery.isSuccess
                ? "Connected"
                : "Unavailable"}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Refresh Firebase connectivity"
            disabled={connectivityQuery.isFetching}
            onClick={() => void connectivityQuery.refetch()}
          >
            <RefreshCw
              size={14}
              className={connectivityQuery.isFetching ? "settings-spin" : undefined}
            />
          </Button>
        </SettingsRow>
        <SettingsRow
          title="Current week"
          description="Selected using the competition schedule timestamps."
        >
          <span className="settings-value settings-week-value">
            {weeksQuery.isPending
              ? "Loading competition week…"
              : weeksQuery.isError
                ? "Could not load competition weeks"
                : weekLabel(currentWeek)}
            {currentWeek && !weeksQuery.isPending && (
              <small>
                {formatDate(currentWeek.startsAt)} – {formatDate(currentWeek.endsAt)}
              </small>
            )}
          </span>
        </SettingsRow>
        <SettingsRow
          title="Keyboard shortcuts"
          description="Use these from the relevant workspace."
        >
          <div className="settings-shortcuts">
            <Shortcut keys="Ctrl/Cmd + Enter" action="Run code" />
            <Shortcut keys="Ctrl/Cmd + Shift + Enter" action="Submit solution" />
            <Shortcut keys="Ctrl/Cmd + B" action="Collapse or expand sidebar" />
          </div>
        </SettingsRow>
        <SettingsRow
          title="Reset local preferences"
          description="Restore theme, density, editor defaults, language, and panel layout."
        >
          {!confirmReset ? (
            <Button type="button" variant="danger" size="sm" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={14} /> Reset preferences
            </Button>
          ) : (
            <div
              className="settings-reset-confirm"
              role="alertdialog"
              aria-label="Confirm preference reset"
            >
              <span>Saved drafts and sign-in stay untouched.</span>
              <Button type="button" variant="danger" size="sm" onClick={handleReset}>
                Reset
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </Button>
            </div>
          )}
        </SettingsRow>
      </section>

      <section className="settings-section" aria-labelledby="settings-diagnostics-title">
        <div className="settings-section-heading">
          <div>
            <h2 id="settings-diagnostics-title">Advanced diagnostics</h2>
            <p>
              Local identifiers help when reporting setup issues. Authentication tokens are never
              displayed.
            </p>
          </div>
        </div>
        <SettingsRow title="Firebase project ID">
          <code className="settings-mono-value">{firebaseAuthConfig.projectId}</code>
        </SettingsRow>
        <SettingsRow title="Firebase UID">
          <code className="settings-mono-value">{user?.uid ?? "Unavailable"}</code>
        </SettingsRow>
        <SettingsRow title="Tauri version">
          <span className="settings-value">
            {runtimeQuery.isError ? "Unavailable" : (runtimeQuery.data?.tauriVersion ?? "Loading…")}
          </span>
        </SettingsRow>
        <SettingsRow title="Platform">
          <span className="settings-value">{platformName()}</span>
        </SettingsRow>
        <div className="settings-diagnostic-note">
          <Info size={15} aria-hidden="true" />
          <span>
            Compiler name, executable, availability, and detected version are listed in Compilers
            above. Firebase ID tokens, Google OAuth tokens, refresh tokens, and credentials are not
            shown.
          </span>
        </div>
      </section>
    </div>
  );
}

function Shortcut({ keys, action }: { keys: string; action: string }) {
  return (
    <div className="settings-shortcut">
      <span>{action}</span>
      <kbd>{keys}</kbd>
    </div>
  );
}
