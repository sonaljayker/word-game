import { Modal } from '../../components/Modal/Modal';
import type { GameMode, ModeStatistics } from '../../types';

interface StatisticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: GameMode;
  statistics: ModeStatistics;
}

export function StatisticsModal({
  isOpen,
  onClose,
  mode,
  statistics,
}: StatisticsModalProps) {
  const winPercentage =
    statistics.gamesPlayed > 0
      ? Math.round((statistics.gamesWon / statistics.gamesPlayed) * 100)
      : 0;

  const maxBucket = Math.max(...statistics.guessDistribution, 1);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${mode === 'daily' ? 'Daily' : 'Practice'} Statistics`}
    >
      <div className="space-y-6">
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
            <div className="text-2xl font-bold">{statistics.currentStreak}</div>
            <div className="text-[11px] text-[var(--color-text-secondary)]">
              Current Streak
            </div>
          </div>
          <div className="rounded-xl bg-[var(--color-surface)] p-2.5 border border-[var(--color-border)]">
            <div className="text-2xl font-bold">{statistics.maxStreak}</div>
            <div className="text-[11px] text-[var(--color-text-secondary)]">
              Max Streak
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
            Guess Distribution
          </h3>
          <div className="space-y-1.5">
            {statistics.guessDistribution.map((count, idx) => {
              const widthPercent = Math.max(
                Math.round((count / maxBucket) * 100),
                count > 0 ? 10 : 7,
              );
              return (
                <div key={idx} className="flex items-center gap-2 text-xs">
                  <span className="w-3 font-semibold text-[var(--color-text-secondary)]">
                    {idx + 1}
                  </span>
                  <div className="flex-1">
                    <div
                      style={{ width: `${widthPercent}%` }}
                      className={[
                        'flex h-6 items-center justify-end rounded px-2 font-semibold text-white transition-all',
                        count > 0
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
        </div>
      </div>
    </Modal>
  );
}
