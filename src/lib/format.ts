export function formatCurrency(value: number | string, currency: string = 'INR', locale: string = 'en-IN'): string {
  const num = typeof value === 'number' ? value : Number(value ?? 0);
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(num);
  } catch {
    return `₹${num.toFixed(2)}`;
  }
}

export function formatDate(dateInput: string | number | Date, locale: string = 'en-IN', opts?: Intl.DateTimeFormatOptions): string {
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return '';
  const defaults: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };
  return new Intl.DateTimeFormat(locale, { ...defaults, ...(opts || {}) }).format(d);
}
