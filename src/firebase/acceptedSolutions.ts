import { getDocFromServer } from "firebase/firestore";
import { withFirestoreTimeout } from "../lib/async";
import type { AcceptedSolutionSnapshot } from "../types/models";
import { acceptedSolutionDocument } from "./collections";
import { auth } from "./client";

export const maxAcceptedSolutionSourceBytes = 500_000;

export async function getAcceptedSolution(input: {
  uid: string;
  submissionId: string;
}): Promise<AcceptedSolutionSnapshot | null> {
  if (auth.currentUser?.uid !== input.uid) {
    throw new Error("You can only read accepted solutions for your own account.");
  }

  const snapshot = await withFirestoreTimeout(
    getDocFromServer(acceptedSolutionDocument(input.uid, input.submissionId)),
    "Loading your accepted solution",
  );
  if (!snapshot.exists()) return null;

  const accepted = snapshot.data() as AcceptedSolutionSnapshot;
  if (
    accepted.uid !== input.uid ||
    accepted.submissionId !== input.submissionId ||
    accepted.status !== "ACCEPTED" ||
    typeof accepted.sourceCode !== "string" ||
    new TextEncoder().encode(accepted.sourceCode).byteLength > maxAcceptedSolutionSourceBytes
  ) {
    throw new Error("The saved accepted solution has an invalid format.");
  }
  return accepted;
}
