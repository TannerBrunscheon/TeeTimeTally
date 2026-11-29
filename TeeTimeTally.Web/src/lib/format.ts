const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatDate(
  isoString: string | null | undefined,
  options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' },
  fallback = 'N/A',
): string {
  if (!isoString) return fallback;
  const date = new Date(isoString);
  return Number.isNaN(date.getTime()) ? fallback : date.toLocaleDateString(undefined, options);
}

export function formatCurrency(value: number | null | undefined, fallback = '—'): string {
  if (value === null || value === undefined || Number.isNaN(value)) return fallback;
  return currencyFormatter.format(value);
}

export function formatNumber(value: number | null | undefined, digits = 2, fallback = '—'): string {
  if (value === null || value === undefined || Number.isNaN(value)) return fallback;
  return value.toFixed(digits);
}
