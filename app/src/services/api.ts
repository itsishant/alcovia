import { API_URL } from '../constants';
import { StudentState, SyncEvent, SyncResponse } from '../types';

export async function postSync(
  studentId: string,
  deviceId: string,
  events: SyncEvent[]
): Promise<SyncResponse> {
  const response = await fetch(`${API_URL}/api/sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ studentId, deviceId, events }),
  });

  if (!response.ok) {
    throw new Error(`Sync failed: ${response.status}`);
  }

  return response.json() as Promise<SyncResponse>;
}

export async function fetchServerState(studentId: string): Promise<StudentState> {
  const response = await fetch(`${API_URL}/api/students/${studentId}/state`);
  if (!response.ok) {
    throw new Error(`Fetch state failed: ${response.status}`);
  }
  return response.json() as Promise<StudentState>;
}
