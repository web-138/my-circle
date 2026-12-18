import { Page, expect } from '@playwright/test';

export interface SeededAccount {
  email: string;
  password: string;
  role: string;
}

export const SEEDED_ACCOUNTS: Record<
  'member' | 'treasurer' | 'secretary' | 'chairperson' | 'electionAdmin',
  SeededAccount
> = {
  member: {
    email: process.env.E2E_MEMBER_EMAIL || 'amina.ochieng@mycircle.ke',
    password: process.env.E2E_USER_PASSWORD || '',
    role: 'Voting Member',
  },
  treasurer: {
    email: process.env.E2E_TREASURER_EMAIL || 'brian.kamau@mycircle.ke',
    password: process.env.E2E_USER_PASSWORD || '',
    role: 'Treasurer',
  },
  secretary: {
    email: process.env.E2E_SECRETARY_EMAIL || 'grace.mwangi@mycircle.ke',
    password: process.env.E2E_USER_PASSWORD || '',
    role: 'Secretary',
  },
  chairperson: {
    email: process.env.E2E_CHAIRPERSON_EMAIL || 'david.njoroge@mycircle.ke',
    password: process.env.E2E_USER_PASSWORD || '',
    role: 'Chairperson',
  },
  electionAdmin: {
    email: process.env.E2E_ELECTION_ADMIN_EMAIL || 'sarah.wanjiku@mycircle.ke',
    password: process.env.E2E_USER_PASSWORD || '',
    role: 'Election Admin',
  },
};

export function hasLiveSeedCredentials(): boolean {
  return Boolean(process.env.E2E_USER_PASSWORD);
}

/**
 * Signs in via the PublicShell Sign In flow using seeded Firebase Auth credentials.
 */
export async function signInAsSeededUser(page: Page, account: SeededAccount): Promise<void> {
  await page.goto('/');
  const signInBtn = page.getByRole('button', { name: /sign in/i }).first();
  if (await signInBtn.isVisible()) {
    await signInBtn.click();
  }
  await page.getByLabel(/email/i).fill(account.email);
  await page.getByLabel(/password/i).fill(account.password);
  await page.getByRole('button', { name: /sign in|continue/i }).last().click();
  await expect(page.getByTestId('role-guide-trigger')).toBeVisible({ timeout: 15_000 });
}
