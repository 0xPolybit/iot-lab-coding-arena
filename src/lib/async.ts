const FIRESTORE_REQUEST_TIMEOUT_MS = 20_000;

/**
 * Firebase client reads and writes can otherwise leave a React Query or modal
 * pending indefinitely when the WebView loses its connection to Firestore.
 * The SDK request is not cancellable, but callers can recover and retry; any
 * timed-out attempt creation remains safe because its document ID is stable.
 */
export function withFirestoreTimeout<T>(
  operation: Promise<T>,
  description: string,
  timeoutMs = FIRESTORE_REQUEST_TIMEOUT_MS,
): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(
      () => reject(new Error(`${description} timed out. Check your connection and try again.`)),
      timeoutMs,
    );
  });

  return Promise.race([operation, timeout]).finally(() => {
    if (timeoutId !== undefined) clearTimeout(timeoutId);
  });
}
