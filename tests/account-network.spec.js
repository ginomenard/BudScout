const { test, expect } = require('@playwright/test');

test('rejected sign-in request leaves guest access and shows a retry message', async ({ page }) => {
  await page.route('**/auth-config.js', route => route.fulfill({contentType:'application/javascript',body:"export const SUPABASE_URL='https://example.invalid'; export const SUPABASE_ANON_KEY='fictional-test-key';"}));
  await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm', route => route.fulfill({contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body:`
    export function createClient(){
      return {auth:{getUser:async()=>({data:{user:null}}),onAuthStateChange:()=>{},signInWithPassword:async()=>{throw new Error('offline');}}};
    }
  `}));
  await page.goto('/account.html');
  await expect(page.locator('#guest')).toBeVisible();
  await page.locator('#email').fill('demo@example.invalid');
  await page.locator('#password').fill('fictional-password');
  await page.locator('#signIn').click();
  await expect(page.locator('#status')).toHaveText('Sign in is unavailable. Please try again.');
  await expect(page.locator('#guest')).toBeVisible();
  await expect(page.locator('#signedIn')).toBeHidden();
  await expect(page.getByRole('link',{name:'Back to BudScout'})).toBeVisible();
});
