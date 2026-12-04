import { confidenceBand } from './rules';

/** €3,200. Money is whole euros. */
export function euro(amount: number): string {
  const sign = amount < 0 ? '−' : '';
  const digits = Math.round(Math.abs(amount)).toString();
  return `${sign}€${digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

/** 24-hour time from an ISO local timestamp: 08:52 */
export function time(iso: string): string {
  return iso.slice(11, 16);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Today" or "4 Dec" */
export function dateLabel(iso: string, today: string): string {
  const day = iso.slice(0, 10);
  if (day === today) return 'Today';
  const month = MONTHS[Number(day.slice(5, 7)) - 1] ?? '';
  return `${Number(day.slice(8, 10))} ${month}`;
}

export function percent(value: number): string {
  return `${Math.round(value)}%`;
}

/** "54% Low" */
export function confidenceWithBand(confidence: number): string {
  return `${percent(confidence)} ${confidenceBand(confidence)}`;
}

export function plural(n: number, one: string, many: string): string {
  return n === 1 ? one : many;
}
