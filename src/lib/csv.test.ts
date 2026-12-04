import { describe, expect, it } from 'vitest';
import { createSeed } from '../data/seed';
import { filteredAudit } from '../data/selectors';
import { auditToCsv, CSV_COLUMNS } from './csv';

describe('auditToCsv', () => {
  it('writes the nine columns and one row per entry', () => {
    const entries = filteredAudit(createSeed(), 'people');
    const lines = auditToCsv(entries).trim().split('\r\n');
    expect(lines[0]).toBe(
      'time,actor,actor type,action,decision id,decision title,amount,outcome,reason',
    );
    expect(CSV_COLUMNS).toHaveLength(9);
    expect(lines).toHaveLength(entries.length + 1);
    expect(lines.slice(1).every((l) => l.includes(',person,'))).toBe(true);
  });

  it('quotes commas and neutralises formulas', () => {
    const csv = auditToCsv([
      {
        id: 'a-1',
        at: '2026-12-04T10:00:00',
        actor: 'Sara Lund',
        actorType: 'person',
        action: 'overridden',
        decisionId: 'd-1',
        decisionTitle: 'Return approved: A, B',
        amount: 10,
        outcome: 'reject',
        reason: '=HYPERLINK("x")',
      },
    ]);
    expect(csv).toContain('"Return approved: A, B"');
    expect(csv).toContain('Reject the return');
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
  });
});
