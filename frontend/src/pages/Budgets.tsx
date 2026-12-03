import React, { useState, useEffect, useCallback } from 'react';
import { Target, Plus, X, Trash2, Edit2, Tags } from 'lucide-react';
import { BudgetProgressBar } from '../components/BudgetProgressBar';
import { CategoryIcon, CATEGORY_ICON_OPTIONS } from '../components/CategoryIcon';
import { apiRequest } from '../api/client';
import { Budget, Category } from '../types';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/format';

interface BudgetsProps {
  categories: Category[];
  onRefreshCategories: () => void;
  refreshKey?: number;
}

const COLOR_SWATCHES = [
  '#10b981',
  '#14b8a6',
  '#3b82f6',
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#f43f5e',
  '#f59e0b',
  '#84cc16',
  '#64748b',
];

export const Budgets: React.FC<BudgetsProps> = ({ categories, onRefreshCategories, refreshKey = 0 }) => {
  const { showToast } = useToast();
  const { user } = useAuth();
  const currency = user?.currency || '₹';

  const [activeTab, setActiveTab] = useState<'budgets' | 'categories'>('budgets');
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Budget Modal State
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [limit, setLimit] = useState<string>('');
  const [savingBudget, setSavingBudget] = useState(false);

  // Category Modal State
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [catName, setCatName] = useState('');
  const [catColor, setCatColor] = useState('#10b981');
  const [catIcon, setCatIcon] = useState('Tag');
  const [catDescription, setCatDescription] = useState('');
  const [savingCat, setSavingCat] = useState(false);

  const fetchBudgets = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets, refreshKey]);

  const openBudgetModal = (categoryId?: number, currentLimit?: number) => {
    if (categoryId) {
      setSelectedCategory(categoryId.toString());
      setLimit(currentLimit !== undefined ? currentLimit.toString() : '');
    } else {
      setSelectedCategory(categories.length > 0 ? categories[0].id.toString() : '');
      setLimit('');
    }
    setShowBudgetModal(true);
  };

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory || !limit || parseFloat(limit) < 0) {
      showToast('Please select a category and enter a valid limit', 'error');
      return;
    }

    setSavingBudget(true);
    try {
      await apiRequest('/budgets', {
        method: 'POST',
        body: JSON.stringify({ category_id: Number(selectedCategory), monthly_limit: parseFloat(limit) }),
      });
      showToast('Budget limit saved', 'success');
      setShowBudgetModal(false);
      setSelectedCategory('');
      setLimit('');
      fetchBudgets();
    } catch (err: any) {
      showToast(err.message || 'Failed to save budget', 'error');
    } finally {
      setSavingBudget(false);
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

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) {
      showToast('Category name is required', 'error');
      return;
    }

    setSavingCat(true);
    try {
      await apiRequest('/categories', {
        method: 'POST',
        body: JSON.stringify({
          name: catName.trim(),
          color: catColor,
          icon: catIcon,
          description: catDescription.trim(),
        }),
      });
      showToast('Custom category created', 'success');
      setShowCategoryModal(false);
      setCatName('');
      setCatDescription('');
      onRefreshCategories();
    } catch (err: any) {
      showToast(err.message || 'Failed to create category', 'error');
    } finally {
      setSavingCat(false);
    }
  };

  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const remainingDays = Math.max(1, daysInMonth - now.getDate() + 1);

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Segmented Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-outfit tracking-tight">
            Budgets & Categories
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Control monthly spending guardrails and customize your expense categories.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07]">
            <button
              onClick={() => setActiveTab('budgets')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'budgets'
                  ? 'bg-white dark:bg-emerald-500 text-slate-900 dark:text-slate-950 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Budget Limits
            </button>
            <button
              onClick={() => setActiveTab('categories')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'categories'
                  ? 'bg-white dark:bg-emerald-500 text-slate-900 dark:text-slate-950 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Categories ({categories.length})
            </button>
          </div>

          {activeTab === 'budgets' ? (
            <button
              onClick={() => openBudgetModal()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20"
            >
              <Plus className="w-4 h-4 stroke-[2.75]" /> Set Budget
            </button>
          ) : (
            <button
              onClick={() => setShowCategoryModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20"
            >
              <Plus className="w-4 h-4 stroke-[2.75]" /> New Category
            </button>
          )}
        </div>
      </div>

      {activeTab === 'budgets' ? (
        <>
          {/* Hero Budget Utilization Bento */}
          {summary && (
            <div className="bento-card p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-500">
                  Monthly Budget Utilization
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-outfit tabular-nums">
                    {summary.overallPercentage}%
                  </span>
                  <span className="text-xs text-slate-400">of allocated limits used</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 dark:bg-white/[0.06] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      summary.overallPercentage >= 100
                        ? 'bg-rose-500'
                        : summary.overallPercentage >= 80
                        ? 'bg-amber-500'
                        : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                    }`}
                    style={{ width: `${Math.min(100, summary.overallPercentage)}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  {remainingDays} days remaining in this month
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.06]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Allocated</span>
                  <p className="text-lg font-extrabold text-slate-900 dark:text-white font-outfit mt-1 tabular-nums">
                    {formatCurrency(summary.totalBudget, currency)}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.06]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Spent Against Limits</span>
                  <p className="text-lg font-extrabold text-amber-500 font-outfit mt-1 tabular-nums">
                    {formatCurrency(summary.totalSpent, currency)}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.06]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Remaining</span>
                  <p
                    className={`text-lg font-extrabold font-outfit mt-1 tabular-nums ${
                      summary.totalRemaining < 0 ? 'text-rose-500' : 'text-emerald-500'
                    }`}
                  >
                    {formatCurrency(summary.totalRemaining, currency)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Budgets Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {loading ? (
              <div className="col-span-2 text-center py-12 text-slate-400 text-xs">Loading budgets...</div>
            ) : budgets.length === 0 ? (
              <div className="col-span-2 bento-card p-12 text-center space-y-3">
                <Target className="w-10 h-10 text-slate-400 mx-auto" />
                <h3 className="font-bold text-base text-slate-800 dark:text-white">No Category Budgets Configured</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Set spending limits for Food, Rent, Travel, or Shopping to get automatic alerts before you overspend.
                </p>
              </div>
            ) : (
              budgets.map((b) => {
                const dailyAllowance = b.remaining > 0 ? Math.round(b.remaining / remainingDays) : 0;
                return (
                  <div key={b.id} className="bento-card bento-card-hover p-5 space-y-4 group">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                          style={{ backgroundColor: `${b.category_color}20`, color: b.category_color }}
                        >
                          <CategoryIcon icon={b.category_icon} className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-slate-900 dark:text-white">{b.category_name}</h3>
                          <span className="text-[11px] text-slate-400">
                            {b.remaining >= 0
                              ? `${formatCurrency(dailyAllowance, currency)}/day safe allowance`
                              : 'Limit exceeded'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openBudgetModal(b.category_id, b.monthly_limit)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10"
                          title="Edit Limit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBudget(b.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                          title="Delete Budget"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <BudgetProgressBar
                      percentage={b.percentage}
                      spent={b.spent}
                      limit={b.monthly_limit}
                      currency={currency}
                    />

                    <div className="pt-2.5 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        Remaining:{' '}
                        <strong className={b.remaining < 0 ? 'text-rose-500' : 'text-slate-900 dark:text-white'}>
                          {formatCurrency(b.remaining, currency)}
                        </strong>
                      </span>
                      <span>
                        Monthly Limit:{' '}
                        <strong className="text-slate-900 dark:text-white">
                          {formatCurrency(b.monthly_limit, currency)}
                        </strong>
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        /* Categories Studio Tab */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((c) => (
            <div key={c.id} className="bento-card bento-card-hover p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${c.color}20`, color: c.color }}
                  >
                    <CategoryIcon icon={c.icon} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">{c.name}</h3>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        c.is_default
                          ? 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400'
                          : 'bg-emerald-500/15 text-emerald-500'
                      }`}
                    >
                      {c.is_default ? 'Default' : 'Custom'}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                {c.description || 'General transaction category'}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Set Budget Modal */}
      {showBudgetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="bg-white dark:bg-[#0e131d] border border-slate-200 dark:border-white/[0.09] rounded-3xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-white/[0.06]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-outfit">Set Category Budget</h3>
              <button onClick={() => setShowBudgetModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBudget} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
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
                  Monthly Spending Limit ({currency})
                </label>
                <input
                  type="number"
                  step="100"
                  required
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-900 dark:text-white font-bold tabular-nums"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-200/80 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setShowBudgetModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingBudget}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md disabled:opacity-50"
                >
                  Save Limit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Custom Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="bg-white dark:bg-[#0e131d] border border-slate-200 dark:border-white/[0.09] rounded-3xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Tags className="w-4 h-4 text-emerald-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-outfit">Create Custom Category</h3>
              </div>
              <button onClick={() => setShowCategoryModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Pet Care, Investments, Travel"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Color Accent
                </label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_SWATCHES.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => setCatColor(swatch)}
                      className={`w-7 h-7 rounded-full transition-transform ${
                        catColor === swatch ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-slate-900' : ''
                      }`}
                      style={{ backgroundColor: swatch }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Icon
                </label>
                <div className="grid grid-cols-6 gap-2 max-h-32 overflow-y-auto p-1">
                  {CATEGORY_ICON_OPTIONS.map((opt) => (
                    <button
                      key={opt.name}
                      type="button"
                      onClick={() => setCatIcon(opt.name)}
                      className={`p-2 rounded-xl flex items-center justify-center border transition-all ${
                        catIcon === opt.name
                          ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-400'
                          : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/[0.07] text-slate-400 hover:text-white'
                      }`}
                      title={opt.label}
                    >
                      <CategoryIcon icon={opt.name} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={catDescription}
                  onChange={(e) => setCatDescription(e.target.value)}
                  placeholder="Optional short note..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-900 dark:text-white resize-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-200/80 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCat}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md disabled:opacity-50"
                >
                  Create Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
