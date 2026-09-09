import React, { useState, useEffect } from 'react';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  AlertTriangle,
  Receipt,
  MapPin,
  Sparkles,
  ArrowRight,
  Plus
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart as RePieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { FinancialCard } from '../components/FinancialCard';
import { BudgetProgressBar } from '../components/BudgetProgressBar';
import { apiRequest } from '../api/client';
import { SummaryData, Transaction, Budget, InsightItem, Category } from '../types';

interface DashboardProps {
  onOpenAddModal: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onOpenAddModal }) => {
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [insights, setInsights] = useState<InsightItem[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [monthlyTrend, setMonthlyTrend] = useState<any[]>([]);
  const [dailySpending, setDailySpending] = useState<any[]>([]);
  const [topLocations, setTopLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      setLoading(true);
      try {
        const [sumRes, txRes, bRes, insRes, catRes, mTrendRes, locRes] = await Promise.all([
          apiRequest<{ success: boolean; summary: SummaryData }>('/analytics/summary'),
          apiRequest<{ success: boolean; transactions: Transaction[] }>('/transactions?limit=6'),
          apiRequest<{ success: boolean; budgets: Budget[] }>('/budgets'),
          apiRequest<{ success: boolean; insights: InsightItem[] }>('/insights'),
          apiRequest<{ success: boolean; categories: any[] }>('/analytics/categories'),
          apiRequest<{ success: boolean; monthlyTrend: any[]; dailySpending: any[] }>('/analytics/monthly'),
          apiRequest<{ success: boolean; locations: any[] }>('/analytics/locations'),
        ]);

        if (sumRes.success) setSummary(sumRes.summary);
        if (txRes.success) setTransactions(txRes.transactions);
        if (bRes.success) setBudgets(bRes.budgets);
        if (insRes.success) setInsights(insRes.insights);
        if (catRes.success) setCategoryData(catRes.categories);
        if (mTrendRes.success) {
          setMonthlyTrend(mTrendRes.monthlyTrend);
          setDailySpending(mTrendRes.dailySpending);
        }
        if (locRes.success) setTopLocations(locRes.locations);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-400">Loading SpendWise Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-outfit tracking-tight">
            Financial Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time overview of your earnings, expenses, budget limits, and financial metrics.
          </p>
        </div>
        <button
          onClick={onOpenAddModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-sm shadow-md shadow-emerald-500/20 transition-all"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Add Transaction
        </button>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <FinancialCard
          title="Total Balance"
          amount={summary?.totalBalance || 0}
          icon={Wallet}
          trend="+12.5%"
          subtitle="overall savings baseline"
          gradient="border-emerald-500/30 dark:border-emerald-500/20"
          iconColor="text-emerald-500"
        />
        <FinancialCard
          title="Total Income"
          amount={summary?.totalIncome || 0}
          icon={TrendingUp}
          subtitle="lifetime credited"
          gradient="border-blue-500/30 dark:border-blue-500/20"
          iconColor="text-blue-500"
        />
        <FinancialCard
          title="Total Expenses"
          amount={summary?.totalExpenses || 0}
          icon={TrendingDown}
          subtitle="lifetime debited"
          gradient="border-rose-500/30 dark:border-rose-500/20"
          iconColor="text-rose-500"
        />
        <FinancialCard
          title="Monthly Savings"
          amount={summary?.savingsAmount || 0}
          icon={PiggyBank}
          trend={`${summary?.savingsPercentage || 0}%`}
          subtitle="of current month income"
          gradient="border-violet-500/30 dark:border-violet-500/20"
          iconColor="text-violet-500"
        />
      </div>

      {/* Smart Spending Insights Alert Bar */}
      {insights.length > 0 && (
        <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-indigo-950/80 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 text-white shadow-xl">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
            <h3 className="font-bold text-sm text-emerald-300 font-outfit uppercase tracking-wider">
              Smart Financial Insights
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {insights.slice(0, 3).map((item) => (
              <div key={item.id} className="bg-white/5 border border-white/10 rounded-xl p-3 text-xs flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                <span className="text-slate-200 leading-relaxed font-medium">{item.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts Section Grid 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Income vs Expense Monthly Trend */}
        <div className="lg:col-span-2 glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Income vs Expense Trend</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Monthly financial flow breakdown</p>
            </div>
          </div>
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrend}>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="#f43f5e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Category Distribution Donut */}
        <div className="glass-card p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Category Spending</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Expense breakdown by category</p>
          </div>

          <div className="h-56 w-full relative flex items-center justify-center my-2">
            {categoryData.length === 0 ? (
              <p className="text-xs text-slate-400">No expense records found</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={categoryData}
                    dataKey="total_amount"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || '#10b981'} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#fff', fontSize: '12px' }}
                  />
                </RePieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Mini Legend */}
          <div className="space-y-1.5 max-h-24 overflow-y-auto">
            {categoryData.slice(0, 4).map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-slate-600 dark:text-slate-300 font-medium truncate max-w-[110px]">{cat.name}</span>
                </div>
                <span className="font-bold text-slate-900 dark:text-white">₹{cat.total_amount.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Grid 2: Budget Progress & Top Spending Locations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Budget Progress Widget */}
        <div className="glass-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Category Budget Progress</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Monthly budget thresholds and remaining limits</p>
            </div>
            <a href="/budgets" className="text-xs font-semibold text-emerald-500 hover:text-emerald-400 flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {budgets.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No active budgets set up yet.</p>
            ) : (
              budgets.map((b) => (
                <BudgetProgressBar
                  key={b.id}
                  categoryName={b.category_name}
                  percentage={b.percentage}
                  spent={b.spent}
                  limit={b.monthly_limit}
                />
              ))
            )}
          </div>
        </div>

        {/* Top Locations Widget */}
        <div className="glass-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Top Spending Locations</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Locations where money was spent most</p>
            </div>
            <a href="/spending-map" className="text-xs font-semibold text-emerald-500 hover:text-emerald-400 flex items-center gap-1">
              Map View <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="space-y-2.5 max-h-64 overflow-y-auto">
            {topLocations.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No location data captured yet.</p>
            ) : (
              topLocations.map((loc) => (
                <div
                  key={loc.location}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/50 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100">{loc.location}</h4>
                      <p className="text-[10px] text-slate-400">{loc.transaction_count} transactions</p>
                    </div>
                  </div>
                  <span className="font-bold text-sm text-slate-900 dark:text-white font-outfit">
                    ₹{loc.total_amount.toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions List Widget */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Recent Transactions</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Latest income and expense entries</p>
          </div>
          <a href="/transactions" className="text-xs font-semibold text-emerald-500 hover:text-emerald-400 flex items-center gap-1">
            See All Transactions <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700/80 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-2">Description</th>
                <th className="py-3 px-2">Category</th>
                <th className="py-3 px-2">Date</th>
                <th className="py-3 px-2">Method</th>
                <th className="py-3 px-2">Location</th>
                <th className="py-3 px-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    No recent transactions found. Click "Add Transaction" to create one.
                  </td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-2 font-semibold text-slate-800 dark:text-slate-100">{t.description}</td>
                    <td className="py-3 px-2">
                      <span
                        className="px-2.5 py-1 rounded-full text-[10px] font-medium border"
                        style={{
                          backgroundColor: `${t.category_color}15`,
                          borderColor: `${t.category_color}40`,
                          color: t.category_color,
                        }}
                      >
                        {t.category_name}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-slate-500 dark:text-slate-400">{t.date}</td>
                    <td className="py-3 px-2 text-slate-500 dark:text-slate-400">{t.payment_method}</td>
                    <td className="py-3 px-2 text-slate-500 dark:text-slate-400">{t.location || '—'}</td>
                    <td className={`py-3 px-2 text-right font-bold font-outfit ${t.type === 'income' ? 'text-emerald-500' : 'text-slate-900 dark:text-white'}`}>
                      {t.type === 'income' ? '+' : '-'}₹{t.amount.toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
