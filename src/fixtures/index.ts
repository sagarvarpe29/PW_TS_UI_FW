import { test as base } from '@playwright/test';
import { Pool, PoolClient } from 'pg';
import { LoginPage } from '@pages/LoginPage';
import { SignupPage } from '@pages/SignupPage';
import { DashboardPage } from '@pages/DashboardPage';
import { config } from '@config/env.config';

// Fixtures resolved fresh per test
type TestFixtures = {
    loginPage: LoginPage;
    signupPage: SignupPage;
    dashboardPage: DashboardPage;
    db: PoolClient;
};

// Fixtures resolved once per worker process and shared across its tests
type WorkerFixtures = {
    dbPool: Pool;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },

    signupPage: async ({ page }, use) => {
        await use(new SignupPage(page));
    },

    dashboardPage: async ({ page }, use) => {
        await use(new DashboardPage(page));
    },

    // One pool per worker; created lazily on first use by any test in that worker
    dbPool: [async ({}, use) => {
        if (!config.db.host || !config.db.user || !config.db.name) {
            throw new Error('DB_HOST, DB_USER and DB_NAME must be set to use the db fixture. Check your config/env/.env file.');
        }

        const pool = new Pool({
            host: config.db.host,
            port: config.db.port ?? 5432,
            user: config.db.user,
            password: config.db.password,
            database: config.db.name,
        });

        await use(pool);
        await pool.end();
    }, { scope: 'worker' }],

    // A single checked-out client per test, released back to the pool afterwards
    db: async ({ dbPool }, use) => {
        const client = await dbPool.connect();
        await use(client);
        client.release();
    },
});

export { expect } from '@playwright/test';
