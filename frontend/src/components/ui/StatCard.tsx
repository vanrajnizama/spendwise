import React from 'react';
import { LucideIcon } from 'lucide-react';
import { formatCurrency } from '../../utils/format';

interface StatCardProps {
  title: string;
  value: string | number;
  isCurrency?: boolean;
  currency?: string;
  icon: LucideIcon;
  trend?: string;
  trendType?: 'positive' | 'negative' | 'neutral' | 'warning';
  subtitle?: string;
  tone?: 'emerald' | 'expense' | 'warning' | 'navy';
  progress?: number;
}

const TONE_MAP = {
  emerald: {
    iconWrap: 'bg-[#E8F7F1] dark:bg-[#16A878]/15 text-[#16A878] border border-[#16A878]/20',
    bar: 'bg-[#16A878]',
  },
  expense: {
    iconWrap: 'bg-[#FEECEB] dark:bg-[#EF6461]/15 text-[#EF6461] border border-[#EF6461]/20',
    bar: 'bg-[#EF6461]',
  },
  warning: {
    iconWrap: 'bg-[#FEF6E6] dark:bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/20',
    bar: 'bg-[#F59E0B]',
  },
  navy: {
    iconWrap: 'bg-[#EEF3F6] dark:bg-[#124E3F] text-[#142B36] dark:text-[#6EE7B7] border border-[#E5EDE9] dark:border-[#1E6654]',
    bar: 'bg-[#064E3B] dark:bg-[#16A878]',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  isCurrency = true,
  currency = '₹',
  icon: Icon,
  trend,
  trendType = 'positive',
  subtitle,
  tone = 'emerald',
  progress,
}) => {
  const styles = TONE_MAP[tone];
  const displayValue =
    typeof value === 'number' && isCurrency ? formatCurrency(value, currency) : value;

  const trendClass =
    trendType === 'positive'
      ? 'bg-[#E8F7F1] dark:bg-[#16A878]/15 text-[#16A878]'
      : trendType === 'negative'
      ? 'bg-[#FEECEB] dark:bg-[#EF6461]/15 text-[#EF6461]'
      : trendType === 'warning'
      ? 'bg-[#FEF6E6] dark:bg-[#F59E0B]/15 text-[#F59E0B]'
      : 'bg-[#F1F5F9] dark:bg-[#0D4437] text-[#64748B] dark:text-[#9FC2B6]';

  return (
    <div className="bento-card bento-card-hover p-5 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8FB4A8]">
            {title}
          </span>
          <div className="mt-2 text-2xl font-extrabold text-[#142B36] dark:text-[#ECFDF5] tracking-tight tabular-nums truncate">
            {displayValue}
          </div>
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${styles.iconWrap}`}>
          <Icon className="w-[18px] h-[18px]" />
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {progress !== undefined && (
          <div className="w-full h-1.5 bg-[#EDF4F0] dark:bg-[#052E25] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${styles.bar}`}
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        )}

        {(trend || subtitle) && (
          <div className="flex items-center gap-2 text-[11px] min-w-0">
            {trend && (
              <span className={`px-2 py-0.5 rounded-md font-bold shrink-0 tabular-nums ${trendClass}`}>
                {trend}
              </span>
            )}
            {subtitle && (
              <span className="text-[#64748B] dark:text-[#8FB4A8] truncate">{subtitle}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
