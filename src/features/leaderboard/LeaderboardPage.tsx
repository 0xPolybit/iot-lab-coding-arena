import { useQuery } from "@tanstack/react-query";
import { CalendarClock, CalendarDays, ChevronDown, Medal, RefreshCw, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../auth/useAuth";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { PageHeading } from "../../components/PageHeading";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { getLeaderboard } from "../../firebase/leaderboard";
import type { FirestoreDate, LeaderboardStanding, UserRole } from "../../types/models";
import { useCompetitionWeeks, weeklyQuestionKeys } from "../questions/useWeeklyQuestions";
import { getWeekLifecycle } from "../questions/weekSelection.js";
import { filterLeaderboardStandings, selectLeaderboardWeek } from "./ranking.js";

type RoleFilter = "all" | "member" | "guest";

function useCompetitionClock(): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return now;
}

const roleLabel: Record<UserRole, string> = {
  guest: "Guest",
  member: "Member",
  admin: "Admin",
};

function formatDuration(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  if (minutes > 0) return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  return `${seconds}s`;
}

function formatDateTime(value: FirestoreDate): string {
  const date = value instanceof Date ? value : value.toDate();
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function displayName(entry: LeaderboardStanding): string {
  return entry.displayName || "KIIT student";
}

function RoleBadge({ role }: { role: UserRole | null }) {
  if (!role) return <Badge tone="quiet">Unavailable</Badge>;
  return <Badge tone={role === "admin" ? "signal" : "quiet"}>{roleLabel[role]}</Badge>;
}

function LeaderboardSkeleton() {
  return (
    <div className="leaderboard-loading" role="status" aria-label="Loading weekly standings">
      <span className="context-signal" />
      Loading attempts and participant profiles…
    </div>
  );
}

function ParticipantRow({
  entry,
  rank,
  isCurrentUser,
}: {
  entry: LeaderboardStanding;
  rank: number;
  isCurrentUser: boolean;
}) {
  const topClass = rank <= 3 ? ` rank-top-${rank}` : "";
  const hasElapsed = entry.totalElapsedMs > 0 || entry.solvedCount > 0;

  return (
    <div
      className={`leaderboard-row${topClass}${isCurrentUser ? " current-user" : ""}`}
      role="row"
      aria-label={`Rank ${rank}, ${displayName(entry)}, ${entry.score} points, ${entry.solvedCount} solved`}
    >
      <span className="leaderboard-rank-cell" role="cell">
        <span className="rank-number">{String(rank).padStart(2, "0")}</span>
        {rank <= 3 && <Medal size={14} aria-label={`Top ${rank}`} />}
      </span>
      <span className="leaderboard-user" role="cell">
        {entry.photoURL ? (
          <img src={entry.photoURL} alt="" loading="lazy" referrerPolicy="no-referrer" />
        ) : (
          <span className="leaderboard-avatar" aria-hidden="true">
            {displayName(entry).slice(0, 1).toUpperCase()}
          </span>
        )}
        <span className="leaderboard-user-copy">
          <strong>
            {displayName(entry)}
            {isCurrentUser && <Badge tone="signal">You</Badge>}
          </strong>
          <small>{entry.role ? roleLabel[entry.role] : "Profile unavailable"}</small>
        </span>
      </span>
      <span className="leaderboard-role-cell" role="cell">
        <RoleBadge role={entry.role} />
      </span>
      <span className="leaderboard-score" role="cell">
        {entry.score.toLocaleString("en-IN")}
        <small>points</small>
      </span>
      <span className="leaderboard-solved" role="cell">
        {entry.solvedCount}
        <small>{entry.solvedCount === 1 ? "question" : "questions"}</small>
      </span>
      <span className="leaderboard-time" role="cell">
        {hasElapsed ? formatDuration(entry.totalElapsedMs) : "—"}
        <small>time to best score</small>
      </span>
    </div>
  );
}

export function LeaderboardPage() {
  const { user } = useAuth();
  const weeksQuery = useCompetitionWeeks();
  const weeks = weeksQuery.data ?? [];
  const now = new Date(useCompetitionClock());
  const [weekId, setWeekId] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const selectedWeek = selectLeaderboardWeek(weeks, weekId, now);
  const lifecycle = selectedWeek ? getWeekLifecycle(selectedWeek, now) : null;
  const leaderboard = useQuery({
    queryKey: weeklyQuestionKeys.leaderboard(
      selectedWeek?.id ?? "none",
      selectedWeek?.penaltyMinutes ?? 0,
    ),
    queryFn: () => getLeaderboard(selectedWeek!.id, selectedWeek!.penaltyMinutes),
    enabled: Boolean(selectedWeek && lifecycle !== "upcoming"),
    staleTime: 60_000,
    gcTime: 10 * 60_000,
  });

  const standings = leaderboard.data ?? [];
  const counts = {
    all: standings.length,
    member: standings.filter((entry) => entry.role === "member").length,
    guest: standings.filter((entry) => entry.role === "guest").length,
  };
  const visibleStandings = filterLeaderboardStandings(standings, roleFilter);

  return (
    <div className="page-content leaderboard-page">
      <PageHeading
        title="Leaderboard"
        description="Weekly points come from the share of cases passed. Equal scores are ranked by elapsed time to the best score."
        actions={
          <>
            {selectedWeek && lifecycle !== "upcoming" && (
              <Button
                variant="secondary"
                size="sm"
                disabled={leaderboard.isFetching}
                onClick={() => void leaderboard.refetch()}
              >
                <RefreshCw size={13} /> Refresh
              </Button>
            )}
          </>
        }
      />

      {weeksQuery.isError && (
        <ErrorState error={weeksQuery.error} retry={() => void weeksQuery.refetch()} />
      )}
      {weeksQuery.isPending && <LeaderboardSkeleton />}

      {weeksQuery.isSuccess && weeks.length === 0 && (
        <EmptyState
          icon={<CalendarDays size={20} />}
          title="No competition weeks yet"
          description="Standings will appear after an administrator publishes a weekly question set."
        />
      )}

      {selectedWeek && lifecycle && !weeksQuery.isPending && (
        <>
          <section className="leaderboard-controls" aria-label="Leaderboard controls">
            <label className="leaderboard-week-select">
              <span>Week</span>
              <select
                aria-label="Choose a leaderboard week"
                value={selectedWeek.id}
                onChange={(event) => setWeekId(event.target.value)}
              >
                {weeks.map((week) => {
                  const weekStatus = getWeekLifecycle(week, now);
                  const statusLabel = weekStatus === "active" ? "current" : weekStatus;
                  return (
                    <option key={week.id} value={week.id}>
                      W{String(week.number).padStart(2, "0")} · {week.company} · {statusLabel}
                    </option>
                  );
                })}
              </select>
              <ChevronDown size={14} aria-hidden="true" />
            </label>
            <div className="leaderboard-filters" role="group" aria-label="Filter standings by role">
              {(["all", "member", "guest"] as RoleFilter[]).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={roleFilter === filter ? "selected" : ""}
                  aria-pressed={roleFilter === filter}
                  onClick={() => setRoleFilter(filter)}
                >
                  {filter === "all" ? "All" : filter === "member" ? "Members" : "Guests"}
                  <span>{counts[filter]}</span>
                </button>
              ))}
            </div>
            <div className="leaderboard-week-context">
              <strong>{selectedWeek.company}</strong>
              <Badge tone={lifecycle === "active" ? "signal" : "quiet"}>{lifecycle}</Badge>
            </div>
          </section>

          {lifecycle === "upcoming" && (
            <div className="week-not-active-warning" role="status">
              <CalendarClock size={16} aria-hidden="true" />
              <span>
                This week isn&apos;t active yet, so no standings data is available. It opens on{" "}
                {formatDateTime(selectedWeek.startsAt)}.
              </span>
            </div>
          )}

          {lifecycle !== "upcoming" && leaderboard.isError && (
            <ErrorState error={leaderboard.error} retry={() => void leaderboard.refetch()} />
          )}
          {lifecycle !== "upcoming" && leaderboard.isPending && <LeaderboardSkeleton />}

          {lifecycle !== "upcoming" && leaderboard.isSuccess && standings.length === 0 && (
            <EmptyState
              icon={<Trophy size={20} />}
              title="Standings are ready for attempts"
              description="Students appear after opening a question. No attempts have been recorded for this week yet."
            />
          )}

          {lifecycle !== "upcoming" &&
            leaderboard.isSuccess &&
            standings.length > 0 &&
            visibleStandings.length === 0 && (
              <EmptyState
                icon={<Trophy size={20} />}
                title={`No ${roleFilter === "member" ? "members" : "guests"} in this week yet`}
                description="Choose another role filter to see the participants who have started a question."
              />
            )}

          {lifecycle !== "upcoming" && visibleStandings.length > 0 && (
            <section className="leaderboard-panel" aria-label={`${selectedWeek.title} standings`}>
              <div className="leaderboard-panel-heading">
                <div>
                  <h2>{selectedWeek.title}</h2>
                  <span>
                    W{String(selectedWeek.number).padStart(2, "0")} · {selectedWeek.company}
                  </span>
                </div>
                <span>{visibleStandings.length} participants</span>
              </div>
              <div className="leaderboard-table" role="table" aria-label="Weekly leaderboard">
                <div className="leaderboard-row leaderboard-header" role="row">
                  <span role="columnheader">Rank</span>
                  <span role="columnheader">Student</span>
                  <span role="columnheader">Role</span>
                  <span role="columnheader">Score</span>
                  <span role="columnheader">Solved</span>
                  <span role="columnheader">Elapsed time</span>
                </div>
                {visibleStandings.map((entry, index) => (
                  <ParticipantRow
                    key={entry.uid}
                    entry={entry}
                    rank={index + 1}
                    isCurrentUser={entry.uid === user?.uid}
                  />
                ))}
              </div>
              <p className="leaderboard-integrity-note">
                Local judge results are reported by each desktop client. Standings are useful for
                progress tracking, but they are not tamper-proof.
              </p>
            </section>
          )}
        </>
      )}
    </div>
  );
}
