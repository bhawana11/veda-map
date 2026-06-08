import { describe, it, expect } from 'vitest';
import { formatMonthLabel, stacItemDate } from './dateUtils';

describe('formatMonthLabel', () => {
  it('formats a UTC ISO string as short-month + year', () => {
    expect(formatMonthLabel('2022-06-01T00:00:00Z')).toBe('Jun 2022');
  });

  it('formats January correctly (boundary month)', () => {
    expect(formatMonthLabel('2005-01-01T00:00:00Z')).toBe('Jan 2005');
  });

  it('formats December correctly (year-end boundary)', () => {
    expect(formatMonthLabel('2019-12-01T00:00:00Z')).toBe('Dec 2019');
  });

  it('does not shift the month due to local timezone offset', () => {
    // "2022-06-01T00:00:00Z" is midnight UTC. Without timeZone:'UTC', a UTC−N
    // browser would parse this as May 31 local time → "May 2022". This test
    // ensures the UTC guard is in place.
    expect(formatMonthLabel('2022-06-01T00:00:00Z')).toBe('Jun 2022');
  });

  it('returns the raw string for an unparseable input', () => {
    expect(formatMonthLabel('not-a-date')).toBe('not-a-date');
  });
});

describe('stacItemDate', () => {
  it('prefers start_datetime over datetime', () => {
    expect(
      stacItemDate({ datetime: null, start_datetime: '2022-06-01T00:00:00Z' }),
    ).toBe('2022-06-01T00:00:00Z');
  });

  it('falls back to datetime when start_datetime is absent', () => {
    expect(stacItemDate({ datetime: '2022-06-15T00:00:00Z' })).toBe(
      '2022-06-15T00:00:00Z',
    );
  });

  it('returns null when both are null/absent', () => {
    expect(stacItemDate({ datetime: null })).toBeNull();
  });
});
