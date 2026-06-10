import { COINS_PER_SESSION } from '../constants';
import { bumpClock } from '../utils/version';
import { generateId } from '../utils/id';
import {
  FailureReason,
  FocusSession,
  StudentState,
  SyncEvent,
} from '../types';

export function createSession(
  state: StudentState,
  deviceId: string,
  studentId: string,
  durationMinutes: number
): { state: StudentState; event: SyncEvent; session: FocusSession } {
  const sessionId = generateId('session');
  const version = bumpClock(state);

  const session: FocusSession = {
    sessionId,
    durationMinutes,
    state: 'running',
    startedAtVersion: version,
    version,
    lastModifiedBy: deviceId,
  };

  state.sessions.push(session);

  const event: SyncEvent = {
    eventId: generateId('event'),
    deviceId,
    studentId,
    type: 'session_start',
    version,
    payload: { sessionId, durationMinutes },
  };

  return { state, event, session };
}

export function completeSession(
  state: StudentState,
  deviceId: string,
  studentId: string,
  sessionId: string
): { state: StudentState; event: SyncEvent } | null {
  const session = state.sessions.find((s) => s.sessionId === sessionId);
  if (!session || session.state !== 'running') return null;

  const version = bumpClock(state);
  session.state = 'completed';
  session.version = version;
  session.lastModifiedBy = deviceId;

  // Optimistic local rewards — server reconciles authoritatively.
  state.coins += COINS_PER_SESSION;
  state.streak += 1;
  state.focusMinutes += session.durationMinutes;

  const event: SyncEvent = {
    eventId: generateId('event'),
    deviceId,
    studentId,
    type: 'session_complete',
    version,
    payload: {
      sessionId,
      durationMinutes: session.durationMinutes,
    },
  };

  return { state, event };
}

export function failSession(
  state: StudentState,
  deviceId: string,
  studentId: string,
  sessionId: string,
  failureReason: FailureReason
): { state: StudentState; event: SyncEvent } | null {
  const session = state.sessions.find((s) => s.sessionId === sessionId);
  if (!session || session.state !== 'running') return null;

  const version = bumpClock(state);
  session.state = 'failed';
  session.failureReason = failureReason;
  session.version = version;
  session.lastModifiedBy = deviceId;

  const event: SyncEvent = {
    eventId: generateId('event'),
    deviceId,
    studentId,
    type: 'session_fail',
    version,
    payload: {
      sessionId,
      durationMinutes: session.durationMinutes,
      failureReason,
    },
  };

  return { state, event };
}
