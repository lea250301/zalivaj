import { defineConfig, devices } from '@playwright/test';

// Testi tečejo proti lokalnemu backendu (:3000) in frontendu (:5173); oba zažene Playwright.
export default defineConfig({
  testDir: './tests',
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:5173',
    timezoneId: 'Europe/Ljubljana',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
    trace: 'off',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'npm start',
      cwd: '../backend',
      url: 'http://localhost:3000/api/health',
      reuseExistingServer: !process.env.CI,
      env: {
        DATABASE_URL:
          process.env.DATABASE_URL || 'postgresql://zalivaj:zalivaj@localhost:5432/zalivaj?schema=public',
        JWT_SECRET: process.env.JWT_SECRET || 'e2e-testni-kljuc',
        PORT: '3000',
      },
    },
    {
      command: 'npm run dev -- --strictPort',
      cwd: '../frontend',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
    },
  ],
});
