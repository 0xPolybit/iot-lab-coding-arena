import { getDocs, runTransaction, serverTimestamp } from "firebase/firestore";
import { auth } from "./client";
import { publicProfileDocument, userDocument, usersCollection } from "./collections";
import type { User, UserRole } from "../types/models";

function requireCurrentUser(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Sign in before making an administrative change.");
  return uid;
}

export async function listAdminUsers(): Promise<User[]> {
  const results = await getDocs(usersCollection());
  return results.docs.map((snapshot) => snapshot.data());
}

export async function assignUserRole(uid: string, role: UserRole): Promise<void> {
  const actorUid = requireCurrentUser();
  if (uid === actorUid && role !== "admin") {
    throw new Error("You cannot change your own administrator role here.");
  }
  const profileRef = userDocument(uid);

  await runTransaction(profileRef.firestore, async (transaction) => {
    const profile = await transaction.get(profileRef);
    if (!profile.exists()) throw new Error("Create the student's profile before assigning a role.");

    const current = profile.data();
    if (current.role === role) return;

    transaction.update(profileRef, { role });
    transaction.set(publicProfileDocument(uid), {
      uid,
      displayName: current.displayName,
      photoURL: current.photoURL ?? null,
      role,
      updatedAt: serverTimestamp(),
    });
  });
}
