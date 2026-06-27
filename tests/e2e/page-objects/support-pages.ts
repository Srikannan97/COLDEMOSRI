import { Page } from '@playwright/test';
import { BasePage } from './base-page';

export class SupportTicketPage extends BasePage {
  // Ticket creation form
  private get titleInput() { return this.page.locator('[data-testid="ticket-title"]'); }
  private get descriptionTextarea() { return this.page.locator('[data-testid="ticket-description"]'); }
  private get typeSelect() { return this.page.locator('[data-testid="ticket-type"]'); }
  private get prioritySelect() { return this.page.locator('[data-testid="ticket-priority"]'); }
  private get attachmentInput() { return this.page.locator('[data-testid="ticket-attachment"]'); }
  private get submitButton() { return this.page.locator('[data-testid="submit-ticket"]'); }
  
  // Ticket management
  private get ticketsList() { return this.page.locator('[data-testid="tickets-list"]'); }
  private get ticketCard() { return this.page.locator('[data-testid="ticket-card"]'); }
  private get ticketStatus() { return this.page.locator('[data-testid="ticket-status"]'); }
  private get searchInput() { return this.page.locator('[data-testid="tickets-search"]'); }
  private get filterDropdown() { return this.page.locator('[data-testid="tickets-filter"]'); }

  // Ticket details
  private get ticketDetailTitle() { return this.page.locator('[data-testid="ticket-detail-title"]'); }
  private get ticketDetailDescription() { return this.page.locator('[data-testid="ticket-detail-description"]'); }
  private get messagesContainer() { return this.page.locator('[data-testid="ticket-messages"]'); }
  private get replyTextarea() { return this.page.locator('[data-testid="ticket-reply"]'); }
  private get sendReplyButton() { return this.page.locator('[data-testid="send-reply"]'); }

  async goto() {
    await super.goto('/issue');
  }

  async createTicket(ticketData: {
    title: string;
    description: string;
    type: string;
    priority: string;
    attachmentPath?: string;
  }) {
    await this.goto();
    
    // Fill ticket form
    await this.fillField(this.titleInput, ticketData.title);
    await this.fillField(this.descriptionTextarea, ticketData.description);
    await this.selectOption(this.typeSelect, ticketData.type);
    await this.selectOption(this.prioritySelect, ticketData.priority);
    
    // Upload attachment if provided
    if (ticketData.attachmentPath) {
      await this.uploadFile(this.attachmentInput, ticketData.attachmentPath);
    }
    
    // Submit ticket
    await this.clickElement(this.submitButton);
    
    // Wait for confirmation or error
    try {
      await this.waitForElement('[data-testid="ticket-success"]', 'visible');
      return { success: true, error: null };
    } catch {
      const error = await this.getText('[data-testid="ticket-error"]');
      return { success: false, error };
    }
  }

  async searchTickets(query: string) {
    await this.fillField(this.searchInput, query);
    await this.page.keyboard.press('Enter');
    await this.waitForElement(this.ticketsList);
  }

  async filterTickets(filter: string) {
    await this.selectOption(this.filterDropdown, filter);
    await this.waitForElement(this.ticketsList);
  }

  async getTicketsList() {
    const tickets = await this.ticketCard.all();
    const ticketList = [];
    
    for (const ticket of tickets) {
      const id = await ticket.getAttribute('data-ticket-id');
      const title = await ticket.locator('[data-testid="ticket-card-title"]').textContent();
      const status = await ticket.locator('[data-testid="ticket-card-status"]').textContent();
      const priority = await ticket.locator('[data-testid="ticket-card-priority"]').textContent();
      const date = await ticket.locator('[data-testid="ticket-card-date"]').textContent();
      
      ticketList.push({ id, title, status, priority, date });
    }
    
    return ticketList;
  }

  async openTicket(ticketIndex: number) {
    const tickets = await this.ticketCard.all();
    if (tickets[ticketIndex]) {
      await tickets[ticketIndex].click();
      await this.waitForElement(this.ticketDetailTitle);
    }
  }

  async replyToTicket(message: string) {
    await this.fillField(this.replyTextarea, message);
    await this.clickElement(this.sendReplyButton);
    await this.waitForElement('[data-testid="reply-success"]');
  }

  async getTicketMessages() {
    const messages = await this.messagesContainer.locator('[data-testid="ticket-message"]').all();
    const messageList = [];
    
    for (const message of messages) {
      const author = await message.locator('[data-testid="message-author"]').textContent();
      const content = await message.locator('[data-testid="message-content"]').textContent();
      const timestamp = await message.locator('[data-testid="message-timestamp"]').textContent();
      
      messageList.push({ author, content, timestamp });
    }
    
    return messageList;
  }

  async closeTicket() {
    await this.clickElement('[data-testid="close-ticket"]');
    await this.waitForElement('[data-testid="close-confirmation"]');
    await this.clickElement('[data-testid="confirm-close"]');
  }
}

export class TestingSupportPage extends BasePage {
  // Test case management
  private get createTestCaseButton() { return this.page.locator('[data-testid="create-test-case"]'); }
  private get testCaseTitle() { return this.page.locator('[data-testid="test-case-title"]'); }
  private get testCaseDescription() { return this.page.locator('[data-testid="test-case-description"]'); }
  private get testStepsContainer() { return this.page.locator('[data-testid="test-steps"]'); }
  private get addStepButton() { return this.page.locator('[data-testid="add-test-step"]'); }
  private get saveTestCaseButton() { return this.page.locator('[data-testid="save-test-case"]'); }

  // Test execution
  private get testCasesList() { return this.page.locator('[data-testid="test-cases-list"]'); }
  private get runTestButton() { return this.page.locator('[data-testid="run-test"]'); }
  private get testResultsContainer() { return this.page.locator('[data-testid="test-results"]'); }
  private get passButton() { return this.page.locator('[data-testid="mark-pass"]'); }
  private get failButton() { return this.page.locator('[data-testid="mark-fail"]'); }
  private get notesTextarea() { return this.page.locator('[data-testid="test-notes"]'); }

  // File upload testing
  private get fileUploadSection() { return this.page.locator('[data-testid="file-upload-test"]'); }
  private get uploadInput() { return this.page.locator('[data-testid="test-file-upload"]'); }
  private get uploadProgressBar() { return this.page.locator('[data-testid="upload-progress"]'); }
  private get uploadResult() { return this.page.locator('[data-testid="upload-result"]'); }

  async goto() {
    await super.goto('/test');
  }

  async createTestCase(testCaseData: {
    title: string;
    description: string;
    steps: string[];
  }) {
    await this.goto();
    await this.clickElement(this.createTestCaseButton);
    
    // Fill test case details
    await this.fillField(this.testCaseTitle, testCaseData.title);
    await this.fillField(this.testCaseDescription, testCaseData.description);
    
    // Add test steps
    for (const step of testCaseData.steps) {
      await this.clickElement(this.addStepButton);
      const stepInputs = await this.testStepsContainer.locator('input').all();
      const lastInput = stepInputs[stepInputs.length - 1];
      await lastInput.fill(step);
    }
    
    // Save test case
    await this.clickElement(this.saveTestCaseButton);
    
    return await this.waitForElement('[data-testid="test-case-saved"]');
  }

  async executeTestCase(testCaseIndex: number) {
    const testCases = await this.testCasesList.locator('[data-testid="test-case-item"]').all();
    
    if (testCases[testCaseIndex]) {
      // Select test case
      await testCases[testCaseIndex].click();
      
      // Run test
      await this.clickElement(this.runTestButton);
      
      // Wait for execution interface
      await this.waitForElement(this.testResultsContainer);
    }
  }

  async markTestResult(passed: boolean, notes: string = '') {
    if (notes) {
      await this.fillField(this.notesTextarea, notes);
    }
    
    if (passed) {
      await this.clickElement(this.passButton);
    } else {
      await this.clickElement(this.failButton);
    }
    
    await this.waitForElement('[data-testid="result-saved"]');
  }

  async testFileUpload(filePath: string, expectedResult: 'success' | 'failure' = 'success') {
    await this.goto();
    
    // Navigate to file upload test section
    await this.clickElement('[data-testid="file-upload-tab"]');
    await this.waitForElement(this.fileUploadSection);
    
    // Upload file
    await this.uploadFile(this.uploadInput, filePath);
    
    // Wait for upload progress
    await this.waitForElement(this.uploadProgressBar);
    
    // Wait for result
    await this.waitForElement(this.uploadResult);
    
    const result = await this.getText(this.uploadResult);
    return {
      success: expectedResult === 'success' ? result.includes('success') : result.includes('error'),
      message: result
    };
  }

  async getTestExecutionResults() {
    const results = await this.testResultsContainer.locator('[data-testid="test-result-item"]').all();
    const resultsList = [];
    
    for (const result of results) {
      const testName = await result.locator('[data-testid="test-name"]').textContent();
      const status = await result.locator('[data-testid="test-status"]').textContent();
      const timestamp = await result.locator('[data-testid="test-timestamp"]').textContent();
      const notes = await result.locator('[data-testid="test-notes"]').textContent();
      
      resultsList.push({ testName, status, timestamp, notes });
    }
    
    return resultsList;
  }

  async generateTestReport() {
    await this.clickElement('[data-testid="generate-report"]');
    await this.waitForElement('[data-testid="report-generated"]');
    
    // Download report if available
    const downloadLink = this.page.locator('[data-testid="download-report"]');
    if (await this.isVisible(downloadLink)) {
      return await downloadLink.getAttribute('href');
    }
    
    return null;
  }
}