import React, { useState, useEffect, useCallback } from 'react';
import { Repeat, Plus, Trash2, CheckCircle2, X } from 'lucide-react';
import { apiRequest } from '../api/client';
import { RecurringExpense, Category } from '../types';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { CategoryIcon } from '../components/CategoryIcon';
import { formatCurrency, formatDisplayDate } from '../utils/format';

interface RecurringProps {
  categories: Category[];
  onMutated?: () => void;
}

export const RecurringExpenses: React.FC<RecurringProps> = ({ categories, onMutated }) => {
  const { showToast } = useToast();
  const { user } = useAuth();
  const currency = user?.currency || '₹';

  const [recurring, setRecurring] = useState<RecurringExpense[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');
  const [startDate, setStartDate] = useState(new Date().toISOString().substring(0, 10));
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [submitting, setSubmitting] = useState(false);

  const fetchRecurring = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ success: boolean; recurring: RecurringExpense[] }>('/recurring-expenses');
      if (res.success) {
        setRecurring(res.recurring);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecurring();
  }, [fetchRecurring]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !categoryId || !description) {
      showToast('Please fill out all required fields', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/recurring-expenses', {
        method: 'POST',
        body: JSON.stringify({
          amount: parseFloat(amount),
          category_id: Number(categoryId),
          frequency,
          start_date: startDate,
          description: description.trim(),
          payment_method: paymentMethod,
        }),
      });
      showToast('Subscription added', 'success');
      setShowModal(false);
      setDescription('');
      setAmount('');
      fetchRecurring();
      onMutated?.();
    } catch (err: any) {
      showToast(err.message || 'Failed to add subscription', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Remove this recurring subscription?')) return;
    try {
      await apiRequest(`/recurring-expenses/${id}`, { method: 'DELETE' });
      showToast('Subscription removed', 'success');
      fetchRecurring();
      onMutated?.();
    } catch (err: any) {
      showToast(err.message || 'Failed to delete subscription', 'error');
    }
  };

  const monthlyBurn = recurring.reduce((sum, item) => {
    if (item.frequency === 'monthly') return sum + item.amount;
    if (item.frequency === 'yearly') return sum + item.amount / 12;
    if (item.frequency === 'weekly') return sum + item.amount * 4.33;
    if (item.frequency === 'daily') return sum + item.amount * 30;
    return sum;
  }, 0);

  const annualProjection = monthlyBurn * 12;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-outfit tracking-tight">
            Subscriptions & Recurring Bills
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track fixed monthly commitments and automated bill postings.
          </p>
        </div>
        <button
          onClick={() => {
            if (categories.length > 0) setCategoryId(categories[0].id.toString());
            setShowModal(true);
          }}
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20"
        >
          <Plus className="w-4 h-4 stroke-[2.75]" /> Add Subscription
        </button>
      </div>

      {/* Burn Rate Bento Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bento-card p-5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Monthly Burn Rate</span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white font-outfit mt-1 tabular-nums">
            {formatCurrency(Math.round(monthlyBurn), currency)}
            <span className="text-xs font-normal text-slate-400"> / mo</span>
          </p>
        </div>
        <div className="bento-card p-5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Annualized Run-Rate</span>
          <p className="text-2xl font-extrabold text-indigo-400 font-outfit mt-1 tabular-nums">
            {formatCurrency(Math.round(annualProjection), currency)}
            <span className="text-xs font-normal text-slate-400"> / yr</span>
          </p>
        </div>
        <div className="bento-card p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Active Schedules</span>
            <p className="text-2xl font-extrabold text-emerald-500 font-outfit mt-1 tabular-nums">
              {recurring.length}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[11px] font-semibold border border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" /> Auto-post on
          </span>
        </div>
      </div>

      {/* Grid of Recurring Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-3 text-center py-12 text-slate-400 text-xs">Loading subscriptions...</div>
        ) : recurring.length === 0 ? (
          <div className="col-span-3 bento-card p-12 text-center space-y-3">
            <Repeat className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="font-bold text-base text-slate-800 dark:text-white">No Recurring Subscriptions</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Add rent, broadband, streaming, or memberships to automatically log them when due.
            </p>
          </div>
        ) : (
          recurring.map((item) => (
            <div key={item.id} className="bento-card bento-card-hover p-5 space-y-4 group">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${item.category_color}20`, color: item.category_color }}
                  >
                    <CategoryIcon icon={item.category_icon} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">{item.description}</h3>
                    <span className="text-[11px] text-slate-400">{item.category_name}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-opacity"
                  title="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-baseline justify-between">
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-outfit tabular-nums">
                  {formatCurrency(item.amount, currency)}
                  <span className="text-xs text-slate-400 font-normal"> / {item.frequency}</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  {item.frequency}
                </span>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  Method: <strong className="text-slate-800 dark:text-slate-200">{item.payment_method}</strong>
                </span>
                <span>
                  Last run:{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {formatDisplayDate(item.last_processed || item.start_date)}
                  </strong>
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="bg-white dark:bg-[#0e131d] border border-slate-200 dark:border-white/[0.09] rounded-3xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-white/[0.06]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-outfit">Add Subscription</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Description *
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Netflix 4K, Apartment Rent"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Amount ({currency}) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="649"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-900 dark:text-white font-bold tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Frequency *
                  </label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#141b29] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-900 dark:text-white"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Category *
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#141b29] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-900 dark:text-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Payment Method *
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#141b29] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-900 dark:text-white"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Net Banking">Net Banking</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Start Date *
                </label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-200/80 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md disabled:opacity-50"
                >
                  Save Subscription
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
