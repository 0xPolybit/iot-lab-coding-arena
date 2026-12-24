import { getDocs, serverTimestamp, writeBatch } from "firebase/firestore";
import { questionIdsForSheet } from "../data/companyQuestionPacks";
import {
  earnsMarathonBadge,
  isMarathonParticipant,
  marathonPhase,
  marathons,
  rankMarathon,
  type Marathon,
  type MarathonStanding,
} from "../features/events/marathons";
import { db } from "./client";
import { leaderboardEntriesCollection, leaderboardEntryDocument } from "./collections";
import {
  getPublicProfiles,
  listAttemptsForLeaderboardSheets,
  normalizeCatalogAttempts,
} from "./leaderboard";

export interface MarathonEntry extends MarathonStanding {
  displayName: string;
  photoURL: string | null;
}

/**
 * Everyone who solved a problem before or during the marathon. Names load for participants only.
 *
 * shortcut: reads every attempt on the sheet's problems, move to published standings if a marathon
 * approaches the daily Spark read quota.
 */
export async function getMarathonStandings(marathon: Marathon): Promise<MarathonEntry[]> {
  const attempts = normalizeCatalogAttempts(
    await listAttemptsForLeaderboardSheets([marathon.sheetId]),
  );
  const questionCount = questionIdsForSheet(marathon.sheetId).length;
  const standings = rankMarathon(attempts, marathon, questionCount);
  const profiles = await getPublicProfiles(
    standings.filter(isMarathonParticipant).map(({ uid }) => uid),
  );
  return standings.map((entry) => ({
    ...entry,
    displayName: profiles.get(entry.uid)?.displayName || "KIIT student",
    photoURL: profiles.get(entry.uid)?.photoURL ?? null,
  }));
}

async function getBadgeEarners(marathon: Marathon): Promise<MarathonEntry[]> {
  const standings = await getMarathonStandings(marathon);
  return standings.filter((entry) => earnsMarathonBadge(entry, "ended"));
}

async function getPublishedBadgeUids(marathon: Marathon): Promise<string[]> {
  const result = await getDocs(leaderboardEntriesCollection(marathon.id));
  return result.docs.map((snapshot) => snapshot.id);
}

/** Published badges cost one read each. Until an admin publishes, they are worked out from solves. */
export async function getMarathonBadgeUids(marathon: Marathon): Promise<string[]> {
  const published = await getPublishedBadgeUids(marathon);
  if (published.length > 0) return published;
  return (await getBadgeEarners(marathon)).map(({ uid }) => uid);
}

/** Admin only, enforced by Rules. Saves each ended marathon's badges once, all together. */
export async function publishMarathonBadges(): Promise<void> {
  for (const marathon of marathons) {
    if (marathonPhase(marathon, Date.now()) !== "ended") continue;
    if ((await getPublishedBadgeUids(marathon)).length > 0) continue;
    const batch = writeBatch(db);
    for (const entry of await getBadgeEarners(marathon)) {
      batch.set(leaderboardEntryDocument(marathon.id, entry.uid), {
        uid: entry.uid,
        weekId: marathon.id,
        displayName: entry.displayName,
        photoURL: entry.photoURL,
        score: entry.score,
        solvedCount: entry.solvedCount,
        rank: entry.rank,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  }
}
