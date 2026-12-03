import { Response } from 'express';
import { getDb } from '../config/database';
import { AuthRequest } from '../middleware/authMiddleware';

export async function getSavingsGoals(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const db = await getDb();

    const goals = await db.all(
      `SELECT * FROM savings_goals WHERE user_id = ? ORDER BY created_at DESC`,
      [userId]
    );

    const enriched = await Promise.all(
      goals.map(async (g) => {
        const contributions = await db.all(
          `SELECT * FROM goal_contributions WHERE goal_id = ? AND user_id = ? ORDER BY date DESC, id DESC LIMIT 10`,
          [g.id, userId]
        );
        const progress = g.target_amount > 0 ? Math.min(100, Number(((g.current_amount / g.target_amount) * 100).toFixed(1))) : 0;
        return { ...g, progress, contributions };
      })
    );

    return res.json({ success: true, goals: enriched });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function createSavingsGoal(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { title, target_amount, current_amount, target_date, category, color } = req.body;

    if (!title || !target_amount || Number(target_amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Title and positive target amount are required.' });
    }

    const db = await getDb();
    const initial = Number(current_amount) || 0;
    const result = await db.run(
      `INSERT INTO savings_goals (user_id, title, target_amount, current_amount, target_date, category, color)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, title.trim(), Number(target_amount), initial, target_date || null, category || 'General', color || '#16A878']
    );

    if (initial > 0) {
      await db.run(
        `INSERT INTO goal_contributions (goal_id, user_id, amount, note, date) VALUES (?, ?, ?, ?, ?)`,
        [result.lastID, userId, initial, 'Initial contribution', new Date().toISOString().substring(0, 10)]
      );
    }

    const goal = await db.get('SELECT * FROM savings_goals WHERE id = ?', [result.lastID]);
    return res.status(201).json({ success: true, goal });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function contributeToGoal(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const { amount, note, date } = req.body;

    const addAmount = Number(amount);
    if (!addAmount || addAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Positive contribution amount is required.' });
    }

    const db = await getDb();
    const goal = await db.get('SELECT * FROM savings_goals WHERE id = ? AND user_id = ?', [id, userId]);
    if (!goal) {
      return res.status(404).json({ success: false, message: 'Savings goal not found.' });
    }

    const contribDate = date || new Date().toISOString().substring(0, 10);
    await db.run(
      `INSERT INTO goal_contributions (goal_id, user_id, amount, note, date) VALUES (?, ?, ?, ?, ?)`,
      [id, userId, addAmount, note || 'Contribution', contribDate]
    );

    await db.run(
      `UPDATE savings_goals SET current_amount = current_amount + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?`,
      [addAmount, id, userId]
    );

    const updated = await db.get('SELECT * FROM savings_goals WHERE id = ?', [id]);
    return res.json({ success: true, goal: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function deleteSavingsGoal(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const db = await getDb();

    const result = await db.run('DELETE FROM savings_goals WHERE id = ? AND user_id = ?', [id, userId]);
    if (result.changes === 0) {
      return res.status(404).json({ success: false, message: 'Savings goal not found.' });
    }
    return res.json({ success: true, message: 'Savings goal deleted' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
