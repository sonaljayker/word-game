import { expect, test } from '@playwright/test';

test.describe('LexiGrid E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();
  });

  test('completes daily game, shares results, and prevents replay after refresh', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    // Read daily answer from versioned localStorage
    const dailyAnswer = await page.evaluate(() => {
      const raw = window.localStorage.getItem('wordle:daily-session');
      return raw ? (JSON.parse(raw).data.answer as string) : '';
    });
    expect(dailyAnswer).toHaveLength(5);

    // Submit one wrong guess first, then refresh and verify resume
    await page.keyboard.type('CRANE');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Left: 5')).toBeVisible({ timeout: 5000 });

    await page.reload();
    await expect(page.getByText('Left: 5')).toBeVisible();

    // If CRANE wasn't the answer, submit the actual answer to win
    if (dailyAnswer !== 'CRANE') {
      await page.keyboard.type(dailyAnswer);
      await page.keyboard.press('Enter');
    }

    await expect(page.getByRole('dialog')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Puzzle Solved!')).toBeVisible();

    // Share results
    await page.getByRole('button', { name: 'Share Result' }).click();
    await expect(page.getByText('Copied results to clipboard!')).toBeVisible();

    // Reload and verify completed daily puzzle cannot be replayed
    await page.reload();
    await expect(page.getByText('Solved')).toBeVisible();
  });

  test('switches to Unlimited Practice, completes a game, and starts a new one', async ({
    page,
  }) => {
    await page.getByRole('tab', { name: 'Unlimited Practice' }).click();
    await expect(page.getByText('Session #1')).toBeVisible();

    const practiceAnswer = await page.evaluate(() => {
      const raw = window.localStorage.getItem('wordle:practice-session');
      return raw ? (JSON.parse(raw).data.answer as string) : '';
    });
    expect(practiceAnswer).toHaveLength(5);

    await page.keyboard.type(practiceAnswer);
    await page.keyboard.press('Enter');

    await expect(page.getByRole('dialog')).toBeVisible({ timeout: 5000 });
    await page.getByRole('button', { name: 'New Practice Game' }).click();
    await expect(page.getByText('Session #2')).toBeVisible();
  });

  test('changes settings and renders without horizontal overflow', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('radio', { name: 'Dark' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    // Verify no horizontal overflow on current viewport
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasOverflow).toBe(false);
  });
});
