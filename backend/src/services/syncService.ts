import { dataStore } from '../models/store';
import { EventProcessor } from '../sync/eventProcessor';
import { processSync } from '../sync/merge';
import { SyncRequest, SyncResponse } from '../types';

const COINS_PER_SESSION = Number(process.env.COINS_PER_SESSION ?? 50);

export function handleSync(request: SyncRequest): SyncResponse {
  const state = structuredClone(dataStore.getStudent(request.studentId));

  const processor = new EventProcessor(
    COINS_PER_SESSION,
    dataStore.processedEvents,
    dataStore.rewardKeys
  );

  const response = processSync(state, request.events, processor);

  // Persist all seen event IDs for idempotency across retries.
  for (const event of request.events) {
    dataStore.processedEvents.add(event.eventId);
  }

  dataStore.setStudent(response.serverState);

  return response;
}
