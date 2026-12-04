import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import * as act from './actions';
import { reducer } from './reducer';
import { createSeed } from './seed';
import { clear, load, save } from './storage';
import type { AppState, OverrideOutcome } from './types';

export interface Actions {
  /** Each returns the id of the audit entry written, or null if nothing changed. */
  keepDecision(id: string): string | null;
  overrideDecision(id: string, outcome: OverrideOutcome, reason: string): string | null;
  bulkApprove(includeHeldBackIds: string[]): string | null;
  undo(auditId: string): void;
  resetDemo(): void;
}

interface Ctx {
  state: AppState;
  actions: Actions;
  /** Audit entries written this session that the audit page has not shown yet */
  freshEntryIds: string[];
  markEntriesSeen(ids: string[]): void;
  /** True once, when saved data could not be read and was reset to the seed */
  storageWasReset: boolean;
}

const AppContext = createContext<Ctx | null>(null);

export function AppStateProvider({
  children,
  initialState,
}: {
  children: ReactNode;
  initialState?: AppState;
}) {
  const [boot] = useState(() => (initialState ? { state: initialState, wasReset: false } : load()));
  const [state, dispatch] = useReducer(reducer, boot.state);
  const stateRef = useRef(state);
  stateRef.current = state;
  const [freshEntryIds, setFresh] = useState<string[]>([]);

  useEffect(() => {
    save(state);
  }, [state]);

  const apply = useCallback((result: act.ActionResult) => {
    if (result.auditId === null) return null;
    stateRef.current = result.state;
    dispatch({ type: 'replace', state: result.state });
    return result.auditId;
  }, []);

  const actions = useMemo<Actions>(
    () => ({
      keepDecision(id) {
        const auditId = apply(act.keepDecision(stateRef.current, id));
        if (auditId) setFresh((f) => [auditId, ...f]);
        return auditId;
      },
      overrideDecision(id, outcome, reason) {
        const auditId = apply(act.overrideDecision(stateRef.current, id, outcome, reason));
        if (auditId) setFresh((f) => [auditId, ...f]);
        return auditId;
      },
      bulkApprove(includeHeldBackIds) {
        const auditId = apply(act.bulkApprove(stateRef.current, includeHeldBackIds));
        if (auditId) setFresh((f) => [auditId, ...f]);
        return auditId;
      },
      undo(auditId) {
        apply(act.undo(stateRef.current, auditId));
        setFresh((f) => f.filter((x) => x !== auditId));
      },
      resetDemo() {
        clear();
        const seed = createSeed();
        stateRef.current = seed;
        dispatch({ type: 'replace', state: seed });
        setFresh([]);
      },
    }),
    [apply],
  );

  const markEntriesSeen = useCallback((ids: string[]) => {
    setFresh((f) => f.filter((x) => !ids.includes(x)));
  }, []);

  const value = useMemo<Ctx>(
    () => ({ state, actions, freshEntryIds, markEntriesSeen, storageWasReset: boot.wasReset }),
    [state, actions, freshEntryIds, markEntriesSeen, boot.wasReset],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

function useCtx(): Ctx {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}

export function useAppState(): AppState {
  return useCtx().state;
}

export function useActions(): Actions {
  return useCtx().actions;
}

export function useFreshEntries(): { ids: string[]; markSeen: (ids: string[]) => void } {
  const { freshEntryIds, markEntriesSeen } = useCtx();
  return { ids: freshEntryIds, markSeen: markEntriesSeen };
}

export function useStorageWasReset(): boolean {
  return useCtx().storageWasReset;
}
