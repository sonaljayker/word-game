import { Monitor, Moon, Sun } from 'lucide-react';
import { Modal } from '../../components/Modal/Modal';
import { useThemeSettings } from '../../app/providers/ThemeProvider';
import type { ThemePreference } from '../../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ToggleRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function ToggleRow({
  id,
  label,
  description,
  checked,
  onChange,
}: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <label
          htmlFor={id}
          className="block text-sm font-medium text-[var(--color-text-primary)] cursor-pointer"
        >
          {label}
        </label>
        <p className="text-xs text-[var(--color-text-secondary)]">
          {description}
        </p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={[
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150',
          checked ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-border-strong)]',
        ].join(' ')}
      >
        <span
          className={[
            'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-150',
            checked ? 'translate-x-5' : 'translate-x-0',
          ].join(' ')}
        />
      </button>
    </div>
  );
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { settings, setTheme, updateSetting } = useThemeSettings();

  const themeOptions: {
    id: ThemePreference;
    label: string;
    icon: typeof Sun;
  }[] = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Settings">
      <div className="divide-y divide-[var(--color-border)]">
        <div className="pb-4">
          <div className="mb-2 text-sm font-medium text-[var(--color-text-primary)]">
            Theme
          </div>
          <div
            role="radiogroup"
            aria-label="Theme selection"
            className="grid grid-cols-3 gap-2"
          >
            {themeOptions.map(({ id, label, icon: Icon }) => {
              const active = settings.theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setTheme(id)}
                  className={[
                    'flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer',
                    active
                      ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]',
                  ].join(' ')}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <ToggleRow
          id="setting-hard-mode"
          label="Hard Mode"
          description="Any revealed hints must be used in subsequent guesses."
          checked={settings.hardMode}
          onChange={(value) => updateSetting('hardMode', value)}
        />

        <ToggleRow
          id="setting-sound"
          label="Sound Effects"
          description="Play subtle audio feedback for key presses and results."
          checked={settings.soundEnabled}
          onChange={(value) => updateSetting('soundEnabled', value)}
        />

        <ToggleRow
          id="setting-high-contrast"
          label="High Contrast Mode"
          description="Use orange and blue colors for improved contrast."
          checked={settings.highContrast}
          onChange={(value) => updateSetting('highContrast', value)}
        />

        <ToggleRow
          id="setting-reduced-motion"
          label="Reduced Motion"
          description="Minimize tile flips, shakes, and transition animations."
          checked={settings.reducedMotion}
          onChange={(value) => updateSetting('reducedMotion', value)}
        />
      </div>
    </Modal>
  );
}
