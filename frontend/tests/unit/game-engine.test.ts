import { describe, expect, it } from 'vitest';
import {
  getGameStatus,
  initializeGame,
  submitGuess,
} from '../../src/features/game/engine';

describe('Game engine state transitions', () => {
  it('initializes a game in playing status', () => {
    const state = initializeGame({
      mode: 'daily',
      puzzleId: '2026-12-15',
      answer: 'APPLE',
    });

    expect(state.status).toBe('playing');
    expect(state.guesses).toEqual([]);
    expect(state.maxAttempts).toBe(6);
    expect(state.wordLength).toBe(5);
  });

  it('wins when the exact answer is guessed', () => {
    const initial = initializeGame({
      mode: 'practice',
      puzzleId: 'p-1',
      answer: 'APPLE',
    });

    const result = submitGuess(initial, 'apple');
    expect(result.accepted).toBe(true);
    expect(result.state.status).toBe('won');
    expect(result.state.guesses).toHaveLength(1);
  });

  it('does not consume an attempt for invalid dictionary words', () => {
    const initial = initializeGame({
      mode: 'practice',
      puzzleId: 'p-2',
      answer: 'APPLE',
    });

    const invalid = submitGuess(initial, 'ZZZZZ');
    expect(invalid.accepted).toBe(false);
    expect(invalid.errorCode).toBe('NOT_IN_DICTIONARY');
    expect(invalid.state.guesses).toHaveLength(0);
    expect(invalid.state.status).toBe('playing');
  });

  it('loses after 6 unsuccessful valid guesses', () => {
    let state = initializeGame({
      mode: 'practice',
      puzzleId: 'p-3',
      answer: 'APPLE',
    });

    const wrongGuesses = ['CRANE', 'STONE', 'BRICK', 'LIGHT', 'WORLD', 'MUSIC'];
    for (const guess of wrongGuesses) {
      const res = submitGuess(state, guess);
      expect(res.accepted).toBe(true);
      state = res.state;
    }

    expect(state.guesses).toHaveLength(6);
    expect(state.status).toBe('lost');
    expect(getGameStatus(state.guesses, state.answer)).toBe('lost');

    const afterLoss = submitGuess(state, 'APPLE');
    expect(afterLoss.accepted).toBe(false);
    expect(afterLoss.errorCode).toBe('GAME_ALREADY_OVER');
  });

  it('enforces hard mode constraints when enabled', () => {
    const initial = initializeGame({
      mode: 'practice',
      puzzleId: 'p-4',
      answer: 'APPLE',
    });

    // Guess ALLEY -> A is correct at pos 0, L is present, E is present
    const first = submitGuess(initial, 'ALLEY', { hardMode: true });
    expect(first.accepted).toBe(true);

    // Violates correct position 0 (A)
    const missingCorrect = submitGuess(first.state, 'CRANE', { hardMode: true });
    expect(missingCorrect.accepted).toBe(false);
    expect(missingCorrect.errorCode).toBe('HARD_MODE_VIOLATION');

    // Keeps A at pos 0, but misses present L or E (AUDIO)
    const missingPresent = submitGuess(first.state, 'AUDIO', { hardMode: true });
    expect(missingPresent.accepted).toBe(false);
    expect(missingPresent.errorCode).toBe('HARD_MODE_VIOLATION');

    // Satisfies A at pos 0, contains L and E (AMPLE)
    const compliant = submitGuess(first.state, 'AMPLE', { hardMode: true });
    expect(compliant.accepted).toBe(true);
  });
});
