import { Response } from 'express';
import { getDb } from '../config/database';
import { AuthRequest } from '../middleware/authMiddleware';

export async function getMonthlyReport(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { month } = req.query; // format: "2026-09"
    const targetMonth = (month as string) || new Date().toISOString().substring(0, 7);

    const db = await getDb();

    // User details
    const user = await db.get('SELECT name, email, currency, monthly_income FROM users WHERE id = ?', [userId]);

    // Income total
    const incomeRes = await db.get(
      `SELECT SUM(amount) as total FROM transactions WHERE user_id = ? AND type = 'income' AND date LIKE ?`,
      [userId, `${targetMonth}%`]
    );

    // Expense total
    const expenseRes = await db.get(
      `SELECT SUM(amount) as total FROM transactions WHERE user_id = ? AND type = 'expense' AND date LIKE ?`,
      [userId, `${targetMonth}%`]
    );

    const totalIncome = incomeRes?.total || user?.monthly_income || 0;
    const totalExpenses = expenseRes?.total || 0;
    const netSavings = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? Number(((netSavings / totalIncome) * 100).toFixed(1)) : 0;

    // Top 5 Categories
    const topCategories = await db.all(
      `SELECT c.name, c.color, SUM(t.amount) as amount, COUNT(t.id) as count
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.user_id = ? AND t.type = 'expense' AND t.date LIKE ?
       GROUP BY c.name
       ORDER BY amount DESC LIMIT 5`,
      [userId, `${targetMonth}%`]
    );

    // Largest Single Transaction
    const largestTransaction = await db.get(
      `SELECT t.*, c.name as category_name
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.user_id = ? AND t.type = 'expense' AND t.date LIKE ?
       ORDER BY t.amount DESC LIMIT 1`,
      [userId, `${targetMonth}%`]
    );

    // Days in target month / days passed
    const now = new Date();
    const daysInMonth = new Date(Number(targetMonth.split('-')[0]), Number(targetMonth.split('-')[1]), 0).getDate();
    const activeDays = targetMonth === now.toISOString().substring(0, 7) ? now.getDate() : daysInMonth;
    const avgDailySpending = activeDays > 0 ? Math.round(totalExpenses / activeDays) : 0;

    // Budget performance
    const budgets = await db.all(
      `SELECT b.*, c.name as category_name
       FROM budgets b
       JOIN categories c ON b.category_id = c.id
       WHERE b.user_id = ?`,
      [userId]
    );

    let budgetedSpentTotal = 0;
    let budgetedLimitTotal = 0;

    const budgetBreakdown = await Promise.all(
      budgets.map(async (b) => {
        const catSpent = await db.get(
          `SELECT SUM(amount) as total FROM transactions WHERE user_id = ? AND category_id = ? AND type = 'expense' AND date LIKE ?`,
          [userId, b.category_id, `${targetMonth}%`]
        );
        const spent = catSpent?.total || 0;
        budgetedSpentTotal += spent;
        budgetedLimitTotal += b.monthly_limit;
        return {
          category: b.category_name,
          limit: b.monthly_limit,
          spent,
          status: spent > b.monthly_limit ? 'exceeded' : 'within',
        };
      })
    );

    const budgetPerformanceScore =
      budgetedLimitTotal > 0
        ? Math.max(0, Math.min(100, Math.round(100 - (budgetedSpentTotal / budgetedLimitTotal) * 100 + 50)))
        : 85;

    return res.json({
      success: true,
      report: {
        month: targetMonth,
        user,
        totalIncome,
        totalExpenses,
        netSavings,
        savingsRate,
        avgDailySpending,
        daysCount: activeDays,
        topCategories,
        largestTransaction,
        budgetPerformanceScore,
        budgetBreakdown,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function getAnnualReport(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const year = (req.query.year as string) || new Date().getFullYear().toString();
    const db = await getDb();

    const user = await db.get('SELECT name, email, currency, monthly_income FROM users WHERE id = ?', [userId]);

    const monthlyBreakdown = await db.all(
      `SELECT
         SUBSTR(date, 1, 7) as month,
         SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
         SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
       FROM transactions
       WHERE user_id = ? AND date LIKE ?
       GROUP BY month
       ORDER BY month ASC`,
      [userId, `${year}-%`]
    );

    const totalIncome = monthlyBreakdown.reduce((s, m) => s + (m.income || 0), 0);
    const totalExpenses = monthlyBreakdown.reduce((s, m) => s + (m.expense || 0), 0);
    const netSavings = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? Number(((netSavings / totalIncome) * 100).toFixed(1)) : 0;

    const topCategories = await db.all(
      `SELECT c.name, c.color, SUM(t.amount) as amount, COUNT(t.id) as count
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.user_id = ? AND t.type = 'expense' AND t.date LIKE ?
       GROUP BY c.name
       ORDER BY amount DESC LIMIT 8`,
      [userId, `${year}-%`]
    );

    return res.json({
      success: true,
      annualReport: {
        year,
        user,
        totalIncome,
        totalExpenses,
        netSavings,
        savingsRate,
        monthlyBreakdown,
        topCategories,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
