import { test, expect } from '@fixtures/index';
import { readYaml, UserTestData } from '@utils/testDataReader';

test.use({ storageState: { cookies: [], origins: [] } });

const users = readYaml<UserTestData[]>('users.yaml');

test.describe('Signup', () => {
    // Set by each test right after it creates a user, read by afterEach to
    // clean that user up. Safe as plain shared state: fullyParallel spreads
    // tests across worker processes (each with its own module state), and
    // within a single worker tests always run one at a time to completion.
    let createdEmail: string | undefined;

    test.beforeEach(async ({ signupPage }) => {
        await signupPage.openSignUpPage();
    });

    test.afterEach(async ({ db }) => {
        if (createdEmail) {
            await db.query('DELETE FROM users WHERE email = $1', [createdEmail]);
            createdEmail = undefined;
        }
    });

    for (const user of users) {
        test(`sign up - ${user.name}`, async ({ signupPage, dashboardPage }) => {
            await signupPage.signUpFormFill(user.name, user.email, user.password);
            createdEmail = user.email;
            await dashboardPage.expectLoaded();
        });
    }
});