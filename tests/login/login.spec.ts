import { test, expect } from '@fixtures/index';
import { readCsv, LoginTestData } from '@utils/testDataReader';

// Login must start logged out, overriding the project-level storageState
// that every other test file gets from the setup project
test.use({ storageState: { cookies: [], origins: [] } });

const loginCases = readCsv<LoginTestData>('login.csv');

test.describe('Login', () => {
    test.beforeEach(async ({ loginPage }) => {
        await loginPage.openPage();
    });

    for (const data of loginCases) {
        test(`login - ${data.testCase}`, async ({ loginPage, dashboardPage }) => {
            await loginPage.login(data.username, data.password);

            if (data.expectedResult === 'success') {
                await dashboardPage.expectLoaded();
            } else {
                await loginPage.expectLoginError();
            }
        });
    }
});