import React, { useState, useEffect } from 'react';
import { Search, X, Receipt } from 'lucide-react';
import { apiRequest } from '../api/client';
import { Transaction } from '../types';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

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
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden">
        {/* Search Header Input */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by description, category, location, amount (e.g. Starbucks, ₹850, UPI)..."
            className="w-full bg-transparent text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700/50 p-2">
          {loading && <p className="p-6 text-center text-xs text-slate-400">Searching...</p>}
          {!loading && query && results.length === 0 && (
            <p className="p-6 text-center text-xs text-slate-400">No matching transactions found.</p>
          )}
          {!query && (
            <div className="p-8 text-center text-xs text-slate-400">
              Type keywords to search across description, category, payment method or location
            </div>
          )}

          {results.map((t) => (
            <div
              key={t.id}
              className="p-3.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center justify-between transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-slate-900 dark:text-white">{t.description}</p>
                  <p className="text-xs text-slate-400">
                    {t.category_name} • {t.payment_method} {t.location ? `• ${t.location}` : ''}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span
                  className={`font-bold text-sm font-outfit ${
                    t.type === 'income' ? 'text-emerald-500' : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {t.type === 'income' ? '+' : '-'}₹{t.amount.toLocaleString()}
                </span>
                <span className="block text-[10px] text-slate-400">{t.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
