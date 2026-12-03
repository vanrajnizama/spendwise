import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Target,
  Sparkles,
  ArrowRight,
  Plus,
  Repeat,
  ArrowUpRight,
  Calendar,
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
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import { FinancialCard } from '../components/FinancialCard';
import { BudgetProgressBar } from '../components/BudgetProgressBar';
import { CategoryIcon } from '../components/CategoryIcon';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatCompactCurrency, formatDisplayDate, formatMonthLabel } from '../utils/format';
import { SummaryData, Transaction, Budget, InsightItem, RecurringExpense } from '../types';

interface DashboardProps {
  onOpenAddModal: () => void;
  refreshKey?: number;
}

export const Dashboard: React.FC<DashboardProps> = ({ onOpenAddModal, refreshKey = 0 }) => {
  const { user } = useAuth();
  const currency = user?.currency || '₹';

  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [insights, setInsights] = useState<InsightItem[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [monthlyTrend, setMonthlyTrend] = useState<any[]>([]);
  const [dailySpending, setDailySpending] = useState<any[]>([]);
  const [recurring, setRecurring] = useState<RecurringExpense[]>([]);
  const [chartMode, setChartMode] = useState<'monthly' | 'daily'>('monthly');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      setLoading(true);
      try {
        const [sumRes, txRes, bRes, insRes, catRes, mTrendRes, recRes] = await Promise.all([
          apiRequest<{ success: boolean; summary: SummaryData }>('/analytics/summary'),
          apiRequest<{ success: boolean; transactions: Transaction[] }>('/transactions?limit=6'),
          apiRequest<{ success: boolean; budgets: Budget[] }>('/budgets'),
          apiRequest<{ success: boolean; insights: InsightItem[] }>('/insights'),
          apiRequest<{ success: boolean; categories: any[] }>('/analytics/categories'),
          apiRequest<{ success: boolean; monthlyTrend: any[]; dailySpending: any[] }>('/analytics/monthly'),
          apiRequest<{ success: boolean; recurring: RecurringExpense[] }>('/recurring-expenses'),
        ]);

        if (sumRes.success) setSummary(sumRes.summary);
        if (txRes.success) setTransactions(txRes.transactions);
        if (bRes.success) setBudgets(bRes.budgets);
        if (insRes.success) setInsights(insRes.insights);
        if (catRes.success) setCategoryData(catRes.categories);
        if (mTrendRes.success) {
          setMonthlyTrend(
            mTrendRes.monthlyTrend.map((m) => ({
              ...m,
              label: formatMonthLabel(m.month),
            }))
          );
          setDailySpending(mTrendRes.dailySpending);
        }
        if (recRes.success) setRecurring(recRes.recurring);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, [refreshKey]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 w-64 rounded-xl bg-slate-200 dark:bg-white/[0.06]" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 h-56 rounded-2xl bg-slate-200 dark:bg-white/[0.06]" />
          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            <div className="h-28 rounded-2xl bg-slate-200 dark:bg-white/[0.06]" />
            <div className="h-28 rounded-2xl bg-slate-200 dark:bg-white/[0.06]" />
            <div className="h-28 rounded-2xl bg-slate-200 dark:bg-white/[0.06]" />
            <div className="h-28 rounded-2xl bg-slate-200 dark:bg-white/[0.06]" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 h-80 rounded-2xl bg-slate-200 dark:bg-white/[0.06]" />
          <div className="lg:col-span-4 h-80 rounded-2xl bg-slate-200 dark:bg-white/[0.06]" />
        </div>
      </div>
    );
  }

  const currentMonthIncome = summary?.currentMonthIncome || 0;
  const currentMonthSpending = summary?.currentMonthSpending || 0;
  const totalFlow = currentMonthIncome + currentMonthSpending;
  const incomeRatio = totalFlow > 0 ? Math.round((currentMonthIncome / totalFlow) * 100) : 50;

  const totalCategorySpent = categoryData.reduce((acc, c) => acc + (c.total_amount || 0), 0);
  const totalBudget = summary?.totalMonthlyBudget || 0;
  const budgetUsedPct = totalBudget > 0 ? Math.min(100, Math.round((currentMonthSpending / totalBudget) * 100)) : 0;

  const monthlyRecurringBurn = recurring.reduce((sum, item) => {
    if (item.frequency === 'monthly') return sum + item.amount;
    if (item.frequency === 'yearly') return sum + item.amount / 12;
    if (item.frequency === 'weekly') return sum + item.amount * 4.33;
    if (item.frequency === 'daily') return sum + item.amount * 30;
    return sum;
  }, 0);

  const currentMonthLabel = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const dayOfMonth = Math.max(1, new Date().getDate());
  const avgDailyBurn = Math.round(currentMonthSpending / dayOfMonth);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-500 mb-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>{currentMonthLabel}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-outfit tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/analytics"
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500/40 transition-all flex items-center gap-1.5"
          >
            Analytics <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.75]" /> Add Entry
          </button>
        </div>
      </div>

      {/* Bento Row 1: Asymmetric Hero Net Balance (5 cols) + 2x2 KPIs (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Hero Net Balance Card */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-[#0d1921] to-emerald-950 border border-white/10 p-6 text-white shadow-xl flex flex-col justify-between">
          <div className="absolute -right-14 -top-14 w-48 h-48 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />
          <div className="absolute -left-10 -bottom-12 w-40 h-40 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300/80">
                Net Cash Balance
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 tabular-nums">
                {summary?.savingsPercentage || 0}% Savings Rate
              </span>
            </div>

            <div className="mt-3 text-3xl sm:text-4xl font-extrabold font-outfit tracking-tight tabular-nums">
              {formatCurrency(summary?.totalBalance || 0, currency)}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Lifetime inflow {formatCurrency(summary?.totalIncome || 0, currency)} · outflow{' '}
              {formatCurrency(summary?.totalExpenses || 0, currency)}
            </p>
          </div>

          {/* Monthly Cashflow Split Meter */}
          <div className="relative z-10 mt-6 pt-5 border-t border-white/10 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium">
                Inflow <strong className="text-emerald-400 tabular-nums">{formatCurrency(currentMonthIncome, currency)}</strong>
              </span>
              <span className="text-slate-300 font-medium">
                Outflow <strong className="text-rose-400 tabular-nums">{formatCurrency(currentMonthSpending, currency)}</strong>
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-rose-500/40 overflow-hidden flex">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 transition-all duration-500"
                style={{ width: `${incomeRatio}%` }}
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-slate-400">This month&apos;s cashflow ratio</span>
              <Link
                to="/transactions"
                className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
              >
                Open Ledger <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* 2x2 KPI Bento Grid */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FinancialCard
            title="Monthly Income"
            amount={currentMonthIncome}
            currency={currency}
            icon={TrendingUp}
            accentColor="emerald"
            subtitle={user?.monthly_income ? `Target ${formatCurrency(user.monthly_income, currency)}` : 'Current month inflow'}
            progress={user?.monthly_income ? (currentMonthIncome / user.monthly_income) * 100 : undefined}
          />
          <FinancialCard
            title="Monthly Expenses"
            amount={currentMonthSpending}
            currency={currency}
            icon={TrendingDown}
            accentColor="rose"
            subtitle={`${formatCurrency(avgDailyBurn, currency)} / day avg`}
            progress={totalBudget > 0 ? budgetUsedPct : undefined}
          />
          <FinancialCard
            title="Monthly Savings"
            amount={summary?.savingsAmount || 0}
            currency={currency}
            icon={PiggyBank}
            accentColor="violet"
            trend={`${summary?.savingsPercentage || 0}%`}
            trendPositive={(summary?.savingsAmount || 0) >= 0}
            subtitle="of monthly income"
          />
          <FinancialCard
            title="Budget Remaining"
            amount={summary?.remainingMonthlyBudget || 0}
            currency={currency}
            icon={Target}
            accentColor="blue"
            subtitle={totalBudget > 0 ? `${budgetUsedPct}% of ${formatCurrency(totalBudget, currency)} used` : 'No budgets set yet'}
            progress={totalBudget > 0 ? 100 - budgetUsedPct : undefined}
          />
        </div>
      </div>

      {/* Bento Row 2: Cashflow Chart (8 cols) + Category Donut (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Interactive Cashflow & Daily Pulse Chart */}
        <div className="lg:col-span-8 bento-card p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">
                {chartMode === 'monthly' ? 'Income vs Expense Flow' : 'Daily Spending Pulse'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {chartMode === 'monthly'
                  ? 'Multi-month cashflow comparison'
                  : 'Day-by-day expense velocity this month'}
              </p>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07] self-start">
              <button
                onClick={() => setChartMode('monthly')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  chartMode === 'monthly'
                    ? 'bg-white dark:bg-emerald-500 text-slate-900 dark:text-slate-950 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Monthly Flow
              </button>
              <button
                onClick={() => setChartMode('daily')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  chartMode === 'daily'
                    ? 'bg-white dark:bg-emerald-500 text-slate-900 dark:text-slate-950 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Daily Pulse
              </button>
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full">
            {chartMode === 'monthly' ? (
              monthlyTrend.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No monthly cashflow history yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyTrend} barGap={6}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                    <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis
                      stroke="#94a3b8"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => formatCompactCurrency(v, currency)}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(148,163,184,0.08)' }}
                      formatter={(value: any) => formatCurrency(Number(value), currency)}
                      contentStyle={{
                        backgroundColor: '#0e131d',
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderRadius: '0.85rem',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
                    <Bar dataKey="expense" name="Expense" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              )
            ) : dailySpending.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No expenses recorded yet this month.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailySpending}>
                  <defs>
                    <linearGradient id="dashDailyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => formatCompactCurrency(v, currency)}
                  />
                  <Tooltip
                    formatter={(value: any) => formatCurrency(Number(value), currency)}
                    contentStyle={{
                      backgroundColor: '#0e131d',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '0.85rem',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="total"
                    name="Spent"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#dashDailyGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Category Spending Donut */}
        <div className="lg:col-span-4 bento-card p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Category Mix</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Current month distribution</p>
            </div>
            <Link to="/analytics" className="text-xs font-semibold text-emerald-500 hover:text-emerald-400">
              Details
            </Link>
          </div>

          <div className="h-52 w-full relative flex items-center justify-center my-2">
            {categoryData.length === 0 ? (
              <p className="text-xs text-slate-400">No expenses logged this month</p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={categoryData}
                      dataKey="total_amount"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={80}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color || '#10b981'} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: any) => formatCurrency(Number(value), currency)}
                      contentStyle={{
                        backgroundColor: '#0e131d',
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderRadius: '0.75rem',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                  </RePieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Total</span>
                  <span className="text-base font-extrabold text-slate-900 dark:text-white font-outfit tabular-nums">
                    {formatCompactCurrency(totalCategorySpent, currency)}
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="space-y-2 max-h-28 overflow-y-auto pr-1">
            {categoryData.slice(0, 4).map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                  <span className="text-slate-600 dark:text-slate-300 font-medium truncate">{cat.name}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0 tabular-nums">
                  <span className="text-[10px] text-slate-400">{cat.percentage}%</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {formatCurrency(cat.total_amount, currency)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bento Row 3: Budget Health (5 cols) + Recent Activity (4 cols) + Insights & Recurring (3 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Budget Guardrails */}
        <div className="lg:col-span-5 bento-card p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Budget Guardrails</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Monthly category limits</p>
            </div>
            <Link
              to="/budgets"
              className="text-xs font-semibold text-emerald-500 hover:text-emerald-400 flex items-center gap-1"
            >
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3.5 flex-1">
            {budgets.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <p className="text-xs text-slate-400">No monthly budgets configured yet.</p>
                <Link to="/budgets" className="inline-block text-xs font-semibold text-emerald-500 hover:underline">
                  Create your first budget →
                </Link>
              </div>
            ) : (
              budgets.slice(0, 5).map((b) => (
                <div key={b.id} className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${b.category_color}18`, color: b.category_color }}
                  >
                    <CategoryIcon icon={b.category_icon} className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <BudgetProgressBar
                      categoryName={b.category_name}
                      percentage={b.percentage}
                      spent={b.spent}
                      limit={b.monthly_limit}
                      currency={currency}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="lg:col-span-4 bento-card p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Recent Activity</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Latest ledger entries</p>
            </div>
            <Link
              to="/transactions"
              className="text-xs font-semibold text-emerald-500 hover:text-emerald-400 flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5 flex-1">
            {transactions.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                No transactions yet. Click &quot;Add Entry&quot; to begin.
              </div>
            ) : (
              transactions.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  className="p-2.5 rounded-xl bg-slate-50/70 dark:bg-white/[0.025] border border-slate-100 dark:border-white/[0.05] flex items-center justify-between gap-3 hover:border-emerald-500/30 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${t.category_color}18`, color: t.category_color }}
                    >
                      <CategoryIcon icon={t.category_icon} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-xs text-slate-900 dark:text-white truncate">
                        {t.description}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">
                        {t.category_name} · {formatDisplayDate(t.date)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-bold text-xs font-outfit tabular-nums shrink-0 ${
                      t.type === 'income' ? 'text-emerald-500' : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {t.type === 'income' ? '+' : '-'}
                    {formatCurrency(t.amount, currency)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Smart Insights & Subscriptions Burn */}
        <div className="lg:col-span-3 flex flex-col gap-5">
          {/* Subscriptions Burn Card */}
          <Link
            to="/recurring"
            className="bento-card bento-card-hover p-5 flex items-center justify-between gap-3 group"
          >
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                <Repeat className="w-3.5 h-3.5" /> Subscriptions
              </div>
              <div className="mt-1.5 text-xl font-extrabold text-slate-900 dark:text-white font-outfit tabular-nums">
                {formatCurrency(Math.round(monthlyRecurringBurn), currency)}
                <span className="text-xs font-normal text-slate-400"> / mo</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">{recurring.length} active plans</p>
            </div>
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 group-hover:translate-x-0.5 transition-transform">
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>

          {/* Smart Insights Card */}
          <div className="bento-card p-5 flex-1 flex flex-col justify-between space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white font-outfit">Smart Insights</h3>
            </div>

            <div className="space-y-2 flex-1">
              {insights.length === 0 ? (
                <p className="text-xs text-slate-400 py-4">Add more entries to unlock spending insights.</p>
              ) : (
                insights.slice(0, 3).map((item) => {
                  const dotColor =
                    item.type === 'positive'
                      ? 'bg-emerald-400'
                      : item.type === 'critical'
                      ? 'bg-rose-500'
                      : item.type === 'warning'
                      ? 'bg-amber-400'
                      : 'bg-sky-400';

                  return (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.05] flex items-start gap-2.5 text-[11px]"
                    >
                      <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${dotColor}`} />
                      <span className="text-slate-600 dark:text-slate-300 leading-relaxed">{item.title}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
