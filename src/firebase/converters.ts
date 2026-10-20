import type {
  DocumentData,
  FirestoreDataConverter,
  QueryDocumentSnapshot,
  SnapshotOptions,
  WithFieldValue,
} from "firebase/firestore";
import type {
  AppSettings,
  AuditLog,
  Attempt,
  BootstrapDocument,
  CompanySheet,
  LeaderboardEntry,
  PublicProfile,
  Question,
  Submission,
  TestCase,
  User,
} from "../types/models";

function documentConverter<T extends object>(
  idField: keyof T,
  persistIdField = false,
): FirestoreDataConverter<T> {
  return {
    toFirestore(model: WithFieldValue<T>): DocumentData {
      const data = { ...model } as Record<string, unknown>;
      if (!persistIdField) delete data[String(idField)];
      return data;
    },
    fromFirestore(snapshot: QueryDocumentSnapshot, options?: SnapshotOptions): T {
      return {
        ...snapshot.data(options),
        [String(idField)]: snapshot.id,
      } as T;
    },
  };
}

export const userConverter = documentConverter<User>("uid", true);
export const companySheetConverter = documentConverter<CompanySheet>("id");
/** Compatibility export for data written by earlier weekly releases. */
export const weekConverter = companySheetConverter;
export const questionConverter = documentConverter<Question>("id");
export const testCaseConverter = documentConverter<TestCase>("id");
export const attemptConverter = documentConverter<Attempt>("id");
export const submissionConverter = documentConverter<Submission>("id");
export const leaderboardEntryConverter = documentConverter<LeaderboardEntry>("uid", true);
export const publicProfileConverter = documentConverter<PublicProfile>("uid", true);
export const appSettingsConverter = documentConverter<AppSettings>("id");
export const bootstrapConverter = documentConverter<BootstrapDocument>("id");
export const auditLogConverter = documentConverter<AuditLog>("id");
