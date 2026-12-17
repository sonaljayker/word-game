import { useCallback, useEffect, useState } from 'react';
import { Delete, CornerDownLeft } from 'lucide-react';
import type { TileStatus } from '../../../types';

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE'],
] as const;

interface VirtualKeyboardProps {
  onKey: (key: string) => void;
  keyStatuses?: Record<string, TileStatus>;
  disabled?: boolean;
}

const KEY_STATUS_CLASSES: Record<TileStatus, string> = {
  empty:
    'bg-[var(--color-key-bg)] text-[var(--color-key-text)] border border-[var(--color-key-border)] hover:bg-[var(--color-key-hover)]',
  tbd: 'bg-[var(--color-key-bg)] text-[var(--color-key-text)] border border-[var(--color-key-border)] hover:bg-[var(--color-key-hover)]',
  correct: 'tile-correct border border-transparent',
  present: 'tile-present border border-transparent',
  absent: 'tile-absent border border-transparent',
};

export function VirtualKeyboard({
  onKey,
  keyStatuses = {},
  disabled = false,
}: VirtualKeyboardProps) {
  const [pressedKey, setPressedKey] = useState<string | null>(null);

  const triggerKey = useCallback(
    (key: string) => {
      if (disabled) return;
      setPressedKey(key);
      onKey(key);
      window.setTimeout(() => {
        setPressedKey((prev) => (prev === key ? null : prev));
      }, 100);
    },
    [disabled, onKey],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (disabled) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === 'Enter') {
        event.preventDefault();
        triggerKey('ENTER');
        return;
      }

      if (event.key === 'Backspace') {
        event.preventDefault();
        triggerKey('BACKSPACE');
        return;
      }

      if (/^[a-zA-Z]$/.test(event.key)) {
        triggerKey(event.key.toUpperCase());
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, triggerKey]);

  return (
    <div
      role="group"
      aria-label="Virtual keyboard"
      className="flex w-full max-w-[500px] flex-col gap-1.5 select-none"
    >
      {KEYBOARD_ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className="flex w-full justify-center gap-1 sm:gap-1.5">
          {row.map((key) => {
            const isAction = key === 'ENTER' || key === 'BACKSPACE';
            const status = keyStatuses[key] ?? 'empty';
            const isPressed = pressedKey === key;

            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                onClick={() => triggerKey(key)}
                aria-label={
                  key === 'ENTER'
                    ? 'Submit guess'
                    : key === 'BACKSPACE'
                      ? 'Delete letter'
                      : `${key}${status !== 'empty' ? `, ${status}` : ''}`
                }
                className={[
                  'flex h-12 sm:h-13 items-center justify-center rounded-md font-semibold uppercase transition-transform duration-100 cursor-pointer disabled:opacity-60',
                  isAction ? 'flex-[1.5] px-2 text-xs' : 'flex-1 text-sm sm:text-base',
                  KEY_STATUS_CLASSES[status],
                  isPressed ? 'animate-key-press' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {key === 'BACKSPACE' ? (
                  <Delete className="h-5 w-5" aria-hidden="true" />
                ) : key === 'ENTER' ? (
                  <span className="flex items-center gap-1">
                    <CornerDownLeft className="h-3.5 w-3.5 hidden sm:inline" aria-hidden="true" />
                    <span>Enter</span>
                  </span>
                ) : (
                  key
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
