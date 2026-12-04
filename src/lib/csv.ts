import type { AuditEntry, OverrideOutcome } from '../data/types';
import { time } from './format';

export const CSV_COLUMNS = [
  'time',
  'actor',
  'actor type',
  'action',
  'decision id',
  'decision title',
  'amount',
  'outcome',
  'reason',
] as const;

const OUTCOME_TEXT: Record<OverrideOutcome, string> = {
  reject: 'Reject the return',
  partial_refund: 'Approve with a partial refund',
  request_photo: 'Ask the customer for a new photo',
};

function cell(value: string | number | undefined): string {
  const s = value === undefined ? '' : String(value);
  // Quote everything that could break the row; neutralise spreadsheet formulas.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n\r]/.test(safe) || safe !== s ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function auditToCsv(entries: AuditEntry[]): string {
  const rows = entries.map((e) =>
    [
      time(e.at),
      e.actor,
      e.actorType,
      e.action,
      e.decisionId ?? (e.decisionIds ? e.decisionIds.join(' ') : ''),
      e.decisionTitle,
      e.amount,
      e.outcome ? OUTCOME_TEXT[e.outcome] : '',
      e.reason ?? '',
    ]
      .map(cell)
      .join(','),
  );
  return [CSV_COLUMNS.join(','), ...rows].join('\r\n') + '\r\n';
}

export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
