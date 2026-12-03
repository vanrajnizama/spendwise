import { Router } from 'express';
import { getMonthlyReport, getAnnualReport } from '../controllers/reportController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken);
router.get('/monthly', getMonthlyReport);
router.get('/annual', getAnnualReport);

export default router;
