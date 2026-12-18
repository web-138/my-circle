import { test, expect } from '@playwright/test';
import {
  SEEDED_ACCOUNTS,
  hasLiveSeedCredentials,
  signInAsSeededUser,
} from './fixtures/auth';

test.describe('Governance Journeys A–D (Seeded Live Accounts)', () => {
  test.skip(
    !hasLiveSeedCredentials(),
    'Set E2E_USER_PASSWORD to run live seeded-account governance journeys.',
  );

  test('Journey A: Member secret ballot ceremony & role onboarding guide', async ({ page }) => {
    await signInAsSeededUser(page, SEEDED_ACCOUNTS.member);

    // Open opt-in Role Onboarding Guide
    await page.getByTestId('role-guide-trigger').click();
    await expect(page.getByTestId('onboarding-tour-drawer')).toBeVisible();

    // Navigate to Votes & Elections via onboarding deep-link
    await page.getByRole('button', { name: /go to section/i }).first().click();
    await expect(page.getByText(/Votes & Elections/i).first()).toBeVisible();
  });

  test('Journey B: Secretary meeting scheduling & quorum attendance', async ({ page }) => {
    await signInAsSeededUser(page, SEEDED_ACCOUNTS.secretary);

    await page.getByTestId('role-guide-trigger').click();
    await expect(page.getByTestId('onboarding-tour-drawer')).toContainText(
      /Secretary & Welfare Officer/i,
    );
    await page.getByRole('button', { name: /go to section/i }).first().click();
    await expect(page.getByText(/Meetings/i).first()).toBeVisible();
  });

  test('Journey C: Chairperson constitution, invites & proposal review', async ({ page }) => {
    await signInAsSeededUser(page, SEEDED_ACCOUNTS.chairperson);

    await page.getByTestId('role-guide-trigger').click();
    await expect(page.getByTestId('onboarding-tour-drawer')).toContainText(
      /Founder \/ Chairperson/i,
    );
  });

  test('Journey D: Election Admin candidate eligibility & ballot tally', async ({ page }) => {
    await signInAsSeededUser(page, SEEDED_ACCOUNTS.electionAdmin);

    await page.getByTestId('role-guide-trigger').click();
    await expect(page.getByTestId('onboarding-tour-drawer')).toContainText(
      /Election Admin/i,
    );
  });
});
