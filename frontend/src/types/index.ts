export type GameMode = 'daily' | 'practice';

export type TileStatus = 'empty' | 'tbd' | 'correct' | 'present' | 'absent';

export type GameStatus = 'playing' | 'won' | 'lost';

export type ThemePreference = 'light' | 'dark' | 'system';

export type ModalType = 'help' | 'statistics' | 'settings' | 'result' | null;

export type AppPage = 'game' | 'about' | 'contact';

export interface TileData {
  letter: string;
  status: TileStatus;
}

export interface EvaluatedGuess {
  word: string;
  statuses: TileStatus[];
}

export interface SettingsState {
  theme: ThemePreference;
  soundEnabled: boolean;
  hardMode: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
}

export interface ModeStatistics {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  maxStreak: number;
  guessDistribution: [number, number, number, number, number, number];
}
