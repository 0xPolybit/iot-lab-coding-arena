/**
 * @param {number} serverTimestampMs Resolved Firestore server timestamp in ms.
 * @param {number} requestStartedAtMs Local wall time immediately before a server write.
 * @param {number} responseReceivedAtMs Local wall time after reading the resolved write.
 */
export function estimateServerClockOffset(
  serverTimestampMs,
  requestStartedAtMs,
  responseReceivedAtMs,
) {
  const midpoint = (requestStartedAtMs + responseReceivedAtMs) / 2;
  return Math.round(serverTimestampMs - midpoint);
}

/** @param {number} startedAtMs @param {number} localNowMs @param {number} serverOffsetMs */
export function elapsedCompetitionSeconds(startedAtMs, localNowMs, serverOffsetMs = 0) {
  return Math.max(0, Math.floor((localNowMs + serverOffsetMs - startedAtMs) / 1000));
}

/** @param {number} accumulatedMs @param {number | null} sessionStartedAtMs @param {number} localNowMs */
export function elapsedActiveSeconds(accumulatedMs, sessionStartedAtMs, localNowMs) {
  const sessionMs = sessionStartedAtMs === null ? 0 : Math.max(0, localNowMs - sessionStartedAtMs);
  return Math.max(0, Math.floor((accumulatedMs + sessionMs) / 1000));
}
