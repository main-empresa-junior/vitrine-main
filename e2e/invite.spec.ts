import { expect, test } from '@playwright/test';

test('an invalid or used invite link explains what to do on the login page', async ({ page }) => {
  await page.goto('/auth/confirm#error=access_denied&error_code=otp_expired');
  await page.waitForURL(/\/dashboard\/login\?reason=invite/);
  await expect(
    page.getByText('O link do convite expirou ou já foi usado | Peça um novo convite'),
  ).toBeVisible();
  // Os dados do link não ficam no endereço.
  expect(page.url()).not.toContain('access_token');
});
