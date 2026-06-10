/** Same deterministic rules as the backend — keeps both sides convergent. */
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

export function bumpClock(state: { logicalClock: number }): number {
  const next = nextClock(state.logicalClock);
  state.logicalClock = next;
  return next;
}
