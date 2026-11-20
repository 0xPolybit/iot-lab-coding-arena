import { useQuery } from "@tanstack/react-query";
import { Medal, RefreshCw, Trophy } from "lucide-react";
import { useState } from "react";
import iotLabLogo from "../../assets/iot-lab-logo.webp";
import { useAuth } from "../../auth/useAuth";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { getLeaderboard, getOverallLeaderboard } from "../../firebase/leaderboard";
import type { LeaderboardStanding, UserRole } from "../../types/models";
import { CompanyLogo } from "../questions/QuestionsBankParts";
import { companySheetQueryKeys, useCompanySheets } from "../questions/useWeeklyQuestions";
import { filterLeaderboardStandings } from "./ranking.js";
import {
  describeSheetScope,
  keepSelectedSheets,
  sheetSelectionScope,
  toggleSheetSelection,
  type SheetScope,
} from "./sheetSelection";

type RoleFilter = "all" | "member" | "guest";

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

/** Overall keeps its key, one sheet shares its per-sheet key, other subsets get their own. */
function scopeQueryKey(scope: SheetScope) {
  switch (scope.kind) {
    case "empty":
      return ["leaderboard", "selection", []] as const;
    case "all":
      return ["leaderboard", "overall", scope.sheetIds] as const;
    case "single":
      return companySheetQueryKeys.leaderboard(scope.sheetId);
    case "some":
      return ["leaderboard", "selection", scope.sheetIds] as const;
  }
}

function loadScopeStandings(scope: SheetScope): Promise<LeaderboardStanding[]> {
  switch (scope.kind) {
    case "empty":
      return Promise.resolve([]);
    case "all":
    case "some":
      return getOverallLeaderboard(scope.sheetIds);
    case "single":
      return getLeaderboard(scope.sheetId, 0);
  }
}

export function LeaderboardPage() {
  const { user } = useAuth();
  const sheetsQuery = useCompanySheets();
  const sheets = sheetsQuery.data ?? [];
  const sheetIds = sheets.map((sheet) => sheet.id);
  // Null until the catalogue first loads. Then every sheet is selected, and later catalogue
  // changes only drop sheets that have been removed.
  const [storedSheetIds, setStoredSheetIds] = useState<string[] | null>(null);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  if (storedSheetIds === null && sheetIds.length > 0) setStoredSheetIds(sheetIds);
  const selectedIds = keepSelectedSheets(sheetIds, storedSheetIds ?? sheetIds);
  const selectedSet = new Set(selectedIds);
  const scope = sheetSelectionScope(sheetIds, selectedIds);
  const copy = describeSheetScope(scope, sheets);
  // A functional update, so two toggles in a row each build on the last committed selection.
  const toggleSheet = (sheetId: string) =>
    setStoredSheetIds((previous) =>
      toggleSheetSelection(sheetIds, keepSelectedSheets(sheetIds, previous ?? sheetIds), sheetId),
    );
  const leaderboard = useQuery({
    queryKey: scopeQueryKey(scope),
    queryFn: () => loadScopeStandings(scope),
    enabled: sheetsQuery.isSuccess && scope.kind !== "empty",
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
      <div className="page-toolbar">
        <Button
          variant="secondary"
          size="icon"
          aria-label="Refresh"
          title="Refresh"
          disabled={scope.kind === "empty" || leaderboard.isFetching || !sheetsQuery.isSuccess}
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
            <div className="leaderboard-sheet-picker">
              <div className="leaderboard-sheet-actions">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={sheets.length === 0 || scope.kind === "all"}
                  onClick={() => setStoredSheetIds(sheetIds)}
                >
                  Select all
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={scope.kind === "empty"}
                  onClick={() => setStoredSheetIds([])}
                >
                  Select none
                </Button>
              </div>
              <div className="leaderboard-sheet-grid" role="group" aria-label="Company sheets">
                {sheets.map((sheet) => {
                  const label = `${sheet.company} · ${sheet.title}`;
                  const isSelected = selectedSet.has(sheet.id);
                  return (
                    <button
                      key={sheet.id}
                      type="button"
                      className={
                        isSelected ? "leaderboard-sheet-tile selected" : "leaderboard-sheet-tile"
                      }
                      aria-pressed={isSelected}
                      aria-label={label}
                      title={label}
                      onClick={() => toggleSheet(sheet.id)}
                    >
                      <CompanyLogo
                        company={sheet.company}
                        logoUrl={sheet.companyLogoUrl}
                        className="leaderboard-sheet-logo"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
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
              <strong>{copy.context}</strong>
              <Badge tone={scope.kind === "single" || scope.kind === "some" ? "strong" : "quiet"}>
                {copy.badge}
              </Badge>
            </div>
          </section>

          {scope.kind === "empty" && (
            <EmptyState
              icon={<Trophy size={20} />}
              title={copy.heading}
              description={copy.detail}
            />
          )}
          {leaderboard.isError && (
            <ErrorState error={leaderboard.error} retry={() => void leaderboard.refetch()} />
          )}
          {leaderboard.isLoading && <LeaderboardSkeleton />}

          {leaderboard.isSuccess && standings.length === 0 && (
            <EmptyState
              icon={<Trophy size={20} />}
              title={
                scope.kind === "single" ? "No standings for this sheet yet" : "No standings yet"
              }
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
            <section className="leaderboard-panel" aria-label={`${copy.heading} standings`}>
              <div className="leaderboard-panel-heading">
                <div>
                  <h2>{copy.heading}</h2>
                  <span>{copy.detail}</span>
                </div>
                <span>{visibleStandings.length} participants</span>
              </div>
              <div
                className="leaderboard-table"
                role="table"
                aria-label={`${copy.heading} leaderboard`}
              >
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
