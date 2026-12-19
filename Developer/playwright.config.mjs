// Test the standalone distribution via file://, without internet access.
import { defineConfig, devices } from '@playwright/test';
const executablePath = process.env.YDT_CHROMIUM_EXECUTABLE;
export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  timeout: 60_000,
  reporter: [['list'], ['json', { outputFile: 'test-output/playwright.json' }], ['html', { outputFolder: 'test-output/html', open: 'never' }]],
  outputDir: 'test-output/browser',
  use: { locale: 'en-US', offline: true, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', ...(executablePath ? { launchOptions: { executablePath, args: ['--no-sandbox', '--disable-gpu'] } } : {}) } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
    { name: 'chrome', use: { browserName: 'chromium', channel: 'chrome' } },
    { name: 'edge', use: { browserName: 'chromium', channel: 'msedge' } },
    { name: 'tablet', use: { ...devices['iPad Mini'], browserName: 'webkit' } },
  ],
});
