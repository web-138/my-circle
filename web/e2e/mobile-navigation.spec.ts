import { expect, test } from '@playwright/test';

const DEMO_STORAGE_KEY = 'mycircle_unified_demo_v1';

test('mobile navigation follows guest, member, circle, governance, and admin context', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await page.evaluate((key) => {
    const state = JSON.parse(localStorage.getItem(key) || '{}');
    state.experience = 'public';
    state.publicRoute = '/';
    localStorage.setItem(key, JSON.stringify(state));
  }, DEMO_STORAGE_KEY);
  await page.reload();

  await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeVisible();
  await expect(page.getByTestId('mobile-bottom-nav')).toHaveCount(0);
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.getByRole('button', { name: 'Open Member Demo' }).click();

  const mobileNav = page.getByRole('navigation', { name: 'Mobile navigation' });
  const workspaceHeader = page
    .locator('header')
    .filter({ has: page.getByRole('button', { name: 'Open workspace menu' }) });
  await expect(mobileNav).toContainText('Home');
  await expect(mobileNav).toContainText('Circles');
  await expect(mobileNav).toContainText('Money');
  await expect(mobileNav).toContainText('Inbox');
  for (const width of [320, 368]) {
    await page.setViewportSize({ width, height: 740 });
    await expect(workspaceHeader.locator('span').first()).toBeHidden();
    await expect(workspaceHeader.getByText('Home', { exact: true })).toBeVisible();
    await expect(workspaceHeader.getByRole('button', { name: 'Search workspace' })).toBeVisible();
    await expect(workspaceHeader.getByRole('button', { name: 'Open Role Onboarding Guide' })).toBeVisible();
    await expect.poll(() =>
      workspaceHeader.evaluate((header) => {
        const bounds = header.getBoundingClientRect();
        return [...header.querySelectorAll('button')].every((button) => {
          const buttonBounds = button.getBoundingClientRect();
          return buttonBounds.left >= bounds.left && buttonBounds.right <= bounds.right;
        }) && document.documentElement.scrollWidth <= window.innerWidth;
      }),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByPlaceholder('Search posts, businesses, communities...')).toHaveCount(0);

  await mobileNav.getByRole('button', { name: 'Circles' }).click();
  await expect(page.getByRole('heading', { name: 'My Circles & Invitations' })).toBeVisible();
  const openCircle = page.getByRole('button', { name: 'Open Circle →' }).first();
  await openCircle.evaluate((element) => {
    const top = element.getBoundingClientRect().top;
    window.scrollBy(0, top - window.innerHeight * 0.4);
  });
  await openCircle.click();
  await expect(mobileNav).toContainText('Overview');
  await expect(mobileNav).toContainText('Governance');
  await expect(mobileNav).toContainText('Projects');

  await mobileNav.getByRole('button', { name: 'Governance' }).click();
  await expect(page).toHaveURL(/\/circles\/[^/]+\/governance$/);
  await expect(mobileNav.getByRole('button', { name: 'Governance' })).toHaveAttribute('aria-current', 'page');
  await mobileNav.getByRole('button', { name: 'Open workspace menu' }).click();
  const workspaceMenu = page.getByRole('complementary').getByRole('navigation');
  await expect(workspaceMenu).toContainText('Welfare');
  await expect(workspaceMenu).toContainText('Members');
  await page.getByRole('button', { name: 'Close sidebar' }).click();

  await mobileNav.getByRole('button', { name: 'Open workspace menu' }).click();
  await page.getByRole('complementary').getByRole('button', { name: 'Back to My Hub' }).click();
  await mobileNav.getByRole('button', { name: 'Open workspace menu' }).click();
  await page.getByRole('complementary').getByRole('navigation').getByRole('button', { name: 'Merry-Go-Round' }).click();
  await expect(page).toHaveURL(/\/merry-go-round$/);
  await expect(page.getByRole('heading', { name: /Merry-Go-Round/i })).toBeVisible();

  await page.evaluate((key) => {
    const state = JSON.parse(localStorage.getItem(key) || '{}');
    state.experience = 'admin';
    localStorage.setItem(key, JSON.stringify(state));
  }, DEMO_STORAGE_KEY);
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/admin');

  await expect(mobileNav).toContainText('Overview');
  await expect(mobileNav).toContainText('Users');
  await expect(mobileNav).toContainText('Circles');
  await expect(mobileNav).toContainText('Audit');
  await expect.poll(() =>
    page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBe(true);

  await mobileNav.getByRole('button', { name: 'Users' }).click();
  await expect(page.getByRole('heading', { name: 'Users & Staff Roles' })).toBeVisible();
  await mobileNav.getByRole('button', { name: 'Open admin menu' }).click();
  const adminMenu = page.getByRole('dialog', { name: 'Admin navigation' });
  await adminMenu.getByRole('button', { name: /KYC Queue/ }).click();
  await expect(page.getByRole('heading', { name: 'KYC & Verification Queue' })).toBeVisible();
});
