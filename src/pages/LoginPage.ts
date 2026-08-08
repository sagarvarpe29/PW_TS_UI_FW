import { Page, Locator } from "@playwright/test";
import { BasePage } from "@base/BasePage";

export class LoginPage extends BasePage {
    private readonly usernameInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;
    private readonly errorMessage: Locator;

    constructor(page: Page) {
        super(page);
        // SauceDemo's inputs have no <label>, only placeholder text
        this.usernameInput = page.getByPlaceholder('Username');
        this.passwordInput = page.getByPlaceholder('Password');
        // The login "button" is actually <input type="submit" value="Login">;
        // its accessible name comes from the value attribute, so getByRole still works
        this.loginButton = page.getByRole("button", { name: "Login" });
        // Every SauceDemo login error (bad password, locked-out user, empty
        // field) starts with "Epic sadface:", so this one locator covers all cases
        this.errorMessage = page.getByText(/epic sadface/i);
    }

    // SauceDemo's login form is the site root, not a /login route
    async openPage(): Promise<void> {
        await this.goto('/');
    }

    // Do login
    async login(username: string, password: string): Promise<void> {
        await this.fill(this.usernameInput, username);
        await this.fill(this.passwordInput, password);
        await this.click(this.loginButton);
    }

    // Expect Login Error
    async expectLoginError(): Promise<void> {
        await this.expectVisible(this.errorMessage);
    }
}