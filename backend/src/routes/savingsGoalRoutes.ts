import { Router } from 'express';
import { getSavingsGoals, createSavingsGoal, contributeToGoal, deleteSavingsGoal } from '../controllers/savingsGoalController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();
router.use(authenticateToken);

router.get('/', getSavingsGoals);
router.post('/', createSavingsGoal);
router.post('/:id/contribute', contributeToGoal);
router.delete('/:id', deleteSavingsGoal);

export default router;
