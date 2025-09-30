// tests/basic.spec.js
import { test, expect } from '@playwright/test';

test('basic test', async ({ page }) => {
  await page.goto('http://localhost:3000');
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();
  await page.screenshot({ path: 'tests/screenshot.png' });
});
