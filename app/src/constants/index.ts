export const MIN_SESSION_MINUTES = 25;
export const MAX_SESSION_MINUTES = 120;
export const DEFAULT_SESSION_MINUTES = 25;
export const COINS_PER_SESSION = 50;

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001';

export const DEFAULT_STUDENT_ID =
  process.env.EXPO_PUBLIC_STUDENT_ID ?? 'student-1';

export const DEFAULT_DEVICE_ID =
  process.env.EXPO_PUBLIC_DEVICE_ID ?? 'device-1';

export const STORAGE_KEYS = {
  state: 'state',
  pendingEvents: 'pendingEvents',
  syncLogs: 'syncLogs',
  acknowledgedEventIds: 'acknowledgedEventIds',
} as const;
