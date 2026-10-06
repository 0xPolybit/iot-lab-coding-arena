import { getDocs, limit, orderBy, query } from "firebase/firestore";
import type { AuditLog } from "../types/models";
import { auditLogsCollection } from "./collections";

export async function listAdminAuditLogs(maxEntries = 100): Promise<AuditLog[]> {
  const results = await getDocs(
    query(auditLogsCollection(), orderBy("createdAt", "desc"), limit(maxEntries)),
  );
  return results.docs.map((snapshot) => snapshot.data());
}
