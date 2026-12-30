import { defineConfig, devices } from '@playwright/test';

const PORT = 4310;
const url = `http://localhost:${PORT}/rlgdle/`;

/** Tests the built site, so run `npm run build` first. */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  workers: process.env.CI ? 4 : 6,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: { baseURL: url, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['iPhone 15'] } },
  ],
  webServer: {
    // Without --bypass-lock, Vite refuses to start while anyone is previewing the site on another port.
    command: `npm run preview -- --port ${PORT} --strictPort --bypass-lock`,
    url,
    reuseExistingServer: !process.env.CI,
  },
});
