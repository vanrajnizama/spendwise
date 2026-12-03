import { Router } from 'express';
import { getSharedExpenses, createSharedExpense, toggleSharedExpenseStatus, deleteSharedExpense } from '../controllers/sharedExpenseController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();
router.use(authenticateToken);

router.get('/', getSharedExpenses);
router.post('/', createSharedExpense);
router.put('/:id/settle', toggleSharedExpenseStatus);
router.delete('/:id', deleteSharedExpense);

export default router;
