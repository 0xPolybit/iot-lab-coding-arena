import { useQuery } from "@tanstack/react-query";
import { Medal, RefreshCw, Target, Trophy } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { EmptyState, ErrorState } from "../../components/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import {
  canUseLeaderboardBootstrap,
  getLeaderboardSnapshot,
  loadLeaderboardBootstrap,
  rankLeaderboardBootstrap,
} from "../../firebase/leaderboard";
import type {
  CompanySheet,
  LeaderboardSnapshotResult,
  LeaderboardStanding,
  UserRole,
} from "../../types/models";
import { companySheetQueryKeys, useCompanySheets } from "../questions/useWeeklyQuestions";
import { filterLeaderboardStandings } from "./ranking.js";
import { SheetPicker } from "./SheetPicker";
import {
  describeSheetScope,
  keepSelectedSheets,
  sheetSelectionScope,
  toggleSheetSelection,
  type SheetScope,
} from "./sheetSelection";

type RoleFilter = "all" | "member" | "guest";
const emptySheets: CompanySheet[] = [];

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
      id={isCurrentUser ? "leaderboard-current-user" : undefined}
      className={`leaderboard-row${topClass}${isCurrentUser ? " current-user" : ""}`}
      role="row"
      tabIndex={isCurrentUser ? -1 : undefined}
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
            <Link
              className="leaderboard-profile-link"
              to={`/profile/${entry.uid}`}
              aria-label={`View profile for ${displayName(entry)}`}
            >
              {displayName(entry)}
            </Link>
            {isCurrentUser && <Badge tone="inverse">You</Badge>}
          </strong>
          <small>{entry.role ? roleLabel[entry.role] : "Profile unavailable"}</small>
        </span>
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

function loadScopeSnapshot(scope: SheetScope): Promise<LeaderboardSnapshotResult> {
  switch (scope.kind) {
    case "empty":
      return Promise.resolve({ standings: [], updatedAt: null, available: true });
    case "all":
    case "some":
      return getLeaderboardSnapshot(scope.sheetIds);
    case "single":
      return getLeaderboardSnapshot([scope.sheetId]);
  }
}

function formatSnapshotDate(value: NonNullable<LeaderboardSnapshotResult["updatedAt"]>): string {
  const date = value instanceof Date ? value : value.toDate();
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(
    date,
  );
}

export function LeaderboardPage() {
  const { user } = useAuth();
  const sheetsQuery = useCompanySheets();
  const sheets = sheetsQuery.data ?? emptySheets;
  const sheetIds = useMemo(() => sheets.map((sheet) => sheet.id), [sheets]);
  // Null until the catalogue first loads. Then every sheet is selected, and later catalogue
  // changes only drop sheets that have been removed.
  const [storedSheetIds, setStoredSheetIds] = useState<string[] | null>(null);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  if (storedSheetIds === null && sheetIds.length > 0) setStoredSheetIds(sheetIds);
  const selectedIds = useMemo(
    () => keepSelectedSheets(sheetIds, storedSheetIds ?? sheetIds),
    [sheetIds, storedSheetIds],
  );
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
    queryFn: () => loadScopeSnapshot(scope),
    enabled: sheetsQuery.isSuccess && scope.kind !== "empty",
    retry: (failureCount, error) => failureCount < 1 && !canUseLeaderboardBootstrap(error),
    staleTime: 60_000,
    gcTime: 10 * 60_000,
  });

  const snapshot = leaderboard.data;
  const useBootstrap =
    scope.kind !== "empty" &&
    sheetsQuery.isSuccess &&
    !snapshot?.available &&
    (snapshot?.available === false || canUseLeaderboardBootstrap(leaderboard.error));
  const bootstrap = useQuery({
    queryKey: ["leaderboard-bootstrap", user?.uid, sheetIds],
    queryFn: () => loadLeaderboardBootstrap(sheetIds),
    enabled: useBootstrap,
    staleTime: 5 * 60_000,
  });
  const liveStandings = useMemo(
    () =>
      useBootstrap && bootstrap.data ? rankLeaderboardBootstrap(bootstrap.data, selectedIds) : [],
    [useBootstrap, bootstrap.data, selectedIds],
  );
  const standings = snapshot?.available ? snapshot.standings : liveStandings;
  const standingsError = useBootstrap ? bootstrap.error : leaderboard.error;
  const standingsLoading = useBootstrap ? bootstrap.isLoading : leaderboard.isLoading;
  const standingsReady = snapshot?.available || (useBootstrap && bootstrap.isSuccess);
  const refreshStandings = async () => {
    const result = await leaderboard.refetch();
    if (useBootstrap && !result.data?.available) await bootstrap.refetch();
  };
  const counts = {
    all: standings.length,
    member: standings.filter((entry) => entry.role === "member").length,
    guest: standings.filter((entry) => entry.role === "guest").length,
  };
  const visibleStandings = filterLeaderboardStandings(standings, roleFilter);
  const currentUserIsVisible = visibleStandings.some((entry) => entry.uid === user?.uid);

  return (
    <div className="page-content leaderboard-page">
      <div className="page-toolbar">
        {currentUserIsVisible && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const row = document.getElementById("leaderboard-current-user");
              row?.focus({ preventScroll: true });
              row?.scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "auto"
                  : "smooth",
                block: "center",
              });
            }}
          >
            <Target size={13} aria-hidden="true" />
            Jump to my rank
          </Button>
        )}
        <Button
          variant="secondary"
          size="icon"
          aria-label="Refresh"
          title="Refresh"
          disabled={
            scope.kind === "empty" ||
            leaderboard.isFetching ||
            (useBootstrap && bootstrap.isFetching) ||
            !sheetsQuery.isSuccess
          }
          onClick={() => void refreshStandings()}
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
            <SheetPicker
              sheets={sheets}
              selectedSet={selectedSet}
              scope={scope}
              onToggle={toggleSheet}
              onSelectAll={() => setStoredSheetIds(sheetIds)}
              onSelectNone={() => setStoredSheetIds([])}
            />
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

          {snapshot?.available && snapshot.updatedAt && (
            <p className="leaderboard-snapshot-freshness" role="status">
              Standings last published {formatSnapshotDate(snapshot.updatedAt)}
            </p>
          )}
          {useBootstrap && bootstrap.isSuccess && (
            <p className="leaderboard-snapshot-freshness" role="status">
              Showing saved attempts while the published standings are unavailable.
            </p>
          )}

          {scope.kind === "empty" && (
            <EmptyState
              icon={<Trophy size={20} />}
              title={copy.heading}
              description={copy.detail}
            />
          )}
          {standingsError && (
            <ErrorState error={standingsError} retry={() => void refreshStandings()} />
          )}
          {standingsLoading && <LeaderboardSkeleton />}

          {standingsReady && standings.length === 0 && (
            <EmptyState
              icon={<Trophy size={20} />}
              title={
                scope.kind === "single" ? "No standings for this sheet yet" : "No standings yet"
              }
              description="Students appear after saving progress on a problem."
            />
          )}

          {standingsReady && standings.length > 0 && visibleStandings.length === 0 && (
            <EmptyState
              icon={<Trophy size={20} />}
              title={`No ${roleFilter === "member" ? "members" : "guests"} in these standings`}
              description="Choose another role filter to see participants who have started a problem."
            />
          )}

          {visibleStandings.length > 0 && (
            <section className="leaderboard-panel" aria-label={`${copy.heading} standings`}>
              <div
                className="leaderboard-table"
                role="table"
                aria-label={`${copy.heading} leaderboard`}
              >
                <div className="leaderboard-row leaderboard-header" role="row">
                  <span role="columnheader">Rank</span>
                  <span role="columnheader">Student</span>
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
            </section>
          )}
        </>
      )}
    </div>
  );
}
