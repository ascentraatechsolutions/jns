import { defineConfig } from '@playwright/test'

/**
 * Browser tests use the installed Chrome. They run against a fresh production
 * build, or against the development server with E2E_DEV=1 (which also surfaces
 * React development warnings).
 */
const dev = !!process.env.E2E_DEV

export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  workers: 2,
  // The development server serves unbundled files, so multi-page tests take longer there.
  timeout: dev ? 120_000 : 90_000,
  retries: 0, // A flaky test should fail loudly, not be retried into passing.
  reporter: 'list',
  use: { baseURL: 'http://localhost:4318', channel: 'chrome', trace: 'retain-on-failure' },
  webServer: {
    command: dev ? 'npm run dev -- --port 4318 --strictPort --bypass-lock' : 'npm run build && npm run preview -- --port 4318 --strictPort --bypass-lock',
    url: 'http://localhost:4318',
    reuseExistingServer: false,
  },
})
