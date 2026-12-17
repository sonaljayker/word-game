import type { CSSProperties } from 'react';
import { RotateCcw, Share2, Trophy, XCircle } from 'lucide-react';
import { Button } from '../../components/Button/Button';
import { Modal } from '../../components/Modal/Modal';
import type { GameMode, GameStatus } from '../../types';

interface ResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: GameStatus;
  mode: GameMode;
  answer: string;
  attemptsUsed: number;
  maxAttempts?: number;
  sharePreview?: string;
  onShare: () => void;
  onNewPracticeGame?: () => void;
  shareFeedback?: string | null;
}

const WIN_TITLES = [
  'Genius!',
  'Magnificent!',
  'Impressive!',
  'Splendid!',
  'Great!',
  'Phew!',
] as const;

const CONFETTI_PIECES = [
  { left: '12%', x: '-26px', delay: '0ms', color: '#538D4E' },
  { left: '24%', x: '18px', delay: '60ms', color: '#B59F3B' },
  { left: '38%', x: '-14px', delay: '110ms', color: '#538D4E' },
  { left: '52%', x: '24px', delay: '40ms', color: '#3B82F6' },
  { left: '66%', x: '-20px', delay: '90ms', color: '#B59F3B' },
  { left: '78%', x: '28px', delay: '130ms', color: '#538D4E' },
  { left: '88%', x: '-16px', delay: '70ms', color: '#F59E0B' },
] as const;

export function ResultModal({
  isOpen,
  onClose,
  status,
  mode,
  answer,
  attemptsUsed,
  maxAttempts = 6,
  sharePreview,
  onShare,
  onNewPracticeGame,
  shareFeedback = null,
}: ResultModalProps) {
  const isWin = status === 'won';
  const winHeadline =
    WIN_TITLES[Math.max(0, Math.min(WIN_TITLES.length - 1, attemptsUsed - 1))];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isWin ? 'Puzzle Solved!' : 'Better Luck Next Time'}
    >
      <div className="relative overflow-hidden space-y-5 text-center">
        {isWin && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-32 overflow-hidden"
          >
            {CONFETTI_PIECES.map((piece, index) => (
              <span
                key={index}
                style={
                  {
                    left: piece.left,
                    backgroundColor: piece.color,
                    animationDelay: piece.delay,
                    '--confetti-x': piece.x,
                  } as CSSProperties
                }
                className="animate-confetti absolute top-0 h-2.5 w-2 rounded-xs"
              />
            ))}
          </div>
        )}

        <div
          className={[
            'animate-result-pop rounded-xl border p-4',
            isWin
              ? 'border-[var(--color-correct)] bg-[var(--color-correct)]/10'
              : 'border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10',
          ].join(' ')}
        >
          <div className="flex items-center justify-center gap-2">
            {isWin ? (
              <Trophy
                className="h-5 w-5 text-[var(--color-correct)]"
                aria-hidden="true"
              />
            ) : (
              <XCircle
                className="h-5 w-5 text-[var(--color-danger)]"
                aria-hidden="true"
              />
            )}
            <span className="text-sm font-bold uppercase tracking-wider text-[var(--color-text-primary)]">
              {isWin
                ? `${winHeadline} (${attemptsUsed}/${maxAttempts})`
                : 'You Lost — Out of Guesses'}
            </span>
          </div>

          <p className="mt-2 text-xs uppercase tracking-wider text-[var(--color-text-secondary)]">
            {isWin ? 'Winning Word' : 'The Secret Word Was'}
          </p>
          <p className="mt-1 text-2xl font-bold tracking-[0.2em] text-[var(--color-text-primary)]">
            {answer}
          </p>
        </div>

        {sharePreview && (
          <pre
            aria-label="Shareable pattern preview"
            className="mx-auto inline-block rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-left font-sans text-sm leading-snug text-[var(--color-text-primary)] whitespace-pre-wrap"
          >
            {sharePreview}
          </pre>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button variant="primary" onClick={onShare}>
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>Share Result</span>
          </Button>
          {mode === 'practice' && onNewPracticeGame && (
            <Button variant="secondary" onClick={onNewPracticeGame}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>New Practice Game</span>
            </Button>
          )}
        </div>

        {shareFeedback && (
          <p
            role="status"
            aria-live="polite"
            className="text-xs font-medium text-[var(--color-correct)]"
          >
            {shareFeedback}
          </p>
        )}
      </div>
    </Modal>
  );
}
