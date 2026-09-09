import { Response } from 'express';
import { getDb } from '../config/database';
import { AuthRequest } from '../middleware/authMiddleware';

export async function getInsights(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const db = await getDb();

    const now = new Date();
    const currentMonth = now.toISOString().substring(0, 7); // e.g. "2026-09"
    const currentDay = now.getDate();

    // Previous month string
    const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonth = prevMonthDate.toISOString().substring(0, 7);

    const insights: { id: string; title: string; type: 'positive' | 'warning' | 'info' | 'critical'; icon: string }[] = [];

    // 1. Current vs Previous Month total spend comparison
    const currTotalRes = await db.get(
      `SELECT SUM(amount) as total FROM transactions WHERE user_id = ? AND type = 'expense' AND date LIKE ?`,
      [userId, `${currentMonth}%`]
    );
    const prevTotalRes = await db.get(
      `SELECT SUM(amount) as total FROM transactions WHERE user_id = ? AND type = 'expense' AND date LIKE ?`,
      [userId, `${prevMonth}%`]
    );

    const currSpend = currTotalRes?.total || 0;
    const prevSpend = prevTotalRes?.total || 0;

    if (prevSpend > 0) {
      const diffPercent = Math.round(((currSpend - prevSpend) / prevSpend) * 100);
      if (diffPercent > 0) {
        insights.push({
          id: '1',
          title: `Your spending increased by ${diffPercent}% compared to last month.`,
          type: diffPercent > 20 ? 'warning' : 'info',
          icon: 'TrendingUp',
        });
      } else if (diffPercent < 0) {
        insights.push({
          id: '1',
          title: `Great job! Your spending decreased by ${Math.abs(diffPercent)}% compared to last month.`,
          type: 'positive',
          icon: 'TrendingDown',
        });
      }
    }

    // 2. Average daily spending
    if (currSpend > 0 && currentDay > 0) {
      const avgDaily = Math.round(currSpend / currentDay);
      insights.push({
        id: '2',
        title: `Your average daily spending is ₹${avgDaily.toLocaleString()} this month.`,
        type: 'info',
        icon: 'Calendar',
      });
    }

    // 3. Highest spending category
    const topCatRes = await db.get(
      `SELECT c.name, SUM(t.amount) as total
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.user_id = ? AND t.type = 'expense' AND t.date LIKE ?
       GROUP BY c.name
       ORDER BY total DESC LIMIT 1`,
      [userId, `${currentMonth}%`]
    );

    if (topCatRes) {
      insights.push({
        id: '3',
        title: `Your highest spending category is ${topCatRes.name} (₹${topCatRes.total.toLocaleString()}).`,
        type: 'info',
        icon: 'PieChart',
      });
    }

    // 4. Food & dining specific insight
    const foodCatRes = await db.get(
      `SELECT SUM(t.amount) as total
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.user_id = ? AND t.type = 'expense' AND (c.name LIKE '%Food%' OR c.name LIKE '%Dining%') AND t.date LIKE ?`,
      [userId, `${currentMonth}%`]
    );

    if (foodCatRes?.total) {
      insights.push({
        id: '4',
        title: `You spent ₹${foodCatRes.total.toLocaleString()} on food & dining this month.`,
        type: 'info',
        icon: 'Utensils',
      });
    }

    // 5. Budget status summary insight
    const budgetSumRes = await db.get(`SELECT SUM(monthly_limit) as total FROM budgets WHERE user_id = ?`, [userId]);
    const totalBudget = budgetSumRes?.total || 0;
    if (totalBudget > 0) {
      const remaining = totalBudget - currSpend;
      if (remaining >= 0) {
        insights.push({
          id: '5',
          title: `You are ₹${remaining.toLocaleString()} below your total monthly budget.`,
          type: 'positive',
          icon: 'CheckCircle',
        });
      } else {
        insights.push({
          id: '5',
          title: `You have exceeded your total monthly budget by ₹${Math.abs(remaining).toLocaleString()}.`,
          type: 'critical',
          icon: 'AlertTriangle',
        });
      }
    }

    // 6. Top location spend insight
    const topLocRes = await db.get(
      `SELECT location, SUM(amount) as total
       FROM transactions
       WHERE user_id = ? AND type = 'expense' AND location IS NOT NULL AND location != ''
       GROUP BY location ORDER BY total DESC LIMIT 1`,
      [userId]
    );

    if (topLocRes) {
      insights.push({
        id: '6',
        title: `Your top spending location is ${topLocRes.location} with ₹${topLocRes.total.toLocaleString()} spent.`,
        type: 'info',
        icon: 'MapPin',
      });
    }

    return res.json({ success: true, insights });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
