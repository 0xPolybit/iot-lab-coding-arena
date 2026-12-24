import { getDocs, serverTimestamp, setDoc } from "firebase/firestore";
import {
  marathonPhase,
  marathons,
  rankMarathon,
  type Marathon,
  type MarathonStanding,
} from "../features/events/marathons";
import { leaderboardEntriesCollection, leaderboardEntryDocument } from "./collections";
import { getPublicProfiles, listAttemptsForSheets, normalizeCatalogAttempts } from "./leaderboard";

export interface MarathonEntry extends MarathonStanding {
  displayName: string;
  photoURL: string | null;
}

export type MarathonWinner = Pick<
  MarathonEntry,
  "uid" | "displayName" | "photoURL" | "solvedCount" | "score"
>;

/**
 * shortcut: reads every attempt on the sheet, move to published standings if a marathon
 * approaches the daily Spark read quota.
 */
export async function getMarathonStandings(marathon: Marathon): Promise<MarathonEntry[]> {
  const attempts = normalizeCatalogAttempts(await listAttemptsForSheets([marathon.sheetId]));
  const standings = rankMarathon(attempts, marathon);
  const profiles = await getPublicProfiles(standings.map(({ uid }) => uid));
  return standings.map((entry) => ({
    ...entry,
    displayName: profiles.get(entry.uid)?.displayName || "KIIT student",
    photoURL: profiles.get(entry.uid)?.photoURL ?? null,
  }));
}

async function getPublishedWinner(marathon: Marathon): Promise<MarathonWinner | null> {
  const result = await getDocs(leaderboardEntriesCollection(marathon.id));
  return result.docs.map((snapshot) => snapshot.data()).find(({ rank }) => rank === 1) ?? null;
}

/** The published winner costs one read. Until an admin publishes, it is worked out from solves. */
export async function getMarathonWinner(marathon: Marathon): Promise<MarathonWinner | null> {
  return (
    (await getPublishedWinner(marathon)) ?? (await getMarathonStandings(marathon)).at(0) ?? null
  );
}

/** Admin only, enforced by Rules. Saves each ended marathon's winner once. */
export async function publishMarathonWinners(): Promise<void> {
  for (const marathon of marathons) {
    if (marathonPhase(marathon, Date.now()) !== "ended") continue;
    if (await getPublishedWinner(marathon)) continue;
    const winner = (await getMarathonStandings(marathon)).at(0);
    if (!winner) continue;
    await setDoc(leaderboardEntryDocument(marathon.id, winner.uid), {
      uid: winner.uid,
      weekId: marathon.id,
      displayName: winner.displayName,
      photoURL: winner.photoURL,
      score: winner.score,
      solvedCount: winner.solvedCount,
      rank: 1,
      updatedAt: serverTimestamp(),
    });
  }
}
