import { defineConfig, devices } from '@playwright/test';

const PORT = 4310;
const url = `http://localhost:${PORT}/rlgdle/`;

/** Tests the built site, so run `npm run build` first. */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  workers: process.env.CI ? 4 : 6,
  // GitHub's machines can take several times longer than a laptop. A stuck click still fails early.
  timeout: 90_000,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: { baseURL: url, trace: 'retain-on-failure', actionTimeout: 15_000 },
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
