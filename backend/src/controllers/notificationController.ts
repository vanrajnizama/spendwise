import { Response } from 'express';
import { getDb } from '../config/database';
import { AuthRequest } from '../middleware/authMiddleware';

export async function getNotifications(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const db = await getDb();

    const notifications = await db.all(
      `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`,
      [userId]
    );

    const unreadCountRes = await db.get(
      `SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0`,
      [userId]
    );

    return res.json({
      success: true,
      notifications,
      unreadCount: unreadCountRes?.count || 0,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function markNotificationRead(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const db = await getDb();

    if (id === 'all') {
      await db.run('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [userId]);
    } else {
      await db.run('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [id, userId]);
    }

    return res.json({ success: true, message: 'Notification marked as read' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function clearNotifications(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const db = await getDb();

    await db.run('DELETE FROM notifications WHERE user_id = ?', [userId]);

    return res.json({ success: true, message: 'All notifications cleared' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
