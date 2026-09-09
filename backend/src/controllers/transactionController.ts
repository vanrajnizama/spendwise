import { Response } from 'express';
import { getDb } from '../config/database';
import { AuthRequest } from '../middleware/authMiddleware';

export async function getTransactions(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const {
      search,
      category_id,
      type,
      payment_method,
      start_date,
      end_date,
      sort_by = 'date',
      sort_order = 'DESC',
      limit = 100,
      offset = 0,
    } = req.query;

    const db = await getDb();
    let query = `
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ?
    `;
    const params: any[] = [userId];

    if (search) {
      query += ` AND (t.description LIKE ? OR t.location LIKE ? OR c.name LIKE ? OR CAST(t.amount AS TEXT) LIKE ? OR t.payment_method LIKE ?)`;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (category_id) {
      query += ` AND t.category_id = ?`;
      params.push(category_id);
    }

    if (type) {
      query += ` AND t.type = ?`;
      params.push(type);
    }

    if (payment_method) {
      query += ` AND t.payment_method = ?`;
      params.push(payment_method);
    }

    if (start_date) {
      query += ` AND t.date >= ?`;
      params.push(start_date);
    }

    if (end_date) {
      query += ` AND t.date <= ?`;
      params.push(end_date);
    }

    // Sorting & Pagination
    const validSortFields = ['date', 'amount', 'created_at', 'description'];
    const field = validSortFields.includes(sort_by as string) ? (sort_by as string) : 'date';
    const order = (sort_order as string).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    query += ` ORDER BY t.${field} ${order}, t.id DESC LIMIT ? OFFSET ?`;
    params.push(Number(limit), Number(offset));

    const transactions = await db.all(query, params);

    // Count total query
    let countQuery = `
      SELECT COUNT(*) as total
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ?
    `;
    const countParams: any[] = [userId];

    if (search) {
      countQuery += ` AND (t.description LIKE ? OR t.location LIKE ? OR c.name LIKE ? OR CAST(t.amount AS TEXT) LIKE ? OR t.payment_method LIKE ?)`;
      const searchTerm = `%${search}%`;
      countParams.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }
    if (category_id) { countQuery += ` AND t.category_id = ?`; countParams.push(category_id); }
    if (type) { countQuery += ` AND t.type = ?`; countParams.push(type); }
    if (payment_method) { countQuery += ` AND t.payment_method = ?`; countParams.push(payment_method); }
    if (start_date) { countQuery += ` AND t.date >= ?`; countParams.push(start_date); }
    if (end_date) { countQuery += ` AND t.date <= ?`; countParams.push(end_date); }

    const countResult = await db.get(countQuery, countParams);

    return res.json({
      success: true,
      transactions,
      total: countResult?.total || 0,
      limit: Number(limit),
      offset: Number(offset),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function getTransactionById(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const db = await getDb();

    const transaction = await db.get(
      `SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.id = ? AND t.user_id = ?`,
      [id, req.user!.id]
    );

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    return res.json({ success: true, transaction });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function createTransaction(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { amount, type, category_id, description, date, payment_method, location, latitude, longitude, notes } = req.body;

    if (!amount || !type || !category_id || !description || !date || !payment_method) {
      return res.status(400).json({ success: false, message: 'Missing required transaction fields.' });
    }

    const db = await getDb();

    const result = await db.run(
      `INSERT INTO transactions (user_id, amount, type, category_id, description, date, payment_method, location, latitude, longitude, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, amount, type, category_id, description, date, payment_method, location || null, latitude || null, longitude || null, notes || null]
    );

    const newTransactionId = result.lastID!;

    // Check budget limit alert for expenses
    if (type === 'expense') {
      const budget = await db.get('SELECT monthly_limit FROM budgets WHERE user_id = ? AND category_id = ?', [userId, category_id]);
      if (budget) {
        // Calculate current month spent for this category
        const monthPrefix = date.substring(0, 7); // e.g. "2026-09"
        const spentRes = await db.get(
          `SELECT SUM(amount) as total FROM transactions WHERE user_id = ? AND category_id = ? AND type = 'expense' AND date LIKE ?`,
          [userId, category_id, `${monthPrefix}%`]
        );
        const currentSpent = spentRes?.total || 0;
        const limit = budget.monthly_limit;
        const percent = (currentSpent / limit) * 100;

        const category = await db.get('SELECT name FROM categories WHERE id = ?', [category_id]);
        const catName = category?.name || 'Category';

        if (percent >= 100) {
          await db.run(
            `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)`,
            [userId, `Budget Exceeded: ${catName}`, `You have exceeded your ${catName} budget (₹${currentSpent.toLocaleString()} / ₹${limit.toLocaleString()}).`, 'budget']
          );
        } else if (percent >= 85) {
          await db.run(
            `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)`,
            [userId, `Budget Warning: ${catName}`, `You are at ${Math.round(percent)}% of your ${catName} budget limit.`, 'budget']
          );
        }
      }
    }

    const transaction = await db.get(
      `SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.id = ?`,
      [newTransactionId]
    );

    return res.status(201).json({ success: true, message: 'Transaction created successfully', transaction });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function updateTransaction(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const { amount, type, category_id, description, date, payment_method, location, latitude, longitude, notes } = req.body;

    const db = await getDb();

    const existing = await db.get('SELECT id FROM transactions WHERE id = ? AND user_id = ?', [id, userId]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    await db.run(
      `UPDATE transactions
       SET amount = COALESCE(?, amount),
           type = COALESCE(?, type),
           category_id = COALESCE(?, category_id),
           description = COALESCE(?, description),
           date = COALESCE(?, date),
           payment_method = COALESCE(?, payment_method),
           location = COALESCE(?, location),
           latitude = COALESCE(?, latitude),
           longitude = COALESCE(?, longitude),
           notes = COALESCE(?, notes),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`,
      [amount, type, category_id, description, date, payment_method, location, latitude, longitude, notes, id, userId]
    );

    const transaction = await db.get(
      `SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.id = ?`,
      [id]
    );

    return res.json({ success: true, message: 'Transaction updated successfully', transaction });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function deleteTransaction(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const db = await getDb();

    const result = await db.run('DELETE FROM transactions WHERE id = ? AND user_id = ?', [id, userId]);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    return res.json({ success: true, message: 'Transaction deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
