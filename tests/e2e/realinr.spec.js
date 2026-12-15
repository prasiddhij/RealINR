const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('homepage and payout estimator render', async ({ page }) => {
  await expect(page).toHaveTitle(/RealINR/);
  await expect(page.getByRole('heading', { name: 'Set your invoice' })).toBeVisible();
  await expect(page.locator('#calcForm')).toBeVisible();
  await expect(page.locator('#rows tr').first()).toContainText('Wise');
});

test('invoice amount changes recalculate provider payouts', async ({ page }) => {
  await page.locator('#amount').fill('2500');
  await page.locator('#calcForm button[type="submit"]').click();
  await expect(page.locator('#rows')).toContainText('PayPal');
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
  await expect(page.locator('.calculator .note')).toContainText('illustrative placeholder');
});


test('anonymised payout CSV produces benchmark metrics', async ({ page }) => {
  await expect(page.locator('#payout-benchmark')).toBeVisible();
  await page.locator('#payoutBenchmarkFile').setInputFiles({
    name: 'synthetic-test.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('provider,invoice_amount,currency,estimated_net_inr,actual_net_inr,quote_date,payout_date\\nExample Provider,1000,USD,83750,83400,2026-12-14,2026-12-15\\n')
  });
  await page.locator('#runPayoutBenchmark').click();
  await expect(page.locator('#pbCount')).toHaveText('1');
  await expect(page.locator('#pbMae')).toContainText('350');
  await expect(page.locator('#payoutBenchmarkRows')).toContainText('Example Provider');
});
