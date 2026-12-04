import { collection, doc } from "firebase/firestore";
import { db } from "./client";
import {
  attemptConverter,
  attemptDraftConverter,
  bootstrapConverter,
  leaderboardEntryConverter,
  publicProfileConverter,
  releaseConverter,
  submissionConverter,
  userConverter,
} from "./converters";

export const usersCollection = () => collection(db, "users").withConverter(userConverter);
export const userDocument = (uid: string) => doc(usersCollection(), uid);

export const publicProfilesCollection = () =>
  collection(db, "publicProfiles").withConverter(publicProfileConverter);
export const publicProfileDocument = (uid: string) => doc(publicProfilesCollection(), uid);

export const attemptsCollection = () => collection(db, "attempts").withConverter(attemptConverter);
export const attemptDocument = (attemptId: string) => doc(attemptsCollection(), attemptId);

/** Code drafts sit under the owner's user record, so only that owner can read or write them. */
export const draftsCollection = (uid: string) =>
  collection(db, "users", uid, "drafts").withConverter(attemptDraftConverter);
export const draftDocument = (uid: string, attemptId: string) =>
  doc(draftsCollection(uid), attemptId);
export const acceptedSolutionDocument = (uid: string, submissionId: string) =>
  doc(db, "users", uid, "acceptedSolutions", submissionId);

export const submissionsCollection = () =>
  collection(db, "submissions").withConverter(submissionConverter);
export const submissionDocument = (submissionId: string) =>
  doc(submissionsCollection(), submissionId);

/** Leaderboard entries are stored per company sheet ID. */
export const leaderboardEntriesCollection = (sheetId: string) =>
  collection(db, "leaderboards", sheetId, "entries").withConverter(leaderboardEntryConverter);
export const leaderboardEntryDocument = (sheetId: string, uid: string) =>
  doc(leaderboardEntriesCollection(sheetId), uid);
export const leaderboardSnapshotDocument = () => doc(db, "leaderboards", "overall");
export const leaderboardSnapshotEntriesCollection = (generation: string) =>
  collection(db, "leaderboards", "overall", "generations", generation, "entries");
export const leaderboardSnapshotEntryDocument = (generation: string, uid: string) =>
  doc(leaderboardSnapshotEntriesCollection(generation), uid);

export const bootstrapDocument = () =>
  doc(db, "system", "bootstrap").withConverter(bootstrapConverter);

export const releaseDocument = () => doc(db, "system", "release").withConverter(releaseConverter);
