import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright Configuration
 * 
 * This config supports multiple test projects:
 * - smoke: Basic functionality tests
 * - screenshots: Visual regression / screenshot capture
 * - e2e: Full end-to-end tests
 */

const baseURL = process.env.PLAYWRIGHT_BASE_URL || process.env.SCREENSHOT_BASE_URL || 'http://localhost:4173';

export default defineConfig({
  testDir: './tests',
  outputDir: './playwright-results',
  
  // Run tests in parallel
  fullyParallel: true,
  
  // Fail fast on CI
  forbidOnly: !!process.env.CI,
  
  // Retry on CI only
  retries: process.env.CI ? 2 : 0,
  
  // Limit parallel workers on CI
  workers: process.env.CI ? 1 : undefined,
  
  // Reporter configuration
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list'],
  ],
  
  // Global test settings
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  // Test projects
  projects: [
    {
      name: 'smoke',
      testMatch: /smoke\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'screenshots',
      testMatch: /screenshots\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
      },
    },
    {
      name: 'e2e',
      testMatch: /e2e\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile',
      testMatch: /mobile\.spec\.ts/,
      use: { ...devices['iPhone 13'] },
    },
  ],

  // Local dev server (used when running locally, not in CI)
  webServer: process.env.CI ? undefined : {
    command: 'npm run preview --workspace=app',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
});

