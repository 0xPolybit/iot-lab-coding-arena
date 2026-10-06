import {
  GoogleAuthProvider,
  onIdTokenChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { invoke, isTauri } from "@tauri-apps/api/core";
import type { User } from "../types/models";
import { auth, db } from "./client";
import { getUserRole } from "./roles";

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ hd: "kiit.ac.in" });
const profileSyncs = new Map<string, Promise<void>>();

export function isKiitEmail(email: string | null | undefined): email is string {
  return Boolean(email?.toLowerCase().endsWith("@kiit.ac.in"));
}

async function syncLocalProfile(firebaseUser: FirebaseUser): Promise<void> {
  if (!firebaseUser.email || !isKiitEmail(firebaseUser.email) || !firebaseUser.emailVerified) {
    throw new Error("Use a verified @kiit.ac.in Google account to sign in.");
  }

  const existing = profileSyncs.get(firebaseUser.uid);
  if (existing) return existing;

  const synchronization = (async () => {
    const profileRef = doc(db, "users", firebaseUser.uid);
    const profile = await getDoc(profileRef);
    const profileFields = {
      displayName: firebaseUser.displayName ?? firebaseUser.email!.split("@")[0],
      photoURL: firebaseUser.photoURL,
      updatedAt: serverTimestamp(),
    };

    if (profile.exists()) {
      await updateDoc(profileRef, profileFields);
    } else {
      await setDoc(profileRef, {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        ...profileFields,
        createdAt: serverTimestamp(),
      });
    }
  })();
  profileSyncs.set(firebaseUser.uid, synchronization);
  try {
    await synchronization;
  } finally {
    profileSyncs.delete(firebaseUser.uid);
  }
}

export async function resolveAppUser(firebaseUser: FirebaseUser): Promise<User> {
  await syncLocalProfile(firebaseUser);
  const email = firebaseUser.email;
  if (!isKiitEmail(email)) {
    throw new Error("Use a verified @kiit.ac.in Google account to sign in.");
  }
  return {
    uid: firebaseUser.uid,
    email,
    displayName: firebaseUser.displayName ?? email.split("@")[0],
    photoURL: firebaseUser.photoURL,
    role: await getUserRole(firebaseUser.uid),
  };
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
