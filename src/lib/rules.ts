/**
 * Every business rule in one place. Screens never recompute these.
 * The thresholds are placeholders written to make the seed data coherent.
 */
import type { AuditEntry, Decision, Risk } from '../data/types';

export const TODAY = '2026-12-04';
export const AGENT_NAME = 'Returns agent v3';
export const LOW_RISK_RULE = 'R-04';

export const HIGH_CONFIDENCE_BELOW = 70;
export const HIGH_AMOUNT_FROM = 1000;
export const MEDIUM_CONFIDENCE_BELOW = 85;
export const MEDIUM_AMOUNT_FROM = 500;
export const LOW_AMOUNT_BELOW = 200;

export const REASON_MIN = 10;
export const REASON_MAX = 140;

/** Risk level, first match wins. */
export function classifyRisk(
  d: Pick<Decision, 'confidence' | 'amount' | 'checks' | 'ruleId'>,
): Risk {
  const anyNotPassed = d.checks.some((c) => c.status !== 'passed');
  const anyWarning = d.checks.some((c) => c.status === 'warning');
  if (d.confidence < HIGH_CONFIDENCE_BELOW) return 'high';
  if (d.amount >= HIGH_AMOUNT_FROM && anyNotPassed) return 'high';
  if (d.confidence < MEDIUM_CONFIDENCE_BELOW) return 'medium';
  if (d.amount >= MEDIUM_AMOUNT_FROM || anyWarning) return 'medium';
  if (d.amount < LOW_AMOUNT_BELOW && !anyNotPassed && d.ruleId === LOW_RISK_RULE) return 'low';
  return 'medium';
}

export type ConfidenceBand = 'Low' | 'Medium' | 'High';

/** Below 60 Low, 60 to 84 Medium, 85 and above High. */
export function confidenceBand(confidence: number): ConfidenceBand {
  if (confidence < 60) return 'Low';
  if (confidence < 85) return 'Medium';
  return 'High';
}

/** Order within a group: lowest confidence first, then highest amount. */
export function compareInGroup(a: Decision, b: Decision): number {
  if (a.confidence !== b.confidence) return a.confidence - b.confidence;
  return b.amount - a.amount;
}

/** A low-risk decision joins a bulk approval only when it is not held back, or when the reviewer opts it in. */
export function isBulkException(d: Decision): boolean {
  return d.risk === 'low' && d.heldBack === true;
}

export type ReasonProblem = 'short' | 'long' | null;

export function reasonProblem(reason: string): ReasonProblem {
  const n = reason.trim().length;
  if (n < REASON_MIN) return 'short';
  if (n > REASON_MAX) return 'long';
  return null;
}

/**
 * "Agreed with agent" = (kept + bulk approved) / all reviewed decisions today, as a whole percent.
 * Counted per decision, so a bulk entry of 35 counts as 35.
 */
export function agreementPercent(audit: AuditEntry[], today = TODAY): number | null {
  let agreed = 0;
  let reviewed = 0;
  for (const e of audit) {
    if (!e.at.startsWith(today)) continue;
    if (e.action === 'kept') {
      agreed += 1;
      reviewed += 1;
    } else if (e.action === 'bulk_approved') {
      const n = e.count ?? 0;
      agreed += n;
      reviewed += n;
    } else if (e.action === 'overridden') {
      reviewed += 1;
    }
  }
  if (reviewed === 0) return null;
  return Math.round((agreed / reviewed) * 100);
}
