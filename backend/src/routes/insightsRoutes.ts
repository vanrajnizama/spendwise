import { Router } from 'express';
import { getInsights } from '../controllers/insightsController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken);
router.get('/', getInsights);

export default router;
