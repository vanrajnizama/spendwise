import React, { useState, useEffect } from 'react';
import { Target, Plus, AlertTriangle, ShieldCheck, X, Trash2 } from 'lucide-react';
import { BudgetProgressBar } from '../components/BudgetProgressBar';
import { apiRequest } from '../api/client';
import { Budget, Category } from '../types';
import { useToast } from '../context/ToastContext';

interface BudgetsProps {
  categories: Category[];
}

export const Budgets: React.FC<BudgetsProps> = ({ categories }) => {
  const { showToast } = useToast();

  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Budget Modal State
  const [showModal, setShowModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [limit, setLimit] = useState<string>('');
  const [saving, setSaving] = useState(false);

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ success: boolean; budgets: Budget[]; summary: any }>('/budgets');
      if (res.success) {
        setBudgets(res.budgets);
        setSummary(res.summary);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory || !limit || parseFloat(limit) < 0) {
      showToast('Please select a category and enter a valid limit', 'error');
      return;
    }

    setSaving(true);
    try {
      await apiRequest('/budgets', {
        method: 'POST',
        body: JSON.stringify({ category_id: Number(selectedCategory), monthly_limit: parseFloat(limit) }),
      });
      showToast('Budget updated successfully', 'success');
      setShowModal(false);
      setSelectedCategory('');
      setLimit('');
      fetchBudgets();
    } catch (err: any) {
      showToast(err.message || 'Failed to set budget', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBudget = async (id: number) => {
    if (!window.confirm('Remove this category budget?')) return;
    try {
      await apiRequest(`/budgets/${id}`, { method: 'DELETE' });
      showToast('Budget removed', 'success');
      fetchBudgets();
    } catch (err: any) {
      showToast(err.message || 'Failed to remove budget', 'error');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-outfit tracking-tight">
            Monthly Budget Limits
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Set and monitor category spending limits with multi-stage progress alerts.
          </p>
        </div>
        <button
          onClick={() => {
            if (categories.length > 0) setSelectedCategory(categories[0].id.toString());
            setShowModal(true);
          }}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-sm shadow-md"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Set Category Budget
        </button>
      </div>

      {/* Budget Summary Metrics Card */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass-card p-5 border-l-4 border-l-emerald-500">
            <span className="text-xs font-semibold text-slate-400 uppercase">Total Monthly Budget</span>
            <p className="text-2xl font-bold text-slate-900 dark:text-white font-outfit mt-1">
              ₹{summary.totalBudget.toLocaleString()}
            </p>
          </div>
          <div className="glass-card p-5 border-l-4 border-l-amber-500">
            <span className="text-xs font-semibold text-slate-400 uppercase">Current Spent</span>
            <p className="text-2xl font-bold text-slate-900 dark:text-white font-outfit mt-1">
              ₹{summary.totalSpent.toLocaleString()}
            </p>
          </div>
          <div className="glass-card p-5 border-l-4 border-l-sky-500">
            <span className="text-xs font-semibold text-slate-400 uppercase">Total Remaining</span>
            <p className="text-2xl font-bold text-slate-900 dark:text-white font-outfit mt-1">
              ₹{summary.totalRemaining.toLocaleString()}
            </p>
          </div>
        </div>
      )}

      {/* Warning Alert Legend */}
      <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-200">Budget Warning Levels:</span>
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1 text-emerald-500"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> 0–70% Normal</span>
          <span className="flex items-center gap-1 text-amber-500"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> 70–90% Warning</span>
          <span className="flex items-center gap-1 text-orange-500"><span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> 90–100% Critical</span>
          <span className="flex items-center gap-1 text-rose-500 font-bold"><span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping" /> &gt;100% Overspent</span>
        </div>
      </div>

      {/* Budgets List Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-2 text-center py-12 text-slate-400">Loading budgets...</div>
        ) : budgets.length === 0 ? (
          <div className="col-span-2 glass-card p-12 text-center space-y-3">
            <Target className="w-12 h-12 text-slate-400 mx-auto" />
            <h3 className="font-bold text-base text-slate-800 dark:text-white">No Category Budgets Configured</h3>
            <p className="text-xs text-slate-400">Set budget thresholds for food, travel, shopping, rent, etc. to control monthly spending.</p>
          </div>
        ) : (
          budgets.map((b) => (
            <div key={b.id} className="glass-card glass-card-hover p-5 space-y-3 relative group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="p-2.5 rounded-xl text-white font-bold"
                    style={{ backgroundColor: b.category_color }}
                  >
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">{b.category_name}</h3>
                    <span className="text-xs text-slate-400">Monthly Budget</span>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteBudget(b.id)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <BudgetProgressBar
                percentage={b.percentage}
                spent={b.spent}
                limit={b.monthly_limit}
                categoryName=""
              />

              <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Remaining: <strong className={b.remaining < 0 ? 'text-rose-500 font-bold' : 'text-slate-800 dark:text-slate-200'}>₹{b.remaining.toLocaleString()}</strong></span>
                <span>Limit: <strong className="text-slate-800 dark:text-slate-200">₹{b.monthly_limit.toLocaleString()}</strong></span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Set Budget Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white font-outfit">Set Category Budget</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBudget} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Monthly Spending Limit (₹)</label>
                <input
                  type="number"
                  step="100"
                  required
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white font-semibold"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-md disabled:opacity-50"
                >
                  Save Budget Limit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
