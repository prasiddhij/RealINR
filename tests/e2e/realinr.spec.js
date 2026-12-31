const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('homepage and payout estimator render', async ({ page }) => {
  await expect(page).toHaveTitle(/RealINR/);
  await expect(page.getByRole('heading', { name: 'Set your invoice' })).toBeVisible();
  await expect(page.locator('#calcForm')).toBeVisible();
  await page.waitForFunction(() => document.querySelector('#rate')?.textContent?.includes('→'), null, { timeout: 15000 });
  await expect(page.locator('#rows')).toContainText('Wise');
});

test('invoice amount changes recalculate provider payouts', async ({ page }) => {
  await page.waitForFunction(() => document.querySelector('#rate')?.textContent?.includes('→'), null, { timeout: 15000 });
  await page.locator('#amount').fill('2500');
  await page.locator('#calcForm button[type="submit"]').click();
  await expect(page.locator('#rows')).toContainText('PayPal');
  await expect(page.locator('#rows')).toContainText('Not ranked');
  await expect(page.locator('#bestPayout')).not.toHaveText('—');
});

test('invalid invoice amount is rejected', async ({ page }) => {
  await page.locator('#amount').fill('0');
  await page.locator('#amount').dispatchEvent('input');
  await expect(page.locator('#status')).toContainText('Enter an amount greater than zero');
});

test('custom scenario rejects invalid fee assumptions', async ({ page }) => {
  await page.locator('#customMarkup').fill('100');
  await page.locator('#scenarioBtn').click();
  await expect(page.locator('#scenarioOutput')).toContainText('Enter a markup');
});

test('theme control toggles light mode', async ({ page }) => {
  await page.locator('#themeToggle').click();
  await expect(page.locator('body')).toHaveClass(/light/);
});

test('provider pricing is clearly labelled illustrative', async ({ page }) => {
  await expect(page.locator('#provider-comparison .tag')).toContainText('ILLUSTRATIVE');
  await expect(page.locator('.calculator .note')).toContainText('not executable quotes');
  await expect(page.locator('#rows')).toContainText('Published USD tiers');
  await expect(page.locator('#rows')).toContainText('published range 1–4%');
  await expect(page.locator('#rows')).toContainText('Published 4.40% international receipt fee');
  await expect(page.locator('th').filter({ hasText: 'PROVIDER GST / TAX EST.' })).toBeVisible();
  await expect(page.locator('#rows')).not.toContainText('−₹');
});


test('reference-rate freshness is shown separately from publication date', async ({ page }) => {
  await page.waitForFunction(() => document.querySelector('#rate')?.textContent?.includes('→'), null, { timeout: 15000 });
  await expect(page.locator('#rateDate')).toContainText(/\d{4}-\d{2}-\d{2}/);
  await expect(page.locator('#rateDate')).not.toContainText('Last checked:');
});

test('tiered fee workbench uses the shared browser fee engine', async ({ page }) => {
  await expect(page.locator('#tiered-fee-workbench')).toBeVisible();
  await expect(page.locator('#tiered-fee-workbench')).toContainText('USER-SUPPLIED SCHEDULE');
  await page.locator('#tieredAmount').fill('1000');
  await page.locator('#tieredCurrency').fill('USD');
  await page.locator('#tieredRate').fill('84.5');
  await page.locator('#tieredRules').fill(JSON.stringify([{
    name: 'Test tier',
    kind: 'tiered_fixed',
    currency: 'USD',
    tiers: [{ up_to: 2000, value: 19 }, { up_to: null, value: 29 }]
  }]));
  await page.locator('#runTieredScenario').click();
  await expect(page.locator('#tieredOutput')).toContainText('Net estimated payout: ₹82894.50');
  await expect(page.locator('#tieredOutput')).toContainText('user-supplied assumptions');
});

test('tiered fee workbench rejects malformed schedules', async ({ page }) => {
  await page.locator('#tieredRules').fill('{not-json');
  await page.locator('#runTieredScenario').click();
  await expect(page.locator('#tieredOutput')).toContainText('Unable to calculate');
});


test('quote-dependent Wise and SWIFT rows are not ranked as verified offers', async ({ page }) => {
  await page.waitForFunction(() => document.querySelector('#rate')?.textContent?.includes('→'), null, { timeout: 15000 });
  const rows = page.locator('#rows tr');
  await expect(rows.filter({ hasText: 'Wise' })).toContainText('Not ranked');
  await expect(rows.filter({ hasText: 'Indian Bank (SWIFT)' })).toContainText('Not ranked');
  await expect(page.locator('th').filter({ hasText: 'PROVIDER GST / TAX EST.' })).toBeVisible();
});

test('monthly invoice portfolio converts batch lines with dated reference rates', async ({ page }) => {
  const snapshot = require('../../docs/rates/latest.json');
  const rows = Object.entries(snapshot.rates).map(([quote, inrRate]) => ({
    base: 'INR',
    quote,
    date: snapshot.rate_dates[quote],
    rate: 1 / inrRate
  }));
  await page.route('https://api.frankfurter.dev/**', route => {
    const url = new URL(route.request().url());
    if (url.pathname.startsWith('/v2/rates')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(rows) });
    }
    const base = url.searchParams.get('base');
    if (base && Number.isFinite(snapshot.rates[base])) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ base, date: snapshot.rate_dates[base], rates: { INR: snapshot.rates[base] } })
      });
    }
    return route.abort();
  });
  await page.reload();
  await page.waitForFunction(() => document.querySelector('#rate')?.textContent?.includes('→'), null, { timeout: 15000 });
  await page.locator('#batchInput').fill('1200,USD\n850,EUR');
  await page.locator('#batchBtn').click();
  await expect(page.locator('#batchOutput')).toContainText('2 of 2 invoice lines converted.');
  await expect(page.locator('#batchBreakdown')).toContainText('USD');
  await expect(page.locator('#batchBreakdown')).toContainText('EUR');
});
