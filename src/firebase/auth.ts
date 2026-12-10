import {
  browserLocalPersistence,
  indexedDBLocalPersistence,
  GoogleAuthProvider,
  onIdTokenChanged,
  setPersistence,
  signInWithCredential,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from "firebase/auth";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { KIIT_ACCOUNT_ERROR, isKiitEmail, isVerifiedKiitGoogleIdentity } from "../auth/authPolicy";
import { createSessionRequestGuard } from "../auth/sessionRequestGuard.ts";
import type { User } from "../types/models";
import { auth, firebaseAuthConfig } from "./client";
import { syncUserProfile } from "./users";

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ hd: "kiit.ac.in", prompt: "select_account" });
const profileSyncs = new Map<string, Promise<User>>();
const authPersistenceReady = setPersistence(auth, indexedDBLocalPersistence).catch(() =>
  setPersistence(auth, browserLocalPersistence),
);

interface LoopbackCredential {
  idToken: string;
}

export { isKiitEmail, isVerifiedKiitGoogleIdentity };

export async function resolveAppUser(firebaseUser: FirebaseUser): Promise<User> {
  const email = firebaseUser.email;
  if (
    !isVerifiedKiitGoogleIdentity({
      email,
      emailVerified: firebaseUser.emailVerified,
      providerIds: firebaseUser.providerData.map(({ providerId }) => providerId),
    })
  ) {
    throw new Error(KIIT_ACCOUNT_ERROR);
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

export async function refreshStudentProfile(): Promise<User | null> {
  return auth.currentUser ? resolveAppUser(auth.currentUser) : null;
}

export async function signInStudent(): Promise<User> {
  await authPersistenceReady;

  let credential: LoopbackCredential | null = null;
  let providerCredential: ReturnType<typeof GoogleAuthProvider.credential> | null = null;
  try {
    if (auth.currentUser) return await resolveAppUser(auth.currentUser);

    let firebaseUser: FirebaseUser;
    if (isTauri()) {
      credential = await invoke<LoopbackCredential>("auth_start_google_login", {
        firebaseConfig: firebaseAuthConfig,
      });
      providerCredential = GoogleAuthProvider.credential(credential.idToken || null, null);
      firebaseUser = (await signInWithCredential(auth, providerCredential)).user;
    } else {
      firebaseUser = (await signInWithPopup(auth, googleProvider)).user;
    }

    if (
      !isVerifiedKiitGoogleIdentity({
        email: firebaseUser.email,
        emailVerified: firebaseUser.emailVerified,
        providerIds: firebaseUser.providerData.map(({ providerId }) => providerId),
      })
    ) {
      await signOut(auth);
      throw new Error(KIIT_ACCOUNT_ERROR);
    }
    return await resolveAppUser(firebaseUser);
  } catch (error) {
    if (credential) {
      credential.idToken = "";
    }
    throw new Error(friendlyAuthError(error));
  } finally {
    if (credential) {
      credential.idToken = "";
    }
    providerCredential = null;
  }
}

export async function signOutStudent(): Promise<void> {
  await signOut(auth);
}

export function watchFirebaseSession(
  onUser: (user: User | null) => void,
  onError: (error: Error) => void,
): () => void {
  let cancelled = false;
  let currentFirebaseUid: string | null = null;
  let unsubscribe: () => void = () => {};
  const requestGuard = createSessionRequestGuard();

  void authPersistenceReady
    .then(() => {
      if (cancelled) return;
      unsubscribe = onIdTokenChanged(
        auth,
        (firebaseUser) => {
          if ((firebaseUser?.uid ?? null) !== (auth.currentUser?.uid ?? null)) return;
          const requestId = requestGuard.begin();
          const nextUid = firebaseUser?.uid ?? null;
          const identityChanged = nextUid !== currentFirebaseUid;
          currentFirebaseUid = nextUid;
          if (identityChanged) onUser(null);
          void (async () => {
            if (!firebaseUser) {
              if (!identityChanged) onUser(null);
              return;
            }
            if (
              !isVerifiedKiitGoogleIdentity({
                email: firebaseUser.email,
                emailVerified: firebaseUser.emailVerified,
                providerIds: firebaseUser.providerData.map(({ providerId }) => providerId),
              })
            ) {
              onError(new Error(KIIT_ACCOUNT_ERROR));
              if (auth.currentUser?.uid === firebaseUser.uid) await signOut(auth);
              return;
            }
            const appUser = await resolveAppUser(firebaseUser);
            if (
              !cancelled &&
              requestGuard.isCurrent(requestId) &&
              auth.currentUser?.uid === firebaseUser.uid
            ) {
              onUser(appUser);
            }
          })().catch((error: unknown) => {
            if (
              !cancelled &&
              requestGuard.isCurrent(requestId) &&
              auth.currentUser?.uid === firebaseUser?.uid
            ) {
              onError(
                error instanceof Error ? error : new Error("Unable to restore your session."),
              );
            }
          });
        },
        (error) => {
          if (!cancelled) onError(error);
        },
      );
    })
    .catch((error: unknown) => {
      if (!cancelled) {
        onError(error instanceof Error ? error : new Error("Unable to restore your session."));
      }
    });

  return () => {
    cancelled = true;
    requestGuard.invalidate();
    unsubscribe();
  };
}

function friendlyAuthError(error: unknown): string {
  if (error instanceof Error && error.message === KIIT_ACCOUNT_ERROR) return error.message;
  if (typeof error === "string") {
    if (error.includes("cancelled")) {
      return "Google sign-in was cancelled. You can try again when you’re ready.";
    }
    if (error.includes("timed out")) {
      return "Google sign-in timed out. Start again to get a fresh sign-in session.";
    }
    return error;
  }
  const code =
    typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";

  if (code.includes("popup-closed-by-user") || code.includes("cancelled-popup-request")) {
    return "Google sign-in was cancelled. You can try again when you’re ready.";
  }
  if (code.includes("timeout") || code.includes("auth/expired-action-code")) {
    return "Google sign-in timed out. Start again to get a fresh sign-in session.";
  }
  if (code.includes("invalid-credential") || code.includes("credential-too-old")) {
    return "The Google sign-in expired before it could be used. Please try again.";
  }
  if (code.includes("network-request-failed")) {
    return "Could not reach Firebase or Google. Check your internet connection and try again.";
  }
  if (error instanceof Error && error.message) return error.message;
  return "Google sign-in did not finish. Please try again.";
}
