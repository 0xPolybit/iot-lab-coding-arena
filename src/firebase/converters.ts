import type {
  DocumentData,
  FirestoreDataConverter,
  QueryDocumentSnapshot,
  SnapshotOptions,
  WithFieldValue,
} from "firebase/firestore";
import type {
  Attempt,
  AttemptDraftDocument,
  BootstrapDocument,
  LeaderboardEntry,
  PublicProfile,
  ReleaseDocument,
  Submission,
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
export const attemptConverter = documentConverter<Attempt>("id");
export const attemptDraftConverter = documentConverter<AttemptDraftDocument>("attemptId");
export const submissionConverter = documentConverter<Submission>("id");
export const leaderboardEntryConverter = documentConverter<LeaderboardEntry>("uid", true);
export const publicProfileConverter = documentConverter<PublicProfile>("uid", true);
export const bootstrapConverter = documentConverter<BootstrapDocument>("id");
export const releaseConverter = documentConverter<ReleaseDocument>("id");
