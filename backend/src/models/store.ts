import fs from 'fs';
import path from 'path';
import { createSeedState } from '../data/seed';
import { StudentState } from '../types';

const DATA_DIR = path.join(__dirname, '../../data');

interface PersistedData {
  students: Record<string, StudentState>;
  processedEvents: string[];
  rewardKeys: string[];
  notificationLog: Array<{
    eventId: string;
    message: string;
    payload: unknown;
    timestamp: string;
  }>;
}

function defaultData(): PersistedData {
  const student = createSeedState('student-1');
  return {
    students: { [student.studentId]: student },
    processedEvents: [],
    rewardKeys: [],
    notificationLog: [],
  };
}

export class DataStore {
  private data: PersistedData;
  private readonly filePath: string;
  readonly processedEvents: Set<string>;
  readonly rewardKeys: Set<string>;

  constructor() {
    this.filePath = path.join(DATA_DIR, 'store.json');
    this.data = this.load();
    this.processedEvents = new Set(this.data.processedEvents);
    this.rewardKeys = new Set(this.data.rewardKeys);
  }

  private load(): PersistedData {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      const initial = defaultData();
      fs.writeFileSync(this.filePath, JSON.stringify(initial, null, 2));
      return initial;
    }
    return JSON.parse(fs.readFileSync(this.filePath, 'utf-8')) as PersistedData;
  }

  save(): void {
    this.data.processedEvents = [...this.processedEvents];
    this.data.rewardKeys = [...this.rewardKeys];
    fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2));
  }

  getStudent(studentId: string): StudentState {
    if (!this.data.students[studentId]) {
      this.data.students[studentId] = createSeedState(studentId);
      this.save();
    }
    return this.data.students[studentId];
  }

  setStudent(state: StudentState): void {
    this.data.students[state.studentId] = state;
    this.save();
  }

  logNotification(entry: {
    eventId: string;
    message: string;
    payload: unknown;
  }): void {
    this.data.notificationLog.push({
      ...entry,
      timestamp: new Date().toISOString(),
    });
    this.save();
  }

  getNotificationLog() {
    return this.data.notificationLog;
  }
}

export const dataStore = new DataStore();
