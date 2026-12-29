import { isTauri } from "@tauri-apps/api/core";
import { DesktopProblemHandoff } from "./DesktopProblemHandoff";
import { useDesktopProblemNavigation } from "./useDesktopProblemNavigation";
import { DitherAvatar } from "../components/DitherAvatar";
import { Component, useEffect, useRef, lazy, Suspense, type ReactNode } from "react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import {
  BrowserRouter,
  HashRouter,
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  PulseIcon,
  BookOpenTextIcon,
  CaretRightIcon,
  CodeIcon,
  FlagCheckeredIcon,
  SlidersHorizontalIcon,
  ShieldCheckIcon,
  TrophyIcon,
} from "@phosphor-icons/react";
import { AuthProvider } from "../auth/AuthProvider";
import { useAuth } from "../auth/useAuth";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Tooltip, TooltipProvider } from "../components/ui/Tooltip";
import { AboutDialog } from "../components/about/AboutDialog";
import { BrandLogo } from "../components/BrandLogo";
import { TitleBar } from "../components/TitleBar";
import { ToastProvider } from "../components/ToastProvider";
import { BootstrapAdminPage } from "../features/auth/BootstrapAdminPage";
import { SignInPage } from "../features/auth/SignInPage";
import { getBootstrapStatus, INITIAL_ADMIN_EMAIL } from "../firebase/bootstrap";
import { navigationForRole, type ShellNavId } from "./navigation";
import { routeTrail } from "./titleTrail.js";
import { TitleTrailProvider } from "./TitleTrailProvider";
import { useTitleCrumbs, useRouteTitleTrail } from "./titleTrailContext";
import { ThemeProvider } from "./ThemeProvider";
import type { UserRole } from "../types/models";

const desktop = import.meta.env.MODE !== "pages" && isTauri();
const WeeklyWorkspace =
  import.meta.env.MODE === "pages"
    ? () => null
    : lazy(() =>
        import("../features/editor/WeeklyWorkspace").then((module) => ({
          default: module.WeeklyWorkspace,
        })),
      );
const QuestionsPage = lazy(() =>
  import("../features/questions/QuestionsPage").then((module) => ({
    default: module.QuestionsPage,
  })),
);
const CompanyQuestionsPage = lazy(() =>
  import("../features/questions/CompanyQuestionsPage").then((module) => ({
    default: module.CompanyQuestionsPage,
  })),
);
const EventsPage = lazy(() =>
  import("../features/events/EventsPage").then((module) => ({ default: module.EventsPage })),
);
const LeaderboardPage = lazy(() =>
  import("../features/leaderboard/LeaderboardPage").then((module) => ({
    default: module.LeaderboardPage,
  })),
);
const SettingsPage = lazy(() =>
  import("../features/settings/SettingsPage").then((module) => ({ default: module.SettingsPage })),
);
const ProfilePage = lazy(() =>
  import("../features/profile/ProfilePage").then((module) => ({ default: module.ProfilePage })),
);
const AdminPage = lazy(() =>
  import("../features/admin/AdminPage").then((module) => ({ default: module.AdminPage })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 },
  },
});

const navIcons = {
  questions: BookOpenTextIcon,
  events: FlagCheckeredIcon,
  leaderboard: TrophyIcon,
  admin: ShieldCheckIcon,
  settings: SlidersHorizontalIcon,
} satisfies Record<ShellNavId, typeof BookOpenTextIcon>;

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

function SessionLoadingScreen() {
  return (
    <main
      className="session-loading"
      role="status"
      aria-label="Loading your workspace"
      aria-live="polite"
    >
      <div className="brand-mark" aria-hidden="true">
        <BrandLogo />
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
              <CodeIcon size={18} />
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
            <PulseIcon size={17} />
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
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const main = useRef<HTMLElement>(null);
  const fallback = routeTrail(location.pathname);
  const crumbs = useTitleCrumbs();
  const title = (crumbs.length > 1 && crumbs[0].label === fallback[0]?.label ? crumbs : fallback)
    .map((crumb) => crumb.label)
    .reverse()
    .join(" - ");
  useEffect(() => {
    const original = document.title;
    if (title) document.title = title + " - IoT Lab Coding Arena";
    return () => {
      document.title = original;
    };
  }, [title]);
  useEffect(() => {
    if (!document.querySelector('[role="dialog"], [role="alertdialog"], dialog[open]')) {
      main.current?.focus({ preventScroll: true });
    }
  }, [location.pathname]);
  const role = user?.role;
  useEffect(() => {
    if (!role) return;
    function onKey(event: KeyboardEvent) {
      if (
        !role ||
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.shiftKey ||
        document.querySelector('[role="dialog"], [role="alertdialog"], dialog[open]')
      )
        return;
      if (event.altKey && !event.ctrlKey && !event.metaKey) {
        const item = navigationForRole(role).find((item) => item.shortcut === "Alt+" + event.key);
        if (item) {
          event.preventDefault();
          navigate(item.to);
        }
      } else if (
        !event.altKey &&
        event.ctrlKey !== event.metaKey &&
        event.key.toLowerCase() === "k"
      ) {
        const search = main.current?.querySelector<HTMLInputElement>("#company-search");
        if (search) {
          event.preventDefault();
          search.focus();
          search.select();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, role]);
  // Fallback crumbs for this route; a page replaces them with its own once its data loads.
  useRouteTitleTrail(fallback);
  const isWorkspaceRoute =
    desktop &&
    (location.pathname === "/arena" ||
      /^\/(?:week|sheet)\/[^/]+\/question\/[^/]+\/?$/.test(location.pathname));
  if (!user) return <Navigate to="/signin" replace />;

  const navigation = navigationForRole(user.role);
  const currentRole = roleLabel[user.role];

  return (
    <div className="app-frame">
      <button className="skip-main" onClick={() => main.current?.focus()}>
        Skip to main content
      </button>
      <TooltipProvider>
        <aside className="sidebar" aria-label="Application sidebar">
          <nav className="shell-nav" aria-label="Main navigation">
            {(["competition", "admin", "account"] as const).map((group) => {
              const items = navigation.filter((item) => item.group === group);
              if (items.length === 0) return null;
              const label =
                group === "competition" ? "Practice" : group === "admin" ? "Management" : "Account";
              return (
                <div className={`nav-group nav-group-${group}`} key={group}>
                  <div className="nav-caption">{label}</div>
                  {group === "account" && <AboutDialog />}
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
                      <Tooltip
                        key={item.id}
                        label={item.shortcut ? item.label + " - " + item.shortcut : item.label}
                      >
                        <Link
                          className={`nav-link${isActive ? " active" : ""}`}
                          to={item.to}
                          aria-label={item.label}
                          aria-keyshortcuts={item.shortcut}
                          aria-current={isActive ? "page" : undefined}
                        >
                          <Icon size={17} aria-hidden="true" />
                          <span>{item.label}</span>
                        </Link>
                      </Tooltip>
                    );
                  })}
                </div>
              );
            })}
          </nav>

          <div className="sidebar-bottom">
            <div className="local-note">
              <span className="local-note-icon" aria-hidden="true">
                <PulseIcon size={15} />
              </span>
              <span className="local-note-copy">
                <strong>Local execution</strong>
                <span>Code stays on this device</span>
              </span>
            </div>

            <Tooltip label={`Profile: ${user.displayName}`}>
              <Link
                className="account-trigger"
                to="/profile"
                aria-label={`View profile for ${user.displayName}`}
                aria-current={location.pathname.startsWith("/profile") ? "page" : undefined}
              >
                {user.photoURL ? (
                  <img className="avatar" src={user.photoURL} alt="" referrerPolicy="no-referrer" />
                ) : (
                  <DitherAvatar className="avatar" name={user.displayName} />
                )}
                <span className="account-copy">
                  <strong>{user.displayName}</strong>
                  <span>{user.email}</span>
                  <Badge tone={roleTone[user.role]}>{currentRole}</Badge>
                </span>
              </Link>
            </Tooltip>
          </div>
        </aside>
      </TooltipProvider>

      <div className="main-column">
        <main
          ref={main}
          tabIndex={-1}
          aria-label={fallback.at(-1)?.label || "Workspace"}
          className={`page-scroll${isWorkspaceRoute ? " page-scroll-workspace" : ""}`}
        >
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
          <ShieldCheckIcon size={17} />
        </div>
        <div>
          <h2>Admin access required</h2>
          <p>
            Access is assigned by IoT Lab administrators and loaded from your Firestore profile.
          </p>
          <Link className="text-action" to="/questions">
            Return to the Problems Bank <CaretRightIcon size={14} />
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
          <PulseIcon size={17} />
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

  useDesktopProblemNavigation(
    !loading && !!user && (!bootstrapCandidate || bootstrapQuery.data?.initialized === true),
  );

  if (loading) return <SessionLoadingScreen />;
  if (!user) {
    return (
      <Routes>
        <Route path="signin" element={<SignInPage />} />
        <Route path="*" element={<SignInPage />} />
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
            <ShieldCheckIcon size={17} />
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
              <RouteView label="Problems Bank">
                <QuestionsPage />
              </RouteView>
            }
          />
          <Route
            path="questions/:companySlug"
            element={
              <RouteView label="Problems Bank">
                <CompanyQuestionsPage />
              </RouteView>
            }
          />
          <Route
            path="events"
            element={
              <RouteView label="Events">
                <EventsPage />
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
            path="profile"
            element={
              <RouteView label="Profile">
                <ProfilePage />
              </RouteView>
            }
          />
          <Route
            path="profile/:uid"
            element={
              <RouteView label="Profile">
                <ProfilePage />
              </RouteView>
            }
          />
          <Route
            path="arena"
            element={
              <RouteView label="Coding workspace">
                {desktop ? <WeeklyWorkspace /> : <Navigate to="/questions" replace />}
              </RouteView>
            }
          />
          <Route
            path="sheet/:sheetId/question/:questionId"
            element={
              <RouteView label="Problem workspace">
                {desktop ? <WeeklyWorkspace /> : <DesktopProblemHandoff />}
              </RouteView>
            }
          />
          <Route
            path="week/:weekId/question/:questionId"
            element={
              <RouteView label="Problem workspace">
                {desktop ? <WeeklyWorkspace /> : <DesktopProblemHandoff />}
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

const Router = desktop ? BrowserRouter : HashRouter;

export function App() {
  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ThemeProvider>
            <ToastProvider>
              <TitleTrailProvider>
                <Router>
                  <TitleBar />
                  <AuthenticatedApp />
                </Router>
              </TitleTrailProvider>
            </ToastProvider>
          </ThemeProvider>
        </AuthProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}
