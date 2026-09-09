import React, { useState, useEffect } from 'react';
import { PieChart, BarChart3, CreditCard, MapPin, Calendar, ArrowUpRight } from 'lucide-react';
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
  AreaChart,
  Area,
} from 'recharts';
import { apiRequest } from '../api/client';

export const Analytics: React.FC = () => {
  const [timeframe, setTimeframe] = useState<string>('this_month');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [paymentData, setPaymentData] = useState<any[]>([]);
  const [monthlyTrend, setMonthlyTrend] = useState<any[]>([]);
  const [dailySpending, setDailySpending] = useState<any[]>([]);
  const [locationData, setLocationData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Calculate dates based on timeframe selection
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
    } else if (timeframe === 'custom' && startDate && endDate) {
      start = startDate;
      end = endDate;
    }

    async function fetchAnalytics() {
      setLoading(true);
      try {
        let catQuery = '/analytics/categories';
        if (start && end) catQuery += `?start_date=${start}&end_date=${end}`;

        const [catRes, payRes, mRes, locRes] = await Promise.all([
          apiRequest<{ success: boolean; categories: any[] }>(catQuery),
          apiRequest<{ success: boolean; paymentMethods: any[] }>('/analytics/payment-methods'),
          apiRequest<{ success: boolean; monthlyTrend: any[]; dailySpending: any[] }>('/analytics/monthly'),
          apiRequest<{ success: boolean; locations: any[] }>('/analytics/locations'),
        ]);

        if (catRes.success) setCategoryData(catRes.categories);
        if (payRes.success) setPaymentData(payRes.paymentMethods);
        if (mRes.success) {
          setMonthlyTrend(mRes.monthlyTrend);
          setDailySpending(mRes.dailySpending);
        }
        if (locRes.success) setLocationData(locRes.locations);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, [timeframe, startDate, endDate]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Timeframe Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-outfit tracking-tight">
            Financial Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Deep dive into spending patterns, payment methods, categories, and location analytics.
          </p>
        </div>

        {/* Timeframe Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700">
          {[
            { id: 'last_7_days', label: '7 Days' },
            { id: 'last_30_days', label: '30 Days' },
            { id: 'this_month', label: 'This Month' },
            { id: 'last_month', label: 'Last Month' },
            { id: 'this_year', label: 'This Year' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTimeframe(item.id)}
              className={`px-3 py-1.5 rounded-xl font-semibold text-xs transition-all ${
                timeframe === item.id
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400">Loading Analytics Data...</div>
      ) : (
        <>
          {/* Charts Row 1: Daily Spending Area Chart & Category Donut */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Daily Spending Pattern</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Day-by-day expense fluctuation</p>
                </div>
              </div>
              <div className="h-64 sm:h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailySpending}>
                    <defs>
                      <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#fff', fontSize: '12px' }}
                    />
                    <Area type="monotone" dataKey="total" name="Spent" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorSpend)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-card p-5">
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit mb-1">Category Share</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Percentage breakdown by category</p>
              <div className="h-56 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie data={categoryData} dataKey="total_amount" nameKey="name" cx="50%" cy="50%" outerRadius={75}>
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color || '#10b981'} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#fff', fontSize: '12px' }} />
                  </RePieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Row 2: Payment Method Analytics & Location Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Payment Method Breakdown */}
            <div className="glass-card p-5 space-y-4">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Payment Method Usage</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Total spending grouped by payment instrument</p>
              </div>
              <div className="space-y-3">
                {paymentData.map((p) => (
                  <div key={p.payment_method} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-800 dark:text-slate-200">{p.payment_method}</span>
                      <span className="text-slate-500">₹{p.total_amount.toLocaleString()} ({p.percentage}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${p.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Location Analytics */}
            <div className="glass-card p-5 space-y-4">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Location Spending Analytics</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Top physical spending centers</p>
              </div>
              <div className="space-y-3">
                {locationData.slice(0, 5).map((loc) => (
                  <div key={loc.location} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">{loc.location}</h4>
                        <span className="text-[10px] text-slate-400">{loc.transaction_count} transaction entries</span>
                      </div>
                    </div>
                    <span className="font-bold text-sm text-slate-900 dark:text-white font-outfit">₹{loc.total_amount.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
