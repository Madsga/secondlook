import { bulkApprove, keepDecision, overrideDecision, undo } from './actions';
import { createSeed } from './seed';
import type { AppState, OverrideOutcome } from './types';

export type Action =
  | { type: 'keep'; id: string; clock?: Date }
  | { type: 'override'; id: string; outcome: OverrideOutcome; reason: string; clock?: Date }
  | { type: 'bulkApprove'; includeHeldBackIds: string[]; clock?: Date }
  | { type: 'undo'; auditId: string }
  | { type: 'reset' }
  | { type: 'replace'; state: AppState };

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'keep':
      return keepDecision(state, action.id, action.clock).state;
    case 'override':
      return overrideDecision(state, action.id, action.outcome, action.reason, action.clock).state;
    case 'bulkApprove':
      return bulkApprove(state, action.includeHeldBackIds, action.clock).state;
    case 'undo':
      return undo(state, action.auditId).state;
    case 'reset':
      return createSeed();
    case 'replace':
      return action.state;
  }
}
