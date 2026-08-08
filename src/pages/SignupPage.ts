import { Page, Locator } from "@playwright/test";
import { BasePage } from "@base/BasePage";

export class SignupPage extends BasePage {
    private readonly nameInput : Locator;
    private readonly emailInput : Locator;
    private readonly passwordInput : Locator;
    private readonly confirmPasswordInput: Locator;
    private readonly termsCheckbox: Locator;
    private readonly signUpButton: Locator;

    constructor(page: Page) {
        super(page);
        this.nameInput = page.getByLabel('Full name');
        this.emailInput = page.getByLabel('Email');
        this.passwordInput = page.getByLabel('Password', {exact: true});
        this.confirmPasswordInput = page.getByLabel('Confirm password');
        this.termsCheckbox = page.getByRole('checkbox', {name: 'I agree to the terms'});
        this.signUpButton = page.getByRole('button', { name: 'Sign up'});
    }

    // Open signup page
    async openSignUpPage(): Promise<void> {
        await this.goto('/signup');
    } 

    // Fill signup form
    async signUpFormFill(name: string, email: string, password: string): Promise<void> {
        await this.fill(this.nameInput, name);
        await this.fill(this.emailInput, email);
        await this.fill(this.passwordInput, password);
        await this.fill(this.confirmPasswordInput, password);
        await this.selectCheckBox(this.termsCheckbox);
        await this.click(this.signUpButton);
    }
}