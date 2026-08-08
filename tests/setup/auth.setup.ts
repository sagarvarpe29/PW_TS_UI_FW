import { test as setup } from '@fixtures/index';
import { config } from '@config/env.config';

const storageStatePath = 'storageState/user.json';

setup('authenticate', async ({ page, loginPage, dashboardPage }) => {
    if (!config.credentials.username || !config.credentials.password) {
        throw new Error(
            'USERNAME and PASSWORD must be set in config/env/.env.* to run the auth setup project.'
        );
    }

    await loginPage.openPage();
    await loginPage.login(config.credentials.username, config.credentials.password);

    // Confirms login actually succeeded before saving state — otherwise a
    // broken login would silently bake a logged-out session into storageState,
    // and every downstream test would fail with a confusing "not authenticated"
    // error instead of a clear one here.
    await dashboardPage.expectLoaded();

    await page.context().storageState({ path: storageStatePath });
});