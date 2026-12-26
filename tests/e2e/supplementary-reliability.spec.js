const { test, expect } = require('@playwright/test');

test.describe('supplementary workspace reliability', () => {
  test('every workspace tab activates its matching panel', async ({ page }) => {
    await page.goto('/');
    const tabs = page.locator('#realinr-expansion .exp-tab');
    await expect(tabs).toHaveCount(6);
    for (let i = 0; i < 6; i += 1) {
      const tab = tabs.nth(i);
      await tab.click();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      await expect(page.locator('#realinr-expansion .exp-panel.active')).toHaveCount(1);
      await expect(page.locator('#realinr-expansion .exp-panel.active')).toHaveAttribute('data-panel', await tab.getAttribute('data-tab'));
    }
  });

  test('forecast does not calculate with a failed reference-rate request', async ({ page }) => {
    await page.route('https://api.frankfurter.dev/**', route => route.abort());
    await page.goto('/');
    await page.locator('[data-tab="analytics"]').click();
    await page.locator('#projAmount').fill('1200');
    await page.locator('#projCount').fill('4');
    await page.locator('#projCostRate').fill('2');
    await page.locator('#projRun').click();
    await expect(page.locator('#projOutput')).toContainText('Projection unavailable');
    await expect(page.locator('#projOutput')).toContainText('No fallback rate is used');
    await expect(page.locator('#projOutput')).not.toContainText('NaN');
  });

  test('forecast cost assumption is visible and rejects values outside its range', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-tab="analytics"]').click();
    const assumption = page.locator('#projCostRate');
    await expect(assumption).toBeVisible();
    await assumption.fill('101');
    await page.locator('#projRun').click();
    await expect(page.locator('#projOutput')).toContainText('Enter an explicit illustrative cost assumption from 0% to 100%');
  });

  test('report CSV export can be initiated from the reporting tab', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-tab="reporting"]').click();
    const download = page.waitForEvent('download');
    await page.locator('#reportCsv').click();
    await expect(download).resolves.toBeTruthy();
    await expect(page.locator('#reportStatus')).toContainText('CSV generated locally');
  });
});