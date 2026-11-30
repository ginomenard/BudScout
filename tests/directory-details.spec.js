const { test, expect } = require('@playwright/test');

test('a store selected from filtered directory results opens its own popup', async ({ page }) => {
  await page.route('https://nominatim.openstreetmap.org/search**', route => route.fulfill({
    json: [{ lat: '41.4993', lon: '-81.6944', display_name: 'Cleveland, Ohio' }]
  }));
  await page.goto('/');
  await page.locator('[data-bud-page="map"]').tap();
  await page.locator('#locationQuery').fill('Cleveland');
  await page.getByRole('button', { name: 'Search location' }).tap();
  await expect(page.locator('#locationFeedback')).toContainText('Map centered on Cleveland');
  await page.locator('#radiusMiles').selectOption('5');
  const entry = page.locator('#reviewedLocationList .store-jump').first();
  await expect(entry).toBeVisible();
  const name = await entry.locator('strong').innerText();
  await expect(page.locator('#map .leaflet-popup-content')).toHaveCount(0);
  await entry.tap();
  const popup = page.locator('#map .leaflet-popup-content');
  await expect(popup).toContainText(name);
  await expect(popup.getByText('Directions', { exact: true })).toBeVisible();
});
