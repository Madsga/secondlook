import { describe, expect, it } from 'vitest';
import { confidenceWithBand, dateLabel, euro, time } from './format';

describe('format', () => {
  it('formats euros with comma thousands', () => {
    expect(euro(3200)).toBe('€3,200');
    expect(euro(96)).toBe('€96');
    expect(euro(1234567)).toBe('€1,234,567');
  });
  it('formats 24-hour times and dates', () => {
    expect(time('2026-12-04T08:05:00')).toBe('08:05');
    expect(dateLabel('2026-12-04T08:05:00', '2026-12-04')).toBe('Today');
    expect(dateLabel('2026-12-03T16:00:00', '2026-12-04')).toBe('3 Dec');
  });
  it('writes confidence with a word', () => {
    expect(confidenceWithBand(54)).toBe('54% Low');
  });
});
