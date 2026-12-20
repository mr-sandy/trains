import { defineConfig, devices } from '@playwright/test';

/*
 * Runs the built SPA under `vite preview`. The API is never started: each
 * spec stubs /api/v1/* with page.route, so these tests exercise real layout
 * (E01-REQ-05) without SSM or AWS credentials.
 */
export default defineConfig({
  testDir: './smoke',
  testMatch: '**/*.spec.ts',
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4373',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'pnpm --filter web run build && pnpm --filter web run preview',
    url: 'http://localhost:4373',
    reuseExistingServer: false,
    cwd: '..',
    timeout: 120_000,
  },
});
