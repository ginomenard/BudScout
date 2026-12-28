const { test, expect } = require('@playwright/test');

test('dashboard action counts reconcile and rates follow the selected period', async ({ page }) => {
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/partner-demo.html');
  const samples={30:[3842,586,214,14280,'15.3%','5.6%'],7:[842,124,48,3200,'14.7%','5.7%'],ytd:[28420,4128,1620,108420,'14.5%','5.7%']};
  for(const [period,[views,clicks,directions,searches,clickRate,directionRate]] of Object.entries(samples)){
    await page.getByLabel('Sample reporting period').selectOption(period);
    await expect(page.locator('#click-rate')).toHaveText(clickRate);
    await expect(page.locator('#direction-rate')).toHaveText(directionRate);
    const totals=await page.locator('#action-data tr').evaluateAll(rows=>rows.reduce((sum,row)=>{
      const cells=row.querySelectorAll('td');
      return [sum[0]+Number(cells[1].textContent.replaceAll(',','')),sum[1]+Number(cells[2].textContent.replaceAll(',',''))];
    },[0,0]));
    expect(totals).toEqual([clicks,directions]);
    const entries=await page.locator('#discovery-sources .amount').allTextContents();
    expect(entries.reduce((sum,text)=>sum+Number(text.replaceAll(',','')),0)).toBe(views);
    await page.getByRole('button',{name:'Market',exact:true}).click();
    const regions=await page.locator('#region-searches strong').allTextContents();
    expect(regions.reduce((sum,text)=>sum+Number(text.replaceAll(',','').replace(' searches','')),0)).toBe(searches);
    await expect(page.locator('#market-details')).toBeVisible();
    await expect(page.locator('#dashboard-details')).toBeHidden();
    await expect(page.getByRole('note')).toContainText('FICTIONAL DEMONSTRATION');
    await page.getByRole('button',{name:'Overview',exact:true}).click();
  }
  expect(errors).toEqual([]);
});

test('analytics fit narrow screens and stay scoped to their dashboard section', async ({page})=>{
  await page.setViewportSize({width:320,height:740});
  await page.goto('/partner-demo.html?store=%3Cscript%3Eexample%3C%2Fscript%3E');
  await expect(page.locator('#welcome')).toContainText('<script>example</script>');
  await expect(page.getByRole('heading',{name:'What the metrics mean'})).toBeVisible();
  await page.getByText('View action counts as a table',{exact:true}).click();
  await expect(page.locator('#action-data tr')).toHaveCount(4);
  for(const tab of ['Overview','Market','Community','Profile']){
    await page.getByRole('button',{name:tab,exact:true}).click();
    const layout=await page.evaluate(()=>({width:window.innerWidth,scroll:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('main *')].filter(el=>{const b=el.getBoundingClientRect();return b.width&&b.right>window.innerWidth+1}).map(el=>({tag:el.tagName,id:el.id,cls:el.className,right:el.getBoundingClientRect().right,text:el.textContent.slice(0,90)}))}));
    expect(layout.scroll,JSON.stringify({tab,...layout})).toBeLessThanOrEqual(layout.width+1);
    await expect(page.getByRole('note')).toBeVisible();
    await expect(page.locator('#dashboard-details')).toBeVisible({visible:tab==='Overview'});
    await expect(page.locator('#market-details')).toBeVisible({visible:tab==='Market'});
  }
});

 test('reporting period status stays accessible on every analytics tab', async ({ page }) => {
  await page.goto('/partner-demo.html');
  const status = page.locator('#period-status');
  const period = page.getByLabel('Sample reporting period');
  for (const tab of ['Overview', 'Market', 'Community']) {
    await page.getByRole('button', { name: tab, exact: true }).click();
    await expect(status).toBeVisible();
    await expect(status).toHaveAttribute('role', 'status');
    for (const [value, label] of [['7', 'Last 7 days'], ['ytd', 'Year to date'], ['30', 'Last 30 days']]) {
      await period.selectOption(value);
      await expect(status).toContainText(label);
      await expect(status).toContainText('fictional sample data');
    }
  }
  await page.getByRole('button', { name: 'Profile', exact: true }).click();
  await expect(status).toBeHidden();
  await expect(period).toBeHidden();
  await page.getByRole('button', { name: 'Market', exact: true }).click();
  await expect(status).toBeVisible();
  await expect(status).toContainText('Last 30 days');
});


test('all fictional trend interval labels fit their own columns on narrow phones', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/partner-demo.html');
  for (const period of ['7', '30', 'ytd']) {
    await page.getByLabel('Sample reporting period').selectOption(period);
    await expect(page.locator('#trend .axis')).toHaveCount(4);
    const fits = await page.locator('#trend .axis').evaluateAll(labels => labels.every(label => {
      const a = label.getBoundingClientRect();
      const b = label.parentElement.getBoundingClientRect();
      return a.left >= b.left - 1 && a.right <= b.right + 1;
    }));
    expect(fits, 'interval labels fit their columns for ' + period).toBe(true);
  }
});

test('sharing the retailer demo excludes custom store names and URL details', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async value => { window.demoCopiedLink = value; }
    } });
  });
  await page.goto('/partner-demo.html?store=Fictional%20Example&note=sample-private#community');
  await expect(page.locator('#welcome')).toContainText('Fictional Example');
  await page.getByRole('button', { name: 'Copy generic preview link' }).click();
  await expect(page.locator('#copy-status')).toHaveText('Generic preview link copied.');
  expect(await page.evaluate(() => window.demoCopiedLink)).toBe(new URL('/partner-demo.html', page.url()).href);
});

test('clipboard failure offers the generic link rather than the current address', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async () => { throw new Error('Clipboard unavailable'); }
    } });
  });
  await page.goto('/partner-demo.html?store=Fictional%20Example#community');
  await page.getByRole('button', { name: 'Copy generic preview link' }).click();
  await expect(page.locator('#copy-status')).toHaveText('Generic preview link: ' + new URL('/partner-demo.html', page.url()).href);
});
