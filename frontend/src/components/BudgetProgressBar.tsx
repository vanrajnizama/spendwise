import React from 'react';

interface BudgetProgressBarProps {
  percentage: number;
  spent: number;
  limit: number;
  currency?: string;
  categoryName?: string;
  categoryIcon?: string;
  categoryColor?: string;
}

export const BudgetProgressBar: React.FC<BudgetProgressBarProps> = ({
  percentage,
  spent,
  limit,
  currency = '₹',
  categoryName,
}) => {
  let barColor = 'bg-emerald-500';
  let badgeText = 'Normal';
  let badgeStyle = 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';

  if (percentage >= 100) {
    barColor = 'bg-rose-600 animate-pulse';
    badgeText = 'Overspent';
    badgeStyle = 'bg-rose-500/10 text-rose-500 border-rose-500/20 font-bold';
  } else if (percentage >= 90) {
    barColor = 'bg-orange-500';
    badgeText = 'Critical';
    badgeStyle = 'bg-orange-500/10 text-orange-500 border-orange-500/20';
  } else if (percentage >= 70) {
    barColor = 'bg-amber-500';
    badgeText = 'Warning';
    badgeStyle = 'bg-amber-500/10 text-amber-500 border-amber-500/20';
  }

  const clampedPercentage = Math.min(100, Math.max(0, percentage));

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
        <span className="text-slate-700 dark:text-slate-300 font-semibold">{categoryName}</span>
        <div className="flex items-center gap-2">
          <span className="text-slate-500 dark:text-slate-400">
            {currency}{spent.toLocaleString()} / {currency}{limit.toLocaleString()}
          </span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] border ${badgeStyle}`}>
            {badgeText} ({percentage.toFixed(0)}%)
          </span>
        </div>
      </div>
      <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${clampedPercentage}%` }}
        />
      </div>
    </div>
  );
};
