import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { QueryDocumentSnapshot } from "firebase/firestore";
import type { Attempt, LeaderboardStanding, Question, User, Week } from "../../types/models";
import { listMyAttemptsForWeek } from "../../firebase/attempts";
import { getLeaderboard } from "../../firebase/leaderboard";
import {
  getAccessibleWeek,
  listCompetitionWeeks,
  listQuestionsForWeek,
} from "../../firebase/questions";

export const weeklyQuestionKeys = {
  weeks: ["competition-weeks"] as const,
  questions: (weekId: string) => ["questions", weekId] as const,
  attempts: (uid: string, weekId: string) => ["week-attempts", uid, weekId] as const,
  leaderboard: (weekId: string, penaltyMinutes: number) =>
    ["leaderboard", weekId, penaltyMinutes] as const,
};

export function useCompetitionWeeks() {
  return useInfiniteQuery({
    queryKey: weeklyQuestionKeys.weeks,
    queryFn: ({ pageParam }) => listCompetitionWeeks(pageParam),
    initialPageParam: null as QueryDocumentSnapshot<Week> | null,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.cursor : undefined),
    staleTime: 60_000,
  });
}

export function useAccessibleWeek(weekId: string | undefined, enabled = true) {
  return useQuery<Week | null>({
    queryKey: ["accessible-week", weekId ?? "none"],
    queryFn: () => getAccessibleWeek(weekId!),
    enabled: Boolean(weekId && enabled),
    staleTime: 60_000,
  });
}

export function useWeekQuestions(weekId: string | undefined) {
  return useQuery<Question[]>({
    queryKey: weeklyQuestionKeys.questions(weekId ?? "none"),
    queryFn: () => listQuestionsForWeek(weekId!),
    enabled: Boolean(weekId),
    staleTime: 120_000,
  });
}

export function useMyWeekAttempts(uid: User["uid"] | undefined, weekId: string | undefined) {
  return useQuery<Attempt[]>({
    queryKey: weeklyQuestionKeys.attempts(uid ?? "signed-out", weekId ?? "none"),
    queryFn: () => listMyAttemptsForWeek(uid!, weekId!),
    enabled: Boolean(uid && weekId),
    staleTime: 15_000,
  });
}

export function useMyWeekRank(
  uid: User["uid"] | undefined,
  weekId: string | undefined,
  penaltyMinutes: number | undefined,
) {
  return useQuery<LeaderboardStanding[], Error, LeaderboardStanding | null>({
    queryKey: weeklyQuestionKeys.leaderboard(weekId ?? "none", penaltyMinutes ?? 0),
    queryFn: () => getLeaderboard(weekId!, penaltyMinutes!),
    enabled: Boolean(uid && weekId),
    staleTime: 60_000,
    select: (standings) => standings.find((entry) => entry.uid === uid) ?? null,
  });
}
