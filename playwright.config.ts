import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:3210', extraHTTPHeaders: { Accept: 'application/json' } },
  webServer: { command: 'npm run mock', url: 'http://127.0.0.1:3210/health', reuseExistingServer: false },
  reporter: [['list'], ['junit', { outputFile: 'reports/playwright.xml' }], ['allure-playwright', { resultsDir: 'reports/allure-results', detail: false }]],
});
