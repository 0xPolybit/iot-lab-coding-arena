/** Tracks async auth work so a slower result from an older identity can be ignored. */
export function createSessionRequestGuard() {
  let currentRequest = 0;
  return {
    begin() {
      currentRequest += 1;
      return currentRequest;
    },
    isCurrent(requestId: number) {
      return requestId === currentRequest;
    },
    invalidate() {
      currentRequest += 1;
    },
  };
}
