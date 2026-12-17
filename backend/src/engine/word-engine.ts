import { ALLOWED_GUESSES_SET } from '../data/allowed-guesses.js';
import { ANSWER_WORDS } from '../data/answer-words.js';
import {
  getDailyAnswerWord,
  getDailyPuzzleNumber,
  getUtcDateKey,
} from '../data/daily-schedule.js';

export type LetterFeedback = 'correct' | 'present' | 'absent';
export type GameStatus = 'playing' | 'won' | 'lost';

export interface EvaluatedGuess {
  word: string;
  statuses: LetterFeedback[];
}

export interface ValidationResult {
  valid: boolean;
  normalizedWord: string;
  errorCode?: string;
  errorMessage?: string;
}

export const WORD_LENGTH = 5;
export const MAX_ATTEMPTS = 6;

export function normalizeWord(word: string): string {
  return word.trim().toUpperCase();
}

export function validateWord(word: string): ValidationResult {
  const normalizedWord = normalizeWord(word);

  if (normalizedWord.length === 0) {
    return {
      valid: false,
      normalizedWord,
      errorCode: 'EMPTY_GUESS',
      errorMessage: 'Please enter a word',
    };
  }

  if (normalizedWord.length < WORD_LENGTH) {
    return {
      valid: false,
      normalizedWord,
      errorCode: 'TOO_SHORT',
      errorMessage: 'Not enough letters',
    };
  }

  if (normalizedWord.length > WORD_LENGTH) {
    return {
      valid: false,
      normalizedWord,
      errorCode: 'TOO_LONG',
      errorMessage: `Word must be ${WORD_LENGTH} letters`,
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

  if (!ALLOWED_GUESSES_SET.has(normalizedWord)) {
    return {
      valid: false,
      normalizedWord,
      errorCode: 'NOT_IN_DICTIONARY',
      errorMessage: 'Not in word list',
    };
  }

  return { valid: true, normalizedWord };
}

export function evaluateGuess(guess: string, answer: string): LetterFeedback[] {
  const normalizedGuess = normalizeWord(guess);
  const normalizedAnswer = normalizeWord(answer);
  const result: LetterFeedback[] = Array.from(
    { length: WORD_LENGTH },
    () => 'absent',
  );
  const remainingCounts = new Map<string, number>();

  for (let i = 0; i < WORD_LENGTH; i += 1) {
    const guessChar = normalizedGuess[i]!;
    const answerChar = normalizedAnswer[i]!;
    if (guessChar === answerChar) {
      result[i] = 'correct';
    } else {
      remainingCounts.set(answerChar, (remainingCounts.get(answerChar) ?? 0) + 1);
    }
  }

  for (let i = 0; i < WORD_LENGTH; i += 1) {
    if (result[i] === 'correct') continue;
    const guessChar = normalizedGuess[i]!;
    const available = remainingCounts.get(guessChar) ?? 0;
    if (available > 0) {
      result[i] = 'present';
      remainingCounts.set(guessChar, available - 1);
    }
  }

  return result;
}

export function validateHardMode(
  guess: string,
  previousGuesses: readonly EvaluatedGuess[],
): ValidationResult {
  const normalizedWord = normalizeWord(guess);

  for (const prev of previousGuesses) {
    for (let i = 0; i < prev.statuses.length; i += 1) {
      const status = prev.statuses[i];
      const requiredLetter = prev.word[i];
      if (!requiredLetter) continue;
      if (status === 'correct' && normalizedWord[i] !== requiredLetter) {
        return {
          valid: false,
          normalizedWord,
          errorCode: 'HARD_MODE_VIOLATION',
          errorMessage: `Position ${i + 1} must be ${requiredLetter}`,
        };
      }
    }

    for (let i = 0; i < prev.statuses.length; i += 1) {
      const status = prev.statuses[i];
      const requiredLetter = prev.word[i];
      if (!requiredLetter) continue;
      if (status === 'present' && !normalizedWord.includes(requiredLetter)) {
        return {
          valid: false,
          normalizedWord,
          errorCode: 'HARD_MODE_VIOLATION',
          errorMessage: `Guess must contain ${requiredLetter}`,
        };
      }
    }
  }

  return { valid: true, normalizedWord };
}

export function getDailyPuzzle(date: Date = new Date()) {
  const puzzleId = getUtcDateKey(date);
  return {
    puzzleId,
    puzzleNumber: getDailyPuzzleNumber(puzzleId),
    answer: getDailyAnswerWord(puzzleId, ANSWER_WORDS),
  };
}

export function pickPracticeWord(excludeWords: readonly string[] = []): string {
  const excluded = new Set(excludeWords.map((w) => normalizeWord(w)));
  const candidates = ANSWER_WORDS.filter((w) => !excluded.has(w));
  const pool = candidates.length > 0 ? candidates : ANSWER_WORDS;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index] ?? ANSWER_WORDS[0]!;
}
