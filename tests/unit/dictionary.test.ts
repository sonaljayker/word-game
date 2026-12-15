import { describe, expect, it } from 'vitest';
import { ALLOWED_GUESSES_SET } from '../../src/data/allowed-guesses';
import { ANSWER_WORDS } from '../../src/data/answer-words';
import {
  generateDailyWord,
  generatePracticeWord,
  validateWord,
} from '../../src/features/game/engine';

describe('Dictionary collections', () => {
  it('stores only 5-letter uppercase words in ANSWER_WORDS', () => {
    expect(ANSWER_WORDS.length).toBeGreaterThan(200);
    for (const word of ANSWER_WORDS) {
      expect(word).toMatch(/^[A-Z]{5}$/);
      expect(ALLOWED_GUESSES_SET.has(word)).toBe(true);
    }
  });

  it('keeps allowed guesses larger than the curated answer pool', () => {
    expect(ALLOWED_GUESSES_SET.size).toBeGreaterThan(ANSWER_WORDS.length);
  });
});

describe('validateWord', () => {
  it('accepts valid dictionary words regardless of input case', () => {
    const result = validateWord('  crane ');
    expect(result).toEqual({ valid: true, normalizedWord: 'CRANE' });
  });

  it('rejects empty guesses', () => {
    const result = validateWord('   ');
    expect(result.valid).toBe(false);
    expect(result.errorCode).toBe('EMPTY_GUESS');
  });

  it('rejects words shorter than 5 letters', () => {
    const result = validateWord('CAT');
    expect(result.valid).toBe(false);
    expect(result.errorCode).toBe('TOO_SHORT');
  });

  it('rejects words longer than 5 letters', () => {
    const result = validateWord('PLANET');
    expect(result.valid).toBe(false);
    expect(result.errorCode).toBe('TOO_LONG');
  });

  it('rejects non-alphabetic characters', () => {
    const result = validateWord('AB1DE');
    expect(result.valid).toBe(false);
    expect(result.errorCode).toBe('INVALID_CHARACTERS');
  });

  it('rejects 5-letter strings not in the dictionary', () => {
    const result = validateWord('ZZZZZ');
    expect(result.valid).toBe(false);
    expect(result.errorCode).toBe('NOT_IN_DICTIONARY');
  });
});

describe('generateDailyWord', () => {
  it('is deterministic for the same UTC date', () => {
    const first = generateDailyWord('2026-12-15');
    const second = generateDailyWord('2026-12-15');
    expect(first).toEqual(second);
    expect(ANSWER_WORDS).toContain(first.word);
  });

  it('produces different words across consecutive UTC dates', () => {
    const day1 = generateDailyWord('2026-12-15');
    const day2 = generateDailyWord('2026-12-16');
    expect(day1.puzzleNumber + 1).toBe(day2.puzzleNumber);
    expect(day1.word).not.toBe(day2.word);
  });
});

describe('generatePracticeWord', () => {
  it('avoids recently played words when alternatives exist', () => {
    const pool = ['APPLE', 'CRANE', 'STONE'];
    const picked = generatePracticeWord(['APPLE', 'CRANE'], pool, () => 0);
    expect(picked).toBe('STONE');
  });

  it('falls back to the full pool if all words are excluded', () => {
    const pool = ['APPLE', 'CRANE'];
    const picked = generatePracticeWord(['APPLE', 'CRANE'], pool, () => 0);
    expect(pool).toContain(picked);
  });
});
