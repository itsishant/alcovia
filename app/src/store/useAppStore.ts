import { create } from 'zustand';
import {
  loadState,
  loadSyncLogs,
  saveState,
} from '../database/storage';
import {
  completeSession,
  createSession,
  failSession,
} from '../services/sessionService';
import {
  deleteTask,
  updateTaskState,
} from '../services/syllabusService';
import {
  loadPending,
  queueEvent,
  runSync,
} from '../services/syncService';
import {
  DEFAULT_DEVICE_ID,
  DEFAULT_STUDENT_ID,
} from '../constants';
import {
  FailureReason,
  FocusSession,
  StudentState,
  SyncEvent,
  SyncLogEntry,
  TaskState,
} from '../types';

interface AppStore {
  deviceId: string;
  studentId: string;
  isOnline: boolean;
  isHydrated: boolean;
  state: StudentState | null;
  pendingEvents: SyncEvent[];
  syncLogs: SyncLogEntry[];
  activeSessionId: string | null;

  hydrate: (deviceId?: string) => Promise<void>;
  setOnline: (online: boolean) => void;
  switchDevice: (deviceId: string) => Promise<void>;
  syncNow: () => Promise<void>;

  startSession: (durationMinutes: number) => Promise<FocusSession | null>;
  completeActiveSession: () => Promise<void>;
  failActiveSession: (reason: FailureReason) => Promise<void>;

  cycleTask: (taskId: string) => Promise<void>;
  removeTask: (taskId: string) => Promise<void>;
  setTaskState: (taskId: string, taskState: TaskState) => Promise<void>;
}

async function persistAndQueue(
  get: () => AppStore,
  set: (partial: Partial<AppStore>) => void,
  newState: StudentState,
  event: SyncEvent
) {
  const { deviceId, pendingEvents } = get();
  await saveState(deviceId, newState);
  const updated = await queueEvent(deviceId, pendingEvents, event);
  set({ state: newState, pendingEvents: updated });

  if (get().isOnline) {
    await get().syncNow();
  }
}

export const useAppStore = create<AppStore>((set, get) => ({
  deviceId: DEFAULT_DEVICE_ID,
  studentId: DEFAULT_STUDENT_ID,
  isOnline: true,
  isHydrated: false,
  state: null,
  pendingEvents: [],
  syncLogs: [],
  activeSessionId: null,

  hydrate: async (deviceId) => {
    const id = deviceId ?? get().deviceId;
    const studentId = get().studentId;
    const state = await loadState(id, studentId);
    const pendingEvents = await loadPending(id);
    const syncLogs = await loadSyncLogs(id);
    set({
      deviceId: id,
      state,
      pendingEvents,
      syncLogs,
      isHydrated: true,
      activeSessionId:
        state.sessions.find((s) => s.state === 'running')?.sessionId ?? null,
    });
  },

  setOnline: (online) => set({ isOnline: online }),

  switchDevice: async (deviceId) => {
    set({ isHydrated: false, deviceId });
    await get().hydrate(deviceId);
  },

  syncNow: async () => {
    const { deviceId, studentId, state, pendingEvents, isOnline } = get();
    if (!state) return;

    const result = await runSync({
      deviceId,
      studentId,
      state,
      pendingEvents,
      isOnline,
    });

    const logs = await loadSyncLogs(deviceId);
    set({
      state: result.state,
      pendingEvents: result.pendingEvents,
      syncLogs: logs,
    });
  },

  startSession: async (durationMinutes) => {
    const { deviceId, studentId, state } = get();
    if (!state) return null;
    if (state.sessions.some((s) => s.state === 'running')) return null;

    const copy = structuredClone(state);
    const result = createSession(copy, deviceId, studentId, durationMinutes);
    await persistAndQueue(get, set, result.state, result.event);
    set({ activeSessionId: result.session.sessionId });
    return result.session;
  },

  completeActiveSession: async () => {
    const { deviceId, studentId, state, activeSessionId } = get();
    if (!state || !activeSessionId) return;

    const copy = structuredClone(state);
    const result = completeSession(
      copy,
      deviceId,
      studentId,
      activeSessionId
    );
    if (!result) return;

    await persistAndQueue(get, set, result.state, result.event);
    set({ activeSessionId: null });
  },

  failActiveSession: async (reason) => {
    const { deviceId, studentId, state, activeSessionId } = get();
    if (!state || !activeSessionId) return;

    const copy = structuredClone(state);
    const result = failSession(
      copy,
      deviceId,
      studentId,
      activeSessionId,
      reason
    );
    if (!result) return;

    await persistAndQueue(get, set, result.state, result.event);
    set({ activeSessionId: null });
  },

  cycleTask: async (taskId) => {
    const { deviceId, studentId, state } = get();
    if (!state) return;

    const copy = structuredClone(state);
    const result = updateTaskState(copy, deviceId, studentId, taskId);
    if (!result) return;

    await persistAndQueue(get, set, result.state, result.event);
  },

  removeTask: async (taskId) => {
    const { deviceId, studentId, state } = get();
    if (!state) return;

    const copy = structuredClone(state);
    const result = deleteTask(copy, deviceId, studentId, taskId);
    if (!result) return;

    await persistAndQueue(get, set, result.state, result.event);
  },

  setTaskState: async (taskId, taskState) => {
    const { deviceId, studentId, state } = get();
    if (!state) return;

    const copy = structuredClone(state);
    const result = updateTaskState(
      copy,
      deviceId,
      studentId,
      taskId,
      taskState
    );
    if (!result) return;

    await persistAndQueue(get, set, result.state, result.event);
  },
}));
