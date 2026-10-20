import { collection, doc } from "firebase/firestore";
import { db } from "./client";
import {
  appSettingsConverter,
  attemptConverter,
  auditLogConverter,
  bootstrapConverter,
  companySheetConverter,
  leaderboardEntryConverter,
  questionConverter,
  publicProfileConverter,
  submissionConverter,
  testCaseConverter,
  userConverter,
} from "./converters";

export const usersCollection = () => collection(db, "users").withConverter(userConverter);
export const userDocument = (uid: string) => doc(usersCollection(), uid);

export const publicProfilesCollection = () =>
  collection(db, "publicProfiles").withConverter(publicProfileConverter);
export const publicProfileDocument = (uid: string) => doc(publicProfilesCollection(), uid);

/** Historical Firestore path retained so existing sheet/question references remain valid. */
export const companySheetsCollection = () =>
  collection(db, "weeks").withConverter(companySheetConverter);
export const companySheetDocument = (sheetId: string) => doc(companySheetsCollection(), sheetId);
export const weeksCollection = companySheetsCollection;
export const weekDocument = companySheetDocument;

export const questionsCollection = (weekId: string) =>
  collection(db, "weeks", weekId, "questions").withConverter(questionConverter);
export const questionDocument = (weekId: string, questionId: string) =>
  doc(questionsCollection(weekId), questionId);

export const judgeTestsCollection = (weekId: string, questionId: string) =>
  collection(db, "weeks", weekId, "questions", questionId, "judgeTests").withConverter(
    testCaseConverter,
  );
export const judgeTestDocument = (weekId: string, questionId: string, testId: string) =>
  doc(judgeTestsCollection(weekId, questionId), testId);

export const attemptsCollection = () => collection(db, "attempts").withConverter(attemptConverter);
export const attemptDocument = (attemptId: string) => doc(attemptsCollection(), attemptId);

export const submissionsCollection = () =>
  collection(db, "submissions").withConverter(submissionConverter);
export const submissionDocument = (submissionId: string) =>
  doc(submissionsCollection(), submissionId);

export const leaderboardEntriesCollection = (weekId: string) =>
  collection(db, "leaderboards", weekId, "entries").withConverter(leaderboardEntryConverter);
export const leaderboardEntryDocument = (weekId: string, uid: string) =>
  doc(leaderboardEntriesCollection(weekId), uid);

export const bootstrapDocument = () =>
  doc(db, "system", "bootstrap").withConverter(bootstrapConverter);
export const appSettingsDocument = () =>
  doc(db, "system", "settings").withConverter(appSettingsConverter);

export const auditLogsCollection = () =>
  collection(db, "auditLogs").withConverter(auditLogConverter);
export const auditLogDocument = (logId: string) => doc(auditLogsCollection(), logId);
