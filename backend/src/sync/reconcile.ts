import {
  FocusSession,
  StudentState,
  Task,
} from '../types';
import { shouldApplyIncoming } from '../utils/version';

function mergeSessions(
  local: FocusSession[],
  server: FocusSession[]
): FocusSession[] {
  const map = new Map<string, FocusSession>();
  for (const s of local) map.set(s.sessionId, s);
  for (const s of server) {
    const existing = map.get(s.sessionId);
    if (!existing) {
      map.set(s.sessionId, s);
      continue;
    }
    if (
      shouldApplyIncoming(
        s.version,
        s.lastModifiedBy,
        existing.version,
        existing.lastModifiedBy
      )
    ) {
      map.set(s.sessionId, s);
    }
  }
  return Array.from(map.values());
}

function mergeTasks(local: Task[], server: Task[]): Task[] {
  const map = new Map<string, Task>();
  for (const t of local) map.set(t.taskId, t);
  for (const t of server) {
    const existing = map.get(t.taskId);
    if (!existing) {
      map.set(t.taskId, t);
      continue;
    }
    if (
      shouldApplyIncoming(
        t.version,
        t.lastModifiedBy,
        existing.version,
        existing.lastModifiedBy
      )
    ) {
      map.set(t.taskId, t);
    }
  }
  return Array.from(map.values());
}

/**
 * Merge server authority for rewards with local task/session entities.
 * Server wins for coins, streak, focusMinutes, and notifications.
 */
export function reconcileState(
  local: StudentState,
  server: StudentState
): StudentState {
  const mergedSyllabus = local.syllabus.map((subject) => ({
    ...subject,
    chapters: subject.chapters.map((chapter) => ({
      ...chapter,
      tasks: mergeTasks(
        chapter.tasks,
        server.syllabus
          .find((s) => s.subjectId === subject.subjectId)
          ?.chapters.find((c) => c.chapterId === chapter.chapterId)
          ?.tasks ?? []
      ),
    })),
  }));

  return {
    ...local,
    coins: server.coins,
    streak: server.streak,
    focusMinutes: server.focusMinutes,
    sessions: mergeSessions(local.sessions, server.sessions),
    syllabus: mergedSyllabus,
    notifications: server.notifications,
    logicalClock: Math.max(local.logicalClock, server.logicalClock),
  };
}
