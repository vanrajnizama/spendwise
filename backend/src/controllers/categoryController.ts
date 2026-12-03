import { Response } from 'express';
import { getDb } from '../config/database';
import { AuthRequest } from '../middleware/authMiddleware';

export async function getCategories(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const db = await getDb();

    // Get categories for user or global default categories
    const categories = await db.all(
      `SELECT * FROM categories WHERE user_id = ? OR user_id IS NULL ORDER BY is_default DESC, name ASC`,
      [userId]
    );

    return res.json({ success: true, categories });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function createCategory(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { name, icon, color, description } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }

    const db = await getDb();

    const existing = await db.get(
      'SELECT id FROM categories WHERE (user_id = ? OR is_default = 1) AND LOWER(name) = LOWER(?)',
      [userId, name.trim()]
    );

    if (existing) {
      return res.status(400).json({ success: false, message: 'A category with this name already exists.' });
    }

    const result = await db.run(
      `INSERT INTO categories (user_id, name, icon, color, description, is_default) VALUES (?, ?, ?, ?, ?, 0)`,
      [userId, name.trim(), icon || 'Tag', color || '#10b981', description || '']
    );

    const newCat = await db.get('SELECT * FROM categories WHERE id = ?', [result.lastID]);

    return res.status(201).json({ success: true, message: 'Category created successfully', category: newCat });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function deleteCategory(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const db = await getDb();

    const category = await db.get('SELECT * FROM categories WHERE id = ? AND user_id = ?', [id, userId]);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }
    if (category.is_default === 1) {
      return res.status(400).json({ success: false, message: 'Default system categories cannot be deleted.' });
    }

    const used = await db.get('SELECT COUNT(*) as c FROM transactions WHERE category_id = ? AND user_id = ?', [id, userId]);
    if ((used?.c || 0) > 0) {
      return res.status(400).json({ success: false, message: 'Category is used by existing transactions.' });
    }

    await db.run('DELETE FROM categories WHERE id = ? AND user_id = ?', [id, userId]);
    return res.json({ success: true, message: 'Category deleted' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
