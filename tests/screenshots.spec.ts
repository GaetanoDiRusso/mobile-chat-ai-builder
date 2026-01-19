import { test, expect } from '@playwright/test';
import { mkdir } from 'fs/promises';
import { join } from 'path';

/**
 * Screenshot Tests
 * 
 * Captures screenshots of all pages for visual review.
 * These are uploaded as workflow artifacts.
 */

const SCREENSHOT_DIR = 'playwright-screenshots';

test.describe('Screenshots', () => {
  test.beforeAll(async () => {
    // Ensure screenshot directory exists
    await mkdir(SCREENSHOT_DIR, { recursive: true });
  });

  test('capture homepage', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Wait for animations to complete
    await page.waitForTimeout(1000);
    
    await page.screenshot({
      path: join(SCREENSHOT_DIR, '01-homepage.png'),
      fullPage: true,
    });
    
    // Verify page loaded
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('capture build info page', async ({ page }) => {
    await page.goto('/build-info');
    await page.waitForLoadState('networkidle');
    
    // Wait for animations
    await page.waitForTimeout(1000);
    
    await page.screenshot({
      path: join(SCREENSHOT_DIR, '02-build-info.png'),
      fullPage: true,
    });
  });

  test('capture health page', async ({ page }) => {
    await page.goto('/health');
    await page.waitForLoadState('networkidle');
    
    // Wait for health checks to complete
    await page.waitForTimeout(2500);
    
    await page.screenshot({
      path: join(SCREENSHOT_DIR, '03-health.png'),
      fullPage: true,
    });
    
    // Verify all checks completed
    await expect(page.getByText('Frontend')).toBeVisible();
  });

  test('capture mobile viewport', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 812 });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    await page.screenshot({
      path: join(SCREENSHOT_DIR, '04-homepage-mobile.png'),
      fullPage: true,
    });
  });

  test('capture dark theme (if implemented)', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // The app is already dark themed by default
    await page.screenshot({
      path: join(SCREENSHOT_DIR, '05-dark-theme.png'),
      fullPage: false,
    });
  });
});

