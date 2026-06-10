/**
 * Deterministic tiebreaker when two devices produce the same entity version.
 * Lexicographic deviceId comparison — no wall-clock timestamps.
 */
export function shouldApplyIncoming(
  incomingVersion: number,
  incomingDeviceId: string,
  currentVersion: number,
  currentDeviceId: string
): boolean {
  if (incomingVersion > currentVersion) return true;
  if (incomingVersion < currentVersion) return false;
  return incomingDeviceId > currentDeviceId;
}

export function nextClock(clock: number): number {
  return clock + 1;
}
