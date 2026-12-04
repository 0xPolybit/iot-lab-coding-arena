import type {
  Attempt,
  CompanySheet,
  LeaderboardStanding,
  PublicProfile,
  UserRole,
} from "../../types/models";

export function rankLeaderboardAttempts(
  attempts: Attempt[],
  profiles: ReadonlyMap<string, PublicProfile>,
  weekId: string | null,
  penaltyMinutes: number,
  sharedElapsedKey?: (attempt: Attempt) => string,
): LeaderboardStanding[];

export function accumulatedElapsedMs(attempt: Attempt): number;

export function selectLeaderboardQuestionAttempts(
  attempts: Attempt[],
  weekId: string | null,
  sharedQuestionKey?: (attempt: Attempt) => string,
): Map<string, Map<string, Attempt>>;

export function selectLeaderboardWeek(
  sheets: CompanySheet[],
  requestedWeekId: string,
): CompanySheet | null;

export function filterLeaderboardStandings(
  standings: LeaderboardStanding[],
  roleFilter: "all" | Extract<UserRole, "member" | "guest">,
): LeaderboardStanding[];
