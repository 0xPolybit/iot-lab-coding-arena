import { useQueries } from "@tanstack/react-query";
import { getMarathonWinner } from "../../firebase/events";
import { marathonPhase, marathons } from "./marathons";

/** One badge per ended marathon. The key sits under "leaderboard" so publishing refreshes it. */
export function useMarathonWinners(now: number) {
  const ended = marathons.filter((marathon) => marathonPhase(marathon, now) === "ended");
  return useQueries({
    queries: ended.map((marathon) => ({
      queryKey: ["leaderboard", "marathon-winner", marathon.id],
      queryFn: () => getMarathonWinner(marathon),
      staleTime: 60 * 60_000,
    })),
    combine: (results) => ({
      isError: results.some((result) => result.isError),
      winners: ended.map((marathon, index) => ({ marathon, query: results[index] })),
    }),
  });
}
