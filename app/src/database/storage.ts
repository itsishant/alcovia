import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants';
import { createSeedState } from './seed';
import { StudentState, SyncEvent, SyncLogEntry } from '../types';

/**
 * Each device uses a separate namespace so two devices can be simulated
 * on one emulator by switching deviceId in the Dev Panel.
 */
function namespace(deviceId: string, key: string): string {
  return `alcovia:${deviceId}:${key}`;
}

export async function loadState(
  deviceId: string,
  studentId: string
): Promise<StudentState> {
  const raw = await AsyncStorage.getItem(
    namespace(deviceId, STORAGE_KEYS.state)
  );
  if (!raw) {
    const seed = createSeedState(studentId);
    await saveState(deviceId, seed);
    return seed;
  }
  return JSON.parse(raw) as StudentState;
}

export async function saveState(
  deviceId: string,
  state: StudentState
): Promise<void> {
  await AsyncStorage.setItem(
    namespace(deviceId, STORAGE_KEYS.state),
    JSON.stringify(state)
  );
}

export async function loadPendingEvents(deviceId: string): Promise<SyncEvent[]> {
  const raw = await AsyncStorage.getItem(
    namespace(deviceId, STORAGE_KEYS.pendingEvents)
  );
  return raw ? (JSON.parse(raw) as SyncEvent[]) : [];
}

export async function savePendingEvents(
  deviceId: string,
  events: SyncEvent[]
): Promise<void> {
  await AsyncStorage.setItem(
    namespace(deviceId, STORAGE_KEYS.pendingEvents),
    JSON.stringify(events)
  );
}

export async function loadSyncLogs(deviceId: string): Promise<SyncLogEntry[]> {
  const raw = await AsyncStorage.getItem(
    namespace(deviceId, STORAGE_KEYS.syncLogs)
  );
  return raw ? (JSON.parse(raw) as SyncLogEntry[]) : [];
}

export async function appendSyncLog(
  deviceId: string,
  entry: SyncLogEntry
): Promise<void> {
  const logs = await loadSyncLogs(deviceId);
  logs.unshift(entry);
  await AsyncStorage.setItem(
    namespace(deviceId, STORAGE_KEYS.syncLogs),
    JSON.stringify(logs.slice(0, 50))
  );
}

export async function clearDeviceData(deviceId: string): Promise<void> {
  const keys = Object.values(STORAGE_KEYS).map((k) =>
    namespace(deviceId, k)
  );
  await AsyncStorage.multiRemove(keys);
}
