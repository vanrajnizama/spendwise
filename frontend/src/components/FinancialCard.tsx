import React from 'react';
import { LucideIcon } from 'lucide-react';
import { formatCurrency } from '../utils/format';

interface FinancialCardProps {
  title: string;
  amount: number;
  currency?: string;
  icon: LucideIcon;
  trend?: string;
  trendPositive?: boolean;
  subtitle?: string;
  accentColor?: 'emerald' | 'blue' | 'rose' | 'violet' | 'amber';
  progress?: number;
}

const ACCENT_MAP = {
  emerald: {
    iconBg: 'bg-emerald-500/10 text-emerald-500 ring-1 ring-emerald-500/20',
    pill: 'bg-emerald-500/10 text-emerald-500',
    bar: 'bg-emerald-500',
  },
  blue: {
    iconBg: 'bg-sky-500/10 text-sky-500 ring-1 ring-sky-500/20',
    pill: 'bg-sky-500/10 text-sky-500',
    bar: 'bg-sky-500',
  },
  rose: {
    iconBg: 'bg-rose-500/10 text-rose-500 ring-1 ring-rose-500/20',
    pill: 'bg-rose-500/10 text-rose-500',
    bar: 'bg-rose-500',
  },
  violet: {
    iconBg: 'bg-violet-500/10 text-violet-500 ring-1 ring-violet-500/20',
    pill: 'bg-violet-500/10 text-violet-500',
    bar: 'bg-violet-500',
  },
  amber: {
    iconBg: 'bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/20',
    pill: 'bg-amber-500/10 text-amber-500',
    bar: 'bg-amber-500',
  },
};

export const FinancialCard: React.FC<FinancialCardProps> = ({
  title,
  amount,
  currency = '₹',
  icon: Icon,
  trend,
  trendPositive = true,
  subtitle,
  accentColor = 'emerald',
  progress,
}) => {
  const accent = ACCENT_MAP[accentColor];

  return (
    <div className="bento-card bento-card-hover p-5 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {title}
          </span>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight font-outfit tabular-nums">
            {formatCurrency(amount, currency)}
          </div>
        </div>
        <div className={`p-2.5 rounded-xl shrink-0 ${accent.iconBg}`}>
          <Icon className="w-[18px] h-[18px]" />
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {progress !== undefined && (
          <div className="w-full h-1.5 bg-slate-100 dark:bg-white/[0.06] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${accent.bar}`}
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        )}

        {(trend || subtitle) && (
          <div className="flex items-center gap-2 text-[11px]">
            {trend && (
              <span
                className={`font-bold px-2 py-0.5 rounded-md ${
                  trendPositive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                }`}
              >
                {trend}
              </span>
            )}
            {subtitle && <span className="text-slate-400 truncate">{subtitle}</span>}
          </div>
        )}
      </div>
    </div>
  );
};
