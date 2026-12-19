import { expect, test } from '@playwright/test';

test.describe('Keyboard, contrast and reduced-motion accessibility', () => {
  test('Reel player traps keyboard focus, closes with Escape, and restores focus', async ({ page }) => {
    await page.route('**/api/v1/search*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'test-reel',
            type: 'reel',
            title: 'Keyboard test Reel',
            subtitle: 'Accessible sample',
            summary: 'A Reel for keyboard navigation testing.',
            categoryLabel: 'Community Reel',
            tags: [],
            region: 'Nairobi',
            createdAt: '2026-01-01T00:00:00.000Z',
            durationSec: 30,
          },
        ]),
      });
    });

    await page.goto('/explore');
    const reelCard = page.locator('[data-testid^="reel-card-"]').first();
    await expect(reelCard).toBeVisible();
    await reelCard.click();

    const dialog = page.getByTestId('reel-player-modal');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Close Reel player' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(dialog.locator(':focus')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(reelCard).toBeFocused();
  });

  test('reduced-motion preference shortens interface transitions', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/explore');
    const filter = page.getByRole('button', { name: 'Reels' });
    const transitionSeconds = await filter.evaluate(
      (element) => Number.parseFloat(getComputedStyle(element).transitionDuration),
    );

    expect(transitionSeconds).toBeLessThan(0.001);
  });

  test('primary public call to action meets WCAG AA text contrast', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('banner').getByRole('button', { name: 'Get Started' });
    const colors = await button.evaluate((element) => {
      const style = getComputedStyle(element);
      return { foreground: style.color, background: style.backgroundColor };
    });
    const luminance = (color: string) => {
      const channels = color.match(/\d+/g)?.slice(0, 3).map(Number) ?? [];
      const linear = channels.map((channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    };
    const foreground = luminance(colors.foreground);
    const background = luminance(colors.background);
    const ratio = (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);

    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});
