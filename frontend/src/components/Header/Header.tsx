import { BarChart2, HelpCircle, Settings } from 'lucide-react';
import { Button } from '../Button/Button';

interface HeaderProps {
  onOpenHelp: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
  onNavigateHome?: () => void;
}

export function Header({
  onOpenHelp,
  onOpenStats,
  onOpenSettings,
  onNavigateHome,
}: HeaderProps) {
  return (
    <header className="w-full border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4">
        <button
          type="button"
          onClick={onNavigateHome}
          aria-label="LexiGrid Home"
          className="flex items-center gap-2.5 rounded-lg py-1 pr-2 text-left transition-opacity hover:opacity-85 cursor-pointer"
        >
          <div
            className="grid grid-cols-2 gap-0.5 rounded-lg bg-[var(--color-surface)] p-1 border border-[var(--color-border)]"
            aria-hidden="true"
          >
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--color-correct)]" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--color-present)]" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--color-absent)]" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--color-correct)]" />
          </div>
          <span className="text-[24px] font-bold tracking-tight text-[var(--color-text-primary)] leading-none">
            LexiGrid
          </span>
        </button>

        <nav aria-label="Header actions" className="flex items-center gap-1">
          <Button
            variant="icon"
            onClick={onOpenHelp}
            aria-label="How to play"
            title="How to play"
          >
            <HelpCircle className="h-5 w-5" aria-hidden="true" />
          </Button>
          <Button
            variant="icon"
            onClick={onOpenStats}
            aria-label="Statistics"
            title="Statistics"
          >
            <BarChart2 className="h-5 w-5" aria-hidden="true" />
          </Button>
          <Button
            variant="icon"
            onClick={onOpenSettings}
            aria-label="Settings"
            title="Settings"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </Button>
        </nav>
      </div>
    </header>
  );
}
