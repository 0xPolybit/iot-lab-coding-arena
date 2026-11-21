import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { useAuth } from "../../auth/useAuth";
import { useToast } from "../../components/toastContext";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { listMySubmissions } from "../../firebase/submissions";
import type { FirestoreDate, UserRole } from "../../types/models";
import { ActivityGrid } from "./ActivityGrid";

const roleLabel: Record<UserRole, string> = {
  guest: "Guest",
  member: "IoT Lab member",
  admin: "IoT Lab admin",
};

const roleTone: Record<UserRole, "quiet" | "default" | "strong"> = {
  guest: "quiet",
  member: "default",
  admin: "strong",
};

function formatProfileDate(value: FirestoreDate): string {
  const date = value instanceof Date ? value : value.toDate();
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function ProfileAvatar({ name, photoURL }: { name: string; photoURL: string | null }) {
  const [failed, setFailed] = useState(false);
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "KI";

  return (
    <span className="profile-avatar" aria-hidden="true">
      {photoURL && !failed ? (
        <img
          src={photoURL}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        initials
      )}
    </span>
  );
}

export function ProfilePage() {
  const { user, signOut } = useAuth();
  const { pushToast } = useToast();
  const [signingOut, setSigningOut] = useState(false);
  const activityQuery = useQuery({
    queryKey: ["profile-activity", user?.uid ?? "signed-out"],
    queryFn: () => {
      if (!user) throw new Error("Sign in to view practice activity.");
      return listMySubmissions(user.uid);
    },
    enabled: Boolean(user?.uid),
    staleTime: 0,
  });

  if (!user) return null;

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
    } catch {
      pushToast({
        title: "Could not sign out",
        message: "Your session is still active. Please try again.",
        tone: "error",
      });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="page-content profile-page">
      <header className="page-heading profile-page-heading">
        <div>
          <h1>Profile</h1>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void handleSignOut()}
          disabled={signingOut}
        >
          <LogOut size={14} aria-hidden="true" />
          {signingOut ? "Signing out…" : "Sign out"}
        </Button>
      </header>

      <section className="profile-section" aria-labelledby="profile-details-title">
        <h2 id="profile-details-title">Account details</h2>
        <div className="profile-identity">
          <ProfileAvatar name={user.displayName} photoURL={user.photoURL} />
          <div className="profile-identity-copy">
            <h3>{user.displayName}</h3>
            <p>{user.email}</p>
          </div>
        </div>

        <dl className="profile-facts">
          <div>
            <dt>Role</dt>
            <dd>
              <Badge tone={roleTone[user.role]}>{roleLabel[user.role]}</Badge>
            </dd>
          </div>
          <div>
            <dt>Member since</dt>
            <dd>{formatProfileDate(user.createdAt)}</dd>
          </div>
        </dl>
      </section>

      <ActivityGrid
        submissions={activityQuery.data ?? []}
        isLoading={activityQuery.isPending}
        error={activityQuery.isError && !activityQuery.data ? activityQuery.error : null}
        onRetry={() => void activityQuery.refetch()}
      />
    </div>
  );
}
