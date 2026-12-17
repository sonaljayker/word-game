import {
  calculateStatistics,
  createEmptyStatistics,
  type CompletedGameRecord,
} from '../features/game/engine';
import type { GameMode, ModeStatistics } from '../types';
import { STORAGE_KEYS, readStorage, writeStorage } from './storage.service';

export interface CombinedStatistics {
  daily: ModeStatistics;
  practice: ModeStatistics;
}

function isValidRecordArray(value: unknown): value is CompletedGameRecord[] {
  if (!Array.isArray(value)) return false;
  return value.every(
    (item) =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as CompletedGameRecord).puzzleId === 'string' &&
      typeof (item as CompletedGameRecord).won === 'boolean' &&
      typeof (item as CompletedGameRecord).attemptsUsed === 'number' &&
      typeof (item as CompletedGameRecord).completedAt === 'string',
  );
}

function isValidModeStats(value: unknown): value is ModeStatistics {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Partial<ModeStatistics>;
  return (
    typeof v.gamesPlayed === 'number' &&
    typeof v.gamesWon === 'number' &&
    typeof v.currentStreak === 'number' &&
    typeof v.maxStreak === 'number' &&
    Array.isArray(v.guessDistribution) &&
    v.guessDistribution.length === 6
  );
}

function isValidCombinedStats(value: unknown): value is CombinedStatistics {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Partial<CombinedStatistics>;
  return isValidModeStats(v.daily) && isValidModeStats(v.practice);
}

export function createDefaultCombinedStatistics(): CombinedStatistics {
  return {
    daily: createEmptyStatistics(),
    practice: createEmptyStatistics(),
  };
}

export function loadHistory(mode: GameMode): CompletedGameRecord[] {
  const key =
    mode === 'daily'
      ? STORAGE_KEYS.DAILY_HISTORY
      : STORAGE_KEYS.PRACTICE_HISTORY;
  return readStorage<CompletedGameRecord[]>(key, [], {
    validator: isValidRecordArray,
  });
}

export function loadAllStatistics(): CombinedStatistics {
  const stored = readStorage<CombinedStatistics | null>(
    STORAGE_KEYS.STATISTICS,
    null,
    { validator: isValidCombinedStats },
  );

  if (stored) {
    return stored;
  }

  const dailyHistory = loadHistory('daily');
  const practiceHistory = loadHistory('practice');

  const computed: CombinedStatistics = {
    daily: calculateStatistics(dailyHistory, { isDaily: true }),
    practice: calculateStatistics(practiceHistory, { isDaily: false }),
  };

  writeStorage(STORAGE_KEYS.STATISTICS, computed);
  return computed;
}

export function recordCompletedGame(
  mode: GameMode,
  record: CompletedGameRecord,
): CombinedStatistics {
  const historyKey =
    mode === 'daily'
      ? STORAGE_KEYS.DAILY_HISTORY
      : STORAGE_KEYS.PRACTICE_HISTORY;

  const existingHistory = loadHistory(mode);
  const alreadyRecorded = existingHistory.some(
    (entry) => entry.puzzleId === record.puzzleId,
  );

  const nextHistory = alreadyRecorded
    ? existingHistory
    : [...existingHistory, record];

  if (!alreadyRecorded) {
    writeStorage(historyKey, nextHistory);
  }

  const currentStats = loadAllStatistics();
  const updatedModeStats = calculateStatistics(nextHistory, {
    isDaily: mode === 'daily',
  });

  const nextStats: CombinedStatistics =
    mode === 'daily'
      ? { ...currentStats, daily: updatedModeStats }
      : { ...currentStats, practice: updatedModeStats };

  writeStorage(STORAGE_KEYS.STATISTICS, nextStats);
  return nextStats;
}

export function resetModeStatistics(mode: GameMode): CombinedStatistics {
  const historyKey =
    mode === 'daily'
      ? STORAGE_KEYS.DAILY_HISTORY
      : STORAGE_KEYS.PRACTICE_HISTORY;

  writeStorage(historyKey, []);
  const currentStats = loadAllStatistics();
  const emptyModeStats = createEmptyStatistics();

  const nextStats: CombinedStatistics =
    mode === 'daily'
      ? { ...currentStats, daily: emptyModeStats }
      : { ...currentStats, practice: emptyModeStats };

  writeStorage(STORAGE_KEYS.STATISTICS, nextStats);
  return nextStats;
}
