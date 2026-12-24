import { DitherAvatar } from "../../components/DitherAvatar";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ClockCounterClockwiseIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";
import { useAuth } from "../../auth/useAuth";
import { ErrorState } from "../../components/EmptyState";
import { SubmissionStatus } from "../../components/SubmissionStatus";
import { Button } from "../../components/ui/Button";
import { assignUserRole, listAdminUsers } from "../../firebase/admin";
import { listAdminUserSubmissions } from "../../firebase/submissions";
import { companyQuestionPacks } from "../../data/companyQuestionPacks";
import type { FirestoreDate, Submission, User, UserRole } from "../../types/models";

const submissionQuestions = new Map(
  companyQuestionPacks.flatMap((sheet) =>
    sheet.questions.map(
      (question) =>
        [`${sheet.id}/${question.id}`, { title: question.title, company: sheet.company }] as const,
    ),
  ),
);

type RoleFilter = "all" | UserRole;
type RoleChange = { uid: string; role: UserRole };

const filters: { id: RoleFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "guest", label: "Guests" },
  { id: "member", label: "Members" },
  { id: "admin", label: "Admins" },
];

const roles: { id: UserRole; label: string }[] = [
  { id: "guest", label: "Guest" },
  { id: "member", label: "Member" },
  { id: "admin", label: "Admin" },
];

function formatProfileDate(value: FirestoreDate | null | undefined, timeStyle?: "short"): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : value.toDate();
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle }).format(date);
}

function formatElapsed(milliseconds: number | undefined): string {
  if (milliseconds === undefined) return "—";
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

function submissionDateTime(submission: Submission): string {
  const value = submissionDate(submission);
  if (!value) return "";
  const date = value instanceof Date ? value : value.toDate();
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

function needsStrongConfirmation(current: UserRole, next: UserRole): boolean {
  return next === "admin" || current === "admin";
}

function UserAvatar({ student }: { student: User }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <span className="role-avatar" aria-hidden="true">
      {student.photoURL && !imageFailed ? (
        <img
          src={student.photoURL}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <DitherAvatar name={student.displayName} />
      )}
    </span>
  );
}

function RoleConfirmation({
  student,
  nextRole,
  disabled,
  onConfirm,
  onCancel,
}: {
  student: User;
  nextRole: UserRole;
  disabled: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const grantsAdmin = nextRole === "admin";
  const headingId = `role-confirm-${student.uid}`;

  return (
    <div className="role-confirmation" role="alertdialog" aria-labelledby={headingId}>
      <div className="role-confirmation-copy">
        <strong id={headingId}>
          {grantsAdmin ? "Grant administrator access?" : "Remove administrator access?"}
        </strong>
        <span>
          {student.displayName || "This student"} will change from {student.role} to {nextRole}.
          {grantsAdmin
            ? " This grants access to the administrator tools, including user roles."
            : " They will lose access to the administrator tools. Check that another administrator remains, because the app cannot guarantee it."}
        </span>
      </div>
      <div className="role-confirmation-actions">
        <Button
          variant={grantsAdmin ? "primary" : "destructive"}
          size="sm"
          disabled={disabled}
          onClick={onConfirm}
        >
          {grantsAdmin ? "Grant admin" : "Remove admin"}
        </Button>
        <Button variant="ghost" size="sm" disabled={disabled} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

export function UsersManagement() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<RoleFilter>("all");
  const [draftRoles, setDraftRoles] = useState<Record<string, UserRole>>({});
  const [confirmation, setConfirmation] = useState<RoleChange | null>(null);
  const [historyUid, setHistoryUid] = useState<string | null>(null);
  const usersQuery = useQuery({ queryKey: ["admin-users"], queryFn: listAdminUsers });
  const historyQuery = useQuery({
    queryKey: ["admin-user-submissions", historyUid],
    queryFn: () => listAdminUserSubmissions(historyUid!),
    enabled: Boolean(historyUid),
  });
  const roleMutation = useMutation({
    mutationFn: ({ uid, role }: RoleChange) => assignUserRole(uid, role),
    onMutate: (change) => {
      const previousDraft = draftRoles[change.uid];
      setDraftRoles((drafts) => ({ ...drafts, [change.uid]: change.role }));
      setConfirmation(null);
      return { uid: change.uid, previousDraft };
    },
    onError: (_error, _change, context) => {
      if (!context) return;
      setDraftRoles((drafts) => {
        const next = { ...drafts };
        if (context.previousDraft === undefined) {
          delete next[context.uid];
        } else {
          next[context.uid] = context.previousDraft;
        }
        return next;
      });
    },
    onSuccess: async (_result, change) => {
      try {
        await queryClient.invalidateQueries({ queryKey: ["admin-users"] }, { throwOnError: true });
      } catch {
        // The save went through, so keep the chosen role until a refresh shows it.
        return;
      }
      setDraftRoles((drafts) => {
        if (drafts[change.uid] !== change.role) return drafts;
        const next = { ...drafts };
        delete next[change.uid];
        return next;
      });
    },
  });

  const matches = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    return (usersQuery.data ?? [])
      .filter((candidate) => filter === "all" || candidate.role === filter)
      .filter((candidate) =>
        `${candidate.displayName} ${candidate.email}`
          .toLocaleLowerCase()
          .includes(normalizedSearch),
      )
      .sort((left, right) => left.displayName.localeCompare(right.displayName));
  }, [filter, search, usersQuery.data]);

  function requestRoleChange(student: User, role: UserRole) {
    if (role === student.role || (student.uid === currentUser?.uid && role !== "admin")) return;
    if (needsStrongConfirmation(student.role, role)) {
      setConfirmation({ uid: student.uid, role });
      return;
    }
    roleMutation.mutate({ uid: student.uid, role });
  }

  return (
    <section className="admin-users" aria-label="Users">
      <div className="page-filters">
        <label className="page-search">
          <MagnifyingGlassIcon size={16} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search by name or email"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name or email"
            autoComplete="off"
          />
        </label>
        <div className="segmented" role="group" aria-label="Filter users by role">
          {filters.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <span aria-live="polite">
          {usersQuery.data &&
            (matches.length === usersQuery.data.length
              ? `${matches.length} accounts`
              : `${matches.length} of ${usersQuery.data.length} accounts`)}
        </span>
      </div>

      {roleMutation.isError && (
        <p className="form-error" role="alert">
          {roleMutation.error.message}
        </p>
      )}
      {roleMutation.isSuccess && (
        <p className="sr-only" role="status">
          Role assignment saved.
        </p>
      )}
      {usersQuery.isError && (
        <ErrorState error={usersQuery.error} retry={() => void usersQuery.refetch()} />
      )}

      {usersQuery.isPending ? (
        <p className="panel-message" role="status">
          Loading student profiles…
        </p>
      ) : usersQuery.isError && !usersQuery.data ? null : matches.length === 0 ? (
        <p className="panel-message">No accounts match this search and role filter.</p>
      ) : (
        <div className="roles-table" role="table" aria-label="KIIT user roles">
          <div className="roles-row roles-table-header" role="row">
            <span role="columnheader">Student</span>
            <span role="columnheader">Joined</span>
            <span role="columnheader">Last sign-in</span>
            <span role="columnheader">Role</span>
            <span role="columnheader">
              <span className="sr-only">Submissions</span>
            </span>
          </div>
          {matches.map((student) => {
            const selectedRole = draftRoles[student.uid] ?? student.role;
            const isSelf = student.uid === currentUser?.uid;
            const hasPendingChange = selectedRole !== student.role;
            const isConfirming = confirmation?.uid === student.uid;
            const isSaving = roleMutation.isPending && roleMutation.variables?.uid === student.uid;

            return (
              <div className="roles-record" key={student.uid}>
                <div className="roles-row" role="row">
                  <div className="role-student" role="cell">
                    <UserAvatar student={student} />
                    <span className="role-student-copy">
                      <strong>{student.displayName || "KIIT student"}</strong>
                      <span>{student.email}</span>
                    </span>
                  </div>
                  <span role="cell">
                    <time dateTime={dateTimeValue(student.createdAt)}>
                      {formatProfileDate(student.createdAt)}
                    </time>
                  </span>
                  <span role="cell">
                    <time
                      dateTime={dateTimeValue(student.lastLoginAt)}
                      title={formatProfileDate(student.lastLoginAt, "short")}
                    >
                      {formatProfileDate(student.lastLoginAt)}
                    </time>
                  </span>
                  <div className="role-assignment" role="cell">
                    <label className="sr-only" htmlFor={`role-select-${student.uid}`}>
                      Set role for {student.displayName || student.email}
                    </label>
                    <select
                      id={`role-select-${student.uid}`}
                      value={selectedRole}
                      title={isSelf ? "You cannot change your own role" : undefined}
                      disabled={roleMutation.isPending || isSelf}
                      onChange={(event) => {
                        setConfirmation(null);
                        setDraftRoles((drafts) => ({
                          ...drafts,
                          [student.uid]: event.target.value as UserRole,
                        }));
                      }}
                    >
                      {roles.map(({ id, label }) => (
                        <option key={id} value={id} disabled={isSelf && id !== "admin"}>
                          {label}
                        </option>
                      ))}
                    </select>
                    {!isSelf && hasPendingChange && (
                      <Button
                        type="button"
                        size="sm"
                        variant="primary"
                        disabled={roleMutation.isPending}
                        onClick={() => requestRoleChange(student, selectedRole)}
                      >
                        {isSaving
                          ? "Saving…"
                          : needsStrongConfirmation(student.role, selectedRole)
                            ? "Review"
                            : "Save"}
                      </Button>
                    )}
                  </div>
                  <span role="cell">
                    <button
                      type="button"
                      className="page-icon-button"
                      aria-label={`Submissions from ${student.displayName || student.email}`}
                      title="Submissions"
                      aria-expanded={historyUid === student.uid}
                      aria-controls={`admin-user-history-${student.uid}`}
                      onClick={() =>
                        setHistoryUid((selected) => (selected === student.uid ? null : student.uid))
                      }
                    >
                      <ClockCounterClockwiseIcon size={16} aria-hidden="true" />
                    </button>
                  </span>
                </div>

                {isConfirming && confirmation && (
                  <RoleConfirmation
                    student={student}
                    nextRole={confirmation.role}
                    disabled={roleMutation.isPending}
                    onConfirm={() => roleMutation.mutate(confirmation)}
                    onCancel={() => setConfirmation(null)}
                  />
                )}
                {historyUid === student.uid && (
                  <section
                    className="admin-user-history"
                    id={`admin-user-history-${student.uid}`}
                    aria-label={`Submissions from ${student.displayName || student.email}`}
                  >
                    {historyQuery.isPending ? (
                      <p className="panel-message" role="status">
                        Loading submission history…
                      </p>
                    ) : historyQuery.isError ? (
                      <ErrorState
                        title="Could not load submission history"
                        error={historyQuery.error}
                        retry={() => void historyQuery.refetch()}
                      />
                    ) : historyQuery.data.length === 0 ? (
                      <p className="panel-message">No submissions yet.</p>
                    ) : (
                      <ol className="history-list">
                        {historyQuery.data.map((submission) => {
                          const question = submissionQuestions.get(
                            `${submission.weekId}/${submission.questionId}`,
                          );
                          return (
                            <li key={submission.id}>
                              <div className="history-problem">
                                <strong>{question?.title ?? submission.questionId}</strong>
                                <span>{question?.company ?? submission.weekId}</span>
                              </div>
                              <span>{submission.language}</span>
                              <SubmissionStatus status={submission.status} />
                              <span className="history-time" title="Time elapsed">
                                {formatElapsed(submission.elapsedMs)}
                              </span>
                              <time
                                className="history-date"
                                dateTime={submissionDateTime(submission)}
                              >
                                {formatProfileDate(submissionDate(submission), "short")}
                              </time>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </section>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function dateTimeValue(value: FirestoreDate): string {
  const date = value instanceof Date ? value : value.toDate();
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}
