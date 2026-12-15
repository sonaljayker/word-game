import { RotateCcw, Share2 } from 'lucide-react';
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isWin ? 'Puzzle Solved!' : 'Better Luck Next Time'}
    >
      <div className="space-y-5 text-center">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p className="text-xs uppercase tracking-wider text-[var(--color-text-secondary)]">
            {isWin ? `Solved in ${attemptsUsed} / ${maxAttempts}` : 'The word was'}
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
