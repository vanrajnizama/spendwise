import React, { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { apiRequest } from '../api/client';
import { Transaction } from '../types';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDisplayDate } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const currency = user?.currency || '₹';

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await apiRequest<{ success: boolean; transactions: Transaction[] }>(
          `/transactions?search=${encodeURIComponent(query)}&limit=10`
        );
        if (res.success) {
          setResults(res.transactions);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 p-4 bg-slate-950/70 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#0e131d] border border-slate-200 dark:border-white/[0.09] rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-slate-200/80 dark:border-white/[0.06] flex items-center gap-3">
          <Search className="w-4 h-4 text-emerald-500 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by description, category, payment method, or amount..."
            className="w-full bg-transparent text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-white/[0.05] p-2">
          {loading && <p className="p-6 text-center text-xs text-slate-400">Searching ledger...</p>}
          {!loading && query && results.length === 0 && (
            <p className="p-8 text-center text-xs text-slate-400">No matching transactions found.</p>
          )}
          {!query && (
            <div className="p-8 text-center text-xs text-slate-400">
              Type keywords to search across descriptions, categories, payment methods, or amounts
            </div>
          )}

          {results.map((t) => (
            <div
              key={t.id}
              className="p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-white/[0.04] flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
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
                  <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">{t.description}</p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {t.category_name} • {t.payment_method}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span
                  className={`font-bold text-sm font-outfit tabular-nums ${
                    t.type === 'income' ? 'text-emerald-500' : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {t.type === 'income' ? '+' : '-'}
                  {formatCurrency(t.amount, currency)}
                </span>
                <span className="block text-[10px] text-slate-400">{formatDisplayDate(t.date)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
