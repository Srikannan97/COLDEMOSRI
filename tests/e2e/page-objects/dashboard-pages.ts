import { Page } from '@playwright/test';
import { BasePage } from './base-page';

export class CouplesDashboardPage extends BasePage {
  // Navigation elements
  private get navigationMenu() { return this.page.locator('[data-testid="dashboard-nav"]'); }
  private get profileLink() { return this.page.locator('[data-testid="nav-profile"]'); }
  private get assessmentLink() { return this.page.locator('[data-testid="nav-assessment"]'); }
  private get messagingLink() { return this.page.locator('[data-testid="nav-messaging"]'); }
  private get resourcesLink() { return this.page.locator('[data-testid="nav-resources"]'); }

  // Dashboard content
  private get welcomeMessage() { return this.page.locator('[data-testid="welcome-message"]'); }
  private get relationshipScore() { return this.page.locator('[data-testid="relationship-score"]'); }
  private get progressIndicator() { return this.page.locator('[data-testid="progress-indicator"]'); }
  private get recentActivity() { return this.page.locator('[data-testid="recent-activity"]'); }
  private get upcomingTasks() { return this.page.locator('[data-testid="upcoming-tasks"]'); }

  // Quick actions
  private get startAssessmentButton() { return this.page.locator('[data-testid="start-assessment"]'); }
  private get viewInsightsButton() { return this.page.locator('[data-testid="view-insights"]'); }
  private get contactCoachButton() { return this.page.locator('[data-testid="contact-coach"]'); }
  private get scheduleSessionButton() { return this.page.locator('[data-testid="schedule-session"]'); }

  // Settings
  private get settingsButton() { return this.page.locator('[data-testid="settings-button"]'); }
  private get logoutButton() { return this.page.locator('[data-testid="logout-button"]'); }

  async goto() {
    await super.goto('/dashboard');
  }

  async waitForDashboardLoad() {
    await this.waitForElement(this.welcomeMessage);
    await this.waitForElement(this.relationshipScore);
  }

  async getRelationshipScore(): Promise<string> {
    return await this.getText(this.relationshipScore);
  }

  async getProgressPercentage(): Promise<string> {
    return await this.getText(this.progressIndicator);
  }

  async navigateToAssessment() {
    await this.clickElement(this.assessmentLink);
    await this.page.waitForURL('/assessment*');
  }

  async startNewAssessment() {
    await this.clickElement(this.startAssessmentButton);
    await this.page.waitForURL('/assessment*');
  }

  async navigateToProfile() {
    await this.clickElement(this.profileLink);
    await this.page.waitForURL('/profile*');
  }

  async openSettings() {
    await this.clickElement(this.settingsButton);
    await this.waitForElement('[data-testid="settings-modal"]');
  }

  async logout() {
    await this.clickElement(this.logoutButton);
    await this.page.waitForURL('/');
  }

  async getRecentActivityItems() {
    const items = await this.recentActivity.locator('.activity-item').all();
    const activities = [];
    
    for (const item of items) {
      const text = await item.textContent();
      const timestamp = await item.locator('.timestamp').textContent();
      activities.push({ text, timestamp });
    }
    
    return activities;
  }

  async getUpcomingTasks() {
    const tasks = await this.upcomingTasks.locator('.task-item').all();
    const taskList = [];
    
    for (const task of tasks) {
      const title = await task.locator('.task-title').textContent();
      const dueDate = await task.locator('.due-date').textContent();
      taskList.push({ title, dueDate });
    }
    
    return taskList;
  }
}

export class CoachDashboardPage extends BasePage {
  // Navigation
  private get clientsList() { return this.page.locator('[data-testid="clients-list"]'); }
  private get scheduleView() { return this.page.locator('[data-testid="schedule-view"]'); }
  private get reportsSection() { return this.page.locator('[data-testid="reports-section"]'); }
  private get resourcesSection() { return this.page.locator('[data-testid="coach-resources"]'); }

  // Client management
  private get clientCard() { return this.page.locator('[data-testid="client-card"]'); }
  private get viewClientButton() { return this.page.locator('[data-testid="view-client"]'); }
  private get messageClientButton() { return this.page.locator('[data-testid="message-client"]'); }

  // Analytics
  private get clientProgressCharts() { return this.page.locator('[data-testid="progress-charts"]'); }
  private get sessionStats() { return this.page.locator('[data-testid="session-stats"]'); }

  async goto() {
    await super.goto('/coach/dashboard');
  }

  async waitForCoachDashboardLoad() {
    await this.waitForElement(this.clientsList);
    await this.waitForElement(this.scheduleView);
  }

  async getClientsList() {
    const clients = await this.clientCard.all();
    const clientList = [];
    
    for (const client of clients) {
      const name = await client.locator('[data-testid="client-name"]').textContent();
      const status = await client.locator('[data-testid="client-status"]').textContent();
      const lastSession = await client.locator('[data-testid="last-session"]').textContent();
      
      clientList.push({ name, status, lastSession });
    }
    
    return clientList;
  }

  async viewClient(clientIndex: number) {
    const clients = await this.viewClientButton.all();
    if (clients[clientIndex]) {
      await clients[clientIndex].click();
      await this.page.waitForURL('/coach/client/*');
    }
  }

  async messageClient(clientIndex: number) {
    const messageButtons = await this.messageClientButton.all();
    if (messageButtons[clientIndex]) {
      await messageButtons[clientIndex].click();
      await this.waitForElement('[data-testid="messaging-modal"]');
    }
  }

  async getSessionStats() {
    return {
      totalSessions: await this.getText('[data-testid="total-sessions"]'),
      thisWeek: await this.getText('[data-testid="sessions-this-week"]'),
      avgRating: await this.getText('[data-testid="avg-rating"]')
    };
  }
}

export class AssessmentPage extends BasePage {
  // Assessment elements
  private get assessmentTitle() { return this.page.locator('[data-testid="assessment-title"]'); }
  private get questionContainer() { return this.page.locator('[data-testid="question-container"]'); }
  private get currentQuestion() { return this.page.locator('[data-testid="current-question"]'); }
  private get answerOptions() { return this.page.locator('[data-testid="answer-option"]'); }
  private get nextButton() { return this.page.locator('[data-testid="next-question"]'); }
  private get previousButton() { return this.page.locator('[data-testid="previous-question"]'); }
  private get progressBar() { return this.page.locator('[data-testid="progress-bar"]'); }
  private get submitButton() { return this.page.locator('[data-testid="submit-assessment"]'); }

  // Results
  private get resultsContainer() { return this.page.locator('[data-testid="assessment-results"]'); }
  private get scoreDisplay() { return this.page.locator('[data-testid="assessment-score"]'); }
  private get insightsSection() { return this.page.locator('[data-testid="insights-section"]'); }

  async goto() {
    await super.goto('/assessment');
  }

  async startAssessment() {
    await this.goto();
    await this.waitForElement(this.assessmentTitle);
    
    const startButton = this.page.locator('[data-testid="start-assessment"]');
    if (await this.isVisible(startButton)) {
      await this.clickElement(startButton);
    }
  }

  async answerCurrentQuestion(answerIndex: number) {
    const options = await this.answerOptions.all();
    if (options[answerIndex]) {
      await options[answerIndex].click();
    }
  }

  async goToNextQuestion() {
    await this.clickElement(this.nextButton);
    await this.waitForElement(this.currentQuestion);
  }

  async goToPreviousQuestion() {
    await this.clickElement(this.previousButton);
    await this.waitForElement(this.currentQuestion);
  }

  async getCurrentQuestionText(): Promise<string> {
    return await this.getText(this.currentQuestion);
  }

  async getProgressPercentage(): Promise<string> {
    const progressText = await this.getText(this.progressBar);
    return progressText.match(/(\d+)%/)?.[1] || '0';
  }

  async completeAssessmentWithRandomAnswers() {
    let questionsAnswered = 0;
    const maxQuestions = 50; // Safety limit
    
    while (questionsAnswered < maxQuestions) {
      // Check if we're on the results page
      if (await this.isVisible(this.resultsContainer)) {
        break;
      }
      
      // Answer current question randomly
      const options = await this.answerOptions.all();
      if (options.length > 0) {
        const randomIndex = Math.floor(Math.random() * options.length);
        await this.answerCurrentQuestion(randomIndex);
      }
      
      // Check if this is the last question
      if (await this.isVisible(this.submitButton)) {
        await this.clickElement(this.submitButton);
        break;
      } else if (await this.isVisible(this.nextButton)) {
        await this.goToNextQuestion();
      }
      
      questionsAnswered++;
    }
    
    // Wait for results
    await this.waitForElement(this.resultsContainer, 'visible');
  }

  async getAssessmentScore(): Promise<string> {
    return await this.getText(this.scoreDisplay);
  }

  async getInsights(): Promise<string[]> {
    const insightElements = await this.insightsSection.locator('.insight-item').all();
    const insights = [];
    
    for (const element of insightElements) {
      const text = await element.textContent();
      if (text) insights.push(text);
    }
    
    return insights;
  }
}