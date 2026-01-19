import { test, expect } from '@playwright/test';

/**
 * Smoke Tests
 * 
 * Basic tests to verify the app is working after deployment.
 * These run quickly and check core functionality.
 */

test.describe('Smoke Tests', () => {
  test('homepage loads successfully', async ({ page }) => {
    await page.goto('/');
    
    // Check page title
    await expect(page).toHaveTitle(/Chat AI Builder/);
    
    // Check main heading
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Build Apps with');
  });

  test('navigation works', async ({ page }) => {
    await page.goto('/');
    
    // Navigate to Build Info page
    await page.getByRole('link', { name: 'Build Info' }).click();
    await expect(page).toHaveURL(/build-info/);
    await expect(page.getByRole('heading', { name: 'Build Information' })).toBeVisible();
    
    // Navigate to Health page
    await page.getByRole('link', { name: 'Health' }).click();
    await expect(page).toHaveURL(/health/);
    await expect(page.getByRole('heading', { name: 'System Health' })).toBeVisible();
    
    // Navigate back to Home
    await page.getByRole('link', { name: 'Home' }).click();
    await expect(page).toHaveURL('/');
  });

  test('build info page shows version', async ({ page }) => {
    await page.goto('/build-info');
    
    // Should show version information
    await expect(page.getByText('Version')).toBeVisible();
    await expect(page.getByText('Environment')).toBeVisible();
  });

  test('health page shows status', async ({ page }) => {
    await page.goto('/health');
    
    // Wait for health checks to complete
    await page.waitForTimeout(2000);
    
    // Should show health status
    await expect(page.getByText('Frontend')).toBeVisible();
    await expect(page.getByText('healthy', { exact: false })).toBeVisible();
  });

  test('app has no console errors', async ({ page }) => {
    const errors: string[] = [];
    
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    await page.goto('/');
    await page.goto('/build-info');
    await page.goto('/health');
    
    // Filter out known acceptable errors
    const criticalErrors = errors.filter(
      (e) => !e.includes('favicon') && !e.includes('404')
    );
    
    expect(criticalErrors).toHaveLength(0);
  });
});

