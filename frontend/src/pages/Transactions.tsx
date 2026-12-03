import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Download,
  FileSpreadsheet,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  ArrowUpDown,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { apiRequest } from '../api/client';
import { Transaction, Category } from '../types';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { TransactionModal } from '../components/TransactionModal';
import { CategoryIcon } from '../components/CategoryIcon';
import { formatCurrency, formatDisplayDate } from '../utils/format';

interface TransactionsProps {
  onOpenAddModal: () => void;
  categories: Category[];
  refreshKey?: number;
  onMutated?: () => void;
}

export const Transactions: React.FC<TransactionsProps> = ({
  onOpenAddModal,
  categories,
  refreshKey = 0,
  onMutated,
}) => {
  const { showToast } = useToast();
  const { user } = useAuth();
  const currency = user?.currency || '₹';

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  // Filter & Search states
  const [search, setSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('date');
  const [sortOrder, setSortOrder] = useState<string>('DESC');
  const [page, setPage] = useState<number>(1);
  const limit = 15;

  // Edit state
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const offset = (page - 1) * limit;
      let query = `/transactions?limit=${limit}&offset=${offset}&sort_by=${sortBy}&sort_order=${sortOrder}`;
      if (search) query += `&search=${encodeURIComponent(search)}`;
      if (selectedCategory) query += `&category_id=${selectedCategory}`;
      if (selectedType) query += `&type=${selectedType}`;
      if (selectedMethod) query += `&payment_method=${encodeURIComponent(selectedMethod)}`;
      if (startDate) query += `&start_date=${startDate}`;
      if (endDate) query += `&end_date=${endDate}`;

      const res = await apiRequest<{ success: boolean; transactions: Transaction[]; total: number }>(query);
      if (res.success) {
        setTransactions(res.transactions);
        setTotalCount(res.total);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory, selectedType, selectedMethod, startDate, endDate, sortBy, sortOrder, page]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions, refreshKey]);

  const handleUpdateTransaction = async (data: Partial<Transaction>) => {
    if (!editingTransaction) return;
    await apiRequest(`/transactions/${editingTransaction.id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    setEditingTransaction(null);
    fetchTransactions();
    onMutated?.();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this transaction from your ledger?')) return;
    try {
      await apiRequest(`/transactions/${id}`, { method: 'DELETE' });
      showToast('Transaction deleted', 'success');
      fetchTransactions();
      onMutated?.();
    } catch (err: any) {
      showToast(err.message || 'Failed to delete transaction', 'error');
    }
  };

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedType('');
    setSelectedMethod('');
    setStartDate('');
    setEndDate('');
    setSortBy('date');
    setSortOrder('DESC');
    setPage(1);
  };

  const hasActiveFilters = Boolean(search || selectedCategory || selectedType || selectedMethod || startDate || endDate);

  const exportCSV = () => {
    if (transactions.length === 0) {
      showToast('No transactions to export', 'warning');
      return;
    }

    const headers = ['ID', 'Date', 'Description', 'Type', 'Category', 'Amount', 'Payment Method', 'Notes'];
    const rows = transactions.map((t) => [
      t.id,
      t.date,
      `"${t.description.replace(/"/g, '""')}"`,
      t.type,
      `"${t.category_name}"`,
      t.amount,
      t.payment_method,
      `"${(t.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `SpendWise_Transactions_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported CSV ledger', 'success');
  };

  const exportPDF = () => {
    if (transactions.length === 0) {
      showToast('No transactions to export', 'warning');
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('SpendWise — Transaction Statement', 14, 15);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 22);

    const tableData = transactions.map((t) => [
      t.date,
      t.description,
      t.category_name,
      t.type.toUpperCase(),
      t.payment_method,
      formatCurrency(t.amount, currency),
    ]);

    autoTable(doc, {
      startY: 28,
      head: [['Date', 'Description', 'Category', 'Type', 'Method', 'Amount']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129] },
    });

    doc.save(`SpendWise_Statement_${new Date().toISOString().substring(0, 10)}.pdf`);
    showToast('Exported PDF statement', 'success');
  };

  const pageInflow = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const pageOutflow = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const totalPages = Math.ceil(totalCount / limit) || 1;

  return (
    <div className="space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-outfit tracking-tight">
            Transaction Ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Search, filter, edit, and export your income and expense records.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-white/[0.04] hover:border-emerald-500/40 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-white/[0.08] transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-500" /> CSV
          </button>
          <button
            onClick={exportPDF}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-white/[0.04] hover:border-rose-500/40 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-white/[0.08] transition-all"
          >
            <Download className="w-4 h-4 text-rose-500" /> PDF
          </button>
          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.75]" /> New Entry
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bento-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Matching Entries</span>
          <p className="text-xl font-extrabold text-slate-900 dark:text-white font-outfit mt-1 tabular-nums">
            {totalCount}
          </p>
        </div>
        <div className="bento-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Page Inflow</span>
          <p className="text-xl font-extrabold text-emerald-500 font-outfit mt-1 tabular-nums">
            +{formatCurrency(pageInflow, currency)}
          </p>
        </div>
        <div className="bento-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Page Outflow</span>
          <p className="text-xl font-extrabold text-rose-500 font-outfit mt-1 tabular-nums">
            -{formatCurrency(pageOutflow, currency)}
          </p>
        </div>
        <div className="bento-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Page Net Flow</span>
          <p
            className={`text-xl font-extrabold font-outfit mt-1 tabular-nums ${
              pageInflow - pageOutflow >= 0 ? 'text-emerald-500' : 'text-rose-500'
            }`}
          >
            {formatCurrency(pageInflow - pageOutflow, currency)}
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bento-card p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Segmented Type Tabs */}
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07] shrink-0">
            {[
              { value: '', label: 'All' },
              { value: 'expense', label: 'Expenses' },
              { value: 'income', label: 'Income' },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => {
                  setSelectedType(tab.value);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedType === tab.value
                    ? 'bg-white dark:bg-emerald-500 text-slate-900 dark:text-slate-950 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search description, category, method..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#141b29] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Payment Method */}
          <select
            value={selectedMethod}
            onChange={(e) => {
              setSelectedMethod(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#141b29] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="">All Methods</option>
            <option value="UPI">UPI</option>
            <option value="Credit Card">Credit Card</option>
            <option value="Debit Card">Debit Card</option>
            <option value="Net Banking">Net Banking</option>
            <option value="Cash">Cash</option>
            <option value="Wallet">Wallet</option>
          </select>
        </div>

        {/* Date Range & Sorting Sub-bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-100 dark:border-white/[0.06] text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-400 font-medium">Range:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white"
            />
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-rose-500 hover:bg-rose-500/10 font-semibold transition-colors"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-[#141b29] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white"
            >
              <option value="date">Date</option>
              <option value="amount">Amount</option>
              <option value="description">Description</option>
            </select>
            <button
              onClick={() => setSortOrder((prev) => (prev === 'ASC' ? 'DESC' : 'ASC'))}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-200 font-semibold"
            >
              <ArrowUpDown className="w-3 h-3" /> {sortOrder}
            </button>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bento-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-white/[0.06] text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/70 dark:bg-white/[0.02]">
                <th className="py-3.5 px-4">Transaction</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Method</th>
                <th className="py-3.5 px-4 text-right">Amount</th>
                <th className="py-3.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05] text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Loading transactions...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No transactions match your current filters.
                  </td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/80 dark:hover:bg-white/[0.025] transition-colors group">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: `${t.category_color}18`,
                            color: t.category_color,
                          }}
                        >
                          <CategoryIcon icon={t.category_icon} className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-white truncate">{t.description}</p>
                          {t.notes && <p className="text-[10px] text-slate-400 truncate max-w-xs">{t.notes}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className="px-2.5 py-1 rounded-full text-[10px] font-semibold border"
                        style={{
                          backgroundColor: `${t.category_color}15`,
                          borderColor: `${t.category_color}35`,
                          color: t.category_color,
                        }}
                      >
                        {t.category_name}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">
                      {formatDisplayDate(t.date)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 text-[11px] font-medium">
                        {t.payment_method}
                      </span>
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-bold text-sm font-outfit tabular-nums whitespace-nowrap ${
                        t.type === 'income' ? 'text-emerald-500' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {t.type === 'income' ? '+' : '-'}
                      {formatCurrency(t.amount, currency)}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => setEditingTransaction(t)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(t.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-4 py-3 border-t border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            Showing {transactions.length > 0 ? (page - 1) * limit + 1 : 0} to {Math.min(page * limit, totalCount)} of{' '}
            {totalCount} entries
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-white/[0.05]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
              {page} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-white/[0.05]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Edit Transaction Modal */}
      <TransactionModal
        isOpen={!!editingTransaction}
        onClose={() => setEditingTransaction(null)}
        onSave={handleUpdateTransaction}
        categories={categories}
        initialData={editingTransaction}
      />
    </div>
  );
};
