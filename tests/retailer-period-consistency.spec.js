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

test('profile trend labels cover the complete fictional reporting window', async ({ page }) => {
  await page.goto('/partner-demo.html');
  for (const [period, labels, total] of [
    ['7', ['Days 1–2','Days 3–4','Days 5–6','Day 7'], 842],
    ['30', ['Days 1–7','Days 8–14','Days 15–21','Days 22–30'], 3842],
    ['ytd', ['Jan–Mar','Apr–Jun','Jul–Sep','Oct–Dec*'], 28420],
  ]) {
    await page.getByLabel('Sample reporting period').selectOption(period);
    await expect(page.locator('#trend .axis')).toHaveText(labels);
    const values = await page.locator('#trend .value').allTextContents();
    expect(values.reduce((sum, value) => sum + Number(value.replaceAll(',', '')), 0)).toBe(total);
  }
  await expect(page.getByText(/final YTD interval ends at the fictional reporting cutoff/)).toBeVisible();
});
