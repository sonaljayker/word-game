import type { EvaluatedGuess, GameMode, GameStatus } from '../../types';

export interface SharePayloadInput {
  mode: GameMode;
  puzzleNumber: number;
  sessionNumber: number;
  guesses: readonly EvaluatedGuess[];
  status: GameStatus;
  maxAttempts: number;
  highContrast?: boolean;
  hardMode?: boolean;
}

export interface ShareOutcome {
  ok: boolean;
  method: 'web-share' | 'clipboard' | 'none';
  message: string;
}

/**
 * Formats the emoji share grid for a completed game without ever
 * exposing the secret answer word.
 */
export function formatShareText({
  mode,
  puzzleNumber,
  sessionNumber,
  guesses,
  status,
  maxAttempts,
  highContrast = false,
  hardMode = false,
}: SharePayloadInput): string {
  const score = status === 'won' ? String(guesses.length) : 'X';
  const hardSuffix = hardMode ? '*' : '';
  const header =
    mode === 'daily'
      ? `LexiGrid #${puzzleNumber} ${score}/${maxAttempts}${hardSuffix}`
      : `LexiGrid Practice #${sessionNumber} ${score}/${maxAttempts}${hardSuffix}`;

  const correctEmoji = highContrast ? '🟧' : '🟩';
  const presentEmoji = highContrast ? '🟦' : '🟨';
  const absentEmoji = '⬜';

  const grid = guesses
    .map((guess) =>
      guess.statuses
        .map((s) => {
          if (s === 'correct') return correctEmoji;
          if (s === 'present') return presentEmoji;
          return absentEmoji;
        })
        .join(''),
    )
    .join('\n');

  return `${header}\n\n${grid}`;
}

async function copyViaClipboard(text: string): Promise<boolean> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy
  }

  try {
    if (typeof document === 'undefined') return false;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

/**
 * Shares game results via the Web Share API when supported, falling back
 * to clipboard copy.
 */
export async function shareGameResult(text: string): Promise<ShareOutcome> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ text });
      return {
        ok: true,
        method: 'web-share',
        message: 'Results shared!',
      };
    } catch (error) {
      // If user dismissed the share sheet, do not force clipboard fallback unless needed
      if (error instanceof Error && error.name === 'AbortError') {
        return {
          ok: false,
          method: 'none',
          message: 'Share cancelled',
        };
      }
    }
  }

  const copied = await copyViaClipboard(text);
  if (copied) {
    return {
      ok: true,
      method: 'clipboard',
      message: 'Copied results to clipboard!',
    };
  }

  return {
    ok: false,
    method: 'none',
    message: 'Unable to copy results on this device',
  };
}
