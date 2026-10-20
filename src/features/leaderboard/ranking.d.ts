import type {
  Attempt,
  LeaderboardStanding,
  PublicProfile,
  UserRole,
  Week,
} from "../../types/models";

export function rankLeaderboardAttempts(
  attempts: Attempt[],
  profiles: ReadonlyMap<string, PublicProfile>,
  weekId: string | null,
  penaltyMinutes: number,
): LeaderboardStanding[];

export function selectLeaderboardWeek(
  weeks: Week[],
  requestedWeekId: string,
  now?: Date,
): Week | null;

export function filterLeaderboardStandings(
  standings: LeaderboardStanding[],
  roleFilter: "all" | Extract<UserRole, "member" | "guest">,
): LeaderboardStanding[];
