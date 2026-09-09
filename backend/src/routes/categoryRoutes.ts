import { Router } from 'express';
import { getCategories, createCategory } from '../controllers/categoryController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken);

router.get('/', getCategories);
router.post('/', createCategory);

export default router;
