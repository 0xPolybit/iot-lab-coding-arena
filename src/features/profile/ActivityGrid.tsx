import { useMemo } from "react";
import { ErrorState } from "../../components/EmptyState";
import type { Submission } from "../../types/models";
import {
  buildActivityGrid,
  type ActivityDay,
  type ActivityLevel,
} from "./activityGridModel";

interface ActivityGridProps {
  submissions: readonly Submission[];
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
}

const weekdayLabels = ["", "Mon", "", "Wed", "", "Fri", ""];
const activityLevels: ActivityLevel[] = [0, 1, 2, 3, 4];
const activityDateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function summaryLabel(totalSubmissions: number, activeDays: number): string {
  if (totalSubmissions === 0) return "No submissions in the past year";
  const submissionLabel = totalSubmissions === 1 ? "submission" : "submissions";
  const dayLabel = activeDays === 1 ? "active day" : "active days";
  return `${totalSubmissions} ${submissionLabel} across ${activeDays} ${dayLabel} in the past year`;
}

function activityDayLabel(day: ActivityDay): string | undefined {
  if (!day.date) return undefined;
  const submissionLabel = day.count === 1 ? "submission" : "submissions";
  return `${day.count} ${submissionLabel} on ${activityDateFormatter.format(day.date)}`;
}

export function ActivityGrid({ submissions, isLoading, error, onRetry }: ActivityGridProps) {
  const activity = useMemo(() => buildActivityGrid(submissions), [submissions]);
  const accessibleSummary = summaryLabel(activity.totalSubmissions, activity.activeDays);

  return (
    <section
      className="profile-section profile-activity-section"
      aria-labelledby="profile-activity-title"
    >
      <div className="profile-activity-heading">
        <div>
          <h2 id="profile-activity-title">Practice activity</h2>
          <p>Each square counts code submissions for one day.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="profile-activity-loading" role="status">
          Loading your submission history…
        </div>
      ) : error ? (
        <ErrorState title="Could not load practice activity" error={error} retry={onRetry} />
      ) : (
        <>
          <div className="profile-activity-scroll">
            <div className="profile-activity-chart" role="img" aria-label={accessibleSummary}>
              <div className="profile-activity-months" aria-hidden="true">
                {activity.weeks.map((week, index) => (
                  <span key={index}>{week.monthLabel}</span>
                ))}
              </div>
              <div className="profile-activity-body" aria-hidden="true">
                <div className="profile-activity-weekdays">
                  {weekdayLabels.map((label, index) => (
                    <span key={index}>{label}</span>
                  ))}
                </div>
                <div className="profile-activity-weeks">
                  {activity.weeks.map((week, weekIndex) => (
                    <div className="profile-activity-week" key={weekIndex}>
                      {week.days.map((day, dayIndex) => (
                        <span
                          className="profile-activity-day"
                          data-level={day.level}
                          key={day.date?.toISOString() ?? `future-${dayIndex}`}
                          title={activityDayLabel(day)}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="profile-activity-footer">
            <p className="profile-activity-summary">
              {summaryLabel(activity.totalSubmissions, activity.activeDays)}
            </p>
            <div className="profile-activity-legend" aria-hidden="true">
              <span>Less</span>
              {activityLevels.map((level) => (
                <span className="profile-activity-day" data-level={level} key={level} />
              ))}
              <span>More</span>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
