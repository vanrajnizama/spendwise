import { Router } from 'express';
import {
  getSummary,
  getCategoryAnalytics,
  getLocationAnalytics,
  getMonthlyAnalytics,
  getPaymentMethodAnalytics,
} from '../controllers/analyticsController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken);

router.get('/summary', getSummary);
router.get('/categories', getCategoryAnalytics);
router.get('/locations', getLocationAnalytics);
router.get('/monthly', getMonthlyAnalytics);
router.get('/payment-methods', getPaymentMethodAnalytics);

export default router;
