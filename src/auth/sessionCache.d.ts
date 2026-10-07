export function clearQueryCacheIfIdentityChanged(
  queryClient: { clear: () => void },
  previousUid: string | null,
  nextUid: string | null,
): boolean;
