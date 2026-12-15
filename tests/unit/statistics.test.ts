import { describe, expect, it } from 'vitest';
import { calculateStatistics } from '../../src/features/game/engine';

describe('calculateStatistics', () => {
  it('computes totals, win rate buckets, and deduplicates by puzzleId', () => {
    const stats = calculateStatistics(
      [
        {
          puzzleId: 'p-1',
          won: true,
          attemptsUsed: 3,
          completedAt: '2026-12-10T10:00:00Z',
        },
        {
          puzzleId: 'p-1',
          won: true,
          attemptsUsed: 3,
          completedAt: '2026-12-10T10:01:00Z',
        },
        {
          puzzleId: 'p-2',
          won: false,
          attemptsUsed: 6,
          completedAt: '2026-12-11T10:00:00Z',
        },
        {
          puzzleId: 'p-3',
          won: true,
          attemptsUsed: 4,
          completedAt: '2026-12-12T10:00:00Z',
        },
      ],
      { isDaily: false },
    );

    expect(stats.gamesPlayed).toBe(3);
    expect(stats.gamesWon).toBe(2);
    expect(stats.currentStreak).toBe(1);
    expect(stats.maxStreak).toBe(1);
    expect(stats.guessDistribution).toEqual([0, 0, 1, 1, 0, 0]);
  });

  it('breaks daily streak when a UTC calendar day is missed', () => {
    const stats = calculateStatistics(
      [
        {
          puzzleId: '2026-12-10',
          won: true,
          attemptsUsed: 2,
          completedAt: '2026-12-10T12:00:00Z',
        },
        {
          puzzleId: '2026-12-11',
          won: true,
          attemptsUsed: 3,
          completedAt: '2026-12-11T12:00:00Z',
        },
        // 2026-12-12 missed!
        {
          puzzleId: '2026-12-13',
          won: true,
          attemptsUsed: 4,
          completedAt: '2026-12-13T12:00:00Z',
        },
      ],
      { isDaily: true },
    );

    expect(stats.gamesPlayed).toBe(3);
    expect(stats.gamesWon).toBe(3);
    expect(stats.maxStreak).toBe(2);
    expect(stats.currentStreak).toBe(1);
  });

  it('increments daily streak across consecutive UTC days', () => {
    const stats = calculateStatistics(
      [
        {
          puzzleId: '2026-12-13',
          won: true,
          attemptsUsed: 3,
          completedAt: '2026-12-13T08:00:00Z',
        },
        {
          puzzleId: '2026-12-14',
          won: true,
          attemptsUsed: 2,
          completedAt: '2026-12-14T08:00:00Z',
        },
        {
          puzzleId: '2026-12-15',
          won: true,
          attemptsUsed: 5,
          completedAt: '2026-12-15T08:00:00Z',
        },
      ],
      { isDaily: true },
    );

    expect(stats.currentStreak).toBe(3);
    expect(stats.maxStreak).toBe(3);
  });
});
