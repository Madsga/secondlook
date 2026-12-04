import { describe, expect, it } from 'vitest';
import { keepDecision } from './actions';
import { createSeed } from './seed';
import { load, save, STORAGE_KEY } from './storage';

describe('storage', () => {
  it('seeds on first load without flagging a reset', () => {
    const r = load(localStorage);
    expect(r.wasReset).toBe(false);
    expect(r.state).toEqual(createSeed());
  });

  it('round-trips saved state', () => {
    const s = keepDecision(createSeed(), 'd-1042').state;
    save(s, localStorage);
    expect(load(localStorage).state).toEqual(s);
  });

  it('resets corrupt or old data and says so', () => {
    localStorage.setItem(STORAGE_KEY, '{not json');
    expect(load(localStorage).wasReset).toBe(true);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 0, state: {} }));
    const r = load(localStorage);
    expect(r.wasReset).toBe(true);
    expect(r.state).toEqual(createSeed());
  });
});
