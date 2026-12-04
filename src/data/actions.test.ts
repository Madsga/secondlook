import { describe, expect, it } from 'vitest';
import { actionTime, bulkApprove, keepDecision, overrideDecision, undo } from './actions';
import { createSeed } from './seed';
import {
  agreement,
  bulkCandidates,
  decisionById,
  groupTotals,
  overridesToday,
  reviewOf,
  todaysAudit,
  unreviewed,
  unreviewedCount,
} from './selectors';

const clock = new Date(2026, 11, 4, 10, 42, 0);

describe('keepDecision', () => {
  it('marks the decision kept, writes one entry and updates counts', () => {
    const s0 = createSeed();
    const { state, auditId } = keepDecision(s0, 'd-1042', clock);
    expect(auditId).toBe('a-062');
    expect(decisionById(state, 'd-1042')?.state).toBe('kept');
    expect(state.audit).toHaveLength(s0.audit.length + 1);
    expect(state.audit[0]).toMatchObject({
      action: 'kept',
      decisionId: 'd-1042',
      actor: 'Sara Lund',
      at: '2026-12-04T10:42:00',
    });
    expect(unreviewed(state, 'high')).toHaveLength(3);
    expect(groupTotals(state, 'high')).toEqual({ count: 3, amount: 9340 - 3200 });
    expect(unreviewedCount(state)).toBe(47);
    expect(reviewOf(state, 'd-1042')?.id).toBe('a-062');
  });

  it('does nothing for a reviewed or unknown decision', () => {
    const s1 = keepDecision(createSeed(), 'd-1042', clock).state;
    expect(keepDecision(s1, 'd-1042', clock).auditId).toBeNull();
    expect(keepDecision(s1, 'nope', clock).auditId).toBeNull();
  });
});

describe('overrideDecision', () => {
  it('stores outcome and reason and counts as an override', () => {
    const { state } = overrideDecision(
      createSeed(),
      'd-1042',
      'reject',
      '  Photo shows packaging damage only.  ',
      clock,
    );
    expect(decisionById(state, 'd-1042')?.state).toBe('overridden');
    expect(state.audit[0]).toMatchObject({
      action: 'overridden',
      outcome: 'reject',
      reason: 'Photo shows packaging damage only.',
    });
    expect(overridesToday(state)).toBe(2);
    // 16 agreed of 18 reviewed
    expect(agreement(state)).toBe(89);
  });
});

describe('bulkApprove', () => {
  it('approves the 35 ready decisions and holds back the 3 exceptions', () => {
    const { state, auditId } = bulkApprove(createSeed(), [], clock);
    const entry = state.audit.find((e) => e.id === auditId)!;
    expect(entry).toMatchObject({
      action: 'bulk_approved',
      count: 35,
      amount: 3610,
      heldBackCount: 3,
      reason: '3 exceptions held back.',
    });
    expect(todaysAudit(state)).toHaveLength(62);
    const { ready, heldBack } = bulkCandidates(state);
    expect(ready).toHaveLength(0);
    expect(heldBack).toHaveLength(3);
    // 16 + 35 agreed of 17 + 35 reviewed
    expect(agreement(state)).toBe(98);
  });

  it('includes exceptions the reviewer switched on', () => {
    const s0 = createSeed();
    const one = bulkCandidates(s0).heldBack[0]!;
    const { state, auditId } = bulkApprove(s0, [one.id], clock);
    const entry = state.audit.find((e) => e.id === auditId)!;
    expect(entry.count).toBe(36);
    expect(entry.amount).toBe(3610 + one.amount);
    expect(entry.heldBackCount).toBe(2);
    expect(decisionById(state, one.id)?.state).toBe('bulk_approved');
  });
});

describe('undo', () => {
  it('reverts the decision and removes the entry', () => {
    const s0 = createSeed();
    const { state: s1, auditId } = keepDecision(s0, 'd-1042', clock);
    const s2 = undo(s1, auditId!).state;
    expect(s2).toEqual(s0);
  });

  it('reverts a whole bulk approval', () => {
    const s0 = createSeed();
    const { state: s1, auditId } = bulkApprove(s0, [], clock);
    expect(undo(s1, auditId!).state).toEqual(s0);
  });

  it('never undoes agent entries', () => {
    const s0 = createSeed();
    const agentEntry = s0.audit.find((e) => e.actorType === 'agent')!;
    expect(undo(s0, agentEntry.id).auditId).toBeNull();
  });
});

describe('actionTime', () => {
  it('uses the clock time on the fixed day', () => {
    expect(actionTime(createSeed(), clock)).toBe('2026-12-04T10:42:00');
  });
  it('never goes back in time before the newest entry', () => {
    const early = new Date(2026, 11, 4, 6, 0, 0);
    const s0 = createSeed();
    expect(actionTime(s0, early) > s0.audit[0]!.at).toBe(true);
  });
});
