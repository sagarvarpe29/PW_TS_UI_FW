import { Page, Locator } from "@playwright/test";
import { BasePage } from "@base/BasePage";

export class DashboardPage extends BasePage {

    private readonly productsTitle: Locator;
    private readonly menuButton: Locator;
    private readonly logoutLink: Locator;

    constructor(page: Page){
        super(page);
        // "Products" is a <span class="title">, not a heading element,
        // so getByText is the correct locator here, not getByRole('heading')
        this.productsTitle = page.getByText('Products', { exact: true });
        // Logout is behind the hamburger menu, not a direct button on the page
        this.menuButton = page.getByRole('button', { name: 'Open Menu' });
        this.logoutLink = page.getByRole('link', { name: 'Logout' });
    }

    // Expect Dashboard page is loaded
    async expectLoaded(): Promise<void> {
        await this.expectVisible(this.productsTitle);
    }

    // Do logout
    async logout(): Promise<void> {
        await this.click(this.menuButton);
        await this.click(this.logoutLink);
    }
}