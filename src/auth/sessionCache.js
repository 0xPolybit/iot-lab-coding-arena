/**
 * Clears account-scoped query data when the Firebase identity changes.
 * @param {{ clear: () => void }} queryClient
 * @param {string | null} previousUid
 * @param {string | null} nextUid
 * @returns {boolean} Whether the identity changed.
 */
export function clearQueryCacheIfIdentityChanged(queryClient, previousUid, nextUid) {
  if (previousUid === nextUid) return false;
  queryClient.clear();
  return true;
}
