const { test, expect } = require('@playwright/test');

test.use({ storageState: { cookies: [], origins: [] } });

const tab = (page, name) => page.locator(`[data-bud-page="${name}"]`).tap();
const guest = page => page.locator('#bud-welcome-guest').tap();

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('first-time visitor can browse as a guest and open the dispensary map', async ({ page }) => {
  await expect(page.locator('#bud-welcome')).toBeVisible();
  await guest(page);
  await tab(page, 'products');
  await page.getByRole('button', { name: 'Blue Dream', exact: true }).tap();
  await expect(page.locator('#count')).toContainText('4 of');
  await page.getByRole('button', { name: 'Open dispensary map' }).tap();
  await expect(page.locator('#budMap')).toBeVisible();
});

test('budget shopper sees which comparison picks fall outside the active filter', async ({ page }) => {
  await guest(page);
  await tab(page, 'products');
  await page.getByRole('button', { name: 'Blue Dream', exact: true }).tap();
  await page.locator('.item').filter({ hasText: 'Harvest House' }).getByRole('checkbox').check();
  await page.locator('#size').selectOption('3.5');
  await expect(page.locator('#comparePanel')).toContainText('Outside current filters');
});

test('returning visitor sees separate map totals and reloads without retaining the search address', async ({ page }) => {
  await page.route('https://nominatim.openstreetmap.org/search**', route => route.fulfill({
    json: [{ lat: '41.4993', lon: '-81.6944', display_name: 'Cleveland, Ohio' }]
  }));
  await guest(page);
  await tab(page, 'map');
  await page.locator('#locationQuery').fill('Cleveland, OH');
  await page.getByRole('button', { name: 'Search location' }).tap();
  await expect(page.locator('#locationFeedback')).toContainText('Map centered on Cleveland');
  await page.locator('#radiusMiles').selectOption('5');
  const count = await page.locator('#reviewedLocationList .store-jump').count();
  expect(count).toBeGreaterThan(0);
  expect(count).toBeLessThan(232);
  await expect(page.locator('#reviewedCount')).toHaveText(`${count} shown · 232 published`);
  await expect(page.locator('#mapStatus')).toContainText('published statewide');
  await expect(page.locator('.leaflet-popup')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#budMap')).toBeVisible();
  await expect(page.locator('#locationQuery')).toHaveValue('');
});

test('community visitor sees local privacy guidance without the comparison panel', async ({ page }) => {
  await guest(page);
  await tab(page, 'products');
  await page.locator('[data-compare]').first().check();
  await tab(page, 'community');
  await expect(page.locator('.bud-local-warning')).toContainText('only in this browser');
  await expect(page.locator('#comparePanel')).toBeHidden();
  await page.locator('#communityCreateToggle').tap();
  await expect(page.locator('#communityCreateForm')).toBeVisible();
  await tab(page, 'products');
  await expect(page.locator('#comparePanel')).toBeVisible();
  await page.goto('/account.html');
  await expect(page.locator('#configNotice')).toContainText('not active yet');
  await expect(page.locator('#authForm')).toBeHidden();
});

test('retailer can switch dashboard tabs and still see the fictional-data disclosure', async ({ page }) => {
  await page.goto('/partner-demo.html');
  for (const name of ['Market', 'Profile']) {
    await page.getByRole('button', { name, exact: true }).tap();
    await expect(page.getByRole('note')).toContainText('FICTIONAL DEMONSTRATION');
  }
});
