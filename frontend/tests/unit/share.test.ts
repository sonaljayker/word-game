import { describe, expect, it } from 'vitest';
import { formatShareText } from '../../src/features/sharing/share.service';

describe('formatShareText', () => {
  it('formats daily win results with emoji grid and never exposes the answer', () => {
    const text = formatShareText({
      mode: 'daily',
      puzzleNumber: 123,
      sessionNumber: 1,
      status: 'won',
      maxAttempts: 6,
      guesses: [
        {
          word: 'CRANE',
          statuses: ['correct', 'absent', 'present', 'absent', 'absent'],
        },
        {
          word: 'APPLE',
          statuses: ['correct', 'correct', 'correct', 'correct', 'correct'],
        },
      ],
    });

    expect(text).toBe('LexiGrid #123 2/6\n\n🟩⬜🟨⬜⬜\n🟩🟩🟩🟩🟩');
    expect(text).not.toContain('APPLE');
    expect(text).not.toContain('CRANE');
  });

  it('formats practice loss with X/6 and high-contrast emojis when enabled', () => {
    const text = formatShareText({
      mode: 'practice',
      puzzleNumber: 1,
      sessionNumber: 7,
      status: 'lost',
      maxAttempts: 6,
      highContrast: true,
      hardMode: true,
      guesses: [
        {
          word: 'STONE',
          statuses: ['correct', 'present', 'absent', 'absent', 'absent'],
        },
      ],
    });

    expect(text).toBe('LexiGrid Practice #7 X/6*\n\n🟧🟦⬜⬜⬜');
  });
});
