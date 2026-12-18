const { test, expect } = require('@playwright/test');

test('community preview creates, persists, and joins locally without shared claims', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-bud-page="community"]').click();
  await expect(page.locator('#budCommunity')).toBeVisible();
  await expect(page.locator('#budCommunity')).toContainText('saved only in this browser');
  await page.locator('#communityCreateToggle').click();
  await page.locator('#communityName').fill('Toledo Neighbors');
  await page.locator('#communityCity').fill('Toledo, Ohio');
  await page.locator('#communityDescription').fill('Local questions and tips');
  await page.locator('#communityCreateForm button[type="submit"]').click();
  await expect(page.locator('#communityPicker')).toContainText('Toledo Neighbors');
  await expect(page.locator('#communityPostForm')).toBeVisible();
  await page.locator('#communityPostText').fill('Welcome to our local preview.');
  await page.locator('#communityPostForm button[type="submit"]').click();
  await expect(page.locator('#communityFeed')).toContainText('Saved locally');
  await page.reload();
  await page.locator('[data-bud-page="community"]').click();
  await expect(page.locator('#communityPicker')).toContainText('Toledo Neighbors');
  await expect(page.locator('#communityFeed')).toContainText('Welcome to our local preview.');
  await page.locator('[data-community-feed="discover"]').click();
  await page.locator('#communityList article').filter({hasText:'Toledo Neighbors'}).getByRole('button',{name:'Leave community'}).click();
  await expect(page.locator('#communityPostForm')).toBeHidden();
  await page.locator('#communityList article').filter({hasText:'Toledo Neighbors'}).getByRole('button',{name:'Join community'}).click();
  await page.locator('#communityStart').click();
  await expect(page.locator('#communityPostForm')).toBeVisible();
});

test('community rejects street addresses and duplicate local communities', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-bud-page="community"]').click();
  const open = async () => {
    await page.locator('#communityCreateToggle').click();
    await page.locator('#communityName').fill('Area Scouts');
    await page.locator('#communityDescription').fill('General local discussion');
  };
  await open();
  await page.locator('#communityCity').fill('123 Main Street, Columbus');
  await page.locator('#communityCreateForm button[type="submit"]').click();
  await expect(page.locator('#communityCreateStatus')).toContainText('not a street address');
  await page.locator('#communityCity').fill('Columbus, Ohio');
  await page.locator('#communityCreateForm button[type="submit"]').click();
  await expect(page.locator('#communityPicker')).toContainText('Area Scouts');
  await open();
  await page.locator('#communityCity').fill('Columbus, Ohio');
  await page.locator('#communityCreateForm button[type="submit"]').click();
  await expect(page.locator('#communityCreateStatus')).toContainText('already exists');
  await page.locator('[data-community-feed="discover"]').click();
  await page.locator('#communitySearch').fill('Area Scouts');
  await expect(page.locator('#communityList .bud-community-card')).toHaveCount(1);
});

test('timeline discovery, following, report and filter reset work on mobile', async ({page})=>{
 await page.goto('/');
 await page.locator('[data-bud-page="community"]').click();
 await expect(page.locator('#communityFeed')).toContainText('Fictional member');
 await page.locator('#communityFeed').getByRole('button',{name:'Report (local demo)'}).first().click();
 await expect(page.locator('#communityFeed')).toContainText('Nothing was sent');
 await page.locator('[data-community-feed="following"]').click();
 await expect(page.locator('#communityFeed')).toContainText('No posts yet');
 await page.locator('[data-community-feed="discover"]').click();
 await page.locator('#communitySearch').fill('Cleveland');
 await page.locator('#communityList').getByRole('button',{name:'Join community'}).click();
 await page.locator('[data-community-feed="following"]').click();
 await expect(page.locator('#communityFeed')).toContainText('Lakefront Neighbors');
 await page.locator('#communityPicker').selectOption('demo-lakefront');
 await page.locator('#communityStart').click();
 await page.locator('#communityPostText').fill('A local conversation');
 await page.locator('#communityPostForm button[type="submit"]').click();
 await expect(page.locator('#communityFeed')).toContainText('A local conversation');
 await page.locator('[data-community-feed="discover"]').click();
 await page.locator('#communitySearch').fill('Toledo Scouts');
 await page.locator('#communityList').getByRole('button',{name:'Join community'}).click();
 await page.locator('#communityPicker').selectOption('demo-toledo');
 await expect(page.locator('#communityFeed')).not.toContainText('A local conversation');
 await page.locator('#communityPicker').selectOption('');
 await expect(page.locator('#communityFeed')).toContainText('A local conversation');
});

test('composer starts in the selected community and shows the saved post', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-bud-page="community"]').click();
  await page.locator('[data-community-feed="discover"]').click();
  for (const name of ['Lakefront Neighbors', 'Toledo Scouts']) {
    await page.locator('#communityList article').filter({ hasText: name })
      .getByRole('button', { name: 'Join community' }).click();
  }
  await page.locator('#communityList article').filter({ hasText: 'Toledo Scouts' })
    .getByRole('button', { name: 'Open community' }).click();
  await page.locator('#communityStart').click();
  await expect(page.locator('[data-community-feed="following"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#communityPostTarget')).toHaveValue('demo-toledo');

  await page.locator('#communityPostTarget').selectOption('demo-lakefront');
  await page.locator('#communityPostText').fill('A Lakefront question');
  await page.locator('#communityPostForm button[type="submit"]').click();
  await expect(page.locator('#communityPicker')).toHaveValue('demo-lakefront');
  await expect(page.locator('#communityFeed')).toContainText('A Lakefront question');
});

test('liking a demo post keeps its reply thread open and preserves focus', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-bud-page="community"]').click();
  const post = page.locator('#communityFeed article').first();
  await expect(post.locator('.community-avatar')).toBeVisible();
  const comments = post.getByRole('button', { name: 'Comments · 1', exact: true });
  const like = post.getByRole('button', { name: /^Like · / });
  await expect(comments).toHaveText('1');
  await comments.click();
  await expect(comments).toHaveAttribute('aria-expanded', 'true');
  await expect(post.getByText('Jordan T.: Clear accessibility information helps.')).toBeVisible();
  await expect(like).toHaveText('12');
  await like.click();
  await expect(like).toHaveText('13');
  await expect(like).toHaveAttribute('aria-pressed', 'true');
  await expect(like).toBeFocused();
  await expect(comments).toHaveAttribute('aria-expanded', 'true');
  await like.click();
  await expect(like).toHaveText('12');
  await expect(like).toHaveAttribute('aria-pressed', 'false');
  await comments.click();
  await expect(comments).toHaveAttribute('aria-expanded', 'false');
  await expect(post.getByText('Jordan T.: Clear accessibility information helps.')).toBeHidden();
});

test('only local posts can be deleted, with confirmation and persistence', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-bud-page="community"]').click();
  const feed = page.locator('#communityFeed');
  const samples = feed.locator('article').filter({ hasText: 'Fictional member' });
  await expect(samples).toHaveCount(3);
  await expect(samples.getByRole('button', { name: 'Delete my post' })).toHaveCount(0);
  await page.locator('[data-community-feed="discover"]').click();
  await page.locator('#communityList article').filter({ hasText: 'Lakefront Neighbors' })
    .getByRole('button', { name: 'Join community' }).click();
  await page.locator('#communityStart').click();
  for (const message of ['Keep this local post', 'Delete this local post']) {
    await page.locator('#communityPostText').fill(message);
    await page.locator('#communityPostForm button[type="submit"]').click();
  }
  const target = feed.locator('article').filter({ hasText: 'Delete this local post' });
  page.once('dialog', dialog => dialog.dismiss());
  await target.getByRole('button', { name: 'Delete my post' }).click();
  await expect(target).toBeVisible();
  page.once('dialog', dialog => dialog.accept());
  await target.getByRole('button', { name: 'Delete my post' }).click();
  await expect(target).toHaveCount(0);
  await page.reload();
  await page.locator('[data-bud-page="community"]').click();
  await expect(target).toHaveCount(0);
  await expect(feed).toContainText('Keep this local post');
  await expect(samples).toHaveCount(3);
  await expect(samples.getByRole('button', { name: 'Delete my post' })).toHaveCount(0);
});

test('fictional report feedback stays on its own post and sends no request', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-bud-page="community"]').click();
  const samples = page.locator('#communityFeed article').filter({ hasText: 'Fictional member' });
  await expect(samples).toHaveCount(3);
  const requests = [];
  const track = request => requests.push(request.url());
  page.on('request', track);
  try {
    await samples.nth(1).getByRole('button', { name: 'Report (local demo)' }).click();
    await expect(samples.nth(1).getByRole('status')).toHaveText('Demo report only. Nothing was sent.');
    await expect(samples.nth(0).getByRole('status')).toBeEmpty();
    await expect(samples.nth(2).getByRole('status')).toBeEmpty();
    expect(requests).toEqual([]);
  } finally {
    page.off('request', track);
  }
  await page.reload();
  await page.locator('[data-bud-page="community"]').click();
  await expect(samples.nth(1).getByRole('status')).toBeEmpty();
});
