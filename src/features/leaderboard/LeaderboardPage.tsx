import { useQuery } from "@tanstack/react-query";
import { ArrowsClockwiseIcon, MedalIcon, TrophyIcon } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { useAuth } from "../../auth/useAuth";
import { EmptyState, ErrorState } from "../../components/EmptyState";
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
import { useMarathonWinners } from "../events/useMarathonWinners";
import { companySheetQueryKeys, useCompanySheets } from "../questions/useWeeklyQuestions";
import { SheetSkeleton } from "../questions/QuestionsBankParts";
import { filterLeaderboardStandings } from "./ranking.js";
import { SheetPicker } from "./SheetPicker";
import { StudentCell } from "./StudentCell";
import {
  keepSelectedSheets,
  sheetScopeLabel,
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

function ParticipantRow({
  entry,
  rank,
  badges,
  isCurrentUser,
}: {
  entry: LeaderboardStanding;
  rank: number;
  /** Titles of the marathons this student won. */
  badges: string[];
  isCurrentUser: boolean;
}) {
  const hasElapsed = entry.totalElapsedMs > 0 || entry.solvedCount > 0;

  return (
    <div
      id={isCurrentUser ? "leaderboard-current-user" : undefined}
      className="leaderboard-row"
      data-self={isCurrentUser || undefined}
      role="row"
      tabIndex={isCurrentUser ? -1 : undefined}
      aria-label={`Rank ${rank}, ${displayName(entry)}, ${entry.score} points, ${entry.solvedCount} solved, ${badges.length} badges`}
    >
      <span className="leaderboard-rank" data-rank={rank <= 3 ? rank : undefined} role="cell">
        {rank}
      </span>
      <StudentCell
        uid={entry.uid}
        name={displayName(entry)}
        photoURL={entry.photoURL}
        isCurrentUser={isCurrentUser}
      />
      <span role="cell" data-wide>
        {entry.role ? roleLabel[entry.role] : "—"}
      </span>
      <span
        className="leaderboard-badges"
        role="cell"
        title={badges.length > 0 ? `Won ${badges.join(", ")}` : undefined}
      >
        {badges.length > 0 ? (
          <>
            <MedalIcon size={16} aria-hidden="true" />
            {badges.length}
          </>
        ) : (
          "—"
        )}
      </span>
      <span role="cell">{entry.solvedCount}</span>
      <span role="cell" data-wide>
        {hasElapsed ? formatDuration(entry.totalElapsedMs) : "—"}
      </span>
      <strong role="cell">{entry.score.toLocaleString("en-IN")}</strong>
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
  const [now] = useState(() => Date.now());
  const { winners, isError: badgesUnavailable } = useMarathonWinners(now);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  if (storedSheetIds === null && sheetIds.length > 0) setStoredSheetIds(sheetIds);
  const selectedIds = useMemo(
    () => keepSelectedSheets(sheetIds, storedSheetIds ?? sheetIds),
    [sheetIds, storedSheetIds],
  );
  const selectedSet = new Set(selectedIds);
  const scope = sheetSelectionScope(sheetIds, selectedIds);
  const scopeLabel = sheetScopeLabel(scope, sheets);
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
  const visibleStandings = filterLeaderboardStandings(standings, roleFilter);
  const refreshing = leaderboard.isFetching || (useBootstrap && bootstrap.isFetching);
  const currentUserIsVisible = visibleStandings.some((entry) => entry.uid === user?.uid);

  return (
    <div className="page-content leaderboard-page">
      <header className="page-header">
        <h1>Leaderboard</h1>
        {currentUserIsVisible && (
          <Button
            variant="ghost"
            className="page-action"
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
            Jump to my rank
          </Button>
        )}
        {sheetsQuery.isSuccess && (
          <SheetPicker
            sheets={sheets}
            selectedSet={selectedSet}
            scope={scope}
            onToggle={toggleSheet}
            onSelectAll={() => setStoredSheetIds(sheetIds)}
            onSelectNone={() => setStoredSheetIds([])}
          />
        )}
        <button
          type="button"
          className="page-icon-button"
          aria-label="Refresh"
          title="Refresh"
          disabled={scope.kind === "empty" || refreshing || !sheetsQuery.isSuccess}
          onClick={() => void refreshStandings()}
        >
          <ArrowsClockwiseIcon
            size={16}
            aria-hidden="true"
            className={refreshing ? "is-refreshing" : undefined}
          />
        </button>
      </header>

      {sheetsQuery.isError && (
        <ErrorState error={sheetsQuery.error} retry={() => void sheetsQuery.refetch()} />
      )}
      {sheetsQuery.isPending && <SheetSkeleton label="Loading standings" />}

      {sheetsQuery.isSuccess && (
        <>
          <div className="page-filters">
            <div className="segmented" role="group" aria-label="Filter standings by role">
              {(["all", "member", "guest"] as RoleFilter[]).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  aria-pressed={roleFilter === filter}
                  onClick={() => setRoleFilter(filter)}
                >
                  {filter === "all" ? "All" : filter === "member" ? "Members" : "Guests"}
                </button>
              ))}
            </div>
            {snapshot?.available && snapshot.updatedAt && (
              <span role="status">Published {formatSnapshotDate(snapshot.updatedAt)}</span>
            )}
            {useBootstrap && bootstrap.isSuccess && (
              <span role="status">
                Published standings are unavailable. Showing saved attempts.
              </span>
            )}
          </div>

          {badgesUnavailable && <p role="status">Badges could not be loaded.</p>}
          {scope.kind === "empty" && (
            <EmptyState
              icon={<TrophyIcon size={20} />}
              title="No sheets selected"
              description="Choose at least one company sheet to see standings."
            />
          )}
          {standingsError && (
            <ErrorState error={standingsError} retry={() => void refreshStandings()} />
          )}
          {standingsLoading && <SheetSkeleton label="Loading standings" />}

          {standingsReady && standings.length === 0 && (
            <EmptyState
              icon={<TrophyIcon size={20} />}
              title={
                scope.kind === "single" ? "No standings for this sheet yet" : "No standings yet"
              }
              description="Students appear after saving progress on a problem."
            />
          )}

          {standingsReady && standings.length > 0 && visibleStandings.length === 0 && (
            <EmptyState
              icon={<TrophyIcon size={20} />}
              title={`No ${roleFilter === "member" ? "members" : "guests"} in these standings`}
              description="Choose another role to see everyone who has started a problem."
            />
          )}

          {visibleStandings.length > 0 && (
            <div
              className="leaderboard-table"
              role="table"
              aria-label={`Standings for ${scopeLabel}`}
            >
              <div className="leaderboard-row leaderboard-header" role="row">
                <span role="columnheader">Rank</span>
                <span role="columnheader">Student</span>
                <span role="columnheader" data-wide>
                  Role
                </span>
                <span role="columnheader">Badges</span>
                <span role="columnheader">Solved</span>
                <span role="columnheader" data-wide>
                  Time
                </span>
                <span role="columnheader">Points</span>
              </div>
              {visibleStandings.map((entry, index) => (
                <ParticipantRow
                  key={entry.uid}
                  entry={entry}
                  rank={index + 1}
                  badges={winners.flatMap(({ marathon, query }) =>
                    query.data?.uid === entry.uid ? [marathon.title] : [],
                  )}
                  isCurrentUser={entry.uid === user?.uid}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
