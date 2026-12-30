import { test, expect } from '@playwright/test';

const SHOT_DIR = process.env.E2E_SHOT_DIR || '';
async function snap(page, name) {
  if (SHOT_DIR) {
    await page.screenshot({ path: `${SHOT_DIR}/${name}.png`, fullPage: true });
  }
}

test.describe('AutoIntel AI Real-Browser E2E', () => {
  test('1. Overview & Model Analytics pages render verified v1.1.1 metrics', async ({ page }) => {
    const consoleErrors = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.getByText(/Explainable Used Car Valuation/i)).toBeVisible();
    await expect(page.getByText(/XGBoost_Baseline v1\.1\.1/i)).toBeVisible();
    await snap(page, 'home_desktop');

    await page.goto('/analytics');
    await expect(page.getByText(/Validation Comparison \(4 Evaluated Configurations\)/i)).toBeVisible();
    await expect(page.getByText('RandomForest_Baseline')).toBeVisible();
    expect(await page.getByText('N/A').count()).toBeGreaterThanOrEqual(3);
    await snap(page, 'analytics_desktop');

    expect(consoleErrors).toEqual([]);
  });

  test('2. Valuation page: Hyundai i20 parity, Deal Check, Stale Guard & Ferrari OOD', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/valuation');

    await page.getByRole('button', { name: /Predict Price & Interval/i }).click();
    await expect(page.getByText('₹5,28,835')).toBeVisible();
    await expect(page.getByText(/₹4,07,816\s*—\s*₹6,85,767/)).toBeVisible();
    await expect(page.getByText(/Support:\s*high/i)).toBeVisible();

    // Enter asking price -> Deal Check
    await page.locator('#val-asking').fill('500000');
    await expect(page.getByText(/Fair Market Range \(Within 90% Interval\)/i)).toBeVisible();
    await snap(page, 'valuation_desktop');

    // Change age -> Stale guard
    await page.locator('#val-age').fill('6');
    await expect(page.getByText(/Vehicle inputs changed since last prediction/i)).toBeVisible();

    // Ferrari rare brand OOD warning
    await page.locator('#val-brand').selectOption('Ferrari');
    await page.locator('#val-engine').fill('6262');
    await page.locator('#val-power').fill('680');
    await page.getByRole('button', { name: /Predict Price & Interval/i }).click();
    await expect(page.getByText(/Training Support & OOD Notice/i)).toBeVisible();
  });

  test('3. Recommender page: Diversity, Sorting, KNN Similar & Compare Modal', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/recommend');

    await page.getByRole('button', { name: /Recommend/i }).click();
    await expect(page.getByText(/Historical CarDekho dataset listings/i)).toBeVisible();
    await expect(page.getByText(/Sorting applies within selected top-K/i)).toBeVisible();

    // Compare 2 cars
    const compareBtns = page.getByRole('button', { name: 'Compare' });
    await compareBtns.nth(0).click();
    await compareBtns.nth(1).click();
    await page.getByRole('button', { name: /Compare Selected \(2\)/i }).click();
    await expect(page.getByText(/Vehicle Comparison \(2 Selected\)/i)).toBeVisible();
    await page.getByRole('button', { name: /Close/i }).click();

    // KNN Similar
    await page.getByRole('button', { name: /KNN Similar/i }).first().click();
    await expect(page.getByText(/KNN Comparable Cars to/i)).toBeVisible();
    await snap(page, 'recommend_desktop');
  });

  test('4. Market Segments page renders 3 K-Means clusters', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/segments');
    await expect(page.getByRole('heading', { name: 'Budget Value Cars' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Mid-Range Everyday' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Upper-Mid / Touring' })).toBeVisible();
    await snap(page, 'segments_desktop');
  });

  test('5. Auth, History & Responsive Tablet/Mobile viewports', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/auth');
    await snap(page, 'auth_tablet');

    const email = `e2e_${Date.now()}@example.com`;
    await page.getByRole('button', { name: /Don't have an account\? Create one/i }).click();
    await page.locator('#auth-name').fill('Playwright QA');
    await page.locator('#auth-email').fill(email);
    await page.locator('#auth-password').fill('Password123!');
    await page.getByRole('button', { name: /Create Account/i }).click();
    await expect(page).toHaveURL(/\/valuation/);

    await page.getByRole('button', { name: /Predict Price & Interval/i }).click();
    await expect(page.getByText('₹5,28,835')).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: /Open navigation menu/i }).click();
    await page.getByRole('link', { name: 'History' }).click();
    await expect(page.getByText(/Recent Price Valuations \(1\)/i)).toBeVisible();
    await snap(page, 'history_mobile');
  });
});
