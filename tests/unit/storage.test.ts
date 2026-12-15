import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  CURRENT_STORAGE_VERSION,
  readStorage,
  removeStorage,
  writeStorage,
} from '../../src/services/storage.service';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('storage.service', () => {
  const originalWindow = globalThis.window;

  beforeEach(() => {
    (globalThis as unknown as { window: { localStorage: Storage } }).window = {
      localStorage: createMemoryStorage(),
    };
  });

  afterEach(() => {
    (globalThis as unknown as { window: typeof originalWindow }).window =
      originalWindow;
  });

  it('writes and reads versioned payloads', () => {
    expect(writeStorage('wordle:test', { count: 42 })).toBe(true);
    const read = readStorage('wordle:test', { count: 0 });
    expect(read).toEqual({ count: 42 });

    const raw = window.localStorage.getItem('wordle:test');
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw!).version).toBe(CURRENT_STORAGE_VERSION);
  });

  it('returns fallback on corrupted JSON without throwing', () => {
    window.localStorage.setItem('wordle:corrupt', '{not-valid-json');
    const result = readStorage('wordle:corrupt', { ok: true });
    expect(result).toEqual({ ok: true });
  });

  it('returns fallback when validator rejects stored data', () => {
    writeStorage('wordle:typed', { wrongShape: true });
    const result = readStorage(
      'wordle:typed',
      { expected: 'default' },
      {
        validator: (v): v is { expected: string } =>
          typeof v === 'object' &&
          v !== null &&
          typeof (v as { expected?: unknown }).expected === 'string',
      },
    );
    expect(result).toEqual({ expected: 'default' });
  });

  it('supports migrating legacy unversioned data', () => {
    window.localStorage.setItem('wordle:legacy', JSON.stringify({ legacy: 7 }));
    const result = readStorage(
      'wordle:legacy',
      { value: 0 },
      {
        migrate: (raw, fromVersion) => {
          if (
            fromVersion === 0 &&
            typeof raw === 'object' &&
            raw !== null &&
            'legacy' in raw
          ) {
            return { value: Number((raw as { legacy: number }).legacy) };
          }
          return null;
        },
      },
    );
    expect(result).toEqual({ value: 7 });
  });

  it('removes keys cleanly and handles unavailable storage', () => {
    writeStorage('wordle:temp', { a: 1 });
    expect(removeStorage('wordle:temp')).toBe(true);
    expect(readStorage('wordle:temp', null)).toBeNull();

    delete (globalThis as unknown as { window?: unknown }).window;
    expect(writeStorage('wordle:temp', { a: 1 })).toBe(false);
    expect(readStorage('wordle:temp', 'fallback')).toBe('fallback');
  });
});
