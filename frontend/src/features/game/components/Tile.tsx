import type { TileStatus } from '../../../types';

interface TileProps {
  letter: string;
  status: TileStatus;
  position: number;
  isRevealing?: boolean;
  isWinning?: boolean;
}

const STATUS_CLASS: Record<TileStatus, string> = {
  empty: 'tile-empty',
  tbd: 'tile-tbd animate-tile-pop',
  correct: 'tile-correct',
  present: 'tile-present',
  absent: 'tile-absent',
};

const STATUS_ANNOUNCEMENT: Record<TileStatus, string> = {
  empty: 'empty',
  tbd: 'entered',
  correct: 'correct',
  present: 'present in another spot',
  absent: 'not in word',
};

export function Tile({
  letter,
  status,
  position,
  isRevealing = false,
  isWinning = false,
}: TileProps) {
  const ariaLabel = letter
    ? `${letter}, ${STATUS_ANNOUNCEMENT[status]}`
    : 'Empty tile';

  const animationStyle = isRevealing
    ? { animationDelay: `${position * 90}ms` }
    : isWinning
      ? { animationDelay: `${position * 70}ms` }
      : undefined;

  return (
    <div
      role="img"
      aria-label={ariaLabel}
      style={animationStyle}
      className={[
        'flex h-13 w-13 sm:h-15 sm:w-15 items-center justify-center rounded-lg border-2 text-[28px] sm:text-[32px] font-bold uppercase select-none transition-colors duration-150',
        STATUS_CLASS[status],
        isRevealing ? 'animate-tile-flip' : '',
        isWinning ? 'animate-tile-bounce' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span>{letter}</span>
      {status !== 'empty' && status !== 'tbd' && (
        <span className="sr-only">({STATUS_ANNOUNCEMENT[status]})</span>
      )}
    </div>
  );
}
