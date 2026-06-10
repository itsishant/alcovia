import { EventProcessor } from './eventProcessor';
import { StudentState, SyncEvent, SyncResponse } from '../types';

/**
 * Sort events by version, then eventId for deterministic ordering.
 * Handles out-of-order delivery: stale versions are ignored by the processor.
 */
export function sortEvents(events: SyncEvent[]): SyncEvent[] {
  return [...events].sort((a, b) => {
    if (a.version !== b.version) return a.version - b.version;
    return a.eventId.localeCompare(b.eventId);
  });
}

export function processSync(
  state: StudentState,
  events: SyncEvent[],
  processor: EventProcessor
): SyncResponse {
  const appliedEventIds: string[] = [];
  const ignoredEventIds: string[] = [];

  const sorted = sortEvents(events);

  for (const event of sorted) {
    if (processor.isDuplicate(event.eventId)) {
      ignoredEventIds.push(event.eventId);
      continue;
    }

    const result = processor.processEvent(state, event);
    if (result.applied) {
      appliedEventIds.push(event.eventId);
    } else {
      ignoredEventIds.push(event.eventId);
    }
  }

  return {
    serverState: state,
    appliedEventIds,
    ignoredEventIds,
    serverClock: state.logicalClock,
  };
}
