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
