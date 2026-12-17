import cors from 'cors';
import express, { type Request, type Response } from 'express';
import {
  MAX_ATTEMPTS,
  WORD_LENGTH,
  evaluateGuess,
  getDailyPuzzle,
  validateHardMode,
  validateWord,
  type EvaluatedGuess,
  type GameStatus,
} from './engine/word-engine.js';
import {
  createPracticePuzzle,
  getPracticePuzzle,
} from './store/practice-store.js';

interface GuessRequestBody {
  puzzleId?: unknown;
  guess?: unknown;
  previousGuesses?: unknown;
  hardMode?: unknown;
}

function parsePreviousGuesses(raw: unknown): EvaluatedGuess[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is EvaluatedGuess =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as EvaluatedGuess).word === 'string' &&
      Array.isArray((item as EvaluatedGuess).statuses),
  );
}

function processGuessSubmission(
  answer: string,
  guess: string,
  previousGuesses: readonly EvaluatedGuess[],
  hardMode: boolean,
) {
  if (previousGuesses.length >= MAX_ATTEMPTS) {
    return {
      accepted: false,
      errorCode: 'GAME_ALREADY_OVER',
      errorMessage: 'This puzzle is already complete',
    };
  }

  const wordValidation = validateWord(guess);
  if (!wordValidation.valid) {
    return {
      accepted: false,
      errorCode: wordValidation.errorCode,
      errorMessage: wordValidation.errorMessage,
    };
  }

  if (hardMode) {
    const hardValidation = validateHardMode(
      wordValidation.normalizedWord,
      previousGuesses,
    );
    if (!hardValidation.valid) {
      return {
        accepted: false,
        errorCode: hardValidation.errorCode,
        errorMessage: hardValidation.errorMessage,
      };
    }
  }

  const statuses = evaluateGuess(wordValidation.normalizedWord, answer);
  const evaluatedGuess: EvaluatedGuess = {
    word: wordValidation.normalizedWord,
    statuses,
  };

  const totalAttempts = previousGuesses.length + 1;
  const isWin = wordValidation.normalizedWord === answer;
  const status: GameStatus = isWin
    ? 'won'
    : totalAttempts >= MAX_ATTEMPTS
      ? 'lost'
      : 'playing';

  return {
    accepted: true,
    evaluatedGuess,
    status,
    ...(status !== 'playing' ? { answer } : {}),
  };
}

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'lexigrid-backend' });
  });

  app.get('/api/daily', (_req: Request, res: Response) => {
    const daily = getDailyPuzzle();
    res.json({
      puzzleId: daily.puzzleId,
      puzzleNumber: daily.puzzleNumber,
      wordLength: WORD_LENGTH,
      maxAttempts: MAX_ATTEMPTS,
    });
  });

  app.post('/api/daily/guess', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as GuessRequestBody;
    const guess = typeof body.guess === 'string' ? body.guess : '';
    const puzzleId = typeof body.puzzleId === 'string' ? body.puzzleId : '';
    const hardMode = Boolean(body.hardMode);
    const previousGuesses = parsePreviousGuesses(body.previousGuesses);

    const daily = getDailyPuzzle();
    if (puzzleId && puzzleId !== daily.puzzleId) {
      res.status(409).json({
        accepted: false,
        errorCode: 'PUZZLE_EXPIRED',
        errorMessage: 'A new daily puzzle is available',
      });
      return;
    }

    const result = processGuessSubmission(
      daily.answer,
      guess,
      previousGuesses,
      hardMode,
    );

    res.status(result.accepted ? 200 : 400).json(result);
  });

  app.post('/api/practice/start', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as { excludeWords?: unknown };
    const excludeWords = Array.isArray(body.excludeWords)
      ? body.excludeWords.filter((w): w is string => typeof w === 'string')
      : [];

    const puzzle = createPracticePuzzle(excludeWords);
    res.status(201).json({
      puzzleId: puzzle.puzzleId,
      wordLength: WORD_LENGTH,
      maxAttempts: MAX_ATTEMPTS,
    });
  });

  app.post('/api/practice/guess', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as GuessRequestBody;
    const puzzleId = typeof body.puzzleId === 'string' ? body.puzzleId : '';
    const guess = typeof body.guess === 'string' ? body.guess : '';
    const hardMode = Boolean(body.hardMode);
    const previousGuesses = parsePreviousGuesses(body.previousGuesses);

    const puzzle = getPracticePuzzle(puzzleId);
    if (!puzzle) {
      res.status(404).json({
        accepted: false,
        errorCode: 'PUZZLE_NOT_FOUND',
        errorMessage: 'Practice session not found',
      });
      return;
    }

    const result = processGuessSubmission(
      puzzle.answer,
      guess,
      previousGuesses,
      hardMode,
    );

    res.status(result.accepted ? 200 : 400).json(result);
  });

  return app;
}
