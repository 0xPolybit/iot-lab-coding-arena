import { ProblemLink } from "../../app/DesktopProblemHandoff";
import { requestDesktopProblem } from "../../app/useDesktopProblemNavigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowsClockwiseIcon,
  BuildingsIcon,
  CertificateIcon,
  CheckCircleIcon,
  CheckIcon,
  CircleHalfIcon,
  CircleIcon,
  ShuffleIcon,
  TargetIcon,
} from "@phosphor-icons/react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { usePageTitleTrail } from "../../app/titleTrailContext";
import { bankTrail } from "../../app/titleTrail.js";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { Button } from "../../components/ui/Button";
import { DifficultyDots } from "../../components/ui/DifficultyDots";
import type { Attempt, CompanySheet, FirestoreDate, Question } from "../../types/models";
import { equivalentQuestionSheetIds } from "../../data/companyQuestionPacks";
import { CertificateDialog } from "../certificates/CertificateDialog";
import { sheetCertificate, sheetCompletedAt, type Certificate } from "../certificates/certificates";
import { buildCompanyGroups, companyPath, resolveCompanyPage } from "./companyBank.js";
import { CompanyLinks } from "./CompanyLinks";
import { CompanyResultMark, SheetSkeleton } from "./QuestionsBankParts";
import {
  useCompanySheets,
  useMyAttempts,
  useMySheetRank,
  useSheetQuestions,
} from "./useWeeklyQuestions";

const progressLabels = {
  solved: "Solved",
  attempted: "Attempted",
  not_started: "Not started",
};
const progressIcons = {
  solved: CheckCircleIcon,
  attempted: CircleHalfIcon,
  not_started: CircleIcon,
};

const emptySheets: CompanySheet[] = [];
const emptyQuestions: Question[] = [];
const emptyAttempts: Attempt[] = [];

function toMillis(value: FirestoreDate): number {
  return value instanceof Date ? value.getTime() : value.toMillis();
}

function elapsedLabel(milliseconds: number | null): string {
  if (milliseconds === null) return "—";
  const minutes = Math.floor(milliseconds / 60_000);
  if (minutes < 1) return "<1 min";
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (hours > 0) return remainder > 0 ? `${hours}h ${remainder}m` : `${hours}h`;
  return `${minutes}m`;
}

function questionState(sheetId: string, questionId: string, attempts: Attempt[], now: number) {
  const equivalentSheets = equivalentQuestionSheetIds(sheetId, questionId);
  const matching = attempts.filter(
    (attempt) => attempt.questionId === questionId && equivalentSheets.includes(attempt.weekId),
  );
  const solved = matching.find((attempt) => attempt.status === "solved");
  const localAttempts = matching.filter((attempt) => attempt.weekId === sheetId);
  const inProgress = localAttempts.find((attempt) => attempt.status === "in_progress");

  if (solved) {
    const duration =
      typeof solved.elapsedMs === "number"
        ? solved.elapsedMs
        : solved.solvedAt && solved.startedAt
          ? Math.max(0, toMillis(solved.solvedAt) - toMillis(solved.startedAt))
          : null;
    return { status: "solved" as const, elapsedMs: duration };
  }
  if (localAttempts.length === 0) return { status: "not_started" as const, elapsedMs: null };
  if (inProgress) {
    return {
      status: "attempted" as const,
      elapsedMs:
        typeof inProgress.elapsedMs === "number"
          ? inProgress.elapsedMs
          : inProgress.startedAt
            ? Math.max(0, now - toMillis(inProgress.startedAt))
            : null,
    };
  }
  return { status: "attempted" as const, elapsedMs: null };
}

export function CompanyQuestionsPage() {
  const { user } = useAuth();
  const { companySlug } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [unsolvedOnly, setUnsolvedOnly] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const sheetsQuery = useCompanySheets();
  const sheets = sheetsQuery.data ?? emptySheets;
  const groups = useMemo(() => buildCompanyGroups(sheets), [sheets]);
  const requestedSheetId = searchParams.get("sheet") ?? searchParams.get("week");
  const resolution = useMemo(
    () => resolveCompanyPage({ groups, slug: companySlug, sheetId: requestedSheetId }),
    [companySlug, groups, requestedSheetId],
  );
  const group = resolution.status === "found" ? resolution.group : null;
  const selectedSheet = resolution.status === "found" ? resolution.sheet : null;
  const questionsQuery = useSheetQuestions(selectedSheet?.id);
  const attemptsQuery = useMyAttempts(user?.uid);
  const leaderboardQuery = useMySheetRank(user?.uid, selectedSheet?.id);
  const questions = questionsQuery.data ?? emptyQuestions;
  const attempts = attemptsQuery.data ?? emptyAttempts;
  const questionProgress = useMemo(
    () =>
      new Map(
        questions.map((question) => [
          question.id,
          questionState(selectedSheet?.id ?? "", question.id, attempts, now),
        ]),
      ),
    [attempts, now, questions, selectedSheet?.id],
  );
  const completedAt = useMemo(
    () =>
      sheetCompletedAt(selectedSheet?.id ?? "", questions, attempts, equivalentQuestionSheetIds),
    [attempts, questions, selectedSheet?.id],
  );
  const solvedCount = [...questionProgress.values()].filter(
    (item) => item.status === "solved",
  ).length;
  const attemptedCount = [...questionProgress.values()].filter(
    (item) => item.status !== "not_started",
  ).length;
  const unsolvedQuestions = questions.filter(
    (question) => questionProgress.get(question.id)?.status !== "solved",
  );
  const visibleQuestions = unsolvedOnly ? unsolvedQuestions : questions;
  usePageTitleTrail(group ? bankTrail({ company: group.company }) : null);

  function pickRandomProblem() {
    if (!attemptsQuery.isSuccess || unsolvedQuestions.length === 0 || !selectedSheet) return;
    const question = unsolvedQuestions[Math.floor(Math.random() * unsolvedQuestions.length)];
    const path = `/sheet/${encodeURIComponent(selectedSheet.id)}/question/${encodeURIComponent(question.id)}`;
    requestDesktopProblem(path);
    void navigate(path);
  }

  async function refresh() {
    await sheetsQuery.refetch();
    if (selectedSheet) {
      await Promise.all([
        questionsQuery.refetch(),
        attemptsQuery.refetch(),
        leaderboardQuery.refetch(),
      ]);
    }
  }

  if (sheetsQuery.isSuccess && resolution.status === "redirect") {
    return <Navigate to={resolution.to} replace />;
  }

  return (
    <div className="page-content company-page">
      <header className="page-header">
        {group && selectedSheet && (
          <>
            <CompanyResultMark company={group.company} logoUrl={group.logoUrl} />
            <h1>{selectedSheet.title}</h1>
            {user && completedAt !== null ? (
              <Button
                className="page-action"
                onClick={() =>
                  setCertificate(
                    sheetCertificate({
                      name: user.displayName,
                      sheetId: selectedSheet.id,
                      sheetTitle: selectedSheet.title,
                      questionCount: questions.length,
                      completedAt,
                    }),
                  )
                }
              >
                <CertificateIcon size={15} aria-hidden="true" />
                View certificate
              </Button>
            ) : (
              <Button
                className="page-action"
                disabled={!attemptsQuery.isSuccess || unsolvedQuestions.length === 0}
                onClick={pickRandomProblem}
              >
                <ShuffleIcon size={15} aria-hidden="true" />
                Pick a problem
              </Button>
            )}
          </>
        )}
        <button
          type="button"
          className="page-icon-button"
          aria-label="Refresh this company sheet"
          title="Refresh"
          onClick={() => void refresh()}
        >
          <ArrowsClockwiseIcon
            size={16}
            aria-hidden="true"
            className={
              sheetsQuery.isFetching || questionsQuery.isFetching ? "is-refreshing" : undefined
            }
          />
        </button>
      </header>

      {sheetsQuery.isError && (
        <ErrorState error={sheetsQuery.error} retry={() => void sheetsQuery.refetch()} />
      )}
      {sheetsQuery.isPending && <SheetSkeleton label="Loading this company" />}
      {sheetsQuery.isSuccess && resolution.status === "unknown" && (
        <EmptyState
          icon={<BuildingsIcon size={20} />}
          title="This company is not in the Problems Bank"
          description="It may have been removed, or the link may be out of date."
          action={
            <Link className="text-action" to="/questions">
              <ArrowLeftIcon size={13} aria-hidden="true" /> Back to the Problems Bank
            </Link>
          }
        />
      )}

      {group && selectedSheet && (
        <>
          {group.sheets.length > 1 && (
            <nav className="segmented company-sheets" aria-label={`${group.company} sheets`}>
              {group.sheets.map((item) => (
                <Link
                  key={item.id}
                  to={companyPath(group.slug, item.id)}
                  aria-current={item.id === selectedSheet.id ? "true" : undefined}
                >
                  {item.title}
                </Link>
              ))}
            </nav>
          )}

          {questions.length > 0 && (
            <section className="company-progress" aria-label="Your progress on this sheet">
              {attemptsQuery.isSuccess && (
                <>
                  <span
                    className="bank-progress"
                    role="progressbar"
                    aria-label="Problems solved"
                    aria-valuemin={0}
                    aria-valuemax={questions.length}
                    aria-valuenow={solvedCount}
                  >
                    <span style={{ width: `${(100 * solvedCount) / questions.length}%` }} />
                  </span>
                  <strong>
                    {solvedCount} of {questions.length} solved
                  </strong>
                  <span>{attemptedCount} attempted</span>
                </>
              )}
              {attemptsQuery.isPending && <span role="status">Loading your progress…</span>}
              {attemptsQuery.isError && (
                <span role="status">
                  Your progress could not be loaded.{" "}
                  <button
                    type="button"
                    className="text-action"
                    onClick={() => void attemptsQuery.refetch()}
                  >
                    Try again
                  </button>
                </span>
              )}
              {leaderboardQuery.isError ? (
                <span role="status">Rank unavailable</span>
              ) : (
                typeof leaderboardQuery.data === "number" && (
                  <span>Rank {leaderboardQuery.data} on this sheet</span>
                )
              )}
              <label className="company-unsolved">
                Unsolved only
                <input
                  type="checkbox"
                  role="switch"
                  className="switch"
                  checked={unsolvedOnly}
                  disabled={!attemptsQuery.isSuccess}
                  onChange={(event) => setUnsolvedOnly(event.target.checked)}
                />
              </label>
            </section>
          )}

          <CompanyLinks sheetId={selectedSheet.id} />

          {questionsQuery.isPending ? (
            <SheetSkeleton label={`Loading problems for ${group.company}`} />
          ) : questionsQuery.isError ? (
            <ErrorState error={questionsQuery.error} retry={() => void questionsQuery.refetch()} />
          ) : questions.length === 0 ? (
            <EmptyState
              icon={<TargetIcon size={20} />}
              title="No published problems in this sheet yet"
              description="Problems appear here once they are published."
            />
          ) : visibleQuestions.length === 0 ? (
            <EmptyState
              icon={<CheckIcon size={20} />}
              title="All problems solved"
              description="Turn off Unsolved only to see the full sheet."
            />
          ) : (
            <div className="problem-table" aria-label={`${selectedSheet.title} problems`}>
              <div className="problem-row problem-table-header" aria-hidden="true">
                <span />
                <span>Problem</span>
                <span>Difficulty</span>
                <span>Status</span>
                <span>Time</span>
                <span>Points</span>
              </div>
              {visibleQuestions.map((question) => {
                const progress = questionProgress.get(question.id) ?? {
                  status: "not_started" as const,
                  elapsedMs: null,
                };
                const statusLabel = attemptsQuery.isError
                  ? "Unavailable"
                  : attemptsQuery.isPending
                    ? "Loading"
                    : progressLabels[progress.status];
                const StatusIcon = attemptsQuery.isSuccess
                  ? progressIcons[progress.status]
                  : CircleIcon;
                return (
                  <ProblemLink
                    className="problem-row"
                    data-status={attemptsQuery.isSuccess ? progress.status : "unknown"}
                    to={`/sheet/${encodeURIComponent(selectedSheet.id)}/question/${encodeURIComponent(question.id)}`}
                    key={question.id}
                    aria-label={`${question.order}. ${question.title}, ${question.difficulty}, ${statusLabel}`}
                  >
                    <span className="problem-row-number">{question.order}</span>
                    <strong>{question.title}</strong>
                    <DifficultyDots difficulty={question.difficulty} />
                    <span className="problem-row-status">
                      <StatusIcon
                        size={15}
                        weight={progress.status === "solved" ? "fill" : "regular"}
                        aria-hidden="true"
                      />
                      {statusLabel}
                    </span>
                    <span>{elapsedLabel(progress.elapsedMs)}</span>
                    <span>{question.points > 0 ? question.points : "—"}</span>
                  </ProblemLink>
                );
              })}
            </div>
          )}
        </>
      )}
      {certificate && (
        <CertificateDialog certificate={certificate} onClose={() => setCertificate(null)} />
      )}
    </div>
  );
}
