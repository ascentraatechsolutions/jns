import { defineConfig } from '@playwright/test'

/**
 * Browser tests use the installed Chrome. They run against a fresh production
 * build, or against the development server with E2E_DEV=1 (which also surfaces
 * React development warnings).
 */
const dev = !!process.env.E2E_DEV

// Tests run against their own database, never the real catalogue.
process.env.DB_NAME = 'jns_organics_test'
// Test messages are never emailed, whatever .env holds.
process.env.SMTP_HOST = ''
process.env.ADMIN_EMAIL = 'tester@example.com'
process.env.ADMIN_PASSWORD = 'only-for-the-test-database'

export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.ts',
  globalSetup: './e2e/global-setup.ts',
  // The dashboard tests change the catalogue, so they wait until the others have finished.
  projects: [
    { name: 'site', testIgnore: '**/admin.e2e.ts' },
    { name: 'admin', testMatch: '**/admin.e2e.ts', dependencies: ['site'] },
  ],
  fullyParallel: true,
  workers: 2,
  // The development server serves unbundled files, so multi-page tests take longer there.
  timeout: dev ? 180_000 : 150_000,
  // A new page now comes from the server, which takes a moment longer on a busy machine.
  expect: { timeout: 10_000 },
  retries: 0, // A flaky test should fail loudly, not be retried into passing.
  reporter: 'list',
  use: { baseURL: 'http://localhost:4318', channel: 'chrome', trace: 'retain-on-failure' },
  webServer: {
    command: dev ? 'npm run dev -- -p 4318' : 'npm run build && npm run start -- -p 4318',
    url: 'http://localhost:4318',
    timeout: 300_000,
    reuseExistingServer: false,
  },
})
