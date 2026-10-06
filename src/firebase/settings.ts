import { doc, getDoc, serverTimestamp, writeBatch } from "firebase/firestore";
import type { AppSettings, AuditLog, BootstrapDocument } from "../types/models";
import { appSettingsDocument, auditLogsCollection, bootstrapDocument } from "./collections";
import { auth, db } from "./client";

export async function getAppSettings(): Promise<AppSettings | null> {
  const snapshot = await getDoc(appSettingsDocument());
  return snapshot.exists() ? snapshot.data() : null;
}

export async function updateAppSettings(
  input: Pick<AppSettings, "activeWeekId" | "allowGuestQuestions" | "defaultLanguage">,
): Promise<void> {
  const actorUid = auth.currentUser?.uid;
  if (!actorUid) throw new Error("Sign in before changing system settings.");

  const settingsRef = appSettingsDocument();
  const auditRef = doc(auditLogsCollection());
  const batch = writeBatch(db);
  batch.set(settingsRef, {
    id: "settings",
    ...input,
    updatedAt: serverTimestamp(),
    updatedBy: actorUid,
  });
  batch.set(auditRef, {
    id: auditRef.id,
    actorUid,
    action: "system.settings_updated",
    targetPath: "system/settings",
    targetId: "settings",
    metadata: { defaultLanguage: input.defaultLanguage },
    createdAt: serverTimestamp(),
  } satisfies Omit<AuditLog, "createdAt"> & { createdAt: ReturnType<typeof serverTimestamp> });
  await batch.commit();
}

export async function getBootstrapStatus(): Promise<BootstrapDocument | null> {
  const snapshot = await getDoc(bootstrapDocument());
  return snapshot.exists() ? snapshot.data() : null;
}

export async function markSystemBootstrapped(schemaVersion: number): Promise<void> {
  const actorUid = auth.currentUser?.uid;
  if (!actorUid) throw new Error("Sign in before completing system setup.");

  const bootstrapRef = bootstrapDocument();
  const currentBootstrap = await getDoc(bootstrapRef);
  const auditRef = doc(auditLogsCollection());
  const batch = writeBatch(db);
  if (currentBootstrap.exists()) {
    batch.update(bootstrapRef, { schemaVersion });
  } else {
    batch.set(bootstrapRef, {
      id: "bootstrap",
      initializedAt: serverTimestamp(),
      initializedBy: actorUid,
      schemaVersion,
    });
  }
  batch.set(auditRef, {
    id: auditRef.id,
    actorUid,
    action: "system.bootstrapped",
    targetPath: "system/bootstrap",
    targetId: "bootstrap",
    metadata: { schemaVersion },
    createdAt: serverTimestamp(),
  } satisfies Omit<AuditLog, "createdAt"> & { createdAt: ReturnType<typeof serverTimestamp> });
  await batch.commit();
}
