import React, { useState, useEffect } from 'react';
import { Download, Award, CreditCard, TrendingUp, PieChart as PieIcon, FileText } from 'lucide-react';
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
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { MonthlyReportData } from '../types';
import { formatCurrency, formatCompactCurrency, formatDisplayDate, formatMonthLabel } from '../utils/format';

interface AnalyticsProps {
  refreshKey?: number;
}

export const Analytics: React.FC<AnalyticsProps> = ({ refreshKey = 0 }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const currency = user?.currency || '₹';

  const [activeTab, setActiveTab] = useState<'insights' | 'statement'>('insights');
  const [timeframe, setTimeframe] = useState<string>('this_month');

  // Insights tab state
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [paymentData, setPaymentData] = useState<any[]>([]);
  const [monthlyTrend, setMonthlyTrend] = useState<any[]>([]);
  const [dailySpending, setDailySpending] = useState<any[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(true);

  // Monthly Statement tab state
  const [month, setMonth] = useState<string>(new Date().toISOString().substring(0, 7));
  const [report, setReport] = useState<MonthlyReportData | null>(null);
  const [loadingReport, setLoadingReport] = useState(true);

  useEffect(() => {
    const now = new Date();
    let start = '';
    let end = now.toISOString().substring(0, 10);

    if (timeframe === 'last_7_days') {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      start = d.toISOString().substring(0, 10);
    } else if (timeframe === 'last_30_days') {
      const d = new Date(now);
      d.setDate(d.getDate() - 30);
      start = d.toISOString().substring(0, 10);
    } else if (timeframe === 'this_month') {
      start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
    } else if (timeframe === 'last_month') {
      const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lmEnd = new Date(now.getFullYear(), now.getMonth(), 0);
      start = lm.toISOString().substring(0, 10);
      end = lmEnd.toISOString().substring(0, 10);
    } else if (timeframe === 'this_year') {
      start = `${now.getFullYear()}-01-01`;
    }

    async function fetchAnalytics() {
      setLoadingInsights(true);
      try {
        let catQuery = '/analytics/categories';
        if (start && end) catQuery += `?start_date=${start}&end_date=${end}`;

        const [catRes, payRes, mRes] = await Promise.all([
          apiRequest<{ success: boolean; categories: any[] }>(catQuery),
          apiRequest<{ success: boolean; paymentMethods: any[] }>('/analytics/payment-methods'),
          apiRequest<{ success: boolean; monthlyTrend: any[]; dailySpending: any[] }>('/analytics/monthly'),
        ]);

        if (catRes.success) setCategoryData(catRes.categories);
        if (payRes.success) setPaymentData(payRes.paymentMethods);
        if (mRes.success) {
          setMonthlyTrend(mRes.monthlyTrend.map((m) => ({ ...m, label: formatMonthLabel(m.month) })));
          setDailySpending(mRes.dailySpending);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingInsights(false);
      }
    }

    fetchAnalytics();
  }, [timeframe, refreshKey]);

  useEffect(() => {
    async function fetchReport() {
      setLoadingReport(true);
      try {
        const res = await apiRequest<{ success: boolean; report: MonthlyReportData }>(`/reports/monthly?month=${month}`);
        if (res.success) {
          setReport(res.report);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingReport(false);
      }
    }
    fetchReport();
  }, [month, refreshKey]);

  const downloadPDFReport = () => {
    if (!report) return;

    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.setTextColor(16, 185, 129);
    doc.text('SpendWise — Monthly Financial Statement', 14, 18);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Statement Period: ${report.month} | Account Holder: ${report.user.name}`, 14, 25);

    doc.setDrawColor(200);
    doc.setFillColor(245, 247, 250);
    doc.rect(14, 30, 182, 28, 'F');

    doc.setFontSize(10);
    doc.setTextColor(50);
    doc.text(`Total Income: ${formatCurrency(report.totalIncome, currency)}`, 18, 38);
    doc.text(`Total Expenses: ${formatCurrency(report.totalExpenses, currency)}`, 18, 45);
    doc.text(`Net Savings: ${formatCurrency(report.netSavings, currency)} (${report.savingsRate}%)`, 18, 52);

    doc.text(`Avg Daily Spend: ${formatCurrency(report.avgDailySpending, currency)}`, 110, 38);
    doc.text(`Budget Score: ${report.budgetPerformanceScore} / 100`, 110, 45);

    const catData = report.topCategories.map((c) => [c.name, formatCurrency(c.amount, currency), `${c.count} txns`]);
    autoTable(doc, {
      startY: 65,
      head: [['Top Spending Category', 'Total Spent', 'Transactions']],
      body: catData,
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129] },
    });

    if (report.budgetBreakdown?.length > 0) {
      const finalY = (doc as any).lastAutoTable?.finalY || 110;
      const budgetData = report.budgetBreakdown.map((b) => [
        b.category,
        formatCurrency(b.limit, currency),
        formatCurrency(b.spent, currency),
        b.status.toUpperCase(),
      ]);
      autoTable(doc, {
        startY: finalY + 10,
        head: [['Category Budget', 'Limit', 'Spent', 'Status']],
        body: budgetData,
        theme: 'grid',
        headStyles: { fillColor: [99, 102, 241] },
      });
    }

    doc.save(`SpendWise_Monthly_Report_${report.month}.pdf`);
    showToast('Downloaded Monthly Financial Statement PDF', 'success');
  };

  const totalPeriodSpend = categoryData.reduce((s, c) => s + (c.total_amount || 0), 0);
  const topCategory = categoryData[0];
  const topPaymentMethod = paymentData[0];

  const score = report?.budgetPerformanceScore ?? 0;
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Top Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-outfit tracking-tight">
            Analytics & Monthly Statement
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Visual spending patterns, payment channel split, and downloadable monthly audits.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07] self-start">
          <button
            onClick={() => setActiveTab('insights')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'insights'
                ? 'bg-white dark:bg-emerald-500 text-slate-900 dark:text-slate-950 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <PieIcon className="w-3.5 h-3.5" /> Spending Analytics
          </button>
          <button
            onClick={() => setActiveTab('statement')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'statement'
                ? 'bg-white dark:bg-emerald-500 text-slate-900 dark:text-slate-950 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> Monthly Statement
          </button>
        </div>
      </div>

      {activeTab === 'insights' ? (
        <>
          {/* Timeframe Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-white/[0.04] p-1 rounded-2xl border border-slate-200/80 dark:border-white/[0.07]">
              {[
                { id: 'last_7_days', label: '7D' },
                { id: 'last_30_days', label: '30D' },
                { id: 'this_month', label: 'This Month' },
                { id: 'last_month', label: 'Last Month' },
                { id: 'this_year', label: 'This Year' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTimeframe(item.id)}
                  className={`px-3.5 py-1.5 rounded-xl font-semibold text-xs transition-all ${
                    timeframe === item.id
                      ? 'bg-white dark:bg-emerald-500 text-slate-900 dark:text-slate-950 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {loadingInsights ? (
            <div className="text-center py-16 text-slate-400 text-xs">Compiling analytics...</div>
          ) : (
            <>
              {/* Mini KPI Bento Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bento-card p-5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Period Spending</span>
                  <p className="text-2xl font-extrabold text-slate-900 dark:text-white font-outfit mt-1 tabular-nums">
                    {formatCurrency(totalPeriodSpend, currency)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Across {categoryData.length} active categories</p>
                </div>
                <div className="bento-card p-5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Top Category</span>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white font-outfit mt-1 truncate">
                    {topCategory ? topCategory.name : '—'}
                  </p>
                  <p className="text-[11px] text-emerald-500 font-semibold mt-0.5 tabular-nums">
                    {topCategory ? `${formatCurrency(topCategory.total_amount, currency)} (${topCategory.percentage}%)` : 'No data'}
                  </p>
                </div>
                <div className="bento-card p-5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Primary Payment Channel</span>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white font-outfit mt-1 truncate">
                    {topPaymentMethod ? topPaymentMethod.payment_method : '—'}
                  </p>
                  <p className="text-[11px] text-sky-400 font-semibold mt-0.5 tabular-nums">
                    {topPaymentMethod ? `${topPaymentMethod.percentage}% of total volume` : 'No data'}
                  </p>
                </div>
              </div>

              {/* Charts Row 1: Daily Velocity & Category Donut */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-8 bento-card p-5 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">
                        Daily Spending Velocity
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Current month day-by-day outflow</p>
                    </div>
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="h-64 sm:h-72 w-full">
                    {dailySpending.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400">
                        No expense entries recorded for this month yet.
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={dailySpending}>
                          <defs>
                            <linearGradient id="analyticsSpendGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                          <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                          <YAxis
                            stroke="#94a3b8"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(v) => formatCompactCurrency(v, currency)}
                          />
                          <Tooltip
                            formatter={(v: any) => formatCurrency(Number(v), currency)}
                            contentStyle={{
                              backgroundColor: '#0e131d',
                              borderColor: 'rgba(255,255,255,0.1)',
                              borderRadius: '0.75rem',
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
                            fill="url(#analyticsSpendGrad)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-4 bento-card p-5 sm:p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Category Share</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Selected period breakdown</p>
                  </div>
                  <div className="h-52 w-full flex items-center justify-center">
                    {categoryData.length === 0 ? (
                      <span className="text-xs text-slate-400">No spending in selected range</span>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <RePieChart>
                          <Pie
                            data={categoryData}
                            dataKey="total_amount"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={76}
                            paddingAngle={3}
                            stroke="none"
                          >
                            {categoryData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color || '#10b981'} />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(v: any) => formatCurrency(Number(v), currency)}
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
                    )}
                  </div>
                  <div className="space-y-1.5 max-h-24 overflow-y-auto">
                    {categoryData.slice(0, 4).map((c) => (
                      <div key={c.id} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300 truncate">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
                          {c.name}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white tabular-nums">{c.percentage}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Charts Row 2: Monthly Cashflow & Payment Methods */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 bento-card p-5 sm:p-6">
                  <div className="mb-4">
                    <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">
                      Monthly Income vs Expense
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Historical comparison across months</p>
                  </div>
                  <div className="h-64 w-full">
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
                          formatter={(v: any) => formatCurrency(Number(v), currency)}
                          contentStyle={{
                            backgroundColor: '#0e131d',
                            borderColor: 'rgba(255,255,255,0.1)',
                            borderRadius: '0.75rem',
                            color: '#fff',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
                        <Bar dataKey="expense" name="Expense" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={32} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-5 bento-card p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">
                        Payment Channels
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">All-time spending by payment method</p>
                    </div>
                    <CreditCard className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="space-y-3.5">
                    {paymentData.length === 0 ? (
                      <p className="text-xs text-slate-400 py-8 text-center">No payment channel data yet.</p>
                    ) : (
                      paymentData.map((p) => (
                        <div key={p.payment_method} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="text-slate-800 dark:text-slate-200">
                              {p.payment_method}{' '}
                              <span className="text-[10px] text-slate-400 font-normal">
                                ({p.transaction_count} txns)
                              </span>
                            </span>
                            <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                              {formatCurrency(p.total_amount, currency)} · {p.percentage}%
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 dark:bg-white/[0.06] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                              style={{ width: `${p.percentage}%` }}
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      ) : (
        /* Monthly Statement & PDF Audit Tab */
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 bento-card p-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Statement Month:</span>
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-900 dark:text-white"
              />
            </div>

            <button
              onClick={downloadPDFReport}
              disabled={!report}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20 disabled:opacity-50"
            >
              <Download className="w-4 h-4" /> Export PDF Statement
            </button>
          </div>

          {loadingReport ? (
            <div className="text-center py-16 text-slate-400 text-xs">Compiling monthly statement...</div>
          ) : !report ? (
            <div className="text-center py-16 text-slate-400 text-xs">No statement data available for {month}.</div>
          ) : (
            <>
              {/* Executive Audit Bento */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Radial Score Card */}
                <div className="lg:col-span-4 bento-card p-6 flex items-center gap-5">
                  <div className="relative w-28 h-28 shrink-0">
                    <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-slate-100 dark:text-white/[0.06]"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        stroke="#10b981"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-2xl font-extrabold font-outfit text-slate-900 dark:text-white tabular-nums">
                        {score}
                      </span>
                      <span className="text-[10px] text-slate-400">/ 100</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-500 uppercase tracking-wider">
                      <Award className="w-4 h-4" /> Budget Score
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white font-outfit mt-1">
                      {score >= 80 ? 'Strong Control' : score >= 55 ? 'Balanced' : 'Watch Spending'}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Avg daily spend: {formatCurrency(report.avgDailySpending, currency)}
                    </p>
                  </div>
                </div>

                {/* Cashflow 3-card strip */}
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bento-card p-5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Monthly Inflow</span>
                    <p className="text-2xl font-extrabold text-emerald-500 font-outfit mt-2 tabular-nums">
                      {formatCurrency(report.totalIncome, currency)}
                    </p>
                  </div>
                  <div className="bento-card p-5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Monthly Outflow</span>
                    <p className="text-2xl font-extrabold text-rose-500 font-outfit mt-2 tabular-nums">
                      {formatCurrency(report.totalExpenses, currency)}
                    </p>
                  </div>
                  <div className="bento-card p-5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Net Savings ({report.savingsRate}%)
                    </span>
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white font-outfit mt-2 tabular-nums">
                      {formatCurrency(report.netSavings, currency)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Highlights & Budget Audit */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 bento-card p-5 sm:p-6 space-y-3">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">
                    Top Expense Categories
                  </h3>
                  <div className="space-y-2.5">
                    {report.topCategories.length === 0 ? (
                      <p className="text-xs text-slate-400 py-6 text-center">No expenses recorded in {month}.</p>
                    ) : (
                      report.topCategories.map((c) => (
                        <div
                          key={c.name}
                          className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.05]"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                            <span className="font-semibold text-slate-800 dark:text-slate-200">{c.name}</span>
                            <span className="text-[10px] text-slate-400">({c.count} txns)</span>
                          </div>
                          <span className="font-bold text-slate-900 dark:text-white font-outfit tabular-nums">
                            {formatCurrency(c.amount, currency)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="lg:col-span-4 bento-card p-5 sm:p-6 space-y-4">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">
                    Largest Single Expense
                  </h3>
                  {report.largestTransaction ? (
                    <div className="p-4 rounded-2xl bg-rose-500/[0.06] border border-rose-500/20 space-y-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-500">
                        {report.largestTransaction.category_name}
                      </span>
                      <h4 className="font-bold text-base text-slate-900 dark:text-white">
                        {report.largestTransaction.description}
                      </h4>
                      <p className="text-2xl font-extrabold text-rose-500 font-outfit tabular-nums">
                        -{formatCurrency(report.largestTransaction.amount, currency)}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {formatDisplayDate(report.largestTransaction.date)} · {report.largestTransaction.payment_method}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No expenses recorded for {month}.</p>
                  )}
                </div>

                <div className="lg:col-span-3 bento-card p-5 sm:p-6 space-y-3">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Budget Compliance</h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {report.budgetBreakdown.length === 0 ? (
                      <p className="text-xs text-slate-400">No budgets set.</p>
                    ) : (
                      report.budgetBreakdown.map((b) => (
                        <div
                          key={b.category}
                          className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] flex items-center justify-between text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{b.category}</p>
                            <p className="text-[10px] text-slate-400 tabular-nums">
                              {formatCurrency(b.spent, currency)} / {formatCurrency(b.limit, currency)}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              b.status === 'exceeded'
                                ? 'bg-rose-500/15 text-rose-500'
                                : 'bg-emerald-500/15 text-emerald-500'
                            }`}
                          >
                            {b.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
