import type { EvaluatedGuess } from '../../../types';
import type { LetterFeedback } from '../types/engine.types';

const STATUS_PRIORITY: Record<LetterFeedback, number> = {
  absent: 1,
  present: 2,
  correct: 3,
};

/**
 * Evaluates a 5-letter guess against the secret answer using a deterministic
 * two-pass algorithm that handles duplicate letters accurately:
 *   Pass 1: Mark exact-position matches as 'correct'.
 *   Pass 2: Count remaining unmatched answer letters; mark 'present' only while
 *           unmatched occurrences remain; mark all others 'absent'.
 */
export function evaluateGuess(guess: string, answer: string): LetterFeedback[] {
  const normalizedGuess = guess.trim().toUpperCase();
  const normalizedAnswer = answer.trim().toUpperCase();

  if (normalizedGuess.length !== normalizedAnswer.length) {
    throw new Error(
      `Guess length (${normalizedGuess.length}) must match answer length (${normalizedAnswer.length}).`,
    );
  }

  const length = normalizedAnswer.length;
  const result: LetterFeedback[] = Array.from({ length }, () => 'absent');
  const remainingCounts = new Map<string, number>();

  // Pass 1: exact matches & build frequency map of unmatched answer letters
  for (let i = 0; i < length; i += 1) {
    const guessChar = normalizedGuess[i]!;
    const answerChar = normalizedAnswer[i]!;

    if (guessChar === answerChar) {
      result[i] = 'correct';
    } else {
      remainingCounts.set(answerChar, (remainingCounts.get(answerChar) ?? 0) + 1);
    }
  }

  // Pass 2: mark present letters only when an unmatched occurrence exists
  for (let i = 0; i < length; i += 1) {
    if (result[i] === 'correct') {
      continue;
    }

    const guessChar = normalizedGuess[i]!;
    const available = remainingCounts.get(guessChar) ?? 0;

    if (available > 0) {
      result[i] = 'present';
      remainingCounts.set(guessChar, available - 1);
    }
  }

  return result;
}

/**
 * Aggregates the highest-priority feedback status for each guessed letter
 * across all submitted rows (correct > present > absent).
 */
export function getKeyboardStatuses(
  guesses: readonly EvaluatedGuess[],
): Record<string, LetterFeedback> {
  const map: Record<string, LetterFeedback> = {};

  for (const guess of guesses) {
    for (let i = 0; i < guess.word.length; i += 1) {
      const letter = guess.word[i]!;
      const status = guess.statuses[i] as LetterFeedback | undefined;
      if (!status) continue;

      const existing = map[letter];
      if (!existing || STATUS_PRIORITY[status] > STATUS_PRIORITY[existing]) {
        map[letter] = status;
      }
    }
  }

  return map;
}
