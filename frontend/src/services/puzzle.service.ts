import {
  generateDailyWord,
  generatePracticeWord,
  initializeGame,
  type GameState,
} from '../features/game/engine';
import { STORAGE_KEYS, readStorage, writeStorage } from './storage.service';

export interface DailySessionData extends GameState {
  mode: 'daily';
  puzzleNumber: number;
}

export interface PracticeSessionData extends GameState {
  mode: 'practice';
  sessionNumber: number;
  recentAnswers: string[];
}

const MAX_RECENT_ANSWERS = 20;

function isValidGameState(value: unknown): value is GameState {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Partial<GameState>;
  return (
    (v.mode === 'daily' || v.mode === 'practice') &&
    typeof v.puzzleId === 'string' &&
    typeof v.answer === 'string' &&
    v.answer.length === 5 &&
    Array.isArray(v.guesses) &&
    (v.status === 'playing' || v.status === 'won' || v.status === 'lost') &&
    typeof v.maxAttempts === 'number' &&
    typeof v.wordLength === 'number'
  );
}

function isValidDailySession(value: unknown): value is DailySessionData {
  if (!isValidGameState(value) || value.mode !== 'daily') return false;
  return typeof (value as Partial<DailySessionData>).puzzleNumber === 'number';
}

function isValidPracticeSession(value: unknown): value is PracticeSessionData {
  if (!isValidGameState(value) || value.mode !== 'practice') return false;
  const v = value as Partial<PracticeSessionData>;
  return typeof v.sessionNumber === 'number' && Array.isArray(v.recentAnswers);
}

export function loadOrCreateDailySession(
  now: Date = new Date(),
): DailySessionData {
  const dailyInfo = generateDailyWord(now);
  const stored = readStorage<DailySessionData | null>(
    STORAGE_KEYS.DAILY_SESSION,
    null,
    { validator: isValidDailySession },
  );

  if (stored && stored.puzzleId === dailyInfo.puzzleId) {
    return stored;
  }

  const freshGame = initializeGame({
    mode: 'daily',
    puzzleId: dailyInfo.puzzleId,
    answer: dailyInfo.word,
  });

  const freshSession: DailySessionData = {
    ...freshGame,
    mode: 'daily',
    puzzleNumber: dailyInfo.puzzleNumber,
  };

  writeStorage(STORAGE_KEYS.DAILY_SESSION, freshSession);
  return freshSession;
}

export function saveDailySession(session: DailySessionData): void {
  writeStorage(STORAGE_KEYS.DAILY_SESSION, session);
}

export function loadOrCreatePracticeSession(): PracticeSessionData {
  const stored = readStorage<PracticeSessionData | null>(
    STORAGE_KEYS.PRACTICE_SESSION,
    null,
    { validator: isValidPracticeSession },
  );

  if (stored) {
    return stored;
  }

  return startNewPracticeSession(undefined);
}

export function startNewPracticeSession(
  previousSession?: PracticeSessionData,
): PracticeSessionData {
  const sessionNumber = previousSession ? previousSession.sessionNumber + 1 : 1;
  const previousRecent = previousSession?.recentAnswers ?? [];
  const nextRecent = previousSession
    ? [...previousRecent, previousSession.answer].slice(-MAX_RECENT_ANSWERS)
    : [];

  const answer = generatePracticeWord(nextRecent);
  const puzzleId = `practice-${sessionNumber}-${Date.now()}`;

  const game = initializeGame({
    mode: 'practice',
    puzzleId,
    answer,
  });

  const session: PracticeSessionData = {
    ...game,
    mode: 'practice',
    sessionNumber,
    recentAnswers: nextRecent,
  };

  writeStorage(STORAGE_KEYS.PRACTICE_SESSION, session);
  return session;
}

export function savePracticeSession(session: PracticeSessionData): void {
  writeStorage(STORAGE_KEYS.PRACTICE_SESSION, session);
}
