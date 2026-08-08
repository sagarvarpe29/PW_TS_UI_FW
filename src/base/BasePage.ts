import { Page, Locator, expect } from '@playwright/test';

// Parent class for all page objects. Centralizes common Playwright actions
// so page objects stay declarative and any cross-cutting change (logging,
// custom waits, retry behavior) happens in exactly one place.
export class BasePage {
    protected readonly page: Page;

    constructor(page: Page) {
        this.page= page;
    }

    // Navigates relative to baseURL configured in playwright.config.ts
    async goto(path: string = '/'): Promise<void> {
        await this.page.goto(path);
    }

    // Takes a Locator (built by the page object via getByRole/getByLabel/etc.)
    // rather than a selector string, so any locator strategy works here
    async click(locator: Locator): Promise<void> {
        await locator.click();
    }

    // Clears first - Playwright's fill() does this already, but being
    // explicit avoid surprises if fill's default behaviour ever changes
    async fill(locator: Locator, value: string): Promise<void> {
        await locator.fill('');
        await locator.fill(value);
    }

    // get the text
    async getText(locator: Locator): Promise<string> {
        return (await locator.textContent())?.trim() ?? '';
    }

    // Check visibility
    async isVisible(locator: Locator): Promise<boolean> {
        return locator.isVisible();
    }

    // Wait for visible
    async waitForVisible(locator: Locator, timeout = 10_000): Promise<void> {
        await locator.waitFor({ state: 'visible', timeout });
    }

    // Select option
    async selectOption(locator: Locator, value: string): Promise<void> {
        await locator.selectOption(value);
    }

    // Select checkbox
    async selectCheckBox(locator: Locator): Promise<void> {
        await locator.check();
    }

    // Wraps expect() so assertions read consistently across page objects
    // and specs, instead of importing 'expect' separately everywhere
    async expectVisible(locator: Locator): Promise<void> {
        await expect(locator).toBeVisible();
    }

    // Expect text
    async expectText(locator: Locator, text: string): Promise<void> {
        await expect(locator).toHaveText(text);
    }

    // Expect URL
    async expectURL(url: string | RegExp): Promise<void> {
        await expect(this.page).toHaveURL(url);
    }

    // Useful in CI debugging or manual test steps, not meant for 
    // arbitrary waits inside real assertions (avoid flaky sleeps)
    async waitForLoadState(): Promise<void> {
        await this.page.waitForLoadState('networkidle');
    }
}