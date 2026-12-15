import { RotateCcw } from 'lucide-react';
import { Button } from '../../../components/Button/Button';
import type { GameMode, GameStatus } from '../../../types';

interface GameInfoBarProps {
  mode: GameMode;
  sessionLabel: string;
  attemptsRemaining: number;
  status: GameStatus;
  onNewPracticeGame?: () => void;
  onOpenResult?: () => void;
}

const STATUS_LABELS: Record<GameStatus, { text: string; className: string }> = {
  playing: {
    text: 'In Progress',
    className:
      'bg-[var(--color-surface)] text-[var(--color-text-secondary)] border-[var(--color-border)]',
  },
  won: {
    text: 'Solved',
    className:
      'bg-[var(--color-correct)] text-white border-[var(--color-correct)]',
  },
  lost: {
    text: 'Out of Guesses',
    className: 'bg-[var(--color-absent)] text-white border-[var(--color-absent)]',
  },
};

export function GameInfoBar({
  mode,
  sessionLabel,
  attemptsRemaining,
  status,
  onNewPracticeGame,
  onOpenResult,
}: GameInfoBarProps) {
  const statusInfo = STATUS_LABELS[status];

  return (
    <section
      aria-label="Game status"
      className="flex w-full max-w-md flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-xs sm:text-sm"
    >
      <div className="flex items-center gap-2">
        <span className="font-semibold text-[var(--color-text-primary)]">
          {mode === 'daily' ? 'Daily' : 'Practice'}
        </span>
        <span className="text-[var(--color-text-muted)]" aria-hidden="true">
          •
        </span>
        <span className="text-[var(--color-text-secondary)]">{sessionLabel}</span>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-[var(--color-text-secondary)]">
          Left:{' '}
          <strong className="font-semibold text-[var(--color-text-primary)]">
            {attemptsRemaining}
          </strong>
        </span>

        {status !== 'playing' && onOpenResult ? (
          <button
            type="button"
            onClick={onOpenResult}
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold cursor-pointer hover:opacity-90 ${statusInfo.className}`}
          >
            {statusInfo.text}
          </button>
        ) : (
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusInfo.className}`}
          >
            {statusInfo.text}
          </span>
        )}

        {mode === 'practice' && onNewPracticeGame && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onNewPracticeGame}
            aria-label="New practice game"
            title="New practice game"
            className="!px-2 !py-1 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">New</span>
          </Button>
        )}
      </div>
    </section>
  );
}
