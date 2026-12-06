import type { User as FirebaseUser } from "firebase/auth";
import { getDoc, serverTimestamp, writeBatch } from "firebase/firestore";
import type { PublicProfile, User } from "../types/models";
import { publicProfileDocument, userDocument } from "./collections";

export async function getPublicProfile(uid: string): Promise<PublicProfile | null> {
  const snapshot = await getDoc(publicProfileDocument(uid));
  return snapshot.exists() ? snapshot.data() : null;
}

export async function getUserProfile(uid: string): Promise<User | null> {
  const snapshot = await getDoc(userDocument(uid));
  return snapshot.exists() ? snapshot.data() : null;
}

export async function syncUserProfile(firebaseUser: FirebaseUser): Promise<User> {
  const { uid, email, displayName, photoURL } = firebaseUser;
  if (!email || !email.toLowerCase().endsWith("@kiit.ac.in") || !firebaseUser.emailVerified) {
    throw new Error("Use a verified @kiit.ac.in Google account to sign in.");
  }

  const profileRef = userDocument(uid);
  const profile = await getDoc(profileRef);
  const profileFields = {
    displayName: displayName ?? email.split("@")[0],
    photoURL: photoURL ?? null,
    lastLoginAt: serverTimestamp(),
  };

  const existingProfile = profile.exists() ? profile.data() : null;
  if (existingProfile && existingProfile.email !== email) {
    throw new Error("Your saved Coding Arena profile email does not match your Google account.");
  }

  const existingRole = existingProfile?.role;
  const role =
    existingRole === "member" || existingRole === "admin" || existingRole === "guest"
      ? existingRole
      : "guest";
  const nextProfile = {
    uid,
    email,
    ...profileFields,
    role,
    createdAt: existingProfile?.createdAt ?? serverTimestamp(),
  };
  const publicProfile = {
    uid,
    displayName: nextProfile.displayName,
    photoURL: nextProfile.photoURL,
    role,
    updatedAt: serverTimestamp(),
  };
  const batch = writeBatch(profileRef.firestore);
  batch.set(profileRef, nextProfile);
  batch.set(publicProfileDocument(uid), publicProfile);
  await batch.commit();

  const synchronizedProfile = await getDoc(profileRef);
  if (!synchronizedProfile.exists()) {
    throw new Error("Unable to load your Coding Arena profile.");
  }
  return synchronizedProfile.data();
}
