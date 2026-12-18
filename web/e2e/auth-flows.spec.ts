import { test, expect } from '@playwright/test';

test.describe('Auth Pages & Flows', () => {
  test('renders /login, /register, and /forgot-password with accessible controls', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: /Sign In to MyCircle/i })).toBeVisible();
    await expect(page.locator('main').getByText(/Demo|Simulated|Preview|Firebase Auth Active/i)).toHaveCount(0);
    const passwordInput = page.locator('#auth-password');
    await expect(passwordInput).toHaveAttribute('type', 'password');

    await page.getByRole('button', { name: /Show password/i }).click();
    await expect(passwordInput).toHaveAttribute('type', 'text');

    await page.getByRole('button', { name: /Forgot password\?/i }).click();
    await expect(page.getByRole('heading', { name: /Password Reset|Reset Your Password/i })).toBeVisible();

    await page.getByRole('button', { name: /Sign In/i }).last().click();
    await page.getByRole('button', { name: /Sign Up/i }).click();
    await expect(page.getByRole('heading', { name: /Create Your MyCircle Account/i })).toBeVisible();
  });

  test('offers one guest entry point that starts in read-only mode', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('button', { name: /Explore as Guest/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Read-Only Guest/i })).toHaveCount(0);
    await page.getByRole('button', { name: /Explore as Guest/i }).click();
    await expect(page.getByText(/Read-Only Guest Mode/i)).toBeVisible();
  });
});
