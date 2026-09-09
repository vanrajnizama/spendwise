import { Router } from 'express';
import { getRecurringExpenses, createRecurringExpense, deleteRecurringExpense } from '../controllers/recurringController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken);

router.get('/', getRecurringExpenses);
router.post('/', createRecurringExpense);
router.delete('/:id', deleteRecurringExpense);

export default router;
