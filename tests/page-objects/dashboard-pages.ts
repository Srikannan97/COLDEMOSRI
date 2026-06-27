import { Page } from '@playwright/test';

export class CouplesDashboardPage {
  constructor(private page: Page) {}

  // Dashboard elements
  get welcomeMessage() { return this.page.locator('[data-testid="welcome-message"]'); }
  get navigationMenu() { return this.page.locator('[data-testid="nav-menu"]'); }
  get profileSection() { return this.page.locator('[data-testid="profile-section"]'); }
  get assessmentButton() { return this.page.locator('[data-testid="assessment-button"]'); }
  get chatSection() { return this.page.locator('[data-testid="chat-section"]'); }

  // Spiritual analysis elements
  get astroAnalysisCard() { return this.page.locator('[data-testid="astro-analysis-card"]'); }
  get palmistryAnalysisCard() { return this.page.locator('[data-testid="palmistry-analysis-card"]'); }
  get personalityAssessmentCard() { return this.page.locator('[data-testid="personality-assessment-card"]'); }

  // Navigation
  async navigateToDashboard() {
    await this.page.goto('/dashboard');
  }

  async navigateToAssessment() {
    await this.assessmentButton.click();
  }

  async navigateToAstroAnalysis() {
    await this.astroAnalysisCard.click();
  }

  async navigateToPalmistryAnalysis() {
    await this.palmistryAnalysisCard.click();
  }

  async navigateToPersonalityAssessment() {
    await this.personalityAssessmentCard.click();
  }

  // Actions
  async waitForDashboardLoad() {
    await this.page.waitForSelector('[data-testid="welcome-message"]');
  }

  async checkAnalysisStatus(type: 'astro' | 'palmistry' | 'personality') {
    const card = type === 'astro' ? this.astroAnalysisCard : 
                type === 'palmistry' ? this.palmistryAnalysisCard : 
                this.personalityAssessmentCard;
    
    return await card.getAttribute('data-status');
  }

  // Assertions
  async expectToBeOnDashboard() {
    await this.page.waitForSelector('[data-testid="welcome-message"]');
  }

  async expectAnalysisCardVisible(type: 'astro' | 'palmistry' | 'personality') {
    const card = type === 'astro' ? this.astroAnalysisCard : 
                type === 'palmistry' ? this.palmistryAnalysisCard : 
                this.personalityAssessmentCard;
    
    await card.waitFor();
  }
}

export class CoachDashboardPage {
  constructor(private page: Page) {}

  // Coach dashboard elements
  get coachWelcome() { return this.page.locator('[data-testid="coach-welcome"]'); }
  get clientsList() { return this.page.locator('[data-testid="clients-list"]'); }
  get scheduleSection() { return this.page.locator('[data-testid="schedule-section"]'); }

  // Navigation
  async navigateToCoachDashboard() {
    await this.page.goto('/coach/dashboard');
  }

  // Assertions
  async expectToBeOnCoachDashboard() {
    await this.page.waitForSelector('[data-testid="coach-welcome"]');
  }
}