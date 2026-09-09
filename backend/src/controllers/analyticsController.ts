import { Response } from 'express';
import { getDb } from '../config/database';
import { AuthRequest } from '../middleware/authMiddleware';

export async function getSummary(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const db = await getDb();

    // User details for income base
    const user = await db.get('SELECT monthly_income, currency FROM users WHERE id = ?', [userId]);
    const currency = user?.currency || '₹';

    // Current month prefix YYYY-MM
    const now = new Date();
    const currentMonthStr = now.toISOString().substring(0, 7);

    // Total lifetime income & expense
    const lifetimeIncomeRes = await db.get(`SELECT SUM(amount) as total FROM transactions WHERE user_id = ? AND type = 'income'`, [userId]);
    const lifetimeExpenseRes = await db.get(`SELECT SUM(amount) as total FROM transactions WHERE user_id = ? AND type = 'expense'`, [userId]);

    const totalIncome = lifetimeIncomeRes?.total || 0;
    const totalExpenses = lifetimeExpenseRes?.total || 0;
    const totalBalance = totalIncome - totalExpenses;

    // Current month stats
    const currentMonthIncomeRes = await db.get(
      `SELECT SUM(amount) as total FROM transactions WHERE user_id = ? AND type = 'income' AND date LIKE ?`,
      [userId, `${currentMonthStr}%`]
    );
    const currentMonthExpenseRes = await db.get(
      `SELECT SUM(amount) as total FROM transactions WHERE user_id = ? AND type = 'expense' AND date LIKE ?`,
      [userId, `${currentMonthStr}%`]
    );

    const currentMonthIncome = currentMonthIncomeRes?.total || user?.monthly_income || 0;
    const currentMonthSpending = currentMonthExpenseRes?.total || 0;
    const savingsAmount = currentMonthIncome - currentMonthSpending;
    const savingsPercentage = currentMonthIncome > 0 ? Number(((savingsAmount / currentMonthIncome) * 100).toFixed(1)) : 0;

    // Total monthly budget allocation & remaining
    const budgetSumRes = await db.get(`SELECT SUM(monthly_limit) as total FROM budgets WHERE user_id = ?`, [userId]);
    const totalMonthlyBudget = budgetSumRes?.total || 0;
    const remainingMonthlyBudget = Math.max(0, totalMonthlyBudget - currentMonthSpending);

    return res.json({
      success: true,
      currency,
      summary: {
        totalBalance,
        totalIncome,
        totalExpenses,
        currentMonthSpending,
        currentMonthIncome,
        savingsAmount,
        savingsPercentage,
        totalMonthlyBudget,
        remainingMonthlyBudget,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function getCategoryAnalytics(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { start_date, end_date } = req.query;
    const db = await getDb();

    let dateFilter = '';
    const params: any[] = [userId];

    if (start_date && end_date) {
      dateFilter = ' AND t.date BETWEEN ? AND ?';
      params.push(start_date, end_date);
    } else {
      const currentMonth = new Date().toISOString().substring(0, 7);
      dateFilter = ' AND t.date LIKE ?';
      params.push(`${currentMonth}%`);
    }

    const categories = await db.all(
      `SELECT c.id, c.name, c.color, c.icon, SUM(t.amount) as total_amount, COUNT(t.id) as transaction_count
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.user_id = ? AND t.type = 'expense' ${dateFilter}
       GROUP BY c.id
       ORDER BY total_amount DESC`,
      params
    );

    const totalExpense = categories.reduce((sum, cat) => sum + cat.total_amount, 0);

    const result = categories.map((cat) => ({
      ...cat,
      percentage: totalExpense > 0 ? Number(((cat.total_amount / totalExpense) * 100).toFixed(1)) : 0,
    }));

    return res.json({ success: true, categories: result, totalExpense });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function getLocationAnalytics(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const db = await getDb();

    const locations = await db.all(
      `SELECT
         location,
         AVG(latitude) as latitude,
         AVG(longitude) as longitude,
         SUM(amount) as total_amount,
         COUNT(id) as transaction_count
       FROM transactions
       WHERE user_id = ? AND location IS NOT NULL AND location != '' AND type = 'expense'
       GROUP BY location
       ORDER BY total_amount DESC`,
      [userId]
    );

    // For each location, get top category breakdown
    const enrichedLocations = await Promise.all(
      locations.map(async (loc) => {
        const topCategories = await db.all(
          `SELECT c.name, SUM(t.amount) as amount
           FROM transactions t
           JOIN categories c ON t.category_id = c.id
           WHERE t.user_id = ? AND t.location = ? AND t.type = 'expense'
           GROUP BY c.name
           ORDER BY amount DESC LIMIT 3`,
          [userId, loc.location]
        );

        return {
          location: loc.location,
          latitude: loc.latitude || 23.0225, // default fallback
          longitude: loc.longitude || 72.5714,
          total_amount: loc.total_amount,
          transaction_count: loc.transaction_count,
          categories: topCategories,
        };
      })
    );

    return res.json({ success: true, locations: enrichedLocations });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function getMonthlyAnalytics(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const db = await getDb();

    // Last 6 months trend
    const monthsData = await db.all(
      `SELECT
         SUBSTR(date, 1, 7) as month,
         SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
         SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
       FROM transactions
       WHERE user_id = ?
       GROUP BY month
       ORDER BY month ASC
       LIMIT 12`,
      [userId]
    );

    // Daily spending for current month
    const currentMonth = new Date().toISOString().substring(0, 7);
    const dailySpending = await db.all(
      `SELECT date, SUM(amount) as total
       FROM transactions
       WHERE user_id = ? AND type = 'expense' AND date LIKE ?
       GROUP BY date
       ORDER BY date ASC`,
      [userId, `${currentMonth}%`]
    );

    return res.json({
      success: true,
      monthlyTrend: monthsData,
      dailySpending,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function getPaymentMethodAnalytics(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const db = await getDb();

    const methods = await db.all(
      `SELECT payment_method, SUM(amount) as total_amount, COUNT(id) as transaction_count
       FROM transactions
       WHERE user_id = ? AND type = 'expense'
       GROUP BY payment_method
       ORDER BY total_amount DESC`,
      [userId]
    );

    const total = methods.reduce((acc, item) => acc + item.total_amount, 0);
    const enriched = methods.map((m) => ({
      ...m,
      percentage: total > 0 ? Number(((m.total_amount / total) * 100).toFixed(1)) : 0,
    }));

    return res.json({ success: true, paymentMethods: enriched, totalSpent: total });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
