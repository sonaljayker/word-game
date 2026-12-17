import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getUtcDateKey } from '../../../data/daily-schedule';
import {
  loadOrCreateDailySession,
  loadOrCreatePracticeSession,
  saveDailySession,
  savePracticeSession,
  startNewPracticeSession,
  type DailySessionData,
  type PracticeSessionData,
} from '../../../services/puzzle.service';
import {
  loadAllStatistics,
  recordCompletedGame,
  resetModeStatistics,
  type CombinedStatistics,
} from '../../../services/statistics.service';
import { STORAGE_KEYS } from '../../../services/storage.service';
import type { GameMode } from '../../../types';
import {
  getKeyboardStatuses,
  submitGuess,
} from '../engine';
import {
  playInvalidSound,
  playKeySound,
  playLossSound,
  playWinSound,
} from '../../../utils/sound';

interface UseWordGameOptions {
  hardMode: boolean;
  reducedMotion: boolean;
  soundEnabled: boolean;
  isModalOpen: boolean;
  onGameComplete?: () => void;
}

export function useWordGame({
  hardMode,
  reducedMotion,
  soundEnabled,
  isModalOpen,
  onGameComplete,
}: UseWordGameOptions) {
  const [mode, setMode] = useState<GameMode>('daily');
  const [dailySession, setDailySession] = useState<DailySessionData>(() =>
    loadOrCreateDailySession(),
  );
  const [practiceSession, setPracticeSession] = useState<PracticeSessionData>(
    () => loadOrCreatePracticeSession(),
  );
  const [statistics, setStatistics] = useState<CombinedStatistics>(() =>
    loadAllStatistics(),
  );

  const [currentGuess, setCurrentGuess] = useState('');
  const [invalidRowIndex, setInvalidRowIndex] = useState<number | null>(null);
  const [revealingRowIndex, setRevealingRowIndex] = useState<number | null>(null);
  const [winningRowIndex, setWinningRowIndex] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);

  const activeSession = mode === 'daily' ? dailySession : practiceSession;

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2000);
  }, []);

  const triggerRowShake = useCallback((rowIndex: number) => {
    setInvalidRowIndex(rowIndex);
    window.setTimeout(() => {
      setInvalidRowIndex((prev) => (prev === rowIndex ? null : prev));
    }, 420);
  }, []);

  // Sync UTC day transitions on focus or interval
  useEffect(() => {
    const checkUtcDayTransition = () => {
      const currentUtcKey = getUtcDateKey();
      if (dailySession.puzzleId !== currentUtcKey) {
        const nextDaily = loadOrCreateDailySession();
        setDailySession(nextDaily);
        if (mode === 'daily') {
          setCurrentGuess('');
        }
      }
    };

    window.addEventListener('focus', checkUtcDayTransition);
    const intervalId = window.setInterval(checkUtcDayTransition, 60_000);

    return () => {
      window.removeEventListener('focus', checkUtcDayTransition);
      window.clearInterval(intervalId);
    };
  }, [dailySession.puzzleId, mode]);

  // Cross-tab Local Storage synchronization
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.DAILY_SESSION) {
        setDailySession(loadOrCreateDailySession());
      } else if (event.key === STORAGE_KEYS.PRACTICE_SESSION) {
        setPracticeSession(loadOrCreatePracticeSession());
      } else if (event.key === STORAGE_KEYS.STATISTICS) {
        setStatistics(loadAllStatistics());
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleKey = useCallback(
    (key: string) => {
      if (isModalOpen || isAnimating) return;
      if (activeSession.status !== 'playing') return;

      if (key === 'BACKSPACE') {
        if (currentGuess.length > 0) {
          playKeySound(soundEnabled);
          setCurrentGuess((prev) => prev.slice(0, -1));
        }
        return;
      }

      if (key === 'ENTER') {
        const rowIndex = activeSession.guesses.length;
        const result = submitGuess(activeSession, currentGuess, { hardMode });

        if (!result.accepted) {
          playInvalidSound(soundEnabled);
          triggerRowShake(rowIndex);
          showToast(result.errorMessage ?? 'Invalid guess');
          return;
        }

        playKeySound(soundEnabled);

        const revealDuration = reducedMotion ? 0 : 480;
        setCurrentGuess('');

        if (mode === 'daily') {
          const updatedDaily: DailySessionData = {
            ...result.state,
            mode: 'daily',
            puzzleNumber: dailySession.puzzleNumber,
          };
          setDailySession(updatedDaily);
          saveDailySession(updatedDaily);
        } else {
          const updatedPractice: PracticeSessionData = {
            ...result.state,
            mode: 'practice',
            sessionNumber: practiceSession.sessionNumber,
            recentAnswers: practiceSession.recentAnswers,
          };
          setPracticeSession(updatedPractice);
          savePracticeSession(updatedPractice);
        }

        if (!reducedMotion) {
          setIsAnimating(true);
          setRevealingRowIndex(rowIndex);
        }

        window.setTimeout(() => {
          setRevealingRowIndex(null);
          setIsAnimating(false);

          if (result.state.status !== 'playing') {
            if (result.state.status === 'won') {
              playWinSound(soundEnabled);
              if (!reducedMotion) {
                setWinningRowIndex(rowIndex);
                window.setTimeout(() => setWinningRowIndex(null), 700);
              }
            } else {
              playLossSound(soundEnabled);
              if (!reducedMotion) {
                triggerRowShake(rowIndex);
              }
              showToast(result.state.answer);
            }

            const updatedStats = recordCompletedGame(mode, {
              puzzleId: result.state.puzzleId,
              won: result.state.status === 'won',
              attemptsUsed: result.state.guesses.length,
              completedAt: new Date().toISOString(),
            });
            setStatistics(updatedStats);

            if (onGameComplete) {
              window.setTimeout(onGameComplete, reducedMotion ? 100 : 450);
            }
          }
        }, revealDuration);

        return;
      }

      if (/^[A-Z]$/.test(key) && currentGuess.length < activeSession.wordLength) {
        playKeySound(soundEnabled);
        setCurrentGuess((prev) => prev + key);
      }
    },
    [
      activeSession,
      currentGuess,
      dailySession.puzzleNumber,
      hardMode,
      isAnimating,
      isModalOpen,
      mode,
      onGameComplete,
      practiceSession.recentAnswers,
      practiceSession.sessionNumber,
      reducedMotion,
      showToast,
      soundEnabled,
      triggerRowShake,
    ],
  );

  const switchMode = useCallback((nextMode: GameMode) => {
    setMode(nextMode);
    setCurrentGuess('');
    setInvalidRowIndex(null);
    setRevealingRowIndex(null);
    setWinningRowIndex(null);
  }, []);

  const handleNewPracticeGame = useCallback(() => {
    const nextPractice = startNewPracticeSession(practiceSession);
    setPracticeSession(nextPractice);
    setCurrentGuess('');
    setInvalidRowIndex(null);
    setRevealingRowIndex(null);
    setWinningRowIndex(null);
  }, [practiceSession]);

  const handleResetStatistics = useCallback((targetMode: GameMode) => {
    const updated = resetModeStatistics(targetMode);
    setStatistics(updated);
  }, []);

  const keyStatuses = useMemo(
    () => getKeyboardStatuses(activeSession.guesses),
    [activeSession.guesses],
  );

  const sessionLabel = useMemo(() => {
    if (mode === 'daily') {
      return `#${dailySession.puzzleNumber} · ${dailySession.puzzleId} UTC`;
    }
    return `Session #${practiceSession.sessionNumber}`;
  }, [
    dailySession.puzzleId,
    dailySession.puzzleNumber,
    mode,
    practiceSession.sessionNumber,
  ]);

  return {
    mode,
    activeSession,
    dailySession,
    practiceSession,
    statistics: statistics[mode],
    allStatistics: statistics,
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
    handleResetStatistics,
  };
}
