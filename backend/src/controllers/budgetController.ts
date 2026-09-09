import { Response } from 'express';
import { getDb } from '../config/database';
import { AuthRequest } from '../middleware/authMiddleware';

export async function getBudgets(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const db = await getDb();

    // Get current month YYYY-MM
    const currentMonth = new Date().toISOString().substring(0, 7);

    const budgets = await db.all(
      `SELECT b.*, c.name as category_name, c.icon as category_icon, c.color as category_color
       FROM budgets b
       JOIN categories c ON b.category_id = c.id
       WHERE b.user_id = ?
       ORDER BY b.monthly_limit DESC`,
      [userId]
    );

    // Calculate current month spending for each budget category
    const result = await Promise.all(
      budgets.map(async (b) => {
        const spentRes = await db.get(
          `SELECT SUM(amount) as total
           FROM transactions
           WHERE user_id = ? AND category_id = ? AND type = 'expense' AND date LIKE ?`,
          [userId, b.category_id, `${currentMonth}%`]
        );

        const spent = spentRes?.total || 0;
        const remaining = b.monthly_limit - spent;
        const percentage = b.monthly_limit > 0 ? (spent / b.monthly_limit) * 100 : 0;

        let status = 'normal';
        if (percentage >= 100) {
          status = 'overspent';
        } else if (percentage >= 90) {
          status = 'critical';
        } else if (percentage >= 70) {
          status = 'warning';
        }

        return {
          ...b,
          spent,
          remaining,
          percentage: Number(percentage.toFixed(1)),
          status,
        };
      })
    );

    const totalBudget = result.reduce((acc, curr) => acc + curr.monthly_limit, 0);
    const totalSpentInBudgeted = result.reduce((acc, curr) => acc + curr.spent, 0);

    return res.json({
      success: true,
      budgets: result,
      summary: {
        totalBudget,
        totalSpent: totalSpentInBudgeted,
        totalRemaining: totalBudget - totalSpentInBudgeted,
        overallPercentage: totalBudget > 0 ? Number(((totalSpentInBudgeted / totalBudget) * 100).toFixed(1)) : 0,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function createOrUpdateBudget(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { category_id, monthly_limit } = req.body;

    if (!category_id || monthly_limit === undefined || monthly_limit < 0) {
      return res.status(400).json({ success: false, message: 'Valid category and positive monthly limit are required.' });
    }

    const db = await getDb();

    // Check if budget exists
    const existing = await db.get('SELECT id FROM budgets WHERE user_id = ? AND category_id = ?', [userId, category_id]);

    if (existing) {
      await db.run(
        `UPDATE budgets SET monthly_limit = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [monthly_limit, existing.id]
      );
    } else {
      await db.run(
        `INSERT INTO budgets (user_id, category_id, monthly_limit) VALUES (?, ?, ?)`,
        [userId, category_id, monthly_limit]
      );
    }

    return res.json({ success: true, message: 'Budget updated successfully' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function deleteBudget(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const db = await getDb();

    await db.run('DELETE FROM budgets WHERE id = ? AND user_id = ?', [id, userId]);

    return res.json({ success: true, message: 'Budget removed successfully' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
