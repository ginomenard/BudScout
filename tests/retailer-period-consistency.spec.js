const { test, expect } = require('@playwright/test');

test('retailer action rates and comparison follow every fictional reporting period', async ({ page }) => {
  await page.goto('/partner-demo.html');
  const period = page.getByLabel('Sample reporting period');
  for (const [key, views, clicks, directions, previous] of [
    ['7', 842, 124, 48, 760],
    ['ytd', 28420, 4128, 1620, 25200],
    ['30', 3842, 586, 214, 3500],
  ]) {
    await period.selectOption(key);
    await expect(page.locator('#kpis .metric').first()).toHaveText(views.toLocaleString('en-US'));
    await expect(page.locator('#click-rate')).toHaveText((clicks / views * 100).toFixed(1) + '%');
    await expect(page.locator('#direction-rate')).toHaveText((directions / views * 100).toFixed(1) + '%');
    await expect(page.locator('#period-comparison')).toContainText(previous.toLocaleString('en-US'));
    await expect(page.locator('#period-comparison')).toContainText(((views / previous - 1) * 100).toFixed(1) + '%');
    await expect(page.locator('#period-status')).toContainText('fictional sample data');
  }
});
