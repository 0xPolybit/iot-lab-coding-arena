import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

export const firebaseAuthConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
} as const;

const requiredEnvironment = {
  ...firebaseAuthConfig,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
} as const;

const missingKeys = Object.entries(requiredEnvironment)
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (missingKeys.length > 0) {
  throw new Error(
    `Missing Firebase environment values: ${missingKeys.join(", ")}. Copy .env.example to .env.local and fill in the developer-provided values.`,
  );
}

export const firebaseApp = getApps().length ? getApp() : initializeApp(requiredEnvironment);

export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
