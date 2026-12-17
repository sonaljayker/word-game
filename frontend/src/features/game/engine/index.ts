export { evaluateGuess, getKeyboardStatuses } from './evaluator';
export {
  DEFAULT_WORD_LENGTH,
  generateDailyWord,
  generatePracticeWord,
  normalizeWord,
  validateWord,
  type DailyPuzzleInfo,
} from './dictionary';
export {
  DEFAULT_MAX_ATTEMPTS,
  getGameStatus,
  initializeGame,
  submitGuess,
  validateHardMode,
} from './game-engine';
export {
  calculateStatistics,
  createEmptyStatistics,
} from './statistics';
export type {
  CompletedGameRecord,
  GameConfig,
  GameState,
  LetterFeedback,
  SubmitGuessOptions,
  SubmitGuessResult,
  ValidationErrorCode,
  ValidationResult,
} from '../types/engine.types';
