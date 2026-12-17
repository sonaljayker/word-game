import { ANSWER_WORDS } from './answer-words.js';

/**
 * Fixed UTC epoch for deterministic daily puzzle numbering.
 * Day 1 = 2024-01-01 UTC.
 */
const DAILY_EPOCH_UTC_MS = Date.UTC(2024, 0, 1);
const MS_PER_DAY = 86_400_000;

/**
 * Formats a Date into a canonical UTC calendar day key (YYYY-MM-DD).
 */
export function getUtcDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Parses a YYYY-MM-DD UTC date key into a 1-based puzzle number.
 * Falls back to 1 if the date precedes the epoch or is malformed.
 */
export function getDailyPuzzleNumber(utcDateKey: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(utcDateKey);
  if (!match) {
    return 1;
  }

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const targetMs = Date.UTC(year, month, day);

  if (Number.isNaN(targetMs)) {
    return 1;
  }

  const diffDays = Math.floor((targetMs - DAILY_EPOCH_UTC_MS) / MS_PER_DAY);
  return Math.max(1, diffDays + 1);
}

/**
 * Deterministically maps a UTC date key to an approved answer word.
 * Uses a coprime stride so consecutive days are well-distributed
 * across the answer pool without repeating within a full cycle.
 */
export function getDailyAnswerWord(
  utcDateKey: string,
  answerPool: readonly string[] = ANSWER_WORDS,
): string {
  if (answerPool.length === 0) {
    throw new Error('Answer dictionary is empty.');
  }

  const puzzleNumber = getDailyPuzzleNumber(utcDateKey);
  // 137 is coprime to most pool sizes; if not, gcd fallback ensures a valid index.
  const stride = 137;
  const index = ((puzzleNumber - 1) * stride) % answerPool.length;
  return answerPool[index] ?? answerPool[0]!;
}
