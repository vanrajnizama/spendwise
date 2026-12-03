import React from 'react';
import { formatCurrency } from '../utils/format';

interface BudgetProgressBarProps {
  percentage: number;
  spent: number;
  limit: number;
  currency?: string;
  categoryName?: string;
  compact?: boolean;
}

export const BudgetProgressBar: React.FC<BudgetProgressBarProps> = ({
  percentage,
  spent,
  limit,
  currency = '₹',
  categoryName,
  compact = false,
}) => {
  let barColor = 'bg-gradient-to-r from-emerald-500 to-teal-400';
  let badgeText = 'On Track';
  let badgeStyle = 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';

  if (percentage >= 100) {
    barColor = 'bg-gradient-to-r from-rose-600 to-rose-400';
    badgeText = 'Overspent';
    badgeStyle = 'bg-rose-500/15 text-rose-500 border-rose-500/30 font-bold';
  } else if (percentage >= 90) {
    barColor = 'bg-gradient-to-r from-orange-500 to-amber-400';
    badgeText = 'Critical';
    badgeStyle = 'bg-orange-500/15 text-orange-500 border-orange-500/25';
  } else if (percentage >= 70) {
    barColor = 'bg-gradient-to-r from-amber-500 to-yellow-400';
    badgeText = 'Warning';
    badgeStyle = 'bg-amber-500/15 text-amber-500 border-amber-500/25';
  }

  const clampedPercentage = Math.min(100, Math.max(0, percentage));

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
        {categoryName ? (
          <span className="text-slate-800 dark:text-slate-200 font-semibold truncate">{categoryName}</span>
        ) : (
          <span className="text-slate-500 dark:text-slate-400 font-medium">Utilization</span>
        )}
        <div className="flex items-center gap-2 shrink-0">
          {!compact && (
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
              <strong className="text-slate-800 dark:text-slate-200">{formatCurrency(spent, currency)}</strong> /{' '}
              {formatCurrency(limit, currency)}
            </span>
          )}
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border tabular-nums ${badgeStyle}`}>
            {badgeText} · {percentage.toFixed(0)}%
          </span>
        </div>
      </div>
      <div className="w-full h-2 bg-slate-100 dark:bg-white/[0.06] rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${clampedPercentage}%` }}
        />
      </div>
    </div>
  );
};
