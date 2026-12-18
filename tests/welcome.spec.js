const { test, expect } = require('@playwright/test');
test.describe('first-visit welcome', () => {
 test.use({ storageState: { cookies: [], origins: [] } });
 test('offers account and guest paths, remembers guest choice', async ({ page }) => {
  await page.goto('/');
  const dialog=page.getByRole('dialog', { name: 'Welcome to BudScout' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link',{name:'Create account'})).toHaveAttribute('href','./account.html?intent=signup');
  await expect(dialog.getByRole('link',{name:'Sign in'})).toHaveAttribute('href','./account.html?intent=signin');
  await dialog.getByRole('button',{name:'Continue as guest'}).click();
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(dialog).toBeHidden();
 });
});

test.describe('welcome keyboard accessibility', () => {
 test.use({ storageState: { cookies: [], origins: [] } });
 test('traps focus and restores navigation after guest dismissal', async ({ page }) => {
  await page.goto('/');
  const dialog = page.getByRole('dialog', { name: 'Welcome to BudScout' });
  const first = dialog.getByRole('link', { name: 'Create account' });
  const guest = dialog.getByRole('button', { name: 'Continue as guest' });
  await expect(first).toBeFocused();
  await expect(page.locator('main')).toHaveJSProperty('inert', true);
  await page.keyboard.press('Shift+Tab');
  await expect(guest).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(first).toBeFocused();
  await guest.click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('main')).toHaveJSProperty('inert', false);
  await expect(page.locator('main [aria-current="page"]')).toBeFocused();
 });
});
