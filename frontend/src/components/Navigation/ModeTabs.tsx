import { CalendarDays, Infinity as InfinityIcon } from 'lucide-react';
import type { GameMode } from '../../types';

interface ModeTabsProps {
  activeMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
}

export function ModeTabs({ activeMode, onSelectMode }: ModeTabsProps) {
  const tabs: { id: GameMode; label: string; icon: typeof CalendarDays }[] = [
    { id: 'daily', label: 'Daily Challenge', icon: CalendarDays },
    { id: 'practice', label: 'Unlimited Practice', icon: InfinityIcon },
  ];

  return (
    <div
      role="tablist"
      aria-label="Game modes"
      className="mx-auto grid w-full max-w-md grid-cols-2 gap-1.5 rounded-xl bg-[var(--color-surface)] p-1 border border-[var(--color-border)]"
    >
      {tabs.map(({ id, label, icon: Icon }) => {
        const isActive = activeMode === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectMode(id)}
            className={[
              'flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-all duration-150 cursor-pointer',
              isActive
                ? 'bg-[var(--color-surface-elevated)] text-[var(--color-text-primary)] shadow-sm border border-[var(--color-border)]'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
            ].join(' ')}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
