import { Router } from 'express';
import { postSync, getState } from '../controllers/syncController';
import {
  getNotificationLog,
  postMockNotification,
} from '../controllers/notificationController';

const router = Router();

router.post('/sync', postSync);
router.get('/students/:studentId/state', getState);
router.post('/notifications/mock', postMockNotification);
router.get('/notifications/log', getNotificationLog);

export default router;
