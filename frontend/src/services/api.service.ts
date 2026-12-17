import type { EvaluatedGuess, GameStatus } from '../types';

export interface RemoteDailyMetadata {
  puzzleId: string;
  puzzleNumber: number;
  wordLength: number;
  maxAttempts: number;
}

export interface RemotePracticeStart {
  puzzleId: string;
  wordLength: number;
  maxAttempts: number;
}

export interface RemoteGuessResponse {
  accepted: boolean;
  evaluatedGuess?: EvaluatedGuess;
  status?: GameStatus;
  answer?: string;
  errorCode?: string;
  errorMessage?: string;
}

const API_BASE = '/api';

async function fetchWithTimeout(
  input: string,
  init?: RequestInit,
  timeoutMs = 2000,
): Promise<Response | null> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    const response = await fetch(input, { ...init, signal: controller.signal });
    window.clearTimeout(timer);
    return response;
  } catch {
    return null;
  }
}

export async function fetchDailyMetadata(): Promise<RemoteDailyMetadata | null> {
  const res = await fetchWithTimeout(`${API_BASE}/daily`);
  if (!res || !res.ok) return null;
  return (await res.json()) as RemoteDailyMetadata;
}

export async function submitDailyGuessRemote(payload: {
  puzzleId: string;
  guess: string;
  previousGuesses: readonly EvaluatedGuess[];
  hardMode: boolean;
}): Promise<RemoteGuessResponse | null> {
  const res = await fetchWithTimeout(`${API_BASE}/daily/guess`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res) return null;
  return (await res.json()) as RemoteGuessResponse;
}

export async function startPracticeRemote(
  excludeWords: readonly string[],
): Promise<RemotePracticeStart | null> {
  const res = await fetchWithTimeout(`${API_BASE}/practice/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ excludeWords }),
  });
  if (!res || !res.ok) return null;
  return (await res.json()) as RemotePracticeStart;
}

export async function submitPracticeGuessRemote(payload: {
  puzzleId: string;
  guess: string;
  previousGuesses: readonly EvaluatedGuess[];
  hardMode: boolean;
}): Promise<RemoteGuessResponse | null> {
  const res = await fetchWithTimeout(`${API_BASE}/practice/guess`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res) return null;
  return (await res.json()) as RemoteGuessResponse;
}
