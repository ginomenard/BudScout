const { test, expect } = require('@playwright/test');

test('retailer can explore the fictional dashboard and pilot from Home without enrolling', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  await page.getByRole('link', { name: /Explore a potential BudScout pilot/ }).click();
  await expect(page).toHaveURL(/partner\.html$/);
  await expect(page.locator('main')).toContainText('No retailer partnerships');
  await page.getByRole('link', { name: 'Explore the fictional retailer dashboard' }).click();
  await expect(page).toHaveURL(/partner-demo\.html$/);
  await expect(page.getByRole('note')).toContainText('NOT LIVE BUSINESS DATA');
  await page.getByLabel('Sample reporting period').selectOption('7');
  await expect(page.locator('#kpis')).toContainText('842');
  await page.getByRole('button', { name: 'Profile', exact: true }).click();
  await expect(page.locator('#profile')).toContainText('This preview cannot edit or verify a business.');
  // Use browser history to return to the original partner entry, independently of the optional dashboard shortcut.
  await page.goBack();
  await expect(page).toHaveURL(/partner\.html$/);
  const checklist = page.locator('section[aria-labelledby="pilot-checklist"]');
  await expect(checklist).toContainText('not an active pilot');
  await expect(checklist.locator('form, input, button')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Email BudScout Partnerships' })).toHaveAttribute('href', /^mailto:budscout\.partners@gmail\.com/);
  await page.getByRole('link', { name: /Back to BudScout/ }).click();
  await expect(page.locator('#budHome')).toBeVisible();
});
