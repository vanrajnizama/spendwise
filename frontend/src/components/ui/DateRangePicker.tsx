import React from 'react';
import { Calendar } from 'lucide-react';

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onStartChange: (date: string) => void;
  onEndChange: (date: string) => void;
  className?: string;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  startDate,
  endDate,
  onStartChange,
  onEndChange,
  className = '',
}) => {
  return (
    <div className={`flex flex-wrap items-center gap-2 text-xs ${className}`}>
      <span className="inline-flex items-center gap-1.5 text-[#64748B] dark:text-[#8FB4A8] font-medium">
        <Calendar className="w-3.5 h-3.5 text-[#16A878]" />
        Date Range:
      </span>
      <input
        type="date"
        value={startDate}
        onChange={(e) => onStartChange(e.target.value)}
        aria-label="Start date"
        className="px-2.5 py-1.5 rounded-xl bg-[#F6FBF8] dark:bg-[#052E25] border border-[#E5EDE9] dark:border-[#144E40] text-xs text-[#142B36] dark:text-[#ECFDF5] focus:outline-none focus:border-[#16A878]"
      />
      <span className="text-[#64748B]">to</span>
      <input
        type="date"
        value={endDate}
        onChange={(e) => onEndChange(e.target.value)}
        aria-label="End date"
        className="px-2.5 py-1.5 rounded-xl bg-[#F6FBF8] dark:bg-[#052E25] border border-[#E5EDE9] dark:border-[#144E40] text-xs text-[#142B36] dark:text-[#ECFDF5] focus:outline-none focus:border-[#16A878]"
      />
    </div>
  );
};
