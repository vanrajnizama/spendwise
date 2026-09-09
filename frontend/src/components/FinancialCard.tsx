import React from 'react';
import { LucideIcon } from 'lucide-react';

interface FinancialCardProps {
  title: string;
  amount: number;
  currency?: string;
  icon: LucideIcon;
  trend?: string;
  subtitle?: string;
  gradient: string;
  iconColor: string;
}

export const FinancialCard: React.FC<FinancialCardProps> = ({
  title,
  amount,
  currency = '₹',
  icon: Icon,
  trend,
  subtitle,
  gradient,
  iconColor,
}) => {
  return (
    <div className={`relative overflow-hidden glass-card glass-card-hover p-5 border flex flex-col justify-between ${gradient}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          {title}
        </span>
        <div className={`p-2.5 rounded-xl ${iconColor} bg-white/50 dark:bg-slate-800/80 shadow-sm`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4">
        <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-outfit">
          {currency}
          {amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
        </div>

        {(trend || subtitle) && (
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            {trend && (
              <span className="font-semibold text-emerald-500 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                {trend}
              </span>
            )}
            {subtitle && <span className="text-slate-400 font-medium">{subtitle}</span>}
          </div>
        )}
      </div>
    </div>
  );
};
