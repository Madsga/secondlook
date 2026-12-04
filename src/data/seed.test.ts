import { describe, expect, it } from 'vitest';
import { classifyRisk } from '../lib/rules';
import { createSeed } from './seed';
import {
  agentDecisionsToday,
  agreement,
  bulkCandidates,
  groupTotals,
  overridesToday,
  todaysAudit,
  totalsOf,
  unreviewed,
  unreviewedCount,
} from './selectors';

describe('seed reconciles with the handover totals', () => {
  const s = createSeed();

  it('has 48 decisions today, split 4 / 6 / 38', () => {
    expect(unreviewedCount(s)).toBe(48);
    expect(groupTotals(s, 'high')).toEqual({ count: 4, amount: 9340 });
    expect(groupTotals(s, 'medium')).toEqual({ count: 6, amount: 3870 });
    expect(groupTotals(s, 'low')).toEqual({ count: 38, amount: 3940 });
  });

  it('splits the low-risk group into 35 ready and 3 held back', () => {
    const { ready, heldBack } = bulkCandidates(s);
    expect(totalsOf(ready)).toEqual({ count: 35, amount: 3610 });
    expect(totalsOf(heldBack)).toEqual({ count: 3, amount: 330 });
    expect(ready.every((d) => d.amount < 200)).toBe(true);
  });

  it('has 61 audit entries today, 48 by the agent', () => {
    expect(todaysAudit(s)).toHaveLength(61);
    expect(agentDecisionsToday(s)).toBe(48);
  });

  it('shows 94% agreement and 1 override', () => {
    expect(agreement(s)).toBe(94);
    expect(overridesToday(s)).toBe(1);
  });

  it('keeps every risk level consistent with the rules', () => {
    for (const d of s.decisions) expect([d.id, classifyRisk(d)]).toEqual([d.id, d.risk]);
  });

  it('orders the high-risk group lowest confidence first', () => {
    expect(unreviewed(s, 'high').map((d) => d.id)).toEqual([
      'd-1045',
      'd-1042',
      'd-1044',
      'd-1043',
    ]);
  });

  it('has unique ids and an audit sorted newest first', () => {
    expect(new Set(s.decisions.map((d) => d.id)).size).toBe(s.decisions.length);
    expect(new Set(s.audit.map((e) => e.id)).size).toBe(s.audit.length);
    const times = s.audit.map((e) => e.at);
    expect([...times].sort().reverse()).toEqual(times);
  });

  it('is deterministic', () => {
    expect(createSeed()).toEqual(createSeed());
  });
});
