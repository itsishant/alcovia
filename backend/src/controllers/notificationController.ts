import { Request, Response } from 'express';
import { dataStore } from '../models/store';

/** Mock endpoint that logs notification payloads (used when n8n is not running). */
export function postMockNotification(req: Request, res: Response): void {
  const payload = req.body;
  console.log('[mock-notification]', JSON.stringify(payload, null, 2));

  dataStore.logNotification({
    eventId: payload.eventId ?? 'unknown',
    message: payload.message ?? 'No message',
    payload,
  });

  res.json({ received: true });
}

export function getNotificationLog(_req: Request, res: Response): void {
  res.json(dataStore.getNotificationLog());
}
