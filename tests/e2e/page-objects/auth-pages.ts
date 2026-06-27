import { Page } from '@playwright/test';
import { BasePage } from './base-page';

export class LoginPage extends BasePage {
  // Locators
  private get loginButton() { return this.page.locator('[data-testid="login-button"], text=Login'); }
  private get emailInput() { return this.page.locator('[data-testid="email-input"], [name="email"], input[type="email"]'); }
  private get passwordInput() { return this.page.locator('[data-testid="password-input"], [name="password"], input[type="password"]'); }
  private get submitButton() { return this.page.locator('[data-testid="auth-submit"], button[type="submit"]'); }
  private get errorMessage() { return this.page.locator('[data-testid="auth-error"], .error-message'); }
  private get forgotPasswordLink() { return this.page.locator('text=Forgot Password'); }
  private get registerLink() { return this.page.locator('text=Register, text=Sign Up'); }

  async openLoginModal() {
    await this.clickElement(this.loginButton);
    await this.waitForElement('[data-testid="auth-modal"], .modal');
  }

  async login(email: string, password: string) {
    await this.openLoginModal();
    await this.fillField(this.emailInput, email);
    await this.fillField(this.passwordInput, password);
    await this.clickElement(this.submitButton);
  }

  async getErrorMessage(): Promise<string> {
    return await this.getText(this.errorMessage);
  }

  async isLoginFormVisible(): Promise<boolean> {
    return await this.isVisible(this.emailInput);
  }
}

export class RegistrationPage extends BasePage {
  // Locators for couple registration
  private get partnerAEmailInput() { return this.page.locator('[data-testid="partner-a-email"]'); }
  private get partnerANameInput() { return this.page.locator('[data-testid="partner-a-name"]'); }
  private get partnerBEmailInput() { return this.page.locator('[data-testid="partner-b-email"]'); }
  private get partnerBNameInput() { return this.page.locator('[data-testid="partner-b-name"]'); }
  private get relationshipStartDate() { return this.page.locator('[data-testid="relationship-start-date"]'); }
  private get goalsCheckboxes() { return this.page.locator('[data-testid="goals"] input[type="checkbox"]'); }
  private get submitButton() { return this.page.locator('[data-testid="registration-submit"]'); }
  private get errorMessage() { return this.page.locator('[data-testid="registration-error"]'); }

  async goto() {
    await super.goto('/register');
  }

  async fillCoupleRegistration(data: {
    partnerA: { email: string; name: string; };
    partnerB: { email: string; name: string; };
    relationshipStart: string;
    goals: string[];
  }) {
    // Fill Partner A info
    await this.fillField(this.partnerAEmailInput, data.partnerA.email);
    await this.fillField(this.partnerANameInput, data.partnerA.name);

    // Fill Partner B info
    await this.fillField(this.partnerBEmailInput, data.partnerB.email);
    await this.fillField(this.partnerBNameInput, data.partnerB.name);

    // Set relationship start date
    await this.fillField(this.relationshipStartDate, data.relationshipStart);

    // Select goals
    for (const goal of data.goals) {
      const checkbox = this.page.locator(`[data-testid="goal-${goal}"]`);
      await this.checkCheckbox(checkbox);
    }
  }

  async submitRegistration() {
    await this.clickElement(this.submitButton);
    
    // Wait for either success redirect or error message
    try {
      await this.page.waitForURL('/consents*', { timeout: 10000 });
      return { success: true, error: null };
    } catch {
      const error = await this.getText(this.errorMessage);
      return { success: false, error };
    }
  }

  async registerCouple(data: any) {
    await this.goto();
    await this.fillCoupleRegistration(data);
    return await this.submitRegistration();
  }
}

export class CoachLoginPage extends BasePage {
  // Locators
  private get emailInput() { return this.page.locator('[data-testid="coach-email-input"]'); }
  private get passwordInput() { return this.page.locator('[data-testid="coach-password-input"]'); }
  private get loginButton() { return this.page.locator('[data-testid="coach-login-button"]'); }
  private get errorMessage() { return this.page.locator('[data-testid="coach-login-error"]'); }
  private get forgotPasswordLink() { return this.page.locator('text=Forgot Password'); }

  async goto() {
    await super.goto('/coach/login');
  }

  async login(email: string, password: string) {
    await this.goto();
    await this.fillField(this.emailInput, email);
    await this.fillField(this.passwordInput, password);
    await this.clickElement(this.loginButton);

    // Wait for either dashboard or error
    try {
      await this.page.waitForURL('/coach/dashboard', { timeout: 10000 });
      return { success: true, error: null };
    } catch {
      const error = await this.getText(this.errorMessage);
      return { success: false, error };
    }
  }

  async isLoginFormVisible(): Promise<boolean> {
    return await this.isVisible(this.emailInput);
  }
}