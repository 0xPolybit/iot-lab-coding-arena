import { getDocs, limit, orderBy, query } from "firebase/firestore";
import type { LeaderboardEntry } from "../types/models";
import { leaderboardEntriesCollection } from "./collections";

export async function getLeaderboard(weekId: string): Promise<LeaderboardEntry[]> {
  const results = await getDocs(
    query(
      leaderboardEntriesCollection(weekId),
      orderBy("score", "desc"),
      orderBy("solvedCount", "desc"),
      orderBy("displayName", "asc"),
      limit(100),
    ),
  );

  return results.docs.map((snapshot, index) => ({ ...snapshot.data(), rank: index + 1 }));
}
