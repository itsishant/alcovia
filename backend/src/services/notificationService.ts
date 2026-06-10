import { dataStore } from '../models/store';
import { StudentState, SyncEvent } from '../types';

class NotificationService {
  private n8nWebhookUrl: string | null = null;

  setWebhookUrl(url: string): void {
    this.n8nWebhookUrl = url || null;
  }

  private alreadySent(eventId: string, state: StudentState): boolean {
    if (state.notifications.some((n) => n.eventId === eventId)) {
      return true;
    }
    return dataStore
      .getNotificationLog()
      .some((entry) => entry.eventId === eventId);
  }

  /**
   * Deduplicate notifications by eventId — same session synced twice
   * should only produce one notification.
   */
  notifySessionComplete(
    event: SyncEvent,
    state: StudentState,
    message: string
  ): boolean {
    if (this.alreadySent(event.eventId, state)) {
      return false;
    }

    const notificationId = `notif-${event.eventId}`;
    state.notifications.push({
      notificationId,
      eventId: event.eventId,
      message,
      createdAtVersion: state.logicalClock,
    });

    const payload = {
      eventId: event.eventId,
      studentId: event.studentId,
      deviceId: event.deviceId,
      message,
      streak: state.streak,
      coins: state.coins,
      sessionId: event.payload.sessionId,
    };

    dataStore.logNotification({ eventId: event.eventId, message, payload });

    if (this.n8nWebhookUrl) {
      void fetch(this.n8nWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch((err) => {
        console.error('[n8n] webhook failed:', err);
      });
    }

    return true;
  }
}

export const notificationService = new NotificationService();
