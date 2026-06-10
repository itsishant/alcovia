import {
  applySessionComplete,
  applySessionFail,
  applySessionStart,
  applyTaskDelete,
  applyTaskUpdate,
} from './conflictResolver';
import { notificationService } from '../services/notificationService';
import { StudentState, SyncEvent } from '../types';
import { nextClock } from '../utils/version';

export interface ProcessResult {
  applied: boolean;
  rewardApplied: boolean;
  notificationSent: boolean;
}

export class EventProcessor {
  constructor(
    private readonly coinsPerSession: number,
    private readonly processedEvents: Set<string>,
    private readonly rewardKeys: Set<string>
  ) {}

  isDuplicate(eventId: string): boolean {
    return this.processedEvents.has(eventId);
  }

  processEvent(state: StudentState, event: SyncEvent): ProcessResult {
    if (this.isDuplicate(event.eventId)) {
      return { applied: false, rewardApplied: false, notificationSent: false };
    }

    let applied = false;
    let rewardApplied = false;
    let notificationSent = false;

    switch (event.type) {
      case 'session_start':
        applied = applySessionStart(state, event);
        break;
      case 'session_complete': {
        applied = applySessionComplete(state, event);
        if (applied) {
          const rewardKey = `session_complete:${event.payload.sessionId}`;
          if (!this.rewardKeys.has(rewardKey)) {
            state.coins += this.coinsPerSession;
            state.streak += 1;
            state.focusMinutes +=
              (event.payload.durationMinutes as number) ?? 0;
            this.rewardKeys.add(rewardKey);
            rewardApplied = true;

            const message = `Streak now ${state.streak} days, +${this.coinsPerSession} coins`;
            notificationSent = notificationService.notifySessionComplete(
              event,
              state,
              message
            );
          }
        }
        break;
      }
      case 'session_fail':
        applied = applySessionFail(state, event);
        break;
      case 'task_update':
        applied = applyTaskUpdate(state, event);
        break;
      case 'task_delete':
        applied = applyTaskDelete(state, event);
        break;
    }

    // Mark every seen eventId so retries and duplicates are idempotent.
    this.processedEvents.add(event.eventId);
    state.logicalClock = nextClock(state.logicalClock);

    return { applied, rewardApplied, notificationSent };
  }
}
