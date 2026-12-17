import { useState } from 'react';
import { Award, Flame, RotateCcw, TrendingUp } from 'lucide-react';
import { Button } from '../../components/Button/Button';
import { Modal } from '../../components/Modal/Modal';
import type { CombinedStatistics } from '../../services/statistics.service';
import type { GameMode } from '../../types';

interface StatisticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: GameMode;
  allStatistics: CombinedStatistics;
  lastWinningAttempts?: number | null;
  onResetModeStats?: (mode: GameMode) => void;
}

export function StatisticsModal({
  isOpen,
  onClose,
  mode,
  allStatistics,
  lastWinningAttempts = null,
  onResetModeStats,
}: StatisticsModalProps) {
  const [selectedTab, setSelectedTab] = useState<GameMode | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const viewedMode = selectedTab ?? mode;

  const handleClose = () => {
    setSelectedTab(null);
    setConfirmReset(false);
    onClose();
  };

  const statistics = allStatistics[viewedMode];
  const winPercentage =
    statistics.gamesPlayed > 0
      ? Math.round((statistics.gamesWon / statistics.gamesPlayed) * 100)
      : 0;
  const gamesLost = Math.max(0, statistics.gamesPlayed - statistics.gamesWon);

  const totalWinningGuesses = statistics.guessDistribution.reduce(
    (sum, count, idx) => sum + count * (idx + 1),
    0,
  );
  const averageGuesses =
    statistics.gamesWon > 0
      ? (totalWinningGuesses / statistics.gamesWon).toFixed(1)
      : '—';

  const bestGuessIndex = statistics.guessDistribution.findIndex((c) => c > 0);
  const bestGuess = bestGuessIndex >= 0 ? `${bestGuessIndex + 1}/6` : '—';

  const maxBucket = Math.max(...statistics.guessDistribution, 1);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={`${viewedMode === 'daily' ? 'Daily' : 'Practice'} Statistics`}
    >
      <div className="space-y-5">
        <div
          role="tablist"
          aria-label="Statistics mode"
          className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1"
        >
          {(['daily', 'practice'] as const).map((tabMode) => {
            const active = viewedMode === tabMode;
            return (
              <button
                key={tabMode}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedTab(tabMode);
                  setConfirmReset(false);
                }}
                className={[
                  'rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                  active
                    ? 'bg-[var(--color-surface-elevated)] text-[var(--color-text-primary)] shadow-xs border border-[var(--color-border)]'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
                ].join(' ')}
              >
                {tabMode === 'daily' ? 'Daily Challenge' : 'Practice'}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="rounded-xl bg-[var(--color-surface)] p-2.5 border border-[var(--color-border)]">
            <div className="text-2xl font-bold">{statistics.gamesPlayed}</div>
            <div className="text-[11px] text-[var(--color-text-secondary)]">
              Played
            </div>
          </div>
          <div className="rounded-xl bg-[var(--color-surface)] p-2.5 border border-[var(--color-border)]">
            <div className="text-2xl font-bold">{winPercentage}%</div>
            <div className="text-[11px] text-[var(--color-text-secondary)]">
              Win Rate
            </div>
          </div>
          <div className="rounded-xl bg-[var(--color-surface)] p-2.5 border border-[var(--color-border)]">
            <div className="flex items-center justify-center gap-1 text-2xl font-bold">
              <Flame
                className="h-4 w-4 text-[var(--color-present)]"
                aria-hidden="true"
              />
              <span>{statistics.currentStreak}</span>
            </div>
            <div className="text-[11px] text-[var(--color-text-secondary)]">
              Current Streak
            </div>
          </div>
          <div className="rounded-xl bg-[var(--color-surface)] p-2.5 border border-[var(--color-border)]">
            <div className="flex items-center justify-center gap-1 text-2xl font-bold">
              <Award
                className="h-4 w-4 text-[var(--color-correct)]"
                aria-hidden="true"
              />
              <span>{statistics.maxStreak}</span>
            </div>
            <div className="text-[11px] text-[var(--color-text-secondary)]">
              Max Streak
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-2">
            <div className="text-xs text-[var(--color-text-secondary)]">
              Wins / Losses
            </div>
            <div className="mt-0.5 text-sm font-semibold">
              {statistics.gamesWon} / {gamesLost}
            </div>
          </div>
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-2">
            <div className="flex items-center justify-center gap-1 text-xs text-[var(--color-text-secondary)]">
              <TrendingUp className="h-3 w-3" aria-hidden="true" />
              <span>Avg Guesses</span>
            </div>
            <div className="mt-0.5 text-sm font-semibold">{averageGuesses}</div>
          </div>
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-2">
            <div className="text-xs text-[var(--color-text-secondary)]">
              Best Solve
            </div>
            <div className="mt-0.5 text-sm font-semibold">{bestGuess}</div>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
            Guess Distribution
          </h3>
          {statistics.gamesPlayed === 0 ? (
            <p className="rounded-lg border border-dashed border-[var(--color-border)] py-4 text-center text-xs text-[var(--color-text-muted)]">
              Complete a puzzle to see your guess distribution.
            </p>
          ) : (
            <div className="space-y-1.5">
              {statistics.guessDistribution.map((count, idx) => {
                const attemptNumber = idx + 1;
                const isLatestWin =
                  viewedMode === mode && lastWinningAttempts === attemptNumber;
                const widthPercent = Math.max(
                  Math.round((count / maxBucket) * 100),
                  count > 0 ? 12 : 8,
                );
                return (
                  <div key={idx} className="flex items-center gap-2 text-xs">
                    <span className="w-3 font-semibold text-[var(--color-text-secondary)]">
                      {attemptNumber}
                    </span>
                    <div className="flex-1">
                      <div
                        style={{ width: `${widthPercent}%` }}
                        className={[
                          'flex h-6 items-center justify-end rounded px-2 font-semibold text-white transition-all',
                          isLatestWin
                            ? 'bg-[var(--color-correct)] ring-2 ring-[var(--color-present)]'
                            : count > 0
                              ? 'bg-[var(--color-correct)]'
                              : 'bg-[var(--color-absent)]',
                        ].join(' ')}
                      >
                        {count}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {onResetModeStats && statistics.gamesPlayed > 0 && (
          <div className="border-t border-[var(--color-border)] pt-3 flex items-center justify-end gap-2">
            {confirmReset ? (
              <>
                <span className="text-xs text-[var(--color-text-secondary)] mr-auto">
                  Clear {viewedMode} stats?
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    onResetModeStats(viewedMode);
                    setConfirmReset(false);
                  }}
                  className="!text-[var(--color-danger)]"
                >
                  Confirm Reset
                </Button>
              </>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Stats</span>
              </Button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
