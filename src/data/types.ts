export type Risk = 'high' | 'medium' | 'low';
export type ReviewState = 'pending' | 'kept' | 'overridden' | 'bulk_approved';
export type CheckStatus = 'passed' | 'warning' | 'unclear';
export type OverrideOutcome = 'reject' | 'partial_refund' | 'request_photo';
export type ActorType = 'person' | 'agent';
export type ExceptionKind = 'amount' | 'photo' | 'repeat';

export interface Check {
  /** "Photo shows the claimed damage" */
  name: string;
  status: CheckStatus;
  /** Pill text, e.g. "Unclear", "1 earlier return" */
  label: string;
}

export interface Decision {
  /** "d-1042" */
  id: string;
  /** "Return approved: Nordic Fleet Supply" */
  title: string;
  customer: string;
  orderNo: string;
  /** EUR, whole euros */
  amount: number;
  risk: Risk;
  /** 0-100 */
  confidence: number;
  /** Plain-language reason shown on the queue and the detail page */
  reason: string;
  /** What the agent did anyway */
  agentAction: string;
  /** "R-04" */
  ruleId: string;
  /** "Returns agent v3" */
  agent: string;
  /** ISO local time, e.g. 2026-12-04T08:52:00 */
  decidedAt: string;
  checks: Check[];
  state: ReviewState;
  /** Low risk, excluded from bulk approval by default */
  heldBack?: boolean;
  /** Why a held-back decision looks different from its group */
  exception?: { kind: ExceptionKind; text: string };
  /** Placeholder is shown when absent */
  photoUrl?: string;
  /** Photo status shown on the detail page */
  photoStatus: CheckStatus;
}

export type AuditAction = 'decided' | 'kept' | 'overridden' | 'bulk_approved';

export interface AuditEntry {
  id: string;
  /** ISO local time */
  at: string;
  /** "Sara Lund" or "Returns agent v3" */
  actor: string;
  actorType: ActorType;
  action: AuditAction;
  /** Absent for group entries */
  decisionId?: string;
  /** Decision title, or "Rule R-04, reviewed as a group" for group entries */
  decisionTitle: string;
  amount: number;
  outcome?: OverrideOutcome;
  /** Required when action is 'overridden' */
  reason?: string;
  /** For bulk entries: number of decisions approved */
  count?: number;
  /** For bulk entries: number of exceptions held back */
  heldBackCount?: number;
  /** Every decision this entry changed, so it can be undone */
  decisionIds?: string[];
}

export interface User {
  name: string;
  team: string;
  initials: string;
}

export interface AppState {
  decisions: Decision[];
  /** Newest first */
  audit: AuditEntry[];
  user: User;
}
