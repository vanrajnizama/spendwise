import { Router } from 'express';
import { getNotifications, markNotificationRead, clearNotifications } from '../controllers/notificationController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken);

router.get('/', getNotifications);
router.put('/:id/read', markNotificationRead);
router.delete('/clear', clearNotifications);

export default router;
