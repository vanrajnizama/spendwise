import { Response } from 'express';
import { getDb } from '../config/database';
import { AuthRequest } from '../middleware/authMiddleware';

export async function getRecurringExpenses(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const db = await getDb();

    // Auto trigger generation check for due recurring items
    await processDueRecurringExpenses(userId);

    const recurring = await db.all(
      `SELECT r.*, c.name as category_name, c.icon as category_icon, c.color as category_color
       FROM recurring_expenses r
       JOIN categories c ON r.category_id = c.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [userId]
    );

    return res.json({ success: true, recurring });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function createRecurringExpense(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { amount, category_id, frequency, start_date, end_date, description, payment_method } = req.body;

    if (!amount || !category_id || !frequency || !start_date || !description || !payment_method) {
      return res.status(400).json({ success: false, message: 'All required recurring expense fields must be provided.' });
    }

    const db = await getDb();

    const result = await db.run(
      `INSERT INTO recurring_expenses (user_id, amount, category_id, frequency, start_date, end_date, description, payment_method)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, amount, category_id, frequency, start_date, end_date || null, description, payment_method]
    );

    // Process immediately if start_date <= today
    await processDueRecurringExpenses(userId);

    const created = await db.get(
      `SELECT r.*, c.name as category_name, c.icon as category_icon, c.color as category_color
       FROM recurring_expenses r
       JOIN categories c ON r.category_id = c.id
       WHERE r.id = ?`,
      [result.lastID]
    );

    return res.status(201).json({ success: true, message: 'Recurring expense created successfully', recurring: created });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function deleteRecurringExpense(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const db = await getDb();

    await db.run('DELETE FROM recurring_expenses WHERE id = ? AND user_id = ?', [id, userId]);

    return res.json({ success: true, message: 'Recurring expense removed' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function processDueRecurringExpenses(userId: number) {
  const db = await getDb();
  const todayStr = new Date().toISOString().substring(0, 10);

  const items = await db.all('SELECT * FROM recurring_expenses WHERE user_id = ?', [userId]);

  for (const item of items) {
    const lastProc = item.last_processed || item.start_date;
    const isDue = lastProc < todayStr && (!item.end_date || todayStr <= item.end_date);

    if (isDue) {
      // Check if transaction already posted today for this recurring item description
      const existingTx = await db.get(
        `SELECT id FROM transactions WHERE user_id = ? AND category_id = ? AND description = ? AND date = ?`,
        [userId, item.category_id, item.description, todayStr]
      );

      if (!existingTx) {
        await db.run(
          `INSERT INTO transactions (user_id, amount, type, category_id, description, date, payment_method, notes)
           VALUES (?, ?, 'expense', ?, ?, ?, ?, 'Auto-generated recurring payment')`,
          [userId, item.amount, item.category_id, item.description, todayStr, item.payment_method]
        );

        await db.run(
          `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'recurring')`,
          [userId, 'Recurring Payment Processed', `Auto-generated transaction: ${item.description} (₹${item.amount.toLocaleString()}).`]
        );
      }

      await db.run('UPDATE recurring_expenses SET last_processed = ? WHERE id = ?', [todayStr, item.id]);
    }
  }
}
