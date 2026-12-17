import { ALLOWED_GUESSES_SET } from '../../../data/allowed-guesses';
import { ANSWER_WORDS } from '../../../data/answer-words';
import {
  getDailyAnswerWord,
  getDailyPuzzleNumber,
  getUtcDateKey,
} from '../../../data/daily-schedule';
import type { ValidationResult } from '../types/engine.types';

export const DEFAULT_WORD_LENGTH = 5;

/**
 * Normalizes a candidate word by trimming whitespace and uppercasing.
 */
export function normalizeWord(word: string): string {
  return word.trim().toUpperCase();
}

/**
 * Validates that a guess has the expected length, contains only A-Z letters,
 * and exists in the allowed-guesses dictionary.
 */
export function validateWord(
  word: string,
  allowedGuesses: ReadonlySet<string> = ALLOWED_GUESSES_SET,
  wordLength: number = DEFAULT_WORD_LENGTH,
): ValidationResult {
  const normalizedWord = normalizeWord(word);

  if (normalizedWord.length === 0) {
    return {
      valid: false,
      normalizedWord,
      errorCode: 'EMPTY_GUESS',
      errorMessage: 'Please enter a word',
    };
  }

  if (normalizedWord.length < wordLength) {
    return {
      valid: false,
      normalizedWord,
      errorCode: 'TOO_SHORT',
      errorMessage: 'Not enough letters',
    };
  }

  if (normalizedWord.length > wordLength) {
    return {
      valid: false,
      normalizedWord,
      errorCode: 'TOO_LONG',
      errorMessage: `Word must be ${wordLength} letters`,
    };
  }

  if (!/^[A-Z]+$/.test(normalizedWord)) {
    return {
      valid: false,
      normalizedWord,
      errorCode: 'INVALID_CHARACTERS',
      errorMessage: 'Only letters A-Z are allowed',
    };
  }

  if (!allowedGuesses.has(normalizedWord)) {
    return {
      valid: false,
      normalizedWord,
      errorCode: 'NOT_IN_DICTIONARY',
      errorMessage: 'Not in word list',
    };
  }

  return {
    valid: true,
    normalizedWord,
  };
}

export interface DailyPuzzleInfo {
  puzzleId: string;
  puzzleNumber: number;
  word: string;
}

/**
 * Deterministically generates the Daily Challenge word and metadata
 * for a given UTC date (defaults to current UTC date).
 */
export function generateDailyWord(
  date: Date | string = new Date(),
  answerPool: readonly string[] = ANSWER_WORDS,
): DailyPuzzleInfo {
  const puzzleId = typeof date === 'string' ? date : getUtcDateKey(date);
  return {
    puzzleId,
    puzzleNumber: getDailyPuzzleNumber(puzzleId),
    word: getDailyAnswerWord(puzzleId, answerPool),
  };
}

/**
 * Selects a random word from the curated answer pool for Unlimited Practice,
 * avoiding immediate repetition against recent/excluded words when possible.
 */
export function generatePracticeWord(
  excludeWords: readonly string[] = [],
  answerPool: readonly string[] = ANSWER_WORDS,
  randomFn: () => number = Math.random,
): string {
  if (answerPool.length === 0) {
    throw new Error('Answer dictionary is empty.');
  }

  const excludedSet = new Set(excludeWords.map((w) => normalizeWord(w)));
  const candidates = answerPool.filter((word) => !excludedSet.has(word));
  const pool = candidates.length > 0 ? candidates : answerPool;

  const rawIndex = Math.floor(randomFn() * pool.length);
  const clampedIndex = Math.max(0, Math.min(pool.length - 1, rawIndex));
  return pool[clampedIndex]!;
}
