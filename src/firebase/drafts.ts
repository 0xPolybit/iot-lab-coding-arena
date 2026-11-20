import { getDocFromServer, serverTimestamp, setDoc } from "firebase/firestore";
import { withFirestoreTimeout } from "../lib/async";
import { attemptDraftsProblem, sanitizeAttemptDrafts } from "../lib/attemptDrafts";
import type { AttemptDrafts } from "../types/models";
import { draftDocument } from "./collections";
import { auth } from "./client";

function assertCurrentUser(uid: string): void {
  if (auth.currentUser?.uid !== uid) {
    throw new Error("You can only read or save code drafts for your own account.");
  }
}

/**
 * Read the owner's saved code for one attempt. The document sits under the owner's user record,
 * so no other account's data is read, and a missing draft reads as no saved code.
 */
export async function getAttemptDrafts(input: {
  uid: string;
  attemptId: string;
}): Promise<AttemptDrafts> {
  assertCurrentUser(input.uid);
  const snapshot = await withFirestoreTimeout(
    getDocFromServer(draftDocument(input.uid, input.attemptId)),
    "Loading saved code",
  );
  return sanitizeAttemptDrafts(snapshot.data()?.drafts);
}

/**
 * Save the languages given and keep the saved text for every other language, because the write
 * merges into the stored map. The attempt document and its timer are not touched. Callers treat a
 * failure as non-blocking.
 */
export async function saveAttemptDrafts(input: {
  uid: string;
  attemptId: string;
  drafts: AttemptDrafts;
}): Promise<void> {
  assertCurrentUser(input.uid);
  const problem = attemptDraftsProblem(input.drafts);
  if (problem) throw new Error(problem);
  if (Object.keys(input.drafts).length === 0) return;

  await withFirestoreTimeout(
    setDoc(
      draftDocument(input.uid, input.attemptId),
      { drafts: input.drafts, updatedAt: serverTimestamp() },
      { merge: true },
    ),
    "Saving code drafts",
  );
}
