import { useState } from 'react';
import { Header } from '../components/Header/Header';
import { AppLayout } from '../components/Layout/AppLayout';
import { ModeTabs } from '../components/Navigation/ModeTabs';
import { GameBoard } from '../features/game/components/GameBoard';
import { GameInfoBar } from '../features/game/components/GameInfoBar';
import { VirtualKeyboard } from '../features/game/components/VirtualKeyboard';
import { useWordGame } from '../features/game/hooks/useWordGame';
import { HelpModal } from '../features/help/HelpModal';
import { SettingsModal } from '../features/settings/SettingsModal';
import { ResultModal } from '../features/sharing/ResultModal';
import { StatisticsModal } from '../features/statistics/StatisticsModal';
import type { ModalType } from '../types';
import { ThemeProvider, useThemeSettings } from './providers/ThemeProvider';

function WordGameShell() {
  const { settings } = useThemeSettings();
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  const {
    mode,
    activeSession,
    statistics,
    currentGuess,
    invalidRowIndex,
    revealingRowIndex,
    winningRowIndex,
    isAnimating,
    toastMessage,
    keyStatuses,
    sessionLabel,
    showToast,
    handleKey,
    switchMode,
    handleNewPracticeGame,
  } = useWordGame({
    hardMode: settings.hardMode,
    reducedMotion: settings.reducedMotion,
    isModalOpen: activeModal !== null,
    onGameComplete: () => setActiveModal('result'),
  });

  const attemptsRemaining =
    activeSession.maxAttempts - activeSession.guesses.length;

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

        <ModeTabs activeMode={mode} onSelectMode={switchMode} />

        <GameInfoBar
          mode={mode}
          sessionLabel={sessionLabel}
          attemptsRemaining={attemptsRemaining}
          status={activeSession.status}
          onNewPracticeGame={
            mode === 'practice' ? handleNewPracticeGame : undefined
          }
          onOpenResult={
            activeSession.status !== 'playing'
              ? () => setActiveModal('result')
              : undefined
          }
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
        guesses={activeSession.guesses}
        currentGuess={currentGuess}
        maxAttempts={activeSession.maxAttempts}
        wordLength={activeSession.wordLength}
        invalidRowIndex={invalidRowIndex}
        revealingRowIndex={revealingRowIndex}
        winningRowIndex={winningRowIndex}
      />

      <VirtualKeyboard
        onKey={handleKey}
        keyStatuses={keyStatuses}
        disabled={
          activeModal !== null ||
          isAnimating ||
          activeSession.status !== 'playing'
        }
      />

      <HelpModal
        isOpen={activeModal === 'help'}
        onClose={() => setActiveModal(null)}
      />

      <StatisticsModal
        isOpen={activeModal === 'statistics'}
        onClose={() => setActiveModal(null)}
        mode={mode}
        statistics={statistics}
      />

      <SettingsModal
        isOpen={activeModal === 'settings'}
        onClose={() => setActiveModal(null)}
      />

      <ResultModal
        isOpen={activeModal === 'result'}
        onClose={() => setActiveModal(null)}
        status={activeSession.status}
        mode={mode}
        answer={activeSession.answer}
        attemptsUsed={activeSession.guesses.length}
        maxAttempts={activeSession.maxAttempts}
        onShare={() => showToast('Sharing will be wired in Phase 4')}
        onNewPracticeGame={
          mode === 'practice'
            ? () => {
                setActiveModal(null);
                handleNewPracticeGame();
              }
            : undefined
        }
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
