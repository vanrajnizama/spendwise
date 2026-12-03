export function formatCurrency(amount: number, currency: string = '₹'): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const locale = currency === '₹' ? 'en-IN' : 'en-US';
  const sign = safeAmount < 0 ? '-' : '';
  const abs = Math.abs(safeAmount);
  return `${sign}${currency}${abs.toLocaleString(locale, {
    minimumFractionDigits: abs % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatCompactCurrency(amount: number, currency: string = '₹'): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safeAmount);
  const sign = safeAmount < 0 ? '-' : '';

  if (abs >= 1000000) {
    return `${sign}${currency}${(abs / 1000000).toFixed(1)}M`;
  }
  if (abs >= 1000) {
    return `${sign}${currency}${(abs / 1000).toFixed(1)}k`;
  }
  return `${sign}${currency}${abs.toFixed(0)}`;
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '—';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function formatMonthLabel(monthStr: string): string {
  if (!monthStr || !monthStr.includes('-')) return monthStr;
  const [year, month] = monthStr.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  if (Number.isNaN(date.getTime())) return monthStr;
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}
