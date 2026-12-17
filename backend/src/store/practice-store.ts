import { randomUUID } from 'node:crypto';
import { pickPracticeWord } from '../engine/word-engine.js';

interface PracticePuzzleRecord {
  puzzleId: string;
  answer: string;
  createdAt: number;
}

const MAX_STORED_PUZZLES = 5000;
const practiceStore = new Map<string, PracticePuzzleRecord>();

export function createPracticePuzzle(
  excludeWords: readonly string[] = [],
): PracticePuzzleRecord {
  if (practiceStore.size >= MAX_STORED_PUZZLES) {
    const oldestKey = practiceStore.keys().next().value;
    if (oldestKey) {
      practiceStore.delete(oldestKey);
    }
  }

  const puzzleId = `practice-${randomUUID()}`;
  const answer = pickPracticeWord(excludeWords);
  const record: PracticePuzzleRecord = {
    puzzleId,
    answer,
    createdAt: Date.now(),
  };

  practiceStore.set(puzzleId, record);
  return record;
}

export function getPracticePuzzle(
  puzzleId: string,
): PracticePuzzleRecord | undefined {
  return practiceStore.get(puzzleId);
}
