import { useMemo, useState } from 'react';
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
import {
  formatShareText,
  shareGameResult,
} from '../features/sharing/share.service';
import { StatisticsModal } from '../features/statistics/StatisticsModal';
import type { ModalType } from '../types';
import { ThemeProvider, useThemeSettings } from './providers/ThemeProvider';

function WordGameShell() {
  const { settings } = useThemeSettings();
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const {
    mode,
    activeSession,
    dailySession,
    practiceSession,
    allStatistics,
    currentGuess,
    invalidRowIndex,
    revealingRowIndex,
    winningRowIndex,
    isAnimating,
    toastMessage,
    keyStatuses,
    sessionLabel,
    handleKey,
    switchMode,
    handleNewPracticeGame,
    handleResetStatistics,
  } = useWordGame({
    hardMode: settings.hardMode,
    reducedMotion: settings.reducedMotion,
    soundEnabled: settings.soundEnabled,
    isModalOpen: activeModal !== null,
    onGameComplete: () => {
      setShareFeedback(null);
      setActiveModal('result');
    },
  });

  const attemptsRemaining =
    activeSession.maxAttempts - activeSession.guesses.length;

  const shareText = useMemo(() => {
    if (activeSession.status === 'playing') return '';
    return formatShareText({
      mode,
      puzzleNumber: dailySession.puzzleNumber,
      sessionNumber: practiceSession.sessionNumber,
      guesses: activeSession.guesses,
      status: activeSession.status,
      maxAttempts: activeSession.maxAttempts,
      highContrast: settings.highContrast,
      hardMode: settings.hardMode,
    });
  }, [
    activeSession.guesses,
    activeSession.maxAttempts,
    activeSession.status,
    dailySession.puzzleNumber,
    mode,
    practiceSession.sessionNumber,
    settings.hardMode,
    settings.highContrast,
  ]);

  const handleShare = async () => {
    if (!shareText) return;
    const outcome = await shareGameResult(shareText);
    setShareFeedback(outcome.message);
    window.setTimeout(() => {
      setShareFeedback((prev) => (prev === outcome.message ? null : prev));
    }, 2500);
  };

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
              ? () => {
                  setShareFeedback(null);
                  setActiveModal('result');
                }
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
        allStatistics={allStatistics}
        lastWinningAttempts={
          activeSession.status === 'won' ? activeSession.guesses.length : null
        }
        onResetModeStats={handleResetStatistics}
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
        sharePreview={shareText}
        shareFeedback={shareFeedback}
        onShare={() => {
          void handleShare();
        }}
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
