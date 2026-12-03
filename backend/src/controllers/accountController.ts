import { Response } from 'express';
import { getDb } from '../config/database';
import { AuthRequest } from '../middleware/authMiddleware';

export async function getAccounts(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const db = await getDb();

    const accounts = await db.all(
      `SELECT * FROM accounts WHERE user_id = ? ORDER BY created_at ASC`,
      [userId]
    );

    const totalBalance = accounts.reduce((sum, a) => sum + (a.balance || 0), 0);
    return res.json({ success: true, accounts, totalBalance });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function createAccount(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { name, type, institution, balance, last_four, color } = req.body;

    if (!name || !type) {
      return res.status(400).json({ success: false, message: 'Account name and type are required.' });
    }

    const db = await getDb();
    const result = await db.run(
      `INSERT INTO accounts (user_id, name, type, institution, balance, last_four, color)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, name.trim(), type, institution || '', Number(balance) || 0, last_four || null, color || '#16A878']
    );

    const account = await db.get('SELECT * FROM accounts WHERE id = ?', [result.lastID]);
    return res.status(201).json({ success: true, account });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function updateAccount(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const { name, type, institution, balance, last_four, color } = req.body;

    const db = await getDb();
    const existing = await db.get('SELECT id FROM accounts WHERE id = ? AND user_id = ?', [id, userId]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }

    await db.run(
      `UPDATE accounts
       SET name = COALESCE(?, name),
           type = COALESCE(?, type),
           institution = COALESCE(?, institution),
           balance = COALESCE(?, balance),
           last_four = COALESCE(?, last_four),
           color = COALESCE(?, color),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`,
      [name, type, institution, balance !== undefined ? Number(balance) : null, last_four, color, id, userId]
    );

    const account = await db.get('SELECT * FROM accounts WHERE id = ?', [id]);
    return res.json({ success: true, account });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function deleteAccount(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const db = await getDb();

    const result = await db.run('DELETE FROM accounts WHERE id = ? AND user_id = ?', [id, userId]);
    if (result.changes === 0) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }
    return res.json({ success: true, message: 'Account deleted' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
