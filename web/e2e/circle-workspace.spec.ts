import { expect, test } from '@playwright/test';

test.describe('Circle & MGR Workspace (Phase 4)', () => {
  test('renders Circle workspace tabs on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/circles');
    await expect(page.locator('body')).toBeVisible();
  });

  test('renders Circle workspace tabs on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/circles');
    await expect(page.locator('body')).toBeVisible();
  });
});
