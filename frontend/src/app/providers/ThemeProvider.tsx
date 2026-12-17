import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  STORAGE_KEYS,
  readStorage,
  writeStorage,
} from '../../services/storage.service';
import type { SettingsState, ThemePreference } from '../../types';

interface ThemeContextValue {
  settings: SettingsState;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: ThemePreference) => void;
  updateSetting: <K extends keyof SettingsState>(
    key: K,
    value: SettingsState[K],
  ) => void;
}

const DEFAULT_SETTINGS: SettingsState = {
  theme: 'system',
  soundEnabled: false,
  hardMode: false,
  highContrast: false,
  reducedMotion: false,
};

function isValidSettings(value: unknown): value is SettingsState {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Partial<SettingsState>;
  return (
    (v.theme === 'light' || v.theme === 'dark' || v.theme === 'system') &&
    typeof v.soundEnabled === 'boolean' &&
    typeof v.hardMode === 'boolean' &&
    typeof v.highContrast === 'boolean' &&
    typeof v.reducedMotion === 'boolean'
  );
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SettingsState>(() =>
    readStorage<SettingsState>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS, {
      validator: isValidSettings,
    }),
  );
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>(getSystemTheme);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.SETTINGS) {
        setSettings(
          readStorage<SettingsState>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS, {
            validator: isValidSettings,
          }),
        );
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    settings.theme === 'system' ? systemTheme : settings.theme;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-high-contrast', String(settings.highContrast));
    root.setAttribute('data-reduced-motion', String(settings.reducedMotion));
  }, [resolvedTheme, settings.highContrast, settings.reducedMotion]);

  const setTheme = (theme: ThemePreference) => {
    setSettings((prev) => {
      const next = { ...prev, theme };
      writeStorage(STORAGE_KEYS.SETTINGS, next);
      return next;
    });
  };

  const updateSetting = <K extends keyof SettingsState>(
    key: K,
    value: SettingsState[K],
  ) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      writeStorage(STORAGE_KEYS.SETTINGS, next);
      return next;
    });
  };

  return (
    <ThemeContext.Provider
      value={{ settings, resolvedTheme, setTheme, updateSetting }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useThemeSettings() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeSettings must be used within a ThemeProvider');
  }
  return context;
}
