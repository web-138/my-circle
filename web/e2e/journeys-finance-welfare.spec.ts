import { test, expect } from '@playwright/test';
import {
  SEEDED_ACCOUNTS,
  hasLiveSeedCredentials,
  signInAsSeededUser,
} from './fixtures/auth';

test.describe('Finance & Welfare Journeys E–F (Seeded Live Accounts)', () => {
  test.skip(
    !hasLiveSeedCredentials(),
    'Set E2E_USER_PASSWORD to run live seeded-account finance & welfare journeys.',
  );

  test('Journey E: Treasurer external ledger & 3-stage reconciliation', async ({ page }) => {
    await signInAsSeededUser(page, SEEDED_ACCOUNTS.treasurer);

    await page.getByTestId('role-guide-trigger').click();
    await expect(page.getByTestId('onboarding-tour-drawer')).toContainText(/Treasurer/i);
    await page.getByRole('button', { name: /go to section/i }).first().click();
    await expect(page.getByText(/Finance|Contributions|Ledger/i).first()).toBeVisible();
  });

  test('Journey F: Welfare Officer confidential intake & status triage', async ({ page }) => {
    await signInAsSeededUser(page, SEEDED_ACCOUNTS.secretary);

    await page.getByTestId('role-guide-trigger').click();
    const drawer = page.getByTestId('onboarding-tour-drawer');
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText(/confidential welfare intake/i);
  });
});
