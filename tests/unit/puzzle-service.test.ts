import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  loadOrCreateDailySession,
  loadOrCreatePracticeSession,
  saveDailySession,
  startNewPracticeSession,
} from '../../src/services/puzzle.service';
import {
  loadAllStatistics,
  recordCompletedGame,
} from '../../src/services/statistics.service';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('puzzle.service & statistics.service', () => {
  const originalWindow = globalThis.window;

  beforeEach(() => {
    (globalThis as unknown as { window: { localStorage: Storage } }).window = {
      localStorage: createMemoryStorage(),
    };
  });

  afterEach(() => {
    (globalThis as unknown as { window: typeof originalWindow }).window =
      originalWindow;
  });

  it('restores daily progress for the same UTC day and transitions on a new UTC day', () => {
    const day1 = new Date('2026-12-15T10:00:00Z');
    const session1 = loadOrCreateDailySession(day1);
    const updated = {
      ...session1,
      guesses: [
        {
          word: 'CRANE',
          statuses: ['absent', 'absent', 'absent', 'absent', 'absent'] as const,
        },
      ].map((g) => ({ word: g.word, statuses: [...g.statuses] })),
    };
    saveDailySession(updated);

    const restored = loadOrCreateDailySession(new Date('2026-12-15T23:59:00Z'));
    expect(restored.puzzleId).toBe('2026-12-15');
    expect(restored.guesses).toHaveLength(1);

    const nextDay = loadOrCreateDailySession(new Date('2026-12-16T00:01:00Z'));
    expect(nextDay.puzzleId).toBe('2026-12-16');
    expect(nextDay.guesses).toHaveLength(0);
    expect(nextDay.puzzleNumber).toBe(session1.puzzleNumber + 1);
  });

  it('tracks practice sessions and avoids immediate answer repetition', () => {
    const first = loadOrCreatePracticeSession();
    expect(first.sessionNumber).toBe(1);

    const second = startNewPracticeSession(first);
    expect(second.sessionNumber).toBe(2);
    expect(second.recentAnswers).toContain(first.answer);
    expect(second.answer).not.toBe(first.answer);
  });

  it('keeps daily and practice statistics separate and deduplicates completions', () => {
    recordCompletedGame('daily', {
      puzzleId: '2026-12-15',
      won: true,
      attemptsUsed: 3,
      completedAt: '2026-12-15T10:00:00Z',
    });
    // Duplicate completion should not double-count
    recordCompletedGame('daily', {
      puzzleId: '2026-12-15',
      won: true,
      attemptsUsed: 3,
      completedAt: '2026-12-15T10:01:00Z',
    });

    recordCompletedGame('practice', {
      puzzleId: 'practice-1',
      won: false,
      attemptsUsed: 6,
      completedAt: '2026-12-15T10:05:00Z',
    });

    const stats = loadAllStatistics();
    expect(stats.daily.gamesPlayed).toBe(1);
    expect(stats.daily.gamesWon).toBe(1);
    expect(stats.practice.gamesPlayed).toBe(1);
    expect(stats.practice.gamesWon).toBe(0);
  });
});
