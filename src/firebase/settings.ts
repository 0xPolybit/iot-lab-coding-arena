import { doc, getDoc } from "firebase/firestore";
import type { AppSettings } from "../types/models";
import { db } from "./client";

export async function getAppSettings(): Promise<AppSettings | null> {
  const snapshot = await getDoc(doc(db, "appSettings", "global"));
  return snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as AppSettings) : null;
}
