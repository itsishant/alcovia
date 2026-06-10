import {
  FocusSession,
  StudentState,
  SyncEvent,
  Task,
  TaskState,
} from '../types';
import { shouldApplyIncoming } from '../utils/version';

function findTask(state: StudentState, taskId: string): Task | undefined {
  for (const subject of state.syllabus) {
    for (const chapter of subject.chapters) {
      const task = chapter.tasks.find((t) => t.taskId === taskId);
      if (task) return task;
    }
  }
  return undefined;
}

function upsertTask(state: StudentState, task: Task): void {
  for (const subject of state.syllabus) {
    for (const chapter of subject.chapters) {
      if (chapter.chapterId !== task.chapterId) continue;
      const index = chapter.tasks.findIndex((t) => t.taskId === task.taskId);
      if (index >= 0) {
        chapter.tasks[index] = task;
      } else {
        chapter.tasks.push(task);
      }
      return;
    }
  }
}

function removeTask(state: StudentState, taskId: string): void {
  for (const subject of state.syllabus) {
    for (const chapter of subject.chapters) {
      chapter.tasks = chapter.tasks.filter((t) => t.taskId !== taskId);
    }
  }
}

export function applySessionStart(
  state: StudentState,
  event: SyncEvent
): boolean {
  const sessionId = event.payload.sessionId as string;
  const existing = state.sessions.find((s) => s.sessionId === sessionId);
  const incoming: FocusSession = {
    sessionId,
    durationMinutes: event.payload.durationMinutes as number,
    state: 'running',
    startedAtVersion: event.version,
    version: event.version,
    lastModifiedBy: event.deviceId,
  };

  if (!existing) {
    state.sessions.push(incoming);
    return true;
  }

  if (
    shouldApplyIncoming(
      event.version,
      event.deviceId,
      existing.version,
      existing.lastModifiedBy
    )
  ) {
    Object.assign(existing, incoming);
    return true;
  }
  return false;
}

export function applySessionComplete(
  state: StudentState,
  event: SyncEvent
): boolean {
  const sessionId = event.payload.sessionId as string;
  const existing = state.sessions.find((s) => s.sessionId === sessionId);

  if (existing?.state === 'completed') {
    return false;
  }

  const incomingVersion = event.version;
  const durationMinutes =
    (event.payload.durationMinutes as number) ?? existing?.durationMinutes ?? 0;

  if (existing) {
    if (
      !shouldApplyIncoming(
        incomingVersion,
        event.deviceId,
        existing.version,
        existing.lastModifiedBy
      )
    ) {
      return false;
    }
    existing.state = 'completed';
    existing.version = incomingVersion;
    existing.lastModifiedBy = event.deviceId;
    existing.durationMinutes = durationMinutes;
  } else {
    state.sessions.push({
      sessionId,
      durationMinutes,
      state: 'completed',
      startedAtVersion: incomingVersion,
      version: incomingVersion,
      lastModifiedBy: event.deviceId,
    });
  }
  return true;
}

export function applySessionFail(state: StudentState, event: SyncEvent): boolean {
  const sessionId = event.payload.sessionId as string;
  const existing = state.sessions.find((s) => s.sessionId === sessionId);

  if (existing?.state === 'completed') {
    return false;
  }

  const incoming: FocusSession = {
    sessionId,
    durationMinutes:
      (event.payload.durationMinutes as number) ?? existing?.durationMinutes ?? 0,
    state: 'failed',
    failureReason: event.payload.failureReason as FocusSession['failureReason'],
    startedAtVersion: existing?.startedAtVersion ?? event.version,
    version: event.version,
    lastModifiedBy: event.deviceId,
  };

  if (!existing) {
    state.sessions.push(incoming);
    return true;
  }

  if (
    shouldApplyIncoming(
      event.version,
      event.deviceId,
      existing.version,
      existing.lastModifiedBy
    )
  ) {
    Object.assign(existing, incoming);
    return true;
  }
  return false;
}

export function applyTaskUpdate(state: StudentState, event: SyncEvent): boolean {
  const taskId = event.payload.taskId as string;
  const existing = findTask(state, taskId);

  const incoming: Task = {
    taskId,
    chapterId: event.payload.chapterId as string,
    title: event.payload.title as string,
    state: event.payload.state as TaskState,
    version: event.version,
    lastModifiedBy: event.deviceId,
    deleted: false,
  };

  if (!existing) {
    upsertTask(state, incoming);
    return true;
  }

  if (existing.deleted) {
    if (
      shouldApplyIncoming(
        event.version,
        event.deviceId,
        existing.version,
        existing.lastModifiedBy
      )
    ) {
      upsertTask(state, incoming);
      return true;
    }
    return false;
  }

  if (
    shouldApplyIncoming(
      event.version,
      event.deviceId,
      existing.version,
      existing.lastModifiedBy
    )
  ) {
    upsertTask(state, incoming);
    return true;
  }
  return false;
}

export function applyTaskDelete(state: StudentState, event: SyncEvent): boolean {
  const taskId = event.payload.taskId as string;
  const existing = findTask(state, taskId);

  if (!existing) {
    return false;
  }

  if (
    shouldApplyIncoming(
      event.version,
      event.deviceId,
      existing.version,
      existing.lastModifiedBy
    )
  ) {
    removeTask(state, taskId);
    return true;
  }
  return false;
}
