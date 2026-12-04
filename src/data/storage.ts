import { createSeed } from './seed';
import type { AppState } from './types';

export const STORAGE_KEY = 'secondlook.v1';
export const STORAGE_VERSION = 1;

interface Persisted {
  version: number;
  state: AppState;
}

export interface Loaded {
  state: AppState;
  /** True when saved data existed but could not be used */
  wasReset: boolean;
}

function looksValid(s: unknown): s is AppState {
  if (!s || typeof s !== 'object') return false;
  const o = s as Partial<AppState>;
  return Array.isArray(o.decisions) && Array.isArray(o.audit) && typeof o.user?.name === 'string';
}

export function load(storage: Storage | undefined = globalThis.localStorage): Loaded {
  let raw: string | null;
  try {
    raw = storage?.getItem(STORAGE_KEY) ?? null;
  } catch {
    return { state: createSeed(), wasReset: false };
  }
  if (raw === null) return { state: createSeed(), wasReset: false };
  try {
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    if (parsed.version !== STORAGE_VERSION || !looksValid(parsed.state))
      throw new Error('mismatch');
    return { state: parsed.state, wasReset: false };
  } catch {
    const state = createSeed();
    save(state, storage);
    return { state, wasReset: true };
  }
}

export function save(
  state: AppState,
  storage: Storage | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: STORAGE_VERSION, state } satisfies Persisted),
    );
  } catch {
    // Storage full or blocked: the demo keeps working in memory.
  }
}

export function clear(storage: Storage | undefined = globalThis.localStorage): void {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
