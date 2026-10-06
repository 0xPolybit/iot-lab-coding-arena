import { useState } from "react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  NavLink,
  useLocation,
} from "react-router-dom";
import {
  Activity,
  BookOpenText,
  ChevronRight,
  Code2,
  FlaskConical,
  LogOut,
  Settings2,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { AuthProvider } from "../auth/AuthProvider";
import { useAuth } from "../auth/useAuth";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { SectionDivider } from "../components/ui/SectionDivider";
import { SignInPage } from "../features/auth/SignInPage";
import { BootstrapAdminPage } from "../features/auth/BootstrapAdminPage";
import { WeeklyWorkspace } from "../features/editor/WeeklyWorkspace";
import { QuestionsPage } from "../features/questions/QuestionsPage";
import { LeaderboardPage } from "../features/leaderboard/LeaderboardPage";
import { SettingsPage } from "../features/settings/SettingsPage";
import { AdminPage } from "../features/admin/AdminPage";
import { getBootstrapStatus, INITIAL_ADMIN_EMAIL } from "../firebase/bootstrap";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 },
  },
});

function LoadingScreen() {
  return (
    <main className="grid min-h-screen place-items-center bg-background">
      <div className="flex items-center gap-3 text-muted" role="status" aria-live="polite">
        <span className="size-2 rounded-full bg-signal" />
        <span>Connecting to the Coding Arena</span>
      </div>
    </main>
  );
}

const sections = [
  { to: "/arena", label: "Weekly workspace", icon: FlaskConical },
  { to: "/questions", label: "Questions", icon: BookOpenText },
  { to: "/leaderboard", label: "Leaderboard", icon: Trophy },
];

const sectionTitles: Record<string, string> = {
  "/arena": "Weekly workspace",
  "/questions": "Question library",
  "/leaderboard": "Leaderboard",
  "/settings": "Settings",
  "/admin": "Administration",
};

function AppShell() {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [signOutError, setSignOutError] = useState<string | null>(null);

  async function handleSignOut() {
    setSignOutError(null);
    try {
      await signOut();
    } catch (error) {
      setSignOutError(error instanceof Error ? error.message : "Could not sign out.");
    }
  }

  if (!user) return <LoadingScreen />;

  return (
    <div className="app-frame">
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <Code2 size={17} strokeWidth={2.2} />
          </div>
          <div className="brand-wordmark">
            <strong>IoT Lab</strong>
            <span>Coding Arena</span>
          </div>
        </div>

        <div className="sidebar-context">
          <span className="context-signal" />
          <span>KIIT · Student workspace</span>
        </div>

        <nav className="nav-group" aria-label="Workspace">
          <div className="nav-caption">Workspace</div>
          {sections.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            >
              <Icon size={16} strokeWidth={1.8} />
              <span>{label}</span>
              {to === "/arena" && <span className="nav-link-signal" aria-hidden="true" />}
            </NavLink>
          ))}
        </nav>

        <nav className="nav-group secondary-nav" aria-label="Account">
          <div className="nav-caption">Account</div>
          <NavLink
            to="/settings"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            <Settings2 size={16} strokeWidth={1.8} />
            <span>Settings</span>
          </NavLink>
          {user.role === "admin" && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            >
              <ShieldCheck size={16} strokeWidth={1.8} />
              <span>Admin tools</span>
            </NavLink>
          )}
        </nav>

        <div className="sidebar-bottom">
          <div className="local-note">
            <div className="local-note-icon">
              <Activity size={15} />
            </div>
            <div>
              <strong>Local execution</strong>
              <span>Your code runs on this device</span>
            </div>
          </div>
          <SectionDivider />
          <div className="account-row">
            {user.photoURL ? (
              <img className="avatar" src={user.photoURL} alt="" referrerPolicy="no-referrer" />
            ) : (
              <div className="avatar avatar-initial" aria-hidden="true">
                {user.displayName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="account-copy">
              <strong>{user.displayName}</strong>
              <span>{user.email}</span>
            </div>
            <Badge tone={user.role === "admin" ? "warning" : "quiet"}>{user.role}</Badge>
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb">
            <span>IoT Lab</span>
            <ChevronRight size={14} aria-hidden="true" />
            <strong>{sectionTitles[location.pathname] ?? "Coding Arena"}</strong>
          </div>
          <div className="topbar-actions">
            <Badge className="desktop-badge">
              <span className="status-dot" /> Spark project
            </Badge>
            <Button variant="ghost" size="sm" onClick={() => void handleSignOut()}>
              <LogOut size={15} />
              <span>Sign out</span>
            </Button>
          </div>
        </header>
        {signOutError && (
          <p className="page-error toast-error" role="alert">
            {signOutError}
          </p>
        )}
        <main className="page-scroll">
          <Outlet />
        </main>
      </div>
    </div>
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

  if (loading) return <LoadingScreen />;
  if (!user) return <SignInPage />;
  if (bootstrapCandidate && bootstrapQuery.isPending) return <LoadingScreen />;
  if (bootstrapCandidate && bootstrapQuery.isError) {
    return (
      <main className="signin-screen">
        <section className="signin-panel" aria-labelledby="bootstrap-status-title">
          <div className="signin-panel-inner">
            <h2 id="bootstrap-status-title">Administrator setup unavailable</h2>
            <p role="alert">{bootstrapQuery.error.message}</p>
            <Button variant="secondary" onClick={() => void bootstrapQuery.refetch()}>
              Check setup again
            </Button>
          </div>
        </section>
      </main>
    );
  }
  if (bootstrapCandidate && !bootstrapQuery.data) return <BootstrapAdminPage />;
  if (bootstrapCandidate && bootstrapQuery.data?.initialized !== true) {
    return (
      <main className="signin-screen">
        <section className="signin-panel" aria-labelledby="bootstrap-invalid-title">
          <div className="signin-panel-inner">
            <h2 id="bootstrap-invalid-title">Administrator setup needs attention</h2>
            <p role="alert">
              A bootstrap record already exists but is incomplete. The one-time setup was not
              restarted to protect the administrator role.
            </p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/arena" replace />} />
        <Route path="arena" element={<WeeklyWorkspace />} />
        <Route path="questions" element={<QuestionsPage />} />
        <Route path="leaderboard" element={<LeaderboardPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route
          path="admin"
          element={user.role === "admin" ? <AdminPage /> : <Navigate to="/arena" replace />}
        />
        <Route path="*" element={<Navigate to="/arena" replace />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <AuthenticatedApp />
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
