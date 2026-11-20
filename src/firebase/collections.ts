import { collection, doc } from "firebase/firestore";
import { db } from "./client";
import {
  attemptConverter,
  bootstrapConverter,
  leaderboardEntryConverter,
  publicProfileConverter,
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

export const submissionsCollection = () =>
  collection(db, "submissions").withConverter(submissionConverter);
export const submissionDocument = (submissionId: string) =>
  doc(submissionsCollection(), submissionId);

/** Leaderboard entries are stored per company sheet ID. */
export const leaderboardEntriesCollection = (sheetId: string) =>
  collection(db, "leaderboards", sheetId, "entries").withConverter(leaderboardEntryConverter);
export const leaderboardEntryDocument = (sheetId: string, uid: string) =>
  doc(leaderboardEntriesCollection(sheetId), uid);

export const bootstrapDocument = () =>
  doc(db, "system", "bootstrap").withConverter(bootstrapConverter);
