import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Medal, RefreshCw, Trophy } from "lucide-react";
import { useState } from "react";
import iotLabLogo from "../../assets/iot-lab-logo.webp";
import { useAuth } from "../../auth/useAuth";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { getLeaderboard, getOverallLeaderboard } from "../../firebase/leaderboard";
import type { LeaderboardStanding, UserRole } from "../../types/models";
import { companySheetQueryKeys, useCompanySheets } from "../questions/useWeeklyQuestions";
import { filterLeaderboardStandings } from "./ranking.js";

type RoleFilter = "all" | "member" | "guest";
type SheetFilter = "all" | string;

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

function displayName(entry: LeaderboardStanding): string {
  return entry.displayName || "KIIT student";
}

function RoleBadge({ role }: { role: UserRole | null }) {
  if (!role) return <Badge tone="quiet">Unavailable</Badge>;
  if (role === "member" || role === "admin") {
    const labLabel = role === "admin" ? "IoT Lab admin" : "IoT Lab member";
    return (
      <img
        className="lab-member-logo"
        src={iotLabLogo}
        alt={labLabel}
        title={labLabel}
        loading="lazy"
      />
    );
  }
  return <Badge tone="quiet">{roleLabel[role]}</Badge>;
}

function LeaderboardSkeleton() {
  return (
    <div className="leaderboard-loading" role="status" aria-label="Loading standings">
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
            {isCurrentUser && <Badge tone="inverse">You</Badge>}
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
        <small>{entry.solvedCount === 1 ? "problem" : "problems"}</small>
      </span>
      <span className="leaderboard-time" role="cell">
        {hasElapsed ? formatDuration(entry.totalElapsedMs) : "—"}
        <small>active coding time</small>
      </span>
    </div>
  );
}

export function LeaderboardPage() {
  const { user } = useAuth();
  const sheetsQuery = useCompanySheets();
  const sheets = sheetsQuery.data ?? [];
  const [sheetFilter, setSheetFilter] = useState<SheetFilter>("all");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const selectedSheet = sheets.find((sheet) => sheet.id === sheetFilter) ?? null;
  const leaderboard = useQuery({
    queryKey:
      sheetFilter === "all"
        ? ["leaderboard", "overall", sheets.map((sheet) => sheet.id)]
        : companySheetQueryKeys.leaderboard(sheetFilter),
    queryFn: () =>
      sheetFilter === "all"
        ? getOverallLeaderboard(sheets.map((sheet) => sheet.id))
        : getLeaderboard(sheetFilter, 0),
    enabled: sheetsQuery.isSuccess,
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
  const heading = selectedSheet ? `${selectedSheet.company} · ${selectedSheet.title}` : "Overall";

  return (
    <div className="page-content leaderboard-page">
      <div className="page-toolbar">
        <Button
          variant="secondary"
          size="icon"
          aria-label="Refresh"
          title="Refresh"
          disabled={leaderboard.isFetching || !sheetsQuery.isSuccess}
          onClick={() => void leaderboard.refetch()}
        >
          <RefreshCw size={13} aria-hidden="true" />
        </Button>
      </div>

      {sheetsQuery.isError && (
        <ErrorState error={sheetsQuery.error} retry={() => void sheetsQuery.refetch()} />
      )}
      {sheetsQuery.isPending && <LeaderboardSkeleton />}

      {sheetsQuery.isSuccess && (
        <>
          <section className="leaderboard-controls" aria-label="Leaderboard controls">
            <label className="leaderboard-week-select">
              <span>Sheet</span>
              <select
                aria-label="Choose leaderboard scope"
                value={sheetFilter}
                onChange={(event) => setSheetFilter(event.target.value)}
              >
                <option value="all">Overall · all company sheets</option>
                {sheets.map((sheet) => (
                  <option key={sheet.id} value={sheet.id}>
                    {sheet.company} · {sheet.title}
                    {sheet.status === "archived" ? " · archived" : ""}
                  </option>
                ))}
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
              <strong>{selectedSheet?.company ?? "All companies"}</strong>
              <Badge tone={selectedSheet?.status === "archived" ? "quiet" : "strong"}>
                {selectedSheet ? "Company sheet" : "Overall"}
              </Badge>
            </div>
          </section>

          {leaderboard.isError && (
            <ErrorState error={leaderboard.error} retry={() => void leaderboard.refetch()} />
          )}
          {leaderboard.isPending && <LeaderboardSkeleton />}

          {leaderboard.isSuccess && standings.length === 0 && (
            <EmptyState
              icon={<Trophy size={20} />}
              title={sheetFilter === "all" ? "No standings yet" : "No standings for this sheet yet"}
              description="Students appear after opening a problem. Saved progress is combined across company sheets for the overall ranking."
            />
          )}

          {leaderboard.isSuccess && standings.length > 0 && visibleStandings.length === 0 && (
            <EmptyState
              icon={<Trophy size={20} />}
              title={`No ${roleFilter === "member" ? "members" : "guests"} in these standings`}
              description="Choose another role filter to see participants who have started a problem."
            />
          )}

          {visibleStandings.length > 0 && (
            <section className="leaderboard-panel" aria-label={`${heading} standings`}>
              <div className="leaderboard-panel-heading">
                <div>
                  <h2>{heading}</h2>
                  <span>
                    {selectedSheet ? "Company sheet standings" : "Across all company sheets"}
                  </span>
                </div>
                <span>{visibleStandings.length} participants</span>
              </div>
              <div className="leaderboard-table" role="table" aria-label={`${heading} leaderboard`}>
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
                Local judge results and elapsed time are reported by each desktop client. Standings
                support progress tracking and are not tamper-proof.
              </p>
            </section>
          )}
        </>
      )}
    </div>
  );
}
