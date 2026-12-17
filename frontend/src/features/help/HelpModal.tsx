import { Modal } from '../../components/Modal/Modal';
import { Tile } from '../game/components/Tile';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HelpModal({ isOpen, onClose }: HelpModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="How To Play">
      <div className="space-y-4 text-sm text-[var(--color-text-secondary)]">
        <p className="text-[var(--color-text-primary)]">
          Guess the secret <strong>5-letter word</strong> in <strong>6 tries</strong>.
        </p>

        <ul className="list-disc space-y-1.5 pl-5">
          <li>Each guess must be a valid 5-letter English word.</li>
          <li>
            Press <strong>Enter</strong> to submit your guess.
          </li>
          <li>
            After each guess, the color of the tiles will change to show how close
            your guess was to the word.
          </li>
        </ul>

        <div className="border-t border-[var(--color-border)] pt-4 space-y-4">
          <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
            Examples
          </h3>

          <div className="space-y-1.5">
            <div className="flex gap-1.5">
              <Tile letter="W" status="correct" position={0} />
              <Tile letter="E" status="empty" position={1} />
              <Tile letter="A" status="empty" position={2} />
              <Tile letter="R" status="empty" position={3} />
              <Tile letter="Y" status="empty" position={4} />
            </div>
            <p>
              <strong>W</strong> is in the word and in the correct spot.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex gap-1.5">
              <Tile letter="P" status="empty" position={0} />
              <Tile letter="I" status="present" position={1} />
              <Tile letter="L" status="empty" position={2} />
              <Tile letter="O" status="empty" position={3} />
              <Tile letter="T" status="empty" position={4} />
            </div>
            <p>
              <strong>I</strong> is in the word but in the wrong spot.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex gap-1.5">
              <Tile letter="V" status="empty" position={0} />
              <Tile letter="A" status="empty" position={1} />
              <Tile letter="G" status="empty" position={2} />
              <Tile letter="U" status="absent" position={3} />
              <Tile letter="E" status="empty" position={4} />
            </div>
            <p>
              <strong>U</strong> is not in the word in any spot.
            </p>
          </div>
        </div>

        <div className="border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-muted)]">
          A new <strong>Daily Challenge</strong> puzzle is released every day at
          00:00 UTC. Switch to <strong>Unlimited Practice</strong> anytime for
          unlimited random puzzles.
        </div>
      </div>
    </Modal>
  );
}
