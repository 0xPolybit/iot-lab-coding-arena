import { DitherAvatar } from "../../components/DitherAvatar";
import { useState, type ReactNode } from "react";
import { getTauriVersion, getVersion } from "@tauri-apps/api/app";
import { isTauri } from "@tauri-apps/api/core";
import { useQuery } from "@tanstack/react-query";
import { getDocFromServer } from "firebase/firestore";
import { ArrowsClockwiseIcon } from "@phosphor-icons/react";
import packageMetadata from "../../../package.json";
import { useAuth } from "../../auth/useAuth";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { navigationForRole } from "../../app/navigation";
import { useTheme, type ThemePreference } from "../../app/themeContext";
import { userDocument } from "../../firebase/collections";
import { useCompilerAvailability } from "../../hooks/useCompilerAvailability";
import { useToast } from "../../components/toastContext";
import { DEFAULT_EDITOR_PREFERENCES } from "../editor/workspaceStorage";
import { useEditorPreferences } from "../editor/useEditorPreferences";
import {
  readDefaultLanguage,
  resetLayoutPreferences,
  saveDefaultLanguage,
  type DisplayDensity,
} from "./localPreferences";
import type { ProgrammingLanguage, UserRole } from "../../types/models";

const languages: { value: ProgrammingLanguage; label: string }[] = [
  { value: "rust", label: "Rust" },
  { value: "cpp", label: "C++20" },
  { value: "python", label: "Python 3" },
  { value: "java", label: "Java" },
  { value: "javascript", label: "JavaScript (Node.js)" },
];

const roleTone: Record<UserRole, "quiet" | "default" | "strong"> = {
  guest: "quiet",
  member: "default",
  admin: "strong",
};

function platformName(): string {
  if (!isTauri()) return "Browser preview";
  const agent = navigator.userAgent.toLowerCase();
  if (agent.includes("windows")) return "Windows";
  if (agent.includes("mac os") || agent.includes("macintosh")) return "macOS";
  if (agent.includes("linux")) return "Linux";
  return "Desktop platform";
}

function AccountAvatar({ name, photoURL }: { name: string; photoURL: string | null }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="settings-avatar" aria-hidden="true">
      {photoURL && !failed ? (
        <img src={photoURL} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        <DitherAvatar name={name} />
      )}
    </span>
  );
}

function SettingsSection({
  id,
  title,
  action,
  children,
}: {
  id: string;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="settings-section" aria-labelledby={id}>
      <div className="settings-heading">
        <h2 id={id}>{title}</h2>
        {action}
      </div>
      <div className="surface-panel settings-panel">{children}</div>
    </section>
  );
}

function SettingsRow({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="settings-row">
      <span>{title}</span>
      <div className="settings-control">{children}</div>
    </div>
  );
}

function SettingsSwitch({
  title,
  checked,
  onChange,
}: {
  title: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="settings-row">
      {title}
      <input
        type="checkbox"
        role="switch"
        className="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}

export function SettingsPage() {
  const { user, signOut } = useAuth();
  const { pushToast } = useToast();
  const {
    contrast,
    setContrast,
    reduceMotion,
    setReduceMotion,
    theme,
    setTheme,
    density,
    setDensity,
  } = useTheme();
  const { preferences, updatePreferences } = useEditorPreferences();
  const [language, setLanguage] = useState(readDefaultLanguage);
  const [confirmReset, setConfirmReset] = useState(false);
  const firebaseProjectId: string = import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "";
  const compilerQuery = useCompilerAvailability();

  const connectivityQuery = useQuery({
    queryKey: ["firebase-connectivity", user?.uid],
    queryFn: async () => {
      if (!user) throw new Error("Sign in to check the connection.");
      await getDocFromServer(userDocument(user.uid));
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
    setContrast(false);
    setReduceMotion(false);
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
      <header className="page-header">
        <h1>Settings</h1>
      </header>

      <SettingsSection id="settings-account-title" title="Account">
        <div className="settings-row settings-account">
          <AccountAvatar
            name={user?.displayName ?? "KIIT student"}
            photoURL={user?.photoURL ?? null}
          />
          <strong>{user?.displayName ?? "KIIT student"}</strong>
          {user && (
            <Badge tone={roleTone[user.role]}>
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </Badge>
          )}
          <Button size="sm" onClick={() => void handleSignOut()}>
            Sign out
          </Button>
        </div>
      </SettingsSection>

      <SettingsSection id="settings-appearance-title" title="Appearance">
        <SettingsRow title="Color theme">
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
        <SettingsRow title="Workspace density">
          <select
            aria-label="Workspace density"
            value={density}
            onChange={(event) => setDensity(event.target.value as DisplayDensity)}
          >
            <option value="comfortable">Comfortable</option>
            <option value="compact">Compact</option>
          </select>
        </SettingsRow>
      </SettingsSection>

      <SettingsSection id="settings-accessibility-title" title="Accessibility">
        <SettingsSwitch
          title="Increase interface contrast"
          checked={contrast}
          onChange={setContrast}
        />
        <SettingsSwitch title="Reduce motion" checked={reduceMotion} onChange={setReduceMotion} />
      </SettingsSection>

      <SettingsSection id="settings-editor-title" title="Editor">
        <SettingsRow title="Font size">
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
        <SettingsRow title="Tab size">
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
        <SettingsRow title="Default language">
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
        <SettingsSwitch
          title="Word wrap"
          checked={preferences.wordWrap}
          onChange={(wordWrap) => updatePreferences({ wordWrap })}
        />
        <SettingsSwitch
          title="Minimap"
          checked={preferences.minimap}
          onChange={(minimap) => updatePreferences({ minimap })}
        />
      </SettingsSection>

      <SettingsSection
        id="settings-compilers-title"
        title="Compilers"
        action={
          <button
            type="button"
            className="page-icon-button"
            aria-label="Refresh compiler detection"
            title="Refresh compiler detection"
            disabled={compilerQuery.isFetching || !isTauri()}
            onClick={() => void compilerQuery.refetch()}
          >
            <ArrowsClockwiseIcon
              size={15}
              aria-hidden="true"
              className={compilerQuery.isFetching ? "is-refreshing" : undefined}
            />
          </button>
        }
      >
        {compilerQuery.isError && (
          <p className="panel-message" role="alert">
            Could not detect compilers: {compilerQuery.error.message}
          </p>
        )}
        {compilerQuery.isPending && (
          <p className="panel-message" role="status">
            Checking your compilers…
          </p>
        )}
        {compilerQuery.isSuccess && !isTauri() && (
          <p className="panel-message">Open the desktop app to detect your compilers.</p>
        )}
        {compilerQuery.isSuccess &&
          isTauri() &&
          compilerQuery.data.map((compiler) => (
            <div className="settings-row settings-compiler" key={compiler.language}>
              <span>{compiler.name}</span>
              <code title={compiler.diagnostic ?? compiler.command ?? undefined}>
                {compiler.command ??
                  (compiler.language === "cpp"
                    ? "No compatible C++ toolchain found"
                    : "Not found on PATH")}
              </code>
              <span className="settings-state" data-ready={compiler.available || undefined}>
                {compiler.available ? (compiler.version ?? "Available") : "Unavailable"}
              </span>
              {compiler.diagnostic && <small>{compiler.diagnostic}</small>}
            </div>
          ))}
      </SettingsSection>

      <SettingsSection id="settings-shortcuts-title" title="Keyboard shortcuts">
        {navigationForRole(user?.role ?? "guest").map(
          (item) =>
            item.shortcut && (
              <SettingsRow key={item.id} title={item.label}>
                <kbd>{item.shortcut}</kbd>
              </SettingsRow>
            ),
        )}
        <SettingsRow title="Search in Problems Bank">
          <kbd>Ctrl/Cmd + K</kbd>
        </SettingsRow>
        <SettingsRow title="Toggle Tab navigation in editor">
          <kbd>Ctrl + M</kbd>
        </SettingsRow>
        <SettingsRow title="Run code">
          <kbd>Ctrl/Cmd + Enter</kbd>
        </SettingsRow>
        <SettingsRow title="Submit solution">
          <kbd>Ctrl/Cmd + Shift + Enter</kbd>
        </SettingsRow>
      </SettingsSection>
      <SettingsSection id="settings-application-title" title="Application">
        <SettingsRow title="Firebase connection">
          <span className="settings-state" data-ready={connectivityQuery.isSuccess || undefined}>
            {connectivityQuery.isPending
              ? "Checking…"
              : connectivityQuery.isSuccess
                ? "Connected"
                : "Unavailable"}
          </span>
          <button
            type="button"
            className="page-icon-button"
            aria-label="Refresh Firebase connectivity"
            title="Check again"
            disabled={connectivityQuery.isFetching}
            onClick={() => void connectivityQuery.refetch()}
          >
            <ArrowsClockwiseIcon
              size={15}
              aria-hidden="true"
              className={connectivityQuery.isFetching ? "is-refreshing" : undefined}
            />
          </button>
        </SettingsRow>
        <SettingsRow title="Firebase project">
          <code>{firebaseProjectId || "Not configured"}</code>
        </SettingsRow>
        <SettingsRow title="App version">
          <code>{runtimeQuery.data?.appVersion ?? packageMetadata.version}</code>
        </SettingsRow>
        <SettingsRow title="Tauri version">
          <code>
            {runtimeQuery.isError ? "Unavailable" : (runtimeQuery.data?.tauriVersion ?? "Loading…")}
          </code>
        </SettingsRow>
        <SettingsRow title="Platform">
          <span>{platformName()}</span>
        </SettingsRow>
        {confirmReset ? (
          <div className="settings-row" role="alertdialog" aria-label="Confirm preference reset">
            <span>Reset all preferences? Drafts and sign-in are kept.</span>
            <div className="settings-control">
              <Button variant="ghost" size="sm" onClick={() => setConfirmReset(false)}>
                Cancel
              </Button>
              <Button variant="destructive" size="sm" onClick={handleReset}>
                Reset
              </Button>
            </div>
          </div>
        ) : (
          <SettingsRow title="Local preferences">
            <Button size="sm" onClick={() => setConfirmReset(true)}>
              Reset
            </Button>
          </SettingsRow>
        )}
      </SettingsSection>
    </div>
  );
}
