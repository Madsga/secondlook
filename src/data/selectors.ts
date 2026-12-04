/** Pure selectors. Every number on screen is derived here from the decision list and the audit log. */
import { agreementPercent, compareInGroup, isBulkException, TODAY } from '../lib/rules';
import type { AppState, AuditEntry, Decision, Risk } from './types';

export function decisionById(state: AppState, id: string): Decision | undefined {
  return state.decisions.find((d) => d.id === id);
}

export function unreviewed(state: AppState, risk: Risk): Decision[] {
  return state.decisions
    .filter((d) => d.state === 'pending' && d.risk === risk)
    .sort(compareInGroup);
}

export function unreviewedCount(state: AppState): number {
  return state.decisions.filter((d) => d.state === 'pending').length;
}

export interface Totals {
  count: number;
  amount: number;
}

export function totalsOf(decisions: Decision[]): Totals {
  return { count: decisions.length, amount: decisions.reduce((s, d) => s + d.amount, 0) };
}

export function groupTotals(state: AppState, risk: Risk): Totals {
  return totalsOf(unreviewed(state, risk));
}

export function bulkCandidates(state: AppState): { ready: Decision[]; heldBack: Decision[] } {
  const low = unreviewed(state, 'low');
  return {
    ready: low.filter((d) => !isBulkException(d)),
    heldBack: low.filter((d) => isBulkException(d)),
  };
}

export function todaysAudit(state: AppState): AuditEntry[] {
  return state.audit.filter((e) => e.at.startsWith(TODAY));
}

/** Whole percent of reviewed decisions today where the reviewer agreed with the agent. */
export function agreement(state: AppState): number | null {
  return agreementPercent(state.audit);
}

export function overridesToday(state: AppState): number {
  return todaysAudit(state).filter((e) => e.action === 'overridden').length;
}

/** Agent decisions made today, for the hero copy ("made 48 decisions since 08:00"). */
export function agentDecisionsToday(state: AppState): number {
  return todaysAudit(state).filter((e) => e.action === 'decided').length;
}

export type AuditFilter = 'everyone' | 'people' | 'agent';

export function filteredAudit(state: AppState, filter: AuditFilter): AuditEntry[] {
  const today = todaysAudit(state);
  if (filter === 'people') return today.filter((e) => e.actorType === 'person');
  if (filter === 'agent') return today.filter((e) => e.actorType === 'agent');
  return today;
}

/** The human action that reviewed a decision, for the read-only detail view. */
export function reviewOf(state: AppState, decisionId: string): AuditEntry | undefined {
  return state.audit.find(
    (e) =>
      e.actorType === 'person' &&
      (e.decisionIds?.includes(decisionId) ?? e.decisionId === decisionId),
  );
}
