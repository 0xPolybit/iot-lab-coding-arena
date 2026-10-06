import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import type { LeaderboardEntry } from "../types/models";
import { db } from "./client";

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const entries = await getDocs(
    query(
      collection(db, "leaderboardEntries"),
      orderBy("score", "desc"),
      orderBy("solvedCount", "desc"),
      orderBy("displayName", "asc"),
      limit(100),
    ),
  );
  return entries.docs.map(
    (entry, index) =>
      ({
        uid: entry.id,
        rank: index + 1,
        ...entry.data(),
      }) as LeaderboardEntry,
  );
}
