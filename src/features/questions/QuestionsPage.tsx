import { useMemo } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { ArrowUpRight, BookOpenText, CalendarDays, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { PageHeading } from "../../components/PageHeading";
import { formatShortDate } from "../../lib/utils";
import { listPublishedWeeks, listQuestionsForWeek } from "../../firebase/questions";
import type { Week } from "../../types/models";

const difficultyTone = { easy: "signal", medium: "warning", hard: "danger" } as const;
const emptyWeeks: Week[] = [];

export function QuestionsPage() {
  const weeksQuery = useQuery({ queryKey: ["weeks"], queryFn: listPublishedWeeks });
  const weeks = weeksQuery.data ?? emptyWeeks;
  const questionQueries = useQueries({
    queries: weeks.map((week) => ({
      queryKey: ["questions", week.id],
      queryFn: () => listQuestionsForWeek(week.id),
      staleTime: 30_000,
    })),
  });
  const groups = useMemo(
    () => weeks.map((week, index) => ({ week, questions: questionQueries[index]?.data ?? [] })),
    [weeks, questionQueries],
  );
  const loadingQuestions = questionQueries.some((query) => query.isPending);
  const questionError = questionQueries.find((query) => query.isError)?.error;

  return (
    <div className="page-content">
      <PageHeading
        title="Question library"
        description="Browse published problems by week and continue in the local editor."
        actions={
          <Button variant="secondary" size="sm" onClick={() => void weeksQuery.refetch()}>
            <RefreshCw size={14} /> Refresh
          </Button>
        }
      />
      {weeksQuery.isError && (
        <ErrorState error={weeksQuery.error} retry={() => void weeksQuery.refetch()} />
      )}
      {questionError && (
        <ErrorState error={questionError} retry={() => void weeksQuery.refetch()} />
      )}
      {weeksQuery.isPending || loadingQuestions ? (
        <div className="loading-row" role="status">
          <span className="context-signal" /> Loading published questions…
        </div>
      ) : null}
      {weeksQuery.isSuccess && weeks.length === 0 && (
        <EmptyState
          icon={<BookOpenText size={20} />}
          title="No weeks published"
          description="The IoT Lab has not published a challenge week yet. Check back when a new set is ready."
          action={
            <Link className="text-action" to="/arena">
              Open weekly workspace <ArrowUpRight size={14} />
            </Link>
          }
        />
      )}
      {weeks.length > 0 && (
        <div className="question-library">
          {groups.map(({ week, questions }) => (
            <section className="week-group" key={week.id}>
              <div className="week-group-heading">
                <div className="week-group-title">
                  <span className="week-id">W{String(week.number).padStart(2, "0")}</span>
                  <div>
                    <h2>{week.title}</h2>
                    <p>{week.description}</p>
                  </div>
                </div>
                <div className="week-dates">
                  <CalendarDays size={14} />
                  {formatShortDate(week.startsAt)} — {formatShortDate(week.endsAt)}
                </div>
              </div>
              {questions.length === 0 ? (
                <div className="week-empty">No questions are published in this week.</div>
              ) : (
                <div className="question-table" role="table" aria-label={`${week.title} questions`}>
                  <div className="question-table-header" role="row">
                    <span>Question</span>
                    <span>Difficulty</span>
                    <span>Topics</span>
                    <span>Points</span>
                    <span />
                  </div>
                  {questions.map((question) => (
                    <Link
                      className="question-row"
                      to={`/arena?weekId=${encodeURIComponent(week.id)}&questionId=${encodeURIComponent(question.id)}`}
                      key={question.id}
                    >
                      <span className="question-row-title">
                        <span className="question-row-id">
                          {String(question.order).padStart(2, "0")}
                        </span>
                        <span>
                          <strong>{question.title}</strong>
                          <small>{question.slug}</small>
                        </span>
                      </span>
                      <span>
                        <Badge tone={difficultyTone[question.difficulty]}>
                          {question.difficulty}
                        </Badge>
                      </span>
                      <span className="topic-list">
                        {question.topics.slice(0, 3).join(" · ") || "—"}
                      </span>
                      <span className="points-value">{question.points}</span>
                      <ArrowUpRight className="question-open" size={15} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
