import { describe, expect, it } from 'vitest';
import {
  evaluateGuess,
  getKeyboardStatuses,
} from '../../src/features/game/engine';

describe('evaluateGuess', () => {
  it('marks all letters correct on an exact match', () => {
    expect(evaluateGuess('APPLE', 'APPLE')).toEqual([
      'correct',
      'correct',
      'correct',
      'correct',
      'correct',
    ]);
  });

  it('marks all letters absent when none match', () => {
    expect(evaluateGuess('BRICK', 'STONE')).toEqual([
      'absent',
      'absent',
      'absent',
      'absent',
      'absent',
    ]);
  });

  it('matches the specification duplicate-letter example (APPLE vs ALLEY)', () => {
    expect(evaluateGuess('ALLEY', 'APPLE')).toEqual([
      'correct',
      'present',
      'absent',
      'present',
      'absent',
    ]);
  });

  it('handles duplicate guess letters when answer has only one occurrence', () => {
    // Answer: CRANE (one E at index 4); Guess: EERIE (E at 0, 1, 4)
    expect(evaluateGuess('EERIE', 'CRANE')).toEqual([
      'absent',
      'absent',
      'present',
      'absent',
      'correct',
    ]);
  });

  it('handles duplicate guess letters when one is exact and the other is absent', () => {
    // Answer: STONE (one O at index 2); Guess: BOOKS (O at 1, 2 -> index 2 is correct, index 1 is absent)
    expect(evaluateGuess('BOOKS', 'STONE')).toEqual([
      'absent',
      'absent',
      'correct',
      'absent',
      'present',
    ]);
  });

  it('normalizes lowercase inputs', () => {
    expect(evaluateGuess('alley', 'apple')).toEqual([
      'correct',
      'present',
      'absent',
      'present',
      'absent',
    ]);
  });

  it('throws when guess and answer lengths differ', () => {
    expect(() => evaluateGuess('APP', 'APPLE')).toThrow();
  });
});

describe('getKeyboardStatuses', () => {
  it('keeps the highest priority status per letter (correct > present > absent)', () => {
    const statuses = getKeyboardStatuses([
      {
        word: 'ALLEY',
        statuses: ['correct', 'present', 'absent', 'present', 'absent'],
      },
      {
        word: 'CRANE',
        statuses: ['absent', 'absent', 'present', 'absent', 'correct'],
      },
    ]);

    expect(statuses.A).toBe('correct');
    expect(statuses.L).toBe('present');
    expect(statuses.E).toBe('correct');
    expect(statuses.Y).toBe('absent');
  });
});
