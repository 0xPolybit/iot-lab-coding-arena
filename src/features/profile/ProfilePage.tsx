import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, LogOut } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { useToast } from "../../components/toastContext";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { listRecentPublicSolves } from "../../firebase/attempts";
import { listMySubmissions } from "../../firebase/submissions";
import { getPublicProfile } from "../../firebase/users";
import type { FirestoreDate, Submission, UserRole } from "../../types/models";
import { companyQuestionPacks } from "../../data/companyQuestionPacks";
import { ActivityGrid } from "./ActivityGrid";

const questionLabels = new Map(
  companyQuestionPacks.flatMap((sheet) =>
    sheet.questions.map(
      (question) =>
        [`${sheet.id}/${question.id}`, { title: question.title, company: sheet.company }] as const,
    ),
  ),
);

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

function formatElapsed(milliseconds: number): string {
  const totalSeconds = Math.floor(Math.max(0, milliseconds) / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours) return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  if (minutes) return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  return `${seconds}s`;
}

function submissionDate(submission: Submission): FirestoreDate | undefined {
  return submission.submittedAt ?? submission.createdAt;
}

function submissionTimestamp(submission: Submission): number {
  const value = submissionDate(submission);
  if (!value) return 0;
  return value instanceof Date ? value.getTime() : value.toMillis();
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
  const profileTargetUid = isOwnProfile ? user?.uid : profileUid;
  const solvesQuery = useQuery({
    queryKey: ["profile-recent-solves", profileTargetUid],
    queryFn: () => listRecentPublicSolves(profileTargetUid!),
    enabled: Boolean(user && profileTargetUid && (isOwnProfile || profile)),
    staleTime: 60_000,
  });
  const activityQuery = useQuery({
    queryKey: ["profile-activity", user?.uid ?? "signed-out"],
    queryFn: () => {
      if (!user) throw new Error("Sign in to view practice activity.");
      return listMySubmissions(user.uid);
    },
    enabled: Boolean(isOwnProfile && user?.uid),
    staleTime: 0,
  });
  const recentSubmissions = [...(activityQuery.data ?? [])]
    .sort((left, right) => submissionTimestamp(right) - submissionTimestamp(left))
    .slice(0, 10);

  if (!user) return null;
  if (!isOwnProfile && publicProfileQuery.isPending) {
    return (
      <div className="page-content profile-page-loading" role="status">
        Loading profile…
      </div>
    );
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

      {isOwnProfile && (
        <section
          className="profile-history-section profile-submission-history"
          aria-labelledby="profile-submissions-title"
        >
          <div className="profile-history-heading">
            <div>
              <h2 id="profile-submissions-title">Recent submissions</h2>
              <p>Your latest 10 code submissions from the past year.</p>
            </div>
            {activityQuery.data && <Badge tone="quiet">{recentSubmissions.length} shown</Badge>}
          </div>
          {activityQuery.isPending ? (
            <div className="profile-history-message" role="status">
              Loading your recent submissions…
            </div>
          ) : activityQuery.isError ? (
            <div className="profile-history-message" role="status">
              Submission history is unavailable.
              <button type="button" onClick={() => void activityQuery.refetch()}>
                Retry
              </button>
            </div>
          ) : recentSubmissions.length === 0 ? (
            <p className="profile-history-message">No submissions in the past year.</p>
          ) : (
            <ol className="profile-submission-list">
              {recentSubmissions.map((submission) => {
                const question = questionLabels.get(
                  `${submission.weekId}/${submission.questionId}`,
                );
                const date = submissionDate(submission);
                const submittedDate = date ? (date instanceof Date ? date : date.toDate()) : null;
                return (
                  <li className="profile-submission-item" key={submission.id}>
                    <div className="profile-submission-problem">
                      <strong>{question?.title ?? submission.questionId}</strong>
                      <span>
                        {question?.company ?? submission.weekId} · {submission.language}
                      </span>
                    </div>
                    <Badge tone={submission.status === "ACCEPTED" ? "strong" : "quiet"}>
                      {submission.status.replaceAll("_", " ")}
                    </Badge>
                    <div className="profile-submission-meta">
                      {submittedDate ? (
                        <time dateTime={submittedDate.toISOString()}>
                          {formatProfileDate(submittedDate)}
                        </time>
                      ) : (
                        <span>Date unavailable</span>
                      )}
                      <span>
                        {submission.elapsedMs === undefined
                          ? "—"
                          : `${formatElapsed(submission.elapsedMs)} elapsed`}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      )}

      <section className="profile-history-section" aria-labelledby="profile-history-title">
        <div className="profile-history-heading">
          <div>
            <h2 id="profile-history-title">Latest problem solves</h2>
            <p>Recent unique problems solved across company sheets.</p>
          </div>
          {solvesQuery.data && <Badge tone="quiet">{solvesQuery.data.length} shown</Badge>}
        </div>
        {solvesQuery.isPending ? (
          <div className="profile-history-message" role="status">
            Loading problem history…
          </div>
        ) : solvesQuery.isError ? (
          <ErrorState
            title="Could not load problem history"
            error={solvesQuery.error}
            retry={() => void solvesQuery.refetch()}
          />
        ) : solvesQuery.data.length === 0 ? (
          <p className="profile-history-message">No solved problems yet.</p>
        ) : (
          <ol className="profile-history-list">
            {solvesQuery.data.map((solve) => {
              const question = questionLabels.get(`${solve.weekId}/${solve.questionId}`);
              const solvedDate =
                solve.solvedAt instanceof Date ? solve.solvedAt : solve.solvedAt.toDate();
              return (
                <li key={solve.key}>
                  <div className="profile-history-problem">
                    <Link
                      className="profile-history-problem-link"
                      to={`/sheet/${encodeURIComponent(solve.weekId)}/question/${encodeURIComponent(solve.questionId)}`}
                    >
                      {question?.title ?? solve.questionId}
                    </Link>
                    <span>{question?.company ?? solve.weekId}</span>
                  </div>
                  <div className="profile-history-meta">
                    <time dateTime={solvedDate.toISOString()}>
                      {new Intl.DateTimeFormat("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }).format(solvedDate)}
                    </time>
                    <span>{formatElapsed(solve.elapsedMs)}</span>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
