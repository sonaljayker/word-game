import type { ModeStatistics } from '../../../types';
import type { CompletedGameRecord } from '../types/engine.types';

const MS_PER_DAY = 86_400_000;

export function createEmptyStatistics(): ModeStatistics {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    currentStreak: 0,
    maxStreak: 0,
    guessDistribution: [0, 0, 0, 0, 0, 0],
  };
}

function parseUtcDayMs(puzzleId: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(puzzleId);
  if (!match) return null;
  const ms = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(ms) ? null : ms;
}

/**
 * Computes statistics from a list of completed game records.
 * Deduplicates by puzzleId so statistics update at most once per completed game.
 * When isDaily is true, missed UTC calendar days break the current streak.
 */
export function calculateStatistics(
  records: readonly CompletedGameRecord[],
  options: { isDaily?: boolean } = {},
): ModeStatistics {
  const isDaily = options.isDaily ?? false;
  const uniqueByPuzzle = new Map<string, CompletedGameRecord>();

  for (const record of records) {
    if (!uniqueByPuzzle.has(record.puzzleId)) {
      uniqueByPuzzle.set(record.puzzleId, record);
    }
  }

  const sorted = Array.from(uniqueByPuzzle.values()).sort((a, b) =>
    isDaily
      ? a.puzzleId.localeCompare(b.puzzleId)
      : a.completedAt.localeCompare(b.completedAt),
  );

  const stats = createEmptyStatistics();
  let runningStreak = 0;
  let lastWinDayMs: number | null = null;

  for (const record of sorted) {
    stats.gamesPlayed += 1;

    if (!record.won) {
      runningStreak = 0;
      lastWinDayMs = null;
      continue;
    }

    stats.gamesWon += 1;

    const bucketIndex = record.attemptsUsed - 1;
    if (bucketIndex >= 0 && bucketIndex < 6) {
      stats.guessDistribution[bucketIndex] =
        (stats.guessDistribution[bucketIndex] ?? 0) + 1;
    }

    if (isDaily) {
      const currentDayMs = parseUtcDayMs(record.puzzleId);
      if (
        currentDayMs !== null &&
        lastWinDayMs !== null &&
        currentDayMs - lastWinDayMs === MS_PER_DAY
      ) {
        runningStreak += 1;
      } else {
        runningStreak = 1;
      }
      lastWinDayMs = currentDayMs;
    } else {
      runningStreak += 1;
    }

    if (runningStreak > stats.maxStreak) {
      stats.maxStreak = runningStreak;
    }
  }

  stats.currentStreak = runningStreak;
  return stats;
}
