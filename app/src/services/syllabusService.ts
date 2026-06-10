import { bumpClock } from '../utils/version';
import { generateId } from '../utils/id';
import { nextTaskState } from '../utils/progress';
import { StudentState, SyncEvent, Task, TaskState } from '../types';

function findTask(state: StudentState, taskId: string): Task | undefined {
  for (const subject of state.syllabus) {
    for (const chapter of subject.chapters) {
      const task = chapter.tasks.find((t) => t.taskId === taskId);
      if (task) return task;
    }
  }
  return undefined;
}

export function updateTaskState(
  state: StudentState,
  deviceId: string,
  studentId: string,
  taskId: string,
  newState?: TaskState
): { state: StudentState; event: SyncEvent } | null {
  const task = findTask(state, taskId);
  if (!task) return null;

  const version = bumpClock(state);
  const stateValue = newState ?? nextTaskState(task.state);

  task.state = stateValue;
  task.version = version;
  task.lastModifiedBy = deviceId;

  const event: SyncEvent = {
    eventId: generateId('event'),
    deviceId,
    studentId,
    type: 'task_update',
    version,
    payload: {
      taskId: task.taskId,
      chapterId: task.chapterId,
      title: task.title,
      state: task.state,
    },
  };

  return { state, event };
}

export function deleteTask(
  state: StudentState,
  deviceId: string,
  studentId: string,
  taskId: string
): { state: StudentState; event: SyncEvent } | null {
  const task = findTask(state, taskId);
  if (!task) return null;

  const version = bumpClock(state);

  for (const subject of state.syllabus) {
    for (const chapter of subject.chapters) {
      chapter.tasks = chapter.tasks.filter((t) => t.taskId !== taskId);
    }
  }

  const event: SyncEvent = {
    eventId: generateId('event'),
    deviceId,
    studentId,
    type: 'task_delete',
    version,
    payload: { taskId, chapterId: task.chapterId },
  };

  return { state, event };
}
