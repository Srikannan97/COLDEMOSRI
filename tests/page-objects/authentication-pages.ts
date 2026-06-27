import { Page } from '@playwright/test';

export class AuthenticationPages {
  constructor(private page: Page) {}

  // Login page elements
  get emailInput() { return this.page.locator('input[type="email"]'); }
  get passwordInput() { return this.page.locator('input[type="password"]'); }
  get loginButton() { return this.page.locator('button[type="submit"]'); }
  get signupLink() { return this.page.locator('a[href*="signup"]'); }

  // Registration elements
  get firstNameInput() { return this.page.locator('input[name="firstName"]'); }
  get lastNameInput() { return this.page.locator('input[name="lastName"]'); }
  get confirmPasswordInput() { return this.page.locator('input[name="confirmPassword"]'); }
  get registerButton() { return this.page.locator('button[type="submit"]'); }

  // Navigation
  async navigateToLogin() {
    await this.page.goto('/login');
  }

  async navigateToRegister() {
    await this.page.goto('/register');
  }

  // Actions
  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async register(firstName: string, lastName: string, email: string, password: string) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.confirmPasswordInput.fill(password);
    await this.registerButton.click();
  }

  // Assertions
  async expectToBeOnLoginPage() {
    await this.page.waitForSelector('input[type="email"]');
  }

  async expectToBeOnRegisterPage() {
    await this.page.waitForSelector('input[name="firstName"]');
  }
}