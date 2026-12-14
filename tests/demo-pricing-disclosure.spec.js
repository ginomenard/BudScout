const { test, expect } = require('@playwright/test');

test('fictional demo labels appear on every product card and comparison', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-bud-page="products"]').click();
  await expect(page.locator('#budProducts')).toContainText('Fictional product demo:');
  const cards = page.locator('#list .item');
  await expect(cards).toHaveCount(8);
  await expect(page.locator('#list .demo-tag')).toHaveCount(8);
  await expect(page.locator('#list .demo-price-label')).toHaveCount(8);
  for (const card of await cards.all()) {
    await expect(card).toContainText('FICTIONAL DEMO');
    await expect(card).toContainText('Not a live offer');
  }
  await cards.first().locator('[data-compare]').check();
  await expect(page.locator('#comparePanel')).toBeVisible();
  await expect(page.locator('#compareDisclosure')).toContainText('DEMO ONLY');
  await expect(page.locator('#compareResults caption')).toContainText('Fictional demo comparison');
  await expect(page.locator('#compareResults thead th').nth(4)).toHaveText('Demo price/g');
  await expect(page.locator('#compareResults thead th').last()).toHaveText('Demo price/g');
  await expect(page.locator('#compareResults tbody tr td:first-child [data-remove-compare]')).toBeVisible();
});

test('filtered demo cards retain disclosures and real Ohio directory stays separate', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-bud-page="products"]').click();
  await page.locator('[data-query="Gelato"]').click();
  await expect(page.locator('#list .item')).toHaveCount(1);
  await expect(page.locator('#list .demo-tag')).toHaveCount(1);
  await page.locator('[data-bud-page="map"]').click();
  await expect(page.locator('#reviewedLocations')).toBeVisible();
  await expect(page.locator('#reviewedLocations')).toContainText('sample products and prices are not linked to licensed stores');
  await expect(page.locator('#list')).toBeHidden();
});


test('individual demo comparison can be removed without clearing other selections', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-bud-page="products"]').click();
  const cards = page.locator('#list .item');
  await cards.nth(0).locator('[data-compare]').check();
  await cards.nth(1).locator('[data-compare]').check();
  await expect(page.locator('#compareResults tbody tr')).toHaveCount(2);
  await page.locator('#compareResults [data-remove-compare]').first().click();
  await expect(page.locator('#compareResults tbody tr')).toHaveCount(1);
  await expect(page.locator('#compareCount')).toHaveText('(1/3)');
  await expect(cards.nth(0).locator('[data-compare]')).not.toBeChecked();
  await expect(cards.nth(1).locator('[data-compare]')).toBeChecked();
  await expect(page.locator('#compareDisclosure')).toContainText('DEMO ONLY');
  await page.locator('#compareResults [data-remove-compare]').click();
  await expect(page.locator('#comparePanel')).toBeHidden();
});


test('mobile Compare checkbox stays aligned and accessible when card title wraps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  await page.locator('[data-bud-page="products"]').click();
  const card = page.locator('#list .item').first();
  const label = card.locator('label.compare');
  const checkbox = label.locator('input[data-compare]');
  await expect(label).toContainText('Compare');
  await expect(checkbox).toBeVisible();
  const bounds = await label.boundingBox();
  const inputBounds = await checkbox.boundingBox();
  expect(bounds).not.toBeNull();
  expect(inputBounds).not.toBeNull();
  expect(inputBounds.x).toBeGreaterThanOrEqual(bounds.x);
  expect(inputBounds.x + inputBounds.width).toBeLessThanOrEqual(bounds.x + bounds.width + 1);
  expect(inputBounds.y + inputBounds.height / 2).toBeGreaterThan(bounds.y);
  expect(inputBounds.y + inputBounds.height / 2).toBeLessThan(bounds.y + bounds.height);
  expect(await label.evaluate(el => getComputedStyle(el).whiteSpace)).toBe('nowrap');
  await label.click();
  await expect(checkbox).toBeChecked();
  await expect(page.locator('#comparePanel')).toBeVisible();
});

test('Deals remains an inactive preview even with demo products selected', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-bud-page="products"]').click();
  await page.locator('#list [data-compare]').first().check();
  await expect(page.locator('#comparePanel')).toBeVisible();
  const nav = page.locator('[data-bud-page="deals"]');
  await nav.click();
  await expect(nav).toHaveAttribute('aria-current', 'page');
  const deals = page.locator('#budDeals');
  await expect(deals).toBeVisible();
  await expect(deals).toContainText('No verified deals are available');
  await expect(deals).toContainText('Retailer-authorized pricing feeds are not connected');
  await expect(deals).toContainText('fictional sample prices are not deals');
  await expect(deals).toContainText('No purchases or reservations');
  await expect(deals.locator('a, button, input, form')).toHaveCount(0);
  await expect(page.locator('#comparePanel')).toBeHidden();
  await expect(page.locator('#budProducts')).toBeHidden();
  await page.locator('[data-bud-page="products"]').click();
  await expect(page.locator('#list [data-compare]').first()).toBeChecked();
  await expect(page.locator('#comparePanel')).toBeVisible();
});
