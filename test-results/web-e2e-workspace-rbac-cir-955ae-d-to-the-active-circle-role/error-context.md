# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web/e2e/workspace-rbac.spec.ts >> circle invitation actions stay scoped to the active circle role
- Location: web/e2e/workspace-rbac.spec.ts:3:1

# Error details

```
Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
Call log:
  - navigating to "/", waiting until "load"

```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | 
  3  | test('circle invitation actions stay scoped to the active circle role', async ({ page }) => {
  4  |   await page.setViewportSize({ width: 390, height: 844 });
> 5  |   await page.goto('/');
     |              ^ Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
  6  |   await page.getByRole('button', { name: 'Open navigation menu' }).click();
  7  |   await page.getByRole('button', { name: 'Open Member Demo' }).click();
  8  | 
  9  |   const mobileNav = page.getByRole('navigation', { name: 'Mobile navigation' });
  10 |   await mobileNav.getByRole('button', { name: 'Circles' }).click();
  11 |   await page.getByRole('button', { name: 'Open Circle →' }).first().click();
  12 |   await mobileNav.getByRole('button', { name: 'Open workspace menu' }).click();
  13 |   let workspaceNav = page.getByRole('complementary').getByRole('navigation');
  14 |   await workspaceNav.getByRole('button', { name: 'Members' }).click();
  15 |   const issueInvite = page.getByRole('button', { name: 'Issue Single-Use Invite' });
  16 |   await expect(issueInvite).toBeEnabled();
  17 | 
  18 |   await page.locator('select[aria-label="Switch active circle"]:visible').first()
  19 |     .selectOption({ label: 'Umoja Welfare Group' });
  20 |   await mobileNav.getByRole('button', { name: 'Open workspace menu' }).click();
  21 |   workspaceNav = page.getByRole('complementary').getByRole('navigation');
  22 |   await workspaceNav.getByRole('button', { name: 'Members' }).click();
  23 |   await expect(issueInvite).toBeDisabled();
  24 | });
  25 | 
```