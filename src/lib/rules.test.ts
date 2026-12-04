import { describe, expect, it } from 'vitest';
import type { Check } from '../data/types';
import { agreementPercent, classifyRisk, confidenceBand, reasonProblem } from './rules';

const ok: Check = { name: 'x', status: 'passed', label: 'Passed' };
const warn: Check = { name: 'x', status: 'warning', label: 'w' };

describe('rules', () => {
  it('classifies risk, first match wins', () => {
    expect(classifyRisk({ confidence: 54, amount: 50, checks: [ok], ruleId: 'R-04' })).toBe('high');
    expect(classifyRisk({ confidence: 90, amount: 1200, checks: [warn], ruleId: 'R-04' })).toBe(
      'high',
    );
    expect(classifyRisk({ confidence: 76, amount: 50, checks: [ok], ruleId: 'R-04' })).toBe(
      'medium',
    );
    expect(classifyRisk({ confidence: 90, amount: 600, checks: [ok], ruleId: 'R-04' })).toBe(
      'medium',
    );
    expect(classifyRisk({ confidence: 90, amount: 100, checks: [warn], ruleId: 'R-04' })).toBe(
      'medium',
    );
    expect(classifyRisk({ confidence: 90, amount: 100, checks: [ok], ruleId: 'R-04' })).toBe('low');
  });

  it('bands confidence', () => {
    expect(confidenceBand(54)).toBe('Low');
    expect(confidenceBand(60)).toBe('Medium');
    expect(confidenceBand(84)).toBe('Medium');
    expect(confidenceBand(85)).toBe('High');
  });

  it('checks reason length after trimming', () => {
    expect(reasonProblem('   short  ')).toBe('short');
    expect(reasonProblem('Long enough')).toBeNull();
    expect(reasonProblem('x'.repeat(140))).toBeNull();
    expect(reasonProblem('x'.repeat(141))).toBe('long');
  });

  it('computes agreement per decision', () => {
    const base = { actor: 'S', actorType: 'person' as const, decisionTitle: 't', amount: 1 };
    expect(agreementPercent([])).toBeNull();
    expect(
      agreementPercent([
        { ...base, id: '1', at: '2026-12-04T10:00:00', action: 'bulk_approved', count: 15 },
        { ...base, id: '2', at: '2026-12-04T10:00:00', action: 'overridden' },
        { ...base, id: '3', at: '2026-12-03T10:00:00', action: 'overridden' },
      ]),
    ).toBe(94);
  });
});
