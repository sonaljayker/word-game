import type { EvaluatedGuess, GameStatus } from '../../../types';
import type {
  GameConfig,
  GameState,
  SubmitGuessOptions,
  SubmitGuessResult,
  ValidationResult,
} from '../types/engine.types';
import { DEFAULT_WORD_LENGTH, normalizeWord, validateWord } from './dictionary';
import { evaluateGuess } from './evaluator';

export const DEFAULT_MAX_ATTEMPTS = 6;

/**
 * Creates a fresh, immutable GameState for either Daily or Practice mode.
 */
export function initializeGame(config: GameConfig): GameState {
  const maxAttempts = config.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
  const wordLength = config.wordLength ?? DEFAULT_WORD_LENGTH;
  const answer = normalizeWord(config.answer);

  if (answer.length !== wordLength) {
    throw new Error(
      `Answer "${answer}" must be ${wordLength} letters long.`,
    );
  }

  return {
    mode: config.mode,
    puzzleId: config.puzzleId,
    answer,
    guesses: [],
    status: 'playing',
    maxAttempts,
    wordLength,
  };
}

/**
 * Derives the current GameStatus ('playing' | 'won' | 'lost') from guesses and answer.
 */
export function getGameStatus(
  guesses: readonly EvaluatedGuess[],
  answer: string,
  maxAttempts: number = DEFAULT_MAX_ATTEMPTS,
): GameStatus {
  const normalizedAnswer = normalizeWord(answer);

  if (guesses.some((guess) => normalizeWord(guess.word) === normalizedAnswer)) {
    return 'won';
  }

  if (guesses.length >= maxAttempts) {
    return 'lost';
  }

  return 'playing';
}

/**
 * Enforces Hard Mode constraints:
 *  - Every previously revealed 'correct' letter must remain in the exact same position.
 *  - Every previously revealed 'present' letter must appear in the new guess.
 */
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

  return {
    valid: true,
    normalizedWord,
  };
}

/**
 * Validates and submits a guess against the current GameState.
 * Invalid words or hard-mode violations never consume an attempt.
 */
export function submitGuess(
  state: GameState,
  rawGuess: string,
  options: SubmitGuessOptions = {},
): SubmitGuessResult {
  if (state.status !== 'playing') {
    return {
      accepted: false,
      state,
      errorCode: 'GAME_ALREADY_OVER',
      errorMessage: 'This puzzle is already complete',
    };
  }

  const wordValidation = validateWord(
    rawGuess,
    options.allowedGuesses,
    state.wordLength,
  );

  if (!wordValidation.valid) {
    return {
      accepted: false,
      state,
      errorCode: wordValidation.errorCode,
      errorMessage: wordValidation.errorMessage,
    };
  }

  if (options.hardMode) {
    const hardModeValidation = validateHardMode(
      wordValidation.normalizedWord,
      state.guesses,
    );
    if (!hardModeValidation.valid) {
      return {
        accepted: false,
        state,
        errorCode: hardModeValidation.errorCode,
        errorMessage: hardModeValidation.errorMessage,
      };
    }
  }

  const statuses = evaluateGuess(wordValidation.normalizedWord, state.answer);
  const evaluatedGuess: EvaluatedGuess = {
    word: wordValidation.normalizedWord,
    statuses,
  };

  const nextGuesses = [...state.guesses, evaluatedGuess];
  const nextStatus = getGameStatus(nextGuesses, state.answer, state.maxAttempts);

  return {
    accepted: true,
    evaluatedGuess,
    state: {
      ...state,
      guesses: nextGuesses,
      status: nextStatus,
    },
  };
}
