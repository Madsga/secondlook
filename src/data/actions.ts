/**
 * Every state change goes through here, so the audit entry cannot be forgotten.
 * Each write action returns the new state with exactly one new audit entry at the top.
 */
import { TODAY } from '../lib/rules';
import type { AppState, AuditEntry, Decision, OverrideOutcome } from './types';
import { bulkCandidates } from './selectors';

export interface ActionResult {
  state: AppState;
  /** Id of the audit entry written, or null when nothing changed */
  auditId: string | null;
}

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}

/**
 * The demo keeps a fixed "today". New actions use the real clock time on that day,
 * but never earlier than the newest entry, so the audit stays newest first.
 */
export function actionTime(state: AppState, clock: Date = new Date()): string {
  const candidate = `${TODAY}T${pad(clock.getHours())}:${pad(clock.getMinutes())}:${pad(clock.getSeconds())}`;
  const newest = state.audit[0]?.at ?? `${TODAY}T09:00:00`;
  if (candidate > newest) return candidate;
  const [h, m, s] = newest.slice(11).split(':').map(Number) as [number, number, number];
  const total = Math.min(h * 3600 + m * 60 + s + 60, 23 * 3600 + 59 * 60 + 59);
  return `${TODAY}T${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
}

function nextAuditId(state: AppState): string {
  const max = state.audit.reduce((m, e) => Math.max(m, Number(e.id.slice(2)) || 0), 0);
  return `a-${String(max + 1).padStart(3, '0')}`;
}

function setStates(decisions: Decision[], ids: string[], next: Decision['state']): Decision[] {
  const set = new Set(ids);
  return decisions.map((d) => (set.has(d.id) ? { ...d, state: next } : d));
}

function write(
  state: AppState,
  entry: Omit<AuditEntry, 'id'>,
  decisions: Decision[],
): ActionResult {
  const id = nextAuditId(state);
  return { state: { ...state, decisions, audit: [{ ...entry, id }, ...state.audit] }, auditId: id };
}

function pendingDecision(state: AppState, id: string): Decision | undefined {
  const d = state.decisions.find((x) => x.id === id);
  return d && d.state === 'pending' ? d : undefined;
}

export function keepDecision(state: AppState, id: string, clock?: Date): ActionResult {
  const d = pendingDecision(state, id);
  if (!d) return { state, auditId: null };
  return write(
    state,
    {
      at: actionTime(state, clock),
      actor: state.user.name,
      actorType: 'person',
      action: 'kept',
      decisionId: d.id,
      decisionTitle: d.title,
      amount: d.amount,
      reason: 'Kept the agent’s decision.',
      decisionIds: [d.id],
    },
    setStates(state.decisions, [d.id], 'kept'),
  );
}

export function overrideDecision(
  state: AppState,
  id: string,
  outcome: OverrideOutcome,
  reason: string,
  clock?: Date,
): ActionResult {
  const d = pendingDecision(state, id);
  if (!d) return { state, auditId: null };
  return write(
    state,
    {
      at: actionTime(state, clock),
      actor: state.user.name,
      actorType: 'person',
      action: 'overridden',
      decisionId: d.id,
      decisionTitle: d.title,
      amount: d.amount,
      outcome,
      reason: reason.trim(),
      decisionIds: [d.id],
    },
    setStates(state.decisions, [d.id], 'overridden'),
  );
}

/** Approves every ready low-risk decision plus the held-back ones the reviewer switched on. */
export function bulkApprove(
  state: AppState,
  includeHeldBackIds: string[],
  clock?: Date,
): ActionResult {
  const { ready, heldBack } = bulkCandidates(state);
  const include = new Set(includeHeldBackIds);
  const included = [...ready, ...heldBack.filter((d) => include.has(d.id))];
  if (included.length === 0) return { state, auditId: null };
  const leftOut = heldBack.length - (included.length - ready.length);
  const optedIn = included.length - ready.length;
  const reason =
    leftOut > 0
      ? `${leftOut} ${leftOut === 1 ? 'exception' : 'exceptions'} held back.`
      : optedIn > 0
        ? `${optedIn} ${optedIn === 1 ? 'exception' : 'exceptions'} included after review.`
        : 'No exceptions held back.';
  return write(
    state,
    {
      at: actionTime(state, clock),
      actor: state.user.name,
      actorType: 'person',
      action: 'bulk_approved',
      decisionTitle: `Rule ${ready[0]?.ruleId ?? heldBack[0]?.ruleId ?? 'R-04'}, reviewed as a group`,
      amount: included.reduce((s, d) => s + d.amount, 0),
      count: included.length,
      heldBackCount: leftOut,
      reason,
      decisionIds: included.map((d) => d.id),
    },
    setStates(
      state.decisions,
      included.map((d) => d.id),
      'bulk_approved',
    ),
  );
}

/** Reverts a human action: the decisions it changed go back to pending and its entry is removed. */
export function undo(state: AppState, auditId: string): ActionResult {
  const entry = state.audit.find((e) => e.id === auditId);
  if (!entry || entry.actorType !== 'person' || !entry.decisionIds) return { state, auditId: null };
  return {
    state: {
      ...state,
      decisions: setStates(state.decisions, entry.decisionIds, 'pending'),
      audit: state.audit.filter((e) => e.id !== auditId),
    },
    auditId,
  };
}
