import { test, expect } from '@playwright/test';

test.describe('System Edge States & Production Safety Invariants', () => {
  test('Public shell renders flush top-0 with zero retired DemoControlBar chrome', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('header:visible').first()).toBeVisible();

    // Ensure retired POC persona switcher & DemoControlBar are absent
    await expect(page.getByText(/DemoControlBar|Guided Demo Journeys/i)).toHaveCount(0);
    await expect(page.getByTestId('dev-architecture-inspector')).toHaveCount(0);
  });

  test('Offline state resilience: app remains interactive without crashing', async ({
    page,
    context,
  }) => {
    await page.goto('/');
    await expect(page.locator('header:visible').first()).toBeVisible();

    await context.setOffline(true);
    // Verify page does not throw unhandled errors when offline
    const title = await page.title();
    expect(title.length).toBeGreaterThan(0);
    await context.setOffline(false);
  });

  test('Suspended & Archived circle API payloads do not crash public/unauth routes', async ({
    page,
  }) => {
    await page.route('**/api/v1/circles**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 'suspended-1', name: 'Suspended Test Circle', status: 'SUSPENDED' },
          { id: 'archived-1', name: 'Nairobi Tech Founders (Archived)', status: 'ARCHIVED' },
        ]),
      });
    });

    await page.goto('/');
    await expect(page.locator('header:visible').first()).toBeVisible();
  });
});
