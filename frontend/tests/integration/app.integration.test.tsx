// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/app/App';
import { STORAGE_KEYS, writeStorage } from '../../src/services/storage.service';

describe('LexiGrid App Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/');
    // Enable reducedMotion so tile reveal completes synchronously in integration tests
    writeStorage(STORAGE_KEYS.SETTINGS, {
      theme: 'light',
      soundEnabled: false,
      hardMode: false,
      highContrast: false,
      reducedMotion: true,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('accepts physical and virtual keyboard input and validates guesses', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Type 3 letters via physical keyboard and try to submit
    await user.keyboard('CR{Enter}');
    expect(screen.getByText('Not enough letters')).toBeInTheDocument();
    expect(screen.getByText((_, el) => el?.textContent === 'Left: 6')).toBeInTheDocument();

    // Backspace and type invalid dictionary word ZZZZZ
    await user.keyboard('{Backspace}{Backspace}ZZZZZ{Enter}');
    expect(screen.getByText('Not in word list')).toBeInTheDocument();
    expect(screen.getByText((_, el) => el?.textContent === 'Left: 6')).toBeInTheDocument();

    // Clear with virtual Backspace and submit valid word CRANE via virtual keyboard
    const backspaceBtn = screen.getByRole('button', { name: 'Delete letter' });
    for (let i = 0; i < 5; i += 1) {
      await user.click(backspaceBtn);
    }

    for (const letter of ['C', 'R', 'A', 'N', 'E']) {
      await user.click(screen.getByRole('button', { name: letter }));
    }
    await user.click(screen.getByRole('button', { name: 'Submit guess' }));

    await waitFor(() => {
      expect(screen.getByText((_, el) => el?.textContent === 'Left: 5')).toBeInTheDocument();
    });
  });

  it('persists daily session progress across remounts', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.keyboard('CRANE{Enter}');
    await waitFor(() => {
      expect(screen.getByText((_, el) => el?.textContent === 'Left: 5')).toBeInTheDocument();
    });

    unmount();
    render(<App />);

    expect(screen.getByText((_, el) => el?.textContent === 'Left: 5')).toBeInTheDocument();
  });

  it('switches themes and accessibility settings in the Settings modal', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    await user.click(screen.getByRole('switch', { name: 'High Contrast Mode' }));
    expect(document.documentElement.getAttribute('data-high-contrast')).toBe('true');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('updates statistics when a game is won and supports switching to Practice mode', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Read the deterministic daily answer from localStorage so test stays date-independent
    const rawDaily = window.localStorage.getItem(STORAGE_KEYS.DAILY_SESSION);
    expect(rawDaily).not.toBeNull();
    const answer = JSON.parse(rawDaily!).data.answer as string;

    await user.keyboard(`${answer}{Enter}`);

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Puzzle Solved!')).toBeInTheDocument();
    });

    // Close ResultModal and open StatisticsModal
    await user.click(screen.getByRole('button', { name: 'Close Puzzle Solved!' }));
    await user.click(screen.getByRole('button', { name: 'Statistics' }));

    expect(screen.getByText('Daily Statistics')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('Avg Guesses')).toBeInTheDocument();
    expect(screen.getByText('1.0')).toBeInTheDocument();

    // Switch to Practice tab inside StatisticsModal and back
    const statsDialog = screen.getByRole('dialog');
    await user.click(within(statsDialog).getByRole('tab', { name: 'Practice' }));
    expect(screen.getByText('Practice Statistics')).toBeInTheDocument();
    await user.click(within(statsDialog).getByRole('tab', { name: 'Daily Challenge' }));
    expect(screen.getByText('Daily Statistics')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close Daily Statistics' }));

    // Switch to Unlimited Practice mode
    await user.click(screen.getByRole('tab', { name: 'Unlimited Practice' }));
    expect(screen.getByText('Session #1')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'New practice game' }));
    expect(screen.getByText('Session #2')).toBeInTheDocument();
  });

  it('navigates to About Us and Contact Us pages and displays direct contact email', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Open About Us from footer
    await user.click(screen.getByRole('button', { name: 'About Us' }));
    expect(
      screen.getByRole('heading', { name: 'About LexiGrid' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Privacy & Local Storage/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/about');

    // Navigate to Contact Us from About Us
    const footerNav = screen.getByRole('navigation', { name: 'Footer navigation' });
    await user.click(within(footerNav).getByRole('button', { name: 'Contact Us' }));
    expect(
      screen.getByRole('heading', { name: 'Contact Us' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/contact');

    const emailLink = screen.getByRole('link', { name: 'drdemodemon@gmail.com' });
    expect(emailLink).toHaveAttribute(
      'href',
      expect.stringContaining('mailto:drdemodemon@gmail.com'),
    );
    expect(
      screen.getByRole('link', { name: 'Send Email' }),
    ).toHaveAttribute(
      'href',
      expect.stringContaining('mailto:drdemodemon@gmail.com'),
    );
    expect(
      screen.getByRole('button', { name: 'Copy Email' }),
    ).toBeInTheDocument();

    // Return to Game via Back to Game button
    await user.click(screen.getByRole('button', { name: 'Back to Game' }));
    expect(screen.getByRole('tab', { name: 'Daily Challenge' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });
});
