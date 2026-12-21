import { buildDailySeries, rangeForDays, seriesTotal } from '../series';

describe('rangeForDays', () => {
  it('starts at local midnight days-1 days ago and ends now', () => {
    const now = new Date(2026, 11, 21, 15, 30);
    const range = rangeForDays(7, now);
    expect(range.to).toBe(now);
    expect(range.from).toEqual(new Date(2026, 11, 15, 0, 0, 0, 0));
    expect([range.fromKey, range.toKey]).toEqual(['2026-12-15', '2026-12-21']);
  });

  it('gives exactly one series point per day in the range', () => {
    for (const days of [7, 30, 90] as const) {
      const range = rangeForDays(days, new Date(2026, 11, 21, 1, 0));
      expect(buildDailySeries([], range.from, range.to)).toHaveLength(days);
    }
  });
});

describe('buildDailySeries', () => {
  const from = new Date(2026, 11, 15);
  const to = new Date(2026, 11, 21, 12, 0);

  it('fills missing days with zero and keeps server counts', () => {
    const series = buildDailySeries(
      [
        { date: '2026-12-16T00:00:00.000Z', count: 3 },
        { date: '2026-12-21T00:00:00.000Z', count: 5 },
      ],
      from,
      to,
    );
    expect(series).toHaveLength(7);
    expect(series.map((p) => p.count)).toEqual([0, 3, 0, 0, 0, 0, 5]);
    expect(series[0].key).toBe('2026-12-15');
    expect(seriesTotal(series)).toBe(8);
  });

  it('returns all zeros when nothing was learned', () => {
    expect(seriesTotal(buildDailySeries([], from, to))).toBe(0);
  });
});
