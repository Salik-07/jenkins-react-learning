import { defineConfig, devices } from '@playwright/test'

// End-to-end tests: a real browser clicks through the production build (dist/).
// Jenkins runs them in the official Playwright Docker image and sets CI=true (task 3.5).
const ci = !!process.env.CI

export default defineConfig({
  testDir: 'e2e',
  // CI: fail if a test.only was committed by mistake (it would silently skip every other test).
  forbidOnly: ci,
  // CI: retry a failed test once. A test that fails and then passes is reported as "flaky":
  // the build stays green, but the report names the test so it can be fixed.
  retries: ci ? 1 : 0,
  // 'list' prints each test in the log; 'html' writes playwright-report/ (Jenkins keeps it on failure).
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4173',
    // Only for failed tests: a trace (every step, with DOM snapshots and network) and a screenshot.
    // They go to test-results/.
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  // One browser keeps the run short. Firefox and WebKit are one more line each.
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Serve the production build (run `npm run build` first) and wait until it answers.
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !ci,
  },
})
