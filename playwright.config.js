import { defineConfig, devices } from '@playwright/test';

const PORT = process.env.E2E_PORT ?? 3100;
const baseURL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: false,
  // Tests share a single in-memory server, so run them serially and reset
  // state in each spec's beforeEach for deterministic column counts.
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: `node server.js`,
    url: `${baseURL}/api/health`,
    reuseExistingServer: false,
    env: {
      PORT: String(PORT),
      HOST: '127.0.0.1',
      DATA_FILE: '',
    },
  },
});
