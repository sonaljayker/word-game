import { useCallback, useMemo, useState } from 'react';
import { Header } from '../components/Header/Header';
import { AppLayout } from '../components/Layout/AppLayout';
import { ModeTabs } from '../components/Navigation/ModeTabs';
import { GameBoard } from '../features/game/components/GameBoard';
import { GameInfoBar } from '../features/game/components/GameInfoBar';
import { VirtualKeyboard } from '../features/game/components/VirtualKeyboard';
import { HelpModal } from '../features/help/HelpModal';
import { SettingsModal } from '../features/settings/SettingsModal';
import { ResultModal } from '../features/sharing/ResultModal';
import { StatisticsModal } from '../features/statistics/StatisticsModal';
import type {
  EvaluatedGuess,
  GameMode,
  GameStatus,
  ModalType,
  ModeStatistics,
  TileStatus,
} from '../types';
import { ThemeProvider } from './providers/ThemeProvider';

const MAX_ATTEMPTS = 6;
const WORD_LENGTH = 5;

const EMPTY_STATS: ModeStatistics = {
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  maxStreak: 0,
  guessDistribution: [0, 0, 0, 0, 0, 0],
};

function WordGameShell() {
  const [mode, setMode] = useState<GameMode>('daily');
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [guesses, setGuesses] = useState<EvaluatedGuess[]>([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [invalidRowIndex, setInvalidRowIndex] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const status: GameStatus = 'playing';
  const attemptsRemaining = MAX_ATTEMPTS - guesses.length;

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 1800);
  }, []);

  const triggerRowShake = useCallback((rowIndex: number) => {
    setInvalidRowIndex(rowIndex);
    window.setTimeout(() => {
      setInvalidRowIndex((prev) => (prev === rowIndex ? null : prev));
    }, 420);
  }, []);

  const handleKey = useCallback(
    (key: string) => {
      if (activeModal !== null) return;

      if (key === 'BACKSPACE') {
        setCurrentGuess((prev) => prev.slice(0, -1));
        return;
      }

      if (key === 'ENTER') {
        if (currentGuess.length < WORD_LENGTH) {
          triggerRowShake(guesses.length);
          showToast('Not enough letters');
          return;
        }
        showToast('Game engine will be connected in Phase 2');
        triggerRowShake(guesses.length);
        return;
      }

      if (/^[A-Z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
        setCurrentGuess((prev) => prev + key);
      }
    },
    [activeModal, currentGuess.length, guesses.length, showToast, triggerRowShake],
  );

  const handleModeChange = (nextMode: GameMode) => {
    setMode(nextMode);
    setGuesses([]);
    setCurrentGuess('');
  };

  const sessionLabel = useMemo(() => {
    if (mode === 'daily') {
      return new Date().toISOString().slice(0, 10) + ' UTC';
    }
    return 'Session #1';
  }, [mode]);

  const keyStatuses = useMemo<Record<string, TileStatus>>(() => ({}), []);

  return (
    <AppLayout
      header={
        <Header
          onOpenHelp={() => setActiveModal('help')}
          onOpenStats={() => setActiveModal('statistics')}
          onOpenSettings={() => setActiveModal('settings')}
        />
      }
    >
      <div className="flex w-full flex-col items-center gap-3">
        <h1 className="sr-only text-[28px] font-semibold">
          LexiGrid Word Puzzle
        </h1>

        <ModeTabs activeMode={mode} onSelectMode={handleModeChange} />

        <GameInfoBar
          mode={mode}
          sessionLabel={sessionLabel}
          attemptsRemaining={attemptsRemaining}
          status={status}
        />

        <div className="h-7 flex items-center justify-center" aria-live="polite">
          {toastMessage && (
            <div className="rounded-lg bg-[var(--color-text-primary)] px-3.5 py-1 text-xs font-semibold text-[var(--color-bg)] shadow-md">
              {toastMessage}
            </div>
          )}
        </div>
      </div>

      <GameBoard
        guesses={guesses}
        currentGuess={currentGuess}
        maxAttempts={MAX_ATTEMPTS}
        wordLength={WORD_LENGTH}
        invalidRowIndex={invalidRowIndex}
      />

      <VirtualKeyboard
        onKey={handleKey}
        keyStatuses={keyStatuses}
        disabled={activeModal !== null}
      />

      <HelpModal
        isOpen={activeModal === 'help'}
        onClose={() => setActiveModal(null)}
      />

      <StatisticsModal
        isOpen={activeModal === 'statistics'}
        onClose={() => setActiveModal(null)}
        mode={mode}
        statistics={EMPTY_STATS}
      />

      <SettingsModal
        isOpen={activeModal === 'settings'}
        onClose={() => setActiveModal(null)}
      />

      <ResultModal
        isOpen={activeModal === 'result'}
        onClose={() => setActiveModal(null)}
        status={status}
        mode={mode}
        answer="APPLE"
        attemptsUsed={guesses.length}
        onShare={() => showToast('Sharing will be wired in Phase 4')}
      />
    </AppLayout>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <WordGameShell />
    </ThemeProvider>
  );
}

export default App;
