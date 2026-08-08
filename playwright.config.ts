import { defineConfig, devices } from "@playwright/test";
import { config } from "./config/env.config";

export default defineConfig({

    // Root folder playwright scans for spec files
    testDir: './tests',

    // Where traces/videos/screenshots for each test run get written
    outputDir: './test-results',

    // Max time a single test case is allowed to run before it's marked as timed out
    timeout: 60 * 1000,

    expect: {
        // Max time a single expect() assertion will retry before failing
        timeout: 10 * 1000,
    },

    // Run test files in parallel across workers instead of one at a time
    fullyParallel: true,

    // Fail the build in CI if someone accidently commits a test.only()
    forbidOnly: !!process.env.CI,

    // Retry failing tests in CI to absorb flakiness; no retries locally so failures are seen immediately
    retries: process.env.CI?  2 : 0,

    // Fix worker count in CI (paired with --shard for cross-machine parallelism); let playwright auto-detect locally
    workers: process.env.CI? 4: undefined,

    reporter: [
        // Live pass/fail output in terminal
        ['list'],

        // Local browsable HTML report
        ['html', { outputFolder: 'playwright-report', open: 'never'}],

        // Allure results consumed by the CI reporting step
        ['allure-playwright', { resultsDir: 'allure-results'}],

        // Annotates failures directly on GitHub Actions run summary, CI only
        ...(process.env.CI? [['github'] as const] : []),
    ],

    use: {
        // Resolved from config/env.config.ts based on the ENV variable
        baseURL: config.baseUrl,

        // Keep a trace only for failed tests, uploaded as a CI artifact for debugging
        trace: 'retain-on-failure',

        // Capture a screenshot only when a test fails
        screenshot: 'only-on-failure',

        // Keep a recording only for failed tests
        video: 'retain-on-failure',

        // Max time for a single action (click, fill, etc.)
        actionTimeout: 15 * 1000,

        // Max time for page.goto() / navigations
        navigationTimeout: 30 * 1000,
    },

    projects: [
        // Runs once before the browser projects to produce storageState/user.json
        {
            name: 'setup',
            testMatch: /auth\.setup\.ts/,
        },

        // Reuses the logged-in storage state so tests start already authenticated
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'], storageState: 'storageState/user.json' },
            dependencies: ['setup'],
        },
        {
            name: 'firefox',
            use: { ...devices['Desktop Firefox'], storageState: 'storageState/user.json' },
            dependencies: ['setup'],
        },
        {
            name: 'webkit',
            use: { ...devices['Desktop Safari'], storageState: 'storageState/user.json' },
            dependencies: ['setup'],
        },
    ],
});