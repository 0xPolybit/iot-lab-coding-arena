import {
  GoogleAuthProvider,
  onIdTokenChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from "firebase/auth";
import { invoke, isTauri } from "@tauri-apps/api/core";
import type { User } from "../types/models";
import { auth } from "./client";
import { syncUserProfile } from "./users";

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ hd: "kiit.ac.in" });
const profileSyncs = new Map<string, Promise<User>>();

export function isKiitEmail(email: string | null | undefined): email is string {
  return Boolean(email?.toLowerCase().endsWith("@kiit.ac.in"));
}

export async function resolveAppUser(firebaseUser: FirebaseUser): Promise<User> {
  const email = firebaseUser.email;
  if (!isKiitEmail(email)) {
    throw new Error("Use a verified @kiit.ac.in Google account to sign in.");
  }
  const existing = profileSyncs.get(firebaseUser.uid);
  if (existing) return existing;

  const synchronization = syncUserProfile(firebaseUser);
  profileSyncs.set(firebaseUser.uid, synchronization);
  try {
    return await synchronization;
  } finally {
    profileSyncs.delete(firebaseUser.uid);
  }
}

export async function signInStudent(): Promise<void> {
  const result = await signInWithPopup(auth, googleProvider);
  if (!isKiitEmail(result.user.email) || !result.user.emailVerified) {
    await signOut(auth);
    throw new Error("Only verified @kiit.ac.in accounts can use the Coding Arena.");
  }
}

export async function signOutStudent(): Promise<void> {
  await signOut(auth);
  await clearNativeSession();
}

export function watchFirebaseSession(
  onUser: (user: User | null) => void,
  onError: (error: Error) => void,
): () => void {
  return onIdTokenChanged(
    auth,
    (firebaseUser) => {
      void (async () => {
        if (!firebaseUser) {
          await clearNativeSession();
          onUser(null);
          return;
        }
        if (!isKiitEmail(firebaseUser.email) || !firebaseUser.emailVerified) {
          await signOut(auth);
          await clearNativeSession();
          onError(new Error("Only verified @kiit.ac.in accounts can use the Coding Arena."));
          return;
        }
        const appUser = await resolveAppUser(firebaseUser);
        await syncNativeSession(firebaseUser);
        onUser(appUser);
      })().catch((error: unknown) => {
        onError(error instanceof Error ? error : new Error("Unable to restore your session."));
      });
    },
    (error) => onError(error),
  );
}

async function syncNativeSession(firebaseUser: FirebaseUser): Promise<void> {
  if (!isTauri()) return;
  await invoke("auth_bridge_set_session", { idToken: await firebaseUser.getIdToken() });
}

async function clearNativeSession(): Promise<void> {
  if (!isTauri()) return;
  await invoke("auth_bridge_clear_session");
}
