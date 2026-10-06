import { doc, getDoc } from "firebase/firestore";
import type { UserRole } from "../types/models";
import { db } from "./client";

const knownRoles: UserRole[] = ["guest", "member", "admin"];

export async function getUserRole(uid: string): Promise<UserRole> {
  const snapshot = await getDoc(doc(db, "userRoles", uid));
  if (!snapshot.exists()) return "guest";

  const role = snapshot.data().role;
  return knownRoles.includes(role) ? role : "guest";
}
