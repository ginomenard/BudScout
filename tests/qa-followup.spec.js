const { test, expect } = require('@playwright/test');

test('comparison removal is reachable at the initial mobile scroll position', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-bud-page="products"]').click();
  await page.getByRole('button', { name: 'Blue Dream', exact: true }).tap();
  await page.locator('[data-compare]').first().check();
  await page.locator('[data-compare]').nth(1).check();
  const remove = page.getByRole('button', { name: 'Remove Blue Dream from comparison' }).first();
  await expect(remove).toBeVisible();
  const scroller = page.locator('#compareResults');
  await expect(scroller).toHaveJSProperty('scrollLeft', 0);
  expect(await remove.evaluate(button => {
    const action = button.getBoundingClientRect();
    const viewport = button.closest('#compareResults').getBoundingClientRect();
    return action.left >= viewport.left && action.right <= viewport.right && action.right <= window.innerWidth;
  })).toBe(true);
  await remove.tap();
  await expect(page.locator('#compareCount')).toHaveText('(1/3)');
  await expect(scroller).toHaveJSProperty('scrollLeft', 0);
});

test('retailer account link states that registration is inactive before leaving Profile', async ({ page }) => {
  await page.goto('/partner-demo.html');
  await page.getByRole('button', { name: 'Profile', exact: true }).tap();
  await page.getByRole('link', { name: 'View account status (registration inactive)' }).tap();
  await expect(page.locator('#configNotice')).toContainText('not active yet');
  await expect(page.locator('#authForm')).toBeHidden();
});
