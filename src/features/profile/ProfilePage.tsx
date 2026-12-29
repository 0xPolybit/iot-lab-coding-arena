import { ProblemLink } from "../../app/DesktopProblemHandoff";
import { DitherAvatar } from "../../components/DitherAvatar";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PulseIcon, SignOutIcon } from "@phosphor-icons/react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { useToast } from "../../components/toastContext";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { SubmissionStatus } from "../../components/SubmissionStatus";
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
  return (
    <span className="profile-avatar" aria-hidden="true">
      {photoURL && !failed ? (
        <img src={photoURL} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        <DitherAvatar name={name} />
      )}
    </span>
  );
}

function HistoryDate({ value }: { value: FirestoreDate | undefined }) {
  if (!value) return <span className="history-date">—</span>;
  const date = value instanceof Date ? value : value.toDate();
  return (
    <time className="history-date" dateTime={date.toISOString()} title={formatProfileDate(date)}>
      {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(date)}
    </time>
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
      <div className="page-content" role="status">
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
          icon={<PulseIcon size={20} />}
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
      <header className="page-header profile-header">
        <ProfileAvatar name={profile.displayName} photoURL={profile.photoURL} />
        <div className="profile-identity">
          <h1>
            {profile.displayName}
            <Badge tone={roleTone[profile.role]}>{roleLabel[profile.role]}</Badge>
          </h1>
          {isOwnProfile && (
            <p>
              <span>{user.email}</span>
              <span>Joined {formatProfileDate(user.createdAt)}</span>
            </p>
          )}
        </div>
        {isOwnProfile && (
          <Button
            className="page-action"
            onClick={() => void handleSignOut()}
            disabled={signingOut}
          >
            <SignOutIcon size={15} aria-hidden="true" />
            {signingOut ? "Signing out…" : "Sign out"}
          </Button>
        )}
      </header>

      {isOwnProfile && (
        <ActivityGrid
          submissions={activityQuery.data ?? []}
          isLoading={activityQuery.isPending}
          error={activityQuery.isError && !activityQuery.data ? activityQuery.error : null}
          onRetry={() => void activityQuery.refetch()}
        />
      )}

      <div className="profile-history">
        {isOwnProfile && (
          <section className="surface-panel" aria-labelledby="profile-submissions-title">
            <h2 id="profile-submissions-title">Recent submissions</h2>
            {activityQuery.isPending ? (
              <p className="panel-message" role="status">
                Loading your recent submissions…
              </p>
            ) : activityQuery.isError ? (
              <p className="panel-message" role="status">
                Submission history is unavailable.{" "}
                <button
                  type="button"
                  className="text-action"
                  onClick={() => void activityQuery.refetch()}
                >
                  Try again
                </button>
              </p>
            ) : recentSubmissions.length === 0 ? (
              <p className="panel-message">No submissions in the past year.</p>
            ) : (
              <ol className="history-list">
                {recentSubmissions.map((submission) => {
                  const question = questionLabels.get(
                    `${submission.weekId}/${submission.questionId}`,
                  );
                  const date = submissionDate(submission);
                  return (
                    <li key={submission.id}>
                      <div className="history-problem">
                        <strong>{question?.title ?? submission.questionId}</strong>
                        <span>{question?.company ?? submission.weekId}</span>
                      </div>
                      <SubmissionStatus status={submission.status} />
                      <HistoryDate value={date} />
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        )}

        <section className="surface-panel" aria-labelledby="profile-history-title">
          <h2 id="profile-history-title">Latest solves</h2>
          {solvesQuery.isPending ? (
            <p className="panel-message" role="status">
              Loading problem history…
            </p>
          ) : solvesQuery.isError ? (
            <ErrorState
              title="Could not load problem history"
              error={solvesQuery.error}
              retry={() => void solvesQuery.refetch()}
            />
          ) : solvesQuery.data.length === 0 ? (
            <p className="panel-message">No solved problems yet.</p>
          ) : (
            <ol className="history-list">
              {solvesQuery.data.map((solve) => {
                const question = questionLabels.get(`${solve.weekId}/${solve.questionId}`);
                return (
                  <li key={solve.key}>
                    <div className="history-problem">
                      <ProblemLink
                        to={`/sheet/${encodeURIComponent(solve.weekId)}/question/${encodeURIComponent(solve.questionId)}`}
                      >
                        {question?.title ?? solve.questionId}
                      </ProblemLink>
                      <span>{question?.company ?? solve.weekId}</span>
                    </div>
                    <span className="history-time">{formatElapsed(solve.elapsedMs)}</span>
                    <HistoryDate value={solve.solvedAt} />
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
