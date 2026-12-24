import { useQueries } from "@tanstack/react-query";
import { getMarathonBadgeUids } from "../../firebase/events";
import { marathonPhase, marathons } from "./marathons";

/** Who earned each ended marathon's badge. The "leaderboard" key makes publishing refresh it. */
export function useMarathonBadges(now: number) {
  const ended = marathons.filter((marathon) => marathonPhase(marathon, now) === "ended");
  return useQueries({
    queries: ended.map((marathon) => ({
      queryKey: ["leaderboard", "marathon-badges", marathon.id],
      queryFn: () => getMarathonBadgeUids(marathon),
      staleTime: 60 * 60_000,
    })),
    combine: (results) => ({
      isError: results.some((result) => result.isError),
      badges: ended.map(({ title }, index) => ({ title, uids: results[index].data ?? [] })),
    }),
  });
}
