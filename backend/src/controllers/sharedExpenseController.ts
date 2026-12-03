import { Response } from 'express';
import { getDb } from '../config/database';
import { AuthRequest } from '../middleware/authMiddleware';

export async function getSharedExpenses(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const db = await getDb();

    const items = await db.all(
      `SELECT * FROM shared_expenses WHERE user_id = ? ORDER BY date DESC, id DESC`,
      [userId]
    );

    return res.json({ success: true, sharedExpenses: items });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function createSharedExpense(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { title, total_amount, your_share, participant_name, paid_by, date, notes } = req.body;

    if (!title || !total_amount || !your_share || !participant_name) {
      return res.status(400).json({ success: false, message: 'Title, amounts, and participant name are required.' });
    }

    const db = await getDb();
    const result = await db.run(
      `INSERT INTO shared_expenses (user_id, title, total_amount, your_share, participant_name, paid_by, status, date, notes)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
      [
        userId,
        title.trim(),
        Number(total_amount),
        Number(your_share),
        participant_name.trim(),
        paid_by === 'participant' ? 'participant' : 'you',
        date || new Date().toISOString().substring(0, 10),
        notes || null,
      ]
    );

    const created = await db.get('SELECT * FROM shared_expenses WHERE id = ?', [result.lastID]);
    return res.status(201).json({ success: true, sharedExpense: created });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function toggleSharedExpenseStatus(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const db = await getDb();

    const existing = await db.get('SELECT * FROM shared_expenses WHERE id = ? AND user_id = ?', [id, userId]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Shared expense not found.' });
    }

    const nextStatus = existing.status === 'settled' ? 'pending' : 'settled';
    await db.run('UPDATE shared_expenses SET status = ? WHERE id = ? AND user_id = ?', [nextStatus, id, userId]);

    const updated = await db.get('SELECT * FROM shared_expenses WHERE id = ?', [id]);
    return res.json({ success: true, sharedExpense: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function deleteSharedExpense(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const db = await getDb();

    const result = await db.run('DELETE FROM shared_expenses WHERE id = ? AND user_id = ?', [id, userId]);
    if (result.changes === 0) {
      return res.status(404).json({ success: false, message: 'Shared expense not found.' });
    }
    return res.json({ success: true, message: 'Shared expense deleted' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
