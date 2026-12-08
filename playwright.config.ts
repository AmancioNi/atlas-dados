import { defineConfig, devices } from '@playwright/test';

const URL_BASE = 'http://localhost:8765';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { baseURL: URL_BASE },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev',
    url: URL_BASE,
    reuseExistingServer: !process.env.CI,
  },
});
