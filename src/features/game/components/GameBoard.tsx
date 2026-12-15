import type { EvaluatedGuess, TileStatus } from '../../../types';
import { Tile } from './Tile';

interface GameBoardProps {
  guesses: EvaluatedGuess[];
  currentGuess: string;
  maxAttempts?: number;
  wordLength?: number;
  invalidRowIndex?: number | null;
  revealingRowIndex?: number | null;
  winningRowIndex?: number | null;
}

export function GameBoard({
  guesses,
  currentGuess,
  maxAttempts = 6,
  wordLength = 5,
  invalidRowIndex = null,
  revealingRowIndex = null,
  winningRowIndex = null,
}: GameBoardProps) {
  const rows = Array.from({ length: maxAttempts }, (_, rowIndex) => {
    const submitted = guesses[rowIndex];
    const isCurrentRow = rowIndex === guesses.length;

    const tiles = Array.from({ length: wordLength }, (_, colIndex) => {
      if (submitted) {
        return {
          letter: submitted.word[colIndex] ?? '',
          status: (submitted.statuses[colIndex] ?? 'absent') as TileStatus,
        };
      }

      if (isCurrentRow) {
        const letter = currentGuess[colIndex] ?? '';
        return {
          letter,
          status: (letter ? 'tbd' : 'empty') as TileStatus,
        };
      }

      return {
        letter: '',
        status: 'empty' as TileStatus,
      };
    });

    return {
      rowIndex,
      tiles,
      isInvalid: invalidRowIndex === rowIndex,
      isRevealing: revealingRowIndex === rowIndex,
      isWinning: winningRowIndex === rowIndex,
    };
  });

  return (
    <div
      role="grid"
      aria-label="Word puzzle board"
      className="flex flex-col items-center justify-center gap-1.5 sm:gap-2 py-1"
    >
      {rows.map((row) => (
        <div
          key={row.rowIndex}
          role="row"
          aria-label={`Guess ${row.rowIndex + 1}`}
          className={[
            'grid grid-cols-5 gap-1.5 sm:gap-2',
            row.isInvalid ? 'animate-row-shake' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {row.tiles.map((tile, colIndex) => (
            <Tile
              key={colIndex}
              letter={tile.letter}
              status={tile.status}
              position={colIndex}
              isRevealing={row.isRevealing}
              isWinning={row.isWinning}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
