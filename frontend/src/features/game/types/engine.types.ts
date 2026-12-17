import type { EvaluatedGuess, GameMode, GameStatus, TileStatus } from '../../../types';

export type LetterFeedback = Extract<TileStatus, 'correct' | 'present' | 'absent'>;

export interface GameConfig {
  mode: GameMode;
  puzzleId: string;
  answer: string;
  maxAttempts?: number;
  wordLength?: number;
}

export interface GameState {
  mode: GameMode;
  puzzleId: string;
  answer: string;
  guesses: EvaluatedGuess[];
  status: GameStatus;
  maxAttempts: number;
  wordLength: number;
}

export type ValidationErrorCode =
  | 'GAME_ALREADY_OVER'
  | 'EMPTY_GUESS'
  | 'TOO_SHORT'
  | 'TOO_LONG'
  | 'INVALID_CHARACTERS'
  | 'NOT_IN_DICTIONARY'
  | 'HARD_MODE_VIOLATION';

export interface ValidationResult {
  valid: boolean;
  normalizedWord: string;
  errorCode?: ValidationErrorCode;
  errorMessage?: string;
}

export interface SubmitGuessOptions {
  hardMode?: boolean;
  allowedGuesses?: ReadonlySet<string>;
}

export interface SubmitGuessResult {
  accepted: boolean;
  state: GameState;
  evaluatedGuess?: EvaluatedGuess;
  errorCode?: ValidationErrorCode;
  errorMessage?: string;
}

export interface CompletedGameRecord {
  puzzleId: string;
  won: boolean;
  attemptsUsed: number;
  completedAt: string;
}
