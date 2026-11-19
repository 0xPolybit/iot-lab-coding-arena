import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BrowserRouter,
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import {
  Activity,
  BookOpenText,
  ChevronDown,
  ChevronRight,
  Code2,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings2,
  ShieldCheck,
  SunMoon,
  Trophy,
} from "lucide-react";
import { AuthProvider } from "../auth/AuthProvider";
import { useAuth } from "../auth/useAuth";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { BrandLogo } from "../components/BrandLogo";
import { TitleBar } from "../components/TitleBar";
import { ToastProvider } from "../components/ToastProvider";
import { useToast } from "../components/toastContext";
import { BootstrapAdminPage } from "../features/auth/BootstrapAdminPage";
import { SignInPage } from "../features/auth/SignInPage";
import { getBootstrapStatus, INITIAL_ADMIN_EMAIL } from "../firebase/bootstrap";
import { firebaseAuthConfig } from "../firebase/client";
import {
  LOCAL_PREFERENCE_KEYS,
  LOCAL_PREFERENCES_RESET_EVENT,
} from "../features/settings/localPreferences";
import { navigationForRole, type ShellNavId } from "./navigation";
import { ThemeProvider } from "./ThemeProvider";
import { useTheme, type ThemePreference } from "./themeContext";
import type { UserRole } from "../types/models";

const WeeklyWorkspace = lazy(() =>
  import("../features/editor/WeeklyWorkspace").then((module) => ({
    default: module.WeeklyWorkspace,
  })),
);
const QuestionsPage = lazy(() =>
  import("../features/questions/QuestionsPage").then((module) => ({
    default: module.QuestionsPage,
  })),
);
const LeaderboardPage = lazy(() =>
  import("../features/leaderboard/LeaderboardPage").then((module) => ({
    default: module.LeaderboardPage,
  })),
);
const SettingsPage = lazy(() =>
  import("../features/settings/SettingsPage").then((module) => ({ default: module.SettingsPage })),
);
const AdminPage = lazy(() =>
  import("../features/admin/AdminPage").then((module) => ({ default: module.AdminPage })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 },
  },
});

const preferenceKey = LOCAL_PREFERENCE_KEYS.sidebarCollapsed;
const pathTitles: Record<string, string> = {
  "/arena": "Company sheet workspace",
  "/questions": "Company Sheets",
  "/leaderboard": "Leaderboard",
  "/settings": "Settings",
  "/admin": "Admin",
};

function getRouteTitle(pathname: string): string {
  if (pathname.startsWith("/week/") || pathname.startsWith("/sheet/")) return "Question workspace";
  return pathTitles[pathname] ?? "Coding Arena";
}

const navIcons = {
  questions: BookOpenText,
  leaderboard: Trophy,
  admin: ShieldCheck,
  settings: Settings2,
} satisfies Record<ShellNavId, typeof BookOpenText>;

const roleLabel: Record<UserRole, string> = {
  guest: "Guest",
  member: "Member",
  admin: "Admin",
};

const roleTone: Record<UserRole, "quiet" | "default" | "strong"> = {
  guest: "quiet",
  member: "default",
  admin: "strong",
};

function readSidebarPreference(): boolean {
  try {
    return window.localStorage.getItem(preferenceKey) === "true";
  } catch {
    return false;
  }
}

function SessionLoadingScreen() {
  return (
    <main className="session-loading" role="status" aria-live="polite">
      <div className="brand-mark" aria-hidden="true">
        <BrandLogo />
      </div>
      <div className="session-loading-copy">
        <strong>Restoring your workspace</strong>
        <span>Checking your KIIT account and lab access</span>
      </div>
      <span className="loading-track" aria-hidden="true">
        <span />
      </span>
    </main>
  );
}

function RouteLoading({ label }: { label: string }) {
  return (
    <section className="route-loading" aria-busy="true" aria-label={`Loading ${label}`}>
      <div className="route-loading-heading" />
      <div className="route-loading-copy" />
      <div className="route-loading-panel">
        <span />
        <span />
        <span />
      </div>
    </section>
  );
}

interface BoundaryState {
  error: Error | null;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <>
          <TitleBar />
          <main className="fatal-error-screen">
            <div className="fatal-error-mark">
              <Code2 size={18} />
            </div>
            <h1>The workspace could not start</h1>
            <p>{this.state.error.message || "An unexpected application error occurred."}</p>
            <Button variant="secondary" onClick={() => this.setState({ error: null })}>
              Try again
            </Button>
          </main>
        </>
      );
    }
    return this.props.children;
  }
}

class RouteErrorBoundary extends Component<{ children: ReactNode; label: string }, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <section className="route-error-state" role="alert">
          <div className="route-error-icon">
            <Activity size={17} />
          </div>
          <div>
            <h2>{this.props.label} could not load</h2>
            <p>{this.state.error.message || "The page hit an unexpected error."}</p>
            <Button variant="secondary" size="sm" onClick={() => this.setState({ error: null })}>
              Try this page again
            </Button>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}

function RouteView({ label, children }: { label: string; children: ReactNode }) {
  const location = useLocation();
  return (
    <RouteErrorBoundary key={location.pathname} label={label}>
      <Suspense fallback={<RouteLoading label={label} />}>{children}</Suspense>
    </RouteErrorBoundary>
  );
}

function AppShell() {
  const { user, signOut } = useAuth();
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();
  const { pushToast } = useToast();
  const location = useLocation();
  const isWorkspaceRoute =
    location.pathname === "/arena" ||
    /^\/(?:week|sheet)\/[^/]+\/question\/[^/]+\/?$/.test(location.pathname);
  const [collapsed, setCollapsed] = useState(readSidebarPreference);

  useEffect(() => {
    if (user?.role !== "admin") return;

    let cancelled = false;
    const markerKey = `github-company-catalog-cleanup:v1:${firebaseAuthConfig.projectId}:${user.uid}`;
    const removeLegacyCatalogCopies = async () => {
      try {
        try {
          if (window.localStorage.getItem(markerKey) === "complete") return;
        } catch {
          // Continue with the Firestore cleanup if local caching is unavailable.
        }

        const { removeLegacyCompanyQuestionData } = await import("../firebase/admin");
        const deletedCount = await removeLegacyCompanyQuestionData();
        if (cancelled) return;
        try {
          window.localStorage.setItem(markerKey, "complete");
        } catch {
          // A missing local cache only means the idempotent cleanup can repeat next launch.
        }

        if (deletedCount === 0) return;
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["company-sheets-catalog"] }),
          queryClient.invalidateQueries({ queryKey: ["admin-company-sheets"] }),
          queryClient.invalidateQueries({ queryKey: ["accessible-company-sheet"] }),
          queryClient.invalidateQueries({ queryKey: ["questions"] }),
        ]);
        if (!cancelled) {
          pushToast({
            title: "Company question catalog moved",
            message: `Removed ${deletedCount} copied question documents from Firestore. Attempts and submissions were kept.`,
            tone: "success",
          });
        }
      } catch (error) {
        if (!cancelled) {
          pushToast({
            title: "Old company question copies could not be removed",
            message:
              error instanceof Error ? error.message : "Check your connection and try again.",
            tone: "error",
          });
        }
      }
    };

    void removeLegacyCatalogCopies();
    return () => {
      cancelled = true;
    };
  }, [pushToast, queryClient, user?.role, user?.uid]);

  useEffect(() => {
    try {
      window.localStorage.setItem(preferenceKey, String(collapsed));
    } catch {
      // The shell still works when local preferences are unavailable.
    }
  }, [collapsed]);

  useEffect(() => {
    const resetSidebar = () => setCollapsed(false);
    window.addEventListener(LOCAL_PREFERENCES_RESET_EVENT, resetSidebar);
    return () => window.removeEventListener(LOCAL_PREFERENCES_RESET_EVENT, resetSidebar);
  }, []);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "b") return;
      if (event.target instanceof HTMLElement) {
        if (
          event.target.isContentEditable ||
          event.target.closest("input, textarea, select, [contenteditable='true']")
        ) {
          return;
        }
      }
      event.preventDefault();
      setCollapsed((current) => !current);
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  if (!user) return <Navigate to="/signin" replace />;

  const navigation = navigationForRole(user.role);
  const activeTitle = getRouteTitle(location.pathname);
  const currentRole = roleLabel[user.role];

  async function handleSignOut() {
    try {
      await signOut();
    } catch (error) {
      pushToast({
        title: "Could not sign out",
        message: error instanceof Error ? error.message : "Please try again.",
        tone: "error",
      });
    }
  }

  return (
    <div className={`app-frame${collapsed ? " sidebar-collapsed" : ""}`}>
      <aside
        className={`sidebar${collapsed ? " is-collapsed" : " is-expanded"}`}
        aria-label="Application sidebar"
      >
        <div className="shell-brand">
          <Link className="brand-lockup" to="/questions" aria-label="IoT Lab Coding Arena home">
            <span className="brand-mark" aria-hidden="true">
              <BrandLogo />
            </span>
            <span className="brand-wordmark">
              <strong>IoT Lab</strong>
              <span>Coding Arena</span>
            </span>
          </Link>
          <button
            className="sidebar-toggle"
            type="button"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            aria-keyshortcuts="Control+B Meta+B"
            title={`${collapsed ? "Expand" : "Collapse"} sidebar (Ctrl/Cmd+B)`}
            onClick={() => setCollapsed((current) => !current)}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        <div className="sidebar-context">
          <span className="context-signal" aria-hidden="true" />
          <span>KIIT · Company interview practice</span>
        </div>

        <nav className="shell-nav" aria-label="Main navigation">
          {(["competition", "admin", "account"] as const).map((group) => {
            const items = navigation.filter((item) => item.group === group);
            if (items.length === 0) return null;
            const label =
              group === "competition" ? "Practice" : group === "admin" ? "Management" : "Account";
            return (
              <div className={`nav-group nav-group-${group}`} key={group}>
                <div className="nav-caption">{label}</div>
                {items.map((item) => {
                  const Icon = navIcons[item.id];
                  const isWeeklyRoute =
                    item.id === "questions" &&
                    (location.pathname === "/arena" ||
                      location.pathname.startsWith("/questions") ||
                      location.pathname.startsWith("/week/") ||
                      location.pathname.startsWith("/sheet/"));
                  const isActive = isWeeklyRoute || location.pathname === item.to;
                  return (
                    <Link
                      className={`nav-link${isActive ? " active" : ""}`}
                      to={item.to}
                      key={item.id}
                      aria-label={item.label}
                      aria-current={isActive ? "page" : undefined}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                      <span>{item.label}</span>
                      {isActive && <span className="nav-link-signal" aria-hidden="true" />}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="local-note">
            <span className="local-note-icon" aria-hidden="true">
              <Activity size={15} />
            </span>
            <span className="local-note-copy">
              <strong>Local execution</strong>
              <span>Code stays on this device</span>
            </span>
          </div>

          <details className="account-menu">
            <summary
              className="account-trigger"
              aria-label={`Account options for ${user.displayName}`}
            >
              {user.photoURL ? (
                <img
                  className="avatar"
                  src={user.photoURL}
                  alt="Google profile avatar"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="avatar avatar-initial" aria-label="Google profile avatar">
                  {user.displayName.slice(0, 1).toUpperCase()}
                </span>
              )}
              <span className="account-copy">
                <strong>{user.displayName}</strong>
                <span>{user.email}</span>
                <Badge tone={roleTone[user.role]}>{currentRole}</Badge>
              </span>
              <ChevronDown className="account-chevron" size={14} aria-hidden="true" />
            </summary>
            <div className="account-popover">
              <div className="account-popover-identity">
                <strong>{user.displayName}</strong>
                <span>{user.email}</span>
                <Badge tone={roleTone[user.role]}>{currentRole}</Badge>
              </div>
              <button
                className="account-signout"
                type="button"
                onClick={() => void handleSignOut()}
              >
                <LogOut size={15} aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          </details>
        </div>
      </aside>

      {!collapsed && (
        <button
          className="mobile-sidebar-backdrop"
          type="button"
          aria-label="Close navigation"
          onClick={() => setCollapsed(true)}
        />
      )}

      <div className="main-column">
        <header className="topbar">
          <div className="topbar-start">
            <span className="breadcrumb-root">Coding Arena</span>
            <ChevronRight size={14} aria-hidden="true" />
            <strong className="breadcrumb-current">{activeTitle}</strong>
          </div>
          <div className="topbar-actions">
            <span className="desktop-badge">
              <span className="status-dot" aria-hidden="true" /> Local runner
            </span>
            <label className="theme-control">
              <SunMoon size={15} aria-hidden="true" />
              <span className="sr-only">Color theme</span>
              <select
                aria-label="Color theme"
                value={theme}
                onChange={(event) => setTheme(event.target.value as ThemePreference)}
              >
                <option value="system">System</option>
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </label>
          </div>
        </header>
        <main className={`page-scroll${isWorkspaceRoute ? " page-scroll-workspace" : ""}`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function RequireAuthentication() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <SessionLoadingScreen />;
  if (!user) return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

function AdminRoute() {
  const { user, loading } = useAuth();
  if (loading) return <RouteLoading label="Admin" />;
  if (!user) return <Navigate to="/signin" replace />;
  if (user.role !== "admin") {
    return (
      <section className="route-denied" role="status">
        <div className="route-error-icon">
          <ShieldCheck size={17} />
        </div>
        <div>
          <h2>Admin access required</h2>
          <p>
            Access is assigned by IoT Lab administrators and loaded from your Firestore profile.
          </p>
          <Link className="text-action" to="/questions">
            Return to company sheets <ChevronRight size={14} />
          </Link>
        </div>
      </section>
    );
  }
  return (
    <RouteView label="Admin">
      <AdminPage />
    </RouteView>
  );
}

function BootstrapStatusError({ retry }: { retry: () => void }) {
  return (
    <main className="bootstrap-status-screen">
      <section className="bootstrap-status-panel" aria-labelledby="bootstrap-status-title">
        <div className="route-error-icon">
          <Activity size={17} />
        </div>
        <h1 id="bootstrap-status-title">Administrator setup unavailable</h1>
        <p>Could not check the one-time setup record. Check your connection and try again.</p>
        <Button variant="secondary" onClick={retry}>
          Check setup again
        </Button>
      </section>
    </main>
  );
}

function AuthenticatedApp() {
  const { user, loading } = useAuth();
  const bootstrapCandidate = user?.email === INITIAL_ADMIN_EMAIL && user.role === "guest";
  const bootstrapQuery = useQuery({
    queryKey: ["system-bootstrap"],
    queryFn: getBootstrapStatus,
    enabled: bootstrapCandidate,
  });

  if (loading) return <SessionLoadingScreen />;
  if (!user) {
    return (
      <Routes>
        <Route path="signin" element={<SignInPage />} />
        <Route path="*" element={<Navigate to="/signin" replace />} />
      </Routes>
    );
  }
  if (bootstrapCandidate && bootstrapQuery.isPending) return <SessionLoadingScreen />;
  if (bootstrapCandidate && bootstrapQuery.isError) {
    return <BootstrapStatusError retry={() => void bootstrapQuery.refetch()} />;
  }
  if (bootstrapCandidate && !bootstrapQuery.data) return <BootstrapAdminPage />;
  if (bootstrapCandidate && bootstrapQuery.data?.initialized !== true) {
    return (
      <main className="bootstrap-status-screen">
        <section className="bootstrap-status-panel" aria-labelledby="bootstrap-invalid-title">
          <div className="route-error-icon">
            <ShieldCheck size={17} />
          </div>
          <h1 id="bootstrap-invalid-title">Administrator setup needs attention</h1>
          <p>
            A bootstrap record exists but is incomplete. The one-time setup was not restarted to
            protect the administrator role.
          </p>
        </section>
      </main>
    );
  }

  return (
    <Routes>
      <Route element={<RequireAuthentication />}>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/questions" replace />} />
          <Route
            path="questions"
            element={
              <RouteView label="Company Sheets">
                <QuestionsPage />
              </RouteView>
            }
          />
          <Route
            path="leaderboard"
            element={
              <RouteView label="Leaderboard">
                <LeaderboardPage />
              </RouteView>
            }
          />
          <Route
            path="settings"
            element={
              <RouteView label="Settings">
                <SettingsPage />
              </RouteView>
            }
          />
          <Route
            path="arena"
            element={
              <RouteView label="Coding workspace">
                <WeeklyWorkspace />
              </RouteView>
            }
          />
          <Route
            path="sheet/:sheetId/question/:questionId"
            element={
              <RouteView label="Question workspace">
                <WeeklyWorkspace />
              </RouteView>
            }
          />
          <Route
            path="week/:weekId/question/:questionId"
            element={
              <RouteView label="Question workspace">
                <WeeklyWorkspace />
              </RouteView>
            }
          />
          <Route path="admin" element={<AdminRoute />} />
          <Route path="*" element={<Navigate to="/questions" replace />} />
        </Route>
      </Route>
      <Route path="signin" element={<Navigate to="/questions" replace />} />
      <Route path="*" element={<Navigate to="/questions" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ThemeProvider>
            <ToastProvider>
              <TitleBar />
              <BrowserRouter>
                <AuthenticatedApp />
              </BrowserRouter>
            </ToastProvider>
          </ThemeProvider>
        </AuthProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}
