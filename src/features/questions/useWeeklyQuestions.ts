import { useQueries, useQuery } from "@tanstack/react-query";
import type {
  Attempt,
  CompanySheet,
  LeaderboardStanding,
  Question,
  User,
} from "../../types/models";
import { listMyAttemptsForSheet } from "../../firebase/attempts";
import { getLeaderboard } from "../../firebase/leaderboard";
import {
  countQuestionsForSheet,
  getCompanySheet,
  listCompanySheets,
  listQuestionsForSheet,
} from "../../firebase/questions";

export const companySheetQueryKeys = {
  catalog: ["company-sheets-catalog"] as const,
  questions: (sheetId: string) => ["questions", sheetId] as const,
  questionCount: (sheetId: string) => ["sheet-question-count", sheetId] as const,
  attempts: (uid: string, sheetId: string) => ["sheet-attempts", uid, sheetId] as const,
  leaderboard: (sheetId: string) => ["leaderboard", sheetId] as const,
};

/** Compatibility key name retained for older editor and cache invalidation code. */
export const weeklyQuestionKeys = {
  weeks: companySheetQueryKeys.catalog,
  questions: companySheetQueryKeys.questions,
  attempts: companySheetQueryKeys.attempts,
  leaderboard: companySheetQueryKeys.leaderboard,
};

export function useCompanySheets() {
  return useQuery({
    queryKey: companySheetQueryKeys.catalog,
    queryFn: () => listCompanySheets(),
    staleTime: 60_000,
  });
}

export function useAccessibleCompanySheet(sheetId: string | undefined, enabled = true) {
  return useQuery<CompanySheet | null>({
    queryKey: ["accessible-company-sheet", sheetId ?? "none"],
    queryFn: () => getCompanySheet(sheetId!),
    enabled: Boolean(sheetId && enabled),
    staleTime: 60_000,
  });
}

export function useSheetQuestions(sheetId: string | undefined, enabled = true) {
  return useQuery<Question[]>({
    queryKey: companySheetQueryKeys.questions(sheetId ?? "none"),
    queryFn: () => listQuestionsForSheet(sheetId!),
    enabled: Boolean(sheetId && enabled),
    staleTime: 120_000,
  });
}

/** One count per sheet, aligned with sheetIds. An entry stays undefined until its count loads. */
export function useSheetQuestionCounts(sheetIds: string[]) {
  return useQueries({
    queries: sheetIds.map((sheetId) => ({
      queryKey: companySheetQueryKeys.questionCount(sheetId),
      queryFn: () => countQuestionsForSheet(sheetId),
    })),
    // Returns the same array while the counts are unchanged, so callers can memoise on it.
    combine: (results) => results.map((result) => result.data),
  });
}

export function useMySheetAttempts(
  uid: User["uid"] | undefined,
  sheetId: string | undefined,
  enabled = true,
) {
  return useQuery<Attempt[]>({
    queryKey: companySheetQueryKeys.attempts(uid ?? "signed-out", sheetId ?? "none"),
    queryFn: () => listMyAttemptsForSheet(uid!, sheetId!),
    enabled: Boolean(uid && sheetId && enabled),
    staleTime: 15_000,
  });
}

export function useMySheetRank(
  uid: User["uid"] | undefined,
  sheetId: string | undefined,
  enabled = true,
) {
  return useQuery<LeaderboardStanding[], Error, LeaderboardStanding | null>({
    queryKey: companySheetQueryKeys.leaderboard(sheetId ?? "none"),
    queryFn: () => getLeaderboard(sheetId!, 0),
    enabled: Boolean(uid && sheetId && enabled),
    staleTime: 60_000,
    select: (standings) => standings.find((entry) => entry.uid === uid) ?? null,
  });
}

/** Backward-compatible exports for old route components and local links. */
export const useCompetitionWeeks = useCompanySheets;
export const useAccessibleWeek = useAccessibleCompanySheet;
export const useWeekQuestions = useSheetQuestions;
export const useMyWeekAttempts = useMySheetAttempts;
export function useMyWeekRank(
  uid: User["uid"] | undefined,
  sheetId: string | undefined,
  _legacyPenaltyMinutes: number | undefined,
  enabled = true,
) {
  void _legacyPenaltyMinutes;
  return useMySheetRank(uid, sheetId, enabled);
}
