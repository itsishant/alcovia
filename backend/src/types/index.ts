export type SessionState = 'running' | 'completed' | 'failed';
export type FailureReason = 'give_up' | 'app_switch';
export type TaskState = 'not_started' | 'in_progress' | 'done';

export type EventType =
  | 'session_start'
  | 'session_complete'
  | 'session_fail'
  | 'task_update'
  | 'task_delete';

export interface SyncEvent {
  eventId: string;
  deviceId: string;
  studentId: string;
  type: EventType;
  payload: Record<string, unknown>;
  version: number;
}

export interface FocusSession {
  sessionId: string;
  durationMinutes: number;
  state: SessionState;
  failureReason?: FailureReason;
  startedAtVersion: number;
  version: number;
  lastModifiedBy: string;
}

export interface Task {
  taskId: string;
  chapterId: string;
  title: string;
  state: TaskState;
  version: number;
  lastModifiedBy: string;
  deleted?: boolean;
}

export interface Chapter {
  chapterId: string;
  subjectId: string;
  title: string;
  tasks: Task[];
}

export interface Subject {
  subjectId: string;
  title: string;
  chapters: Chapter[];
}

export interface NotificationRecord {
  notificationId: string;
  eventId: string;
  message: string;
  createdAtVersion: number;
}

export interface StudentState {
  studentId: string;
  coins: number;
  streak: number;
  focusMinutes: number;
  sessions: FocusSession[];
  syllabus: Subject[];
  notifications: NotificationRecord[];
  logicalClock: number;
}

export interface ProcessedEventRecord {
  eventId: string;
  studentId: string;
  processedAtVersion: number;
}

export interface RewardRecord {
  rewardKey: string;
  eventId: string;
  studentId: string;
}

export interface SyncRequest {
  studentId: string;
  deviceId: string;
  events: SyncEvent[];
}

export interface SyncResponse {
  serverState: StudentState;
  appliedEventIds: string[];
  ignoredEventIds: string[];
  serverClock: number;
}
