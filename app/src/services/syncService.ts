import {
  appendSyncLog,
  loadPendingEvents,
  savePendingEvents,
  saveState,
} from '../database/storage';
import { postSync } from './api';
import { reconcileState } from './reconcile';
import { generateId } from '../utils/id';
import { StudentState, SyncEvent, SyncLogEntry } from '../types';

export async function queueEvent(
  deviceId: string,
  events: SyncEvent[],
  event: SyncEvent
): Promise<SyncEvent[]> {
  const updated = [...events, event];
  await savePendingEvents(deviceId, updated);
  return updated;
}

export async function runSync(params: {
  deviceId: string;
  studentId: string;
  state: StudentState;
  pendingEvents: SyncEvent[];
  isOnline: boolean;
}): Promise<{
  state: StudentState;
  pendingEvents: SyncEvent[];
  log: SyncLogEntry;
}> {
  const { deviceId, studentId, isOnline } = params;
  let { state, pendingEvents } = params;

  if (!isOnline) {
    const log: SyncLogEntry = {
      id: generateId('log'),
      timestamp: new Date().toISOString(),
      message: 'Skipped sync — device is offline',
      success: false,
    };
    await appendSyncLog(deviceId, log);
    return { state, pendingEvents, log };
  }

  try {
    const response = await postSync(studentId, deviceId, pendingEvents);
    const reconciled = reconcileState(state, response.serverState);

    // Remove events the server acknowledged (applied or duplicate).
    const acknowledged = new Set([
      ...response.appliedEventIds,
      ...response.ignoredEventIds,
    ]);
    pendingEvents = pendingEvents.filter((e) => !acknowledged.has(e.eventId));

    await saveState(deviceId, reconciled);
    await savePendingEvents(deviceId, pendingEvents);

    const log: SyncLogEntry = {
      id: generateId('log'),
      timestamp: new Date().toISOString(),
      message: `Synced: applied ${response.appliedEventIds.length}, ignored ${response.ignoredEventIds.length}`,
      success: true,
    };
    await appendSyncLog(deviceId, log);

    return { state: reconciled, pendingEvents, log };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    const log: SyncLogEntry = {
      id: generateId('log'),
      timestamp: new Date().toISOString(),
      message: `Sync error: ${message}`,
      success: false,
    };
    await appendSyncLog(deviceId, log);
    return { state, pendingEvents, log };
  }
}

export async function loadPending(deviceId: string): Promise<SyncEvent[]> {
  return loadPendingEvents(deviceId);
}
