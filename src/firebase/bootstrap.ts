import { getDoc, runTransaction, serverTimestamp } from "firebase/firestore";
import { bootstrapDocument, publicProfileDocument, userDocument } from "./collections";
import { auth, db } from "./client";
import type { BootstrapDocument } from "../types/models";

export const INITIAL_ADMIN_EMAIL = "24052392@kiit.ac.in";

export async function getBootstrapStatus(): Promise<BootstrapDocument | null> {
  const snapshot = await getDoc(bootstrapDocument());
  return snapshot.exists() ? snapshot.data() : null;
}

export async function initializeFirstAdministrator(): Promise<void> {
  const currentUser = auth.currentUser;
  const email = currentUser?.email;
  if (
    !currentUser ||
    !currentUser.emailVerified ||
    email !== INITIAL_ADMIN_EMAIL ||
    !email.toLowerCase().endsWith("@kiit.ac.in") ||
    !currentUser.providerData.some(({ providerId }) => providerId === "google.com")
  ) {
    throw new Error(
      "Only the verified initial KIIT Google account can initialize the administrator.",
    );
  }

  const profileRef = userDocument(currentUser.uid);
  const bootstrapRef = bootstrapDocument();

  await runTransaction(db, async (transaction) => {
    const [profileSnapshot, bootstrapSnapshot] = await Promise.all([
      transaction.get(profileRef),
      transaction.get(bootstrapRef),
    ]);

    if (bootstrapSnapshot.exists()) {
      throw new Error("Administrator setup has already been initialized.");
    }
    if (!profileSnapshot.exists() || profileSnapshot.data().role !== "guest") {
      throw new Error("The initial administrator profile is not eligible for setup.");
    }

    transaction.update(profileRef, { role: "admin" });
    transaction.set(publicProfileDocument(currentUser.uid), {
      uid: currentUser.uid,
      displayName: profileSnapshot.data().displayName,
      photoURL: profileSnapshot.data().photoURL ?? null,
      role: "admin",
      updatedAt: serverTimestamp(),
    });
    transaction.set(bootstrapRef, {
      id: "bootstrap",
      initialized: true,
      adminUid: currentUser.uid,
      adminEmail: INITIAL_ADMIN_EMAIL,
      initializedAt: serverTimestamp(),
    });
  });
}
