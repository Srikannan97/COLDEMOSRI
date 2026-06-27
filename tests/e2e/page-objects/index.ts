// Page Object Model exports
export { BasePage } from './base-page';

// Authentication pages
export { LoginPage, RegistrationPage, CoachLoginPage } from './auth-pages';

// Dashboard pages
export { CouplesDashboardPage, CoachDashboardPage, AssessmentPage } from './dashboard-pages';

// Support and testing pages
export { SupportTicketPage, TestingSupportPage } from './support-pages';

// Utility function to create page objects
import { Page } from '@playwright/test';

export class PageObjectManager {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Authentication pages
  get loginPage() { return new LoginPage(this.page); }
  get registrationPage() { return new RegistrationPage(this.page); }
  get coachLoginPage() { return new CoachLoginPage(this.page); }

  // Dashboard pages
  get couplesDashboard() { return new CouplesDashboardPage(this.page); }
  get coachDashboard() { return new CoachDashboardPage(this.page); }
  get assessmentPage() { return new AssessmentPage(this.page); }

  // Support pages
  get supportTicketPage() { return new SupportTicketPage(this.page); }
  get testingSupportPage() { return new TestingSupportPage(this.page); }
}