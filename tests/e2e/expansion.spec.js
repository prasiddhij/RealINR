const { test, expect } = require("@playwright/test");

const supportedCurrencies = [
  "AUD", "BRL", "CAD", "CHF", "CNY", "CZK", "DKK", "EUR", "GBP",
  "HKD", "HUF", "IDR", "ILS", "ISK", "JPY", "KRW", "MXN", "MYR",
  "NOK", "NZD", "PHP", "PLN", "RON", "SEK", "SGD", "THB", "TRY",
  "USD", "ZAR"
];

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator("#realinr-expansion").waitFor();
});

test("all supplementary workspace tabs expose one selected, visible panel", async ({ page }) => {
  const tabs = ["tax", "research", "analytics", "reporting", "freelancer", "infrastructure"];
  for (const name of tabs) {
    const tab = page.locator('.exp-tab[data-tab="' + name + '"]');
    await tab.click();
    await expect(tab).toHaveAttribute("aria-selected", "true");
    await expect(page.locator('.exp-panel[data-panel="' + name + '"]')).toBeVisible();
    for (const other of tabs.filter(item => item !== name)) {
      await expect(page.locator('.exp-panel[data-panel="' + other + '"]')).toBeHidden();
    }
  }
});

test("research, forecast and invoice workspace expose every scheduled currency", async ({ page }) => {
  for (const selector of ["#researchA", "#researchB", "#projCurrency", "#deskCurrency"]) {
    const actual = await page.locator(selector + " option").evaluateAll(options => options.map(option => option.value || option.textContent));
    expect(actual).toEqual(supportedCurrencies);
  }
});

test("forecast requires an explicit cost assumption and does not apply a hidden default", async ({ page }) => {
  await page.locator('.exp-tab[data-tab="analytics"]').click();
  await page.locator("#projAmount").fill("1200");
  await page.locator("#projCount").fill("4");
  await page.locator("#projCostRate").fill("");
  await page.locator("#projRun").click();
  await expect(page.locator("#projOutput")).toContainText("Enter an explicit illustrative cost assumption");
});

test("forecast output includes the user-entered assumption and rate provenance", async ({ page }) => {
  await page.locator('.exp-tab[data-tab="analytics"]').click();
  await page.route("https://api.frankfurter.dev/v1/latest?base=USD&symbols=INR", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ date: "2026-12-25", rates: { INR: 90 } })
  }));
  await page.locator("#projAmount").fill("1200");
  await page.locator("#projCount").fill("4");
  await page.locator("#projCostRate").fill("2");
  await page.locator("#projCurrency").selectOption("USD");
  await page.locator("#projRun").click();
  await expect(page.locator("#projOutput")).toContainText("4,23,360");
  await expect(page.locator("#projOutput")).toContainText("2026-12-25");
  await expect(page.locator("#projOutput")).toContainText("2.00%");
});

test("forecast refuses a rate response without a valid observation date", async ({ page }) => {
  await page.locator('.exp-tab[data-tab="analytics"]').click();
  await page.route("https://api.frankfurter.dev/v1/latest?base=USD&symbols=INR", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ rates: { INR: 90 } })
  }));
  await page.locator("#projAmount").fill("1200");
  await page.locator("#projCount").fill("4");
  await page.locator("#projCostRate").fill("2");
  await page.locator("#projCurrency").selectOption("USD");
  await page.locator("#projRun").click();
  await expect(page.locator("#projOutput")).toContainText("Projection unavailable");
});

test("locally stored invoice text is rendered as text, not executable markup", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("realinr-v2-invoices", JSON.stringify([{
      client: '<img src=x onerror="window.__realinr_xss=1">',
      ref: "<svg onload=alert(1)>",
      amount: 100,
      currency: "USD",
      status: "Outstanding"
    }]));
  });
  await page.reload();
  await page.locator("#realinr-expansion").waitFor();
  await expect(page.locator("#deskRows img, #deskRows svg")).toHaveCount(0);
  await expect(page.locator("#deskRows")).toContainText('<img src=x onerror="window.__realinr_xss=1">');
  expect(await page.evaluate(() => window.__realinr_xss)).toBeUndefined();
});
