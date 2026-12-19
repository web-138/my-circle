import { expect, test } from '@playwright/test';

test('circle invitation actions stay scoped to the active circle role', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.getByRole('button', { name: 'Open Member Demo' }).click();

  const mobileNav = page.getByRole('navigation', { name: 'Mobile navigation' });
  await mobileNav.getByRole('button', { name: 'Circles' }).click();
  await page.getByRole('button', { name: 'Open Circle →' }).first().click();
  await mobileNav.getByRole('button', { name: 'Open workspace menu' }).click();
  let workspaceNav = page.getByRole('complementary').getByRole('navigation');
  await workspaceNav.getByRole('button', { name: 'Members' }).click();
  const issueInvite = page.getByRole('button', { name: 'Issue Single-Use Invite' });
  await expect(issueInvite).toBeEnabled();

  await page.locator('select[aria-label="Switch active circle"]:visible').first()
    .selectOption({ label: 'Umoja Welfare Group' });
  await mobileNav.getByRole('button', { name: 'Open workspace menu' }).click();
  workspaceNav = page.getByRole('complementary').getByRole('navigation');
  await workspaceNav.getByRole('button', { name: 'Members' }).click();
  await expect(issueInvite).toBeDisabled();
});
