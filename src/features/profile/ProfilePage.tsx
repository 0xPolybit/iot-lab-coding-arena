import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, LogOut } from "lucide-react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { useToast } from "../../components/toastContext";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { listMySubmissions } from "../../firebase/submissions";
import { getPublicProfile } from "../../firebase/users";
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
        <img src={photoURL} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        initials
      )}
    </span>
  );
}

export function ProfilePage() {
  const { user, signOut } = useAuth();
  const { uid: profileUid } = useParams();
  const { pushToast } = useToast();
  const [signingOut, setSigningOut] = useState(false);
  const isOwnProfile = !profileUid || profileUid === user?.uid;
  const publicProfileQuery = useQuery({
    queryKey: ["public-profile", profileUid],
    queryFn: () => getPublicProfile(profileUid!),
    enabled: Boolean(user && profileUid && !isOwnProfile),
  });
  const profile = isOwnProfile ? user : publicProfileQuery.data;
  const activityQuery = useQuery({
    queryKey: ["profile-activity", user?.uid ?? "signed-out"],
    queryFn: () => {
      if (!user) throw new Error("Sign in to view practice activity.");
      return listMySubmissions(user.uid);
    },
    enabled: Boolean(isOwnProfile && user?.uid),
    staleTime: 0,
  });

  if (!user) return null;
  if (!isOwnProfile && publicProfileQuery.isPending) {
    return <div className="page-content profile-page-loading" role="status">Loading profile…</div>;
  }
  if (!isOwnProfile && publicProfileQuery.isError) {
    return (
      <div className="page-content profile-page">
        <ErrorState
          title="Could not load this profile"
          error={publicProfileQuery.error}
          retry={() => void publicProfileQuery.refetch()}
        />
      </div>
    );
  }
  if (!profile) {
    return (
      <div className="page-content profile-page">
        <EmptyState
          icon={<Activity size={20} />}
          title="Profile unavailable"
          description="This participant profile could not be found."
        />
      </div>
    );
  }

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
        <h1>Profile</h1>
        {isOwnProfile && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void handleSignOut()}
            disabled={signingOut}
          >
            <LogOut size={14} aria-hidden="true" />
            {signingOut ? "Signing out…" : "Sign out"}
          </Button>
        )}
      </header>

      <section className="profile-section" aria-labelledby="profile-details-title">
        <h2 id="profile-details-title">Account details</h2>
        <div className="profile-identity">
          <ProfileAvatar name={profile.displayName} photoURL={profile.photoURL} />
          <div className="profile-identity-copy">
            <h3>{profile.displayName}</h3>
            {isOwnProfile && <p>{user.email}</p>}
          </div>
        </div>

        <dl className="profile-facts">
          <div>
            <dt>Role</dt>
            <dd>
              <Badge tone={roleTone[profile.role]}>{roleLabel[profile.role]}</Badge>
            </dd>
          </div>
          {isOwnProfile && (
            <div>
              <dt>Member since</dt>
              <dd>{formatProfileDate(user.createdAt)}</dd>
            </div>
          )}
        </dl>
      </section>

      {isOwnProfile && (
        <ActivityGrid
          submissions={activityQuery.data ?? []}
          isLoading={activityQuery.isPending}
          error={activityQuery.isError && !activityQuery.data ? activityQuery.error : null}
          onRetry={() => void activityQuery.refetch()}
        />
      )}
    </div>
  );
}
