export function estimateServerClockOffset(
  serverTimestampMs: number,
  requestStartedAtMs: number,
  responseReceivedAtMs: number,
): number;

export function elapsedCompetitionSeconds(
  startedAtMs: number,
  localNowMs: number,
  serverOffsetMs?: number,
): number;
export function elapsedActiveSeconds(
  accumulatedMs: number,
  sessionStartedAtMs: number | null,
  localNowMs: number,
): number;
