export const STORAGE_KEYS = {
  SETTINGS: 'wordle:settings',
  DAILY_SESSION: 'wordle:daily-session',
  DAILY_HISTORY: 'wordle:daily-history',
  PRACTICE_SESSION: 'wordle:practice-session',
  PRACTICE_HISTORY: 'wordle:practice-history',
  STATISTICS: 'wordle:statistics',
} as const;

export const CURRENT_STORAGE_VERSION = 1;

export interface VersionedEnvelope<T> {
  version: number;
  data: T;
}

export interface ReadStorageOptions<T> {
  validator?: (value: unknown) => value is T;
  migrate?: (legacyData: unknown, fromVersion: number) => T | null;
}

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const testKey = '__lexigrid_storage_probe__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Safely reads, parses, validates, and optionally migrates a versioned
 * payload from Local Storage. Returns fallbackValue on missing, corrupted,
 * or incompatible data without throwing.
 */
export function readStorage<T>(
  key: string,
  fallbackValue: T,
  options: ReadStorageOptions<T> = {},
): T {
  const storage = getStorage();
  if (!storage) {
    return fallbackValue;
  }

  try {
    const raw = storage.getItem(key);
    if (raw === null) {
      return fallbackValue;
    }

    const parsed: unknown = JSON.parse(raw);

    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'version' in parsed &&
      'data' in parsed &&
      typeof (parsed as VersionedEnvelope<unknown>).version === 'number'
    ) {
      const envelope = parsed as VersionedEnvelope<unknown>;

      if (envelope.version === CURRENT_STORAGE_VERSION) {
        if (!options.validator || options.validator(envelope.data)) {
          return envelope.data as T;
        }
        return fallbackValue;
      }

      if (options.migrate) {
        const migrated = options.migrate(envelope.data, envelope.version);
        if (migrated !== null) {
          writeStorage(key, migrated);
          return migrated;
        }
      }

      return fallbackValue;
    }

    // Legacy unversioned payload support via migrate hook
    if (options.migrate) {
      const migrated = options.migrate(parsed, 0);
      if (migrated !== null) {
        writeStorage(key, migrated);
        return migrated;
      }
    }

    return fallbackValue;
  } catch {
    return fallbackValue;
  }
}

/**
 * Safely serializes and writes a versioned payload to Local Storage.
 * Returns true if the write succeeded, false if storage is unavailable or full.
 */
export function writeStorage<T>(key: string, data: T): boolean {
  const storage = getStorage();
  if (!storage) {
    return false;
  }

  try {
    const envelope: VersionedEnvelope<T> = {
      version: CURRENT_STORAGE_VERSION,
      data,
    };
    storage.setItem(key, JSON.stringify(envelope));
    return true;
  } catch {
    return false;
  }
}

/**
 * Safely removes a key from Local Storage.
 */
export function removeStorage(key: string): boolean {
  const storage = getStorage();
  if (!storage) {
    return false;
  }

  try {
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
