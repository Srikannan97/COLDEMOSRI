import { Page, Locator } from '@playwright/test';

export abstract class BasePage {
  protected page: Page;
  protected baseURL: string;

  constructor(page: Page) {
    this.page = page;
    this.baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173';
  }

  // Navigation methods
  async goto(path: string = '') {
    await this.page.goto(`${this.baseURL}${path}`);
    await this.waitForPageLoad();
  }

  async waitForPageLoad() {
    await this.page.waitForLoadState('networkidle');
  }

  // Common element interactions
  async clickElement(selector: string | Locator) {
    const element = typeof selector === 'string' ? this.page.locator(selector) : selector;
    await element.waitFor({ state: 'visible' });
    await element.click();
  }

  async fillField(selector: string | Locator, text: string) {
    const element = typeof selector === 'string' ? this.page.locator(selector) : selector;
    await element.waitFor({ state: 'visible' });
    await element.fill(text);
  }

  async getText(selector: string | Locator): Promise<string> {
    const element = typeof selector === 'string' ? this.page.locator(selector) : selector;
    await element.waitFor({ state: 'visible' });
    return await element.textContent() || '';
  }

  async isVisible(selector: string | Locator): Promise<boolean> {
    const element = typeof selector === 'string' ? this.page.locator(selector) : selector;
    try {
      await element.waitFor({ state: 'visible', timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  async isEnabled(selector: string | Locator): Promise<boolean> {
    const element = typeof selector === 'string' ? this.page.locator(selector) : selector;
    return await element.isEnabled();
  }

  // Form interactions
  async selectOption(selector: string | Locator, option: string) {
    const element = typeof selector === 'string' ? this.page.locator(selector) : selector;
    await element.selectOption(option);
  }

  async checkCheckbox(selector: string | Locator) {
    const element = typeof selector === 'string' ? this.page.locator(selector) : selector;
    await element.check();
  }

  async uncheckCheckbox(selector: string | Locator) {
    const element = typeof selector === 'string' ? this.page.locator(selector) : selector;
    await element.uncheck();
  }

  // File upload
  async uploadFile(selector: string | Locator, filePath: string) {
    const element = typeof selector === 'string' ? this.page.locator(selector) : selector;
    await element.setInputFiles(filePath);
  }

  // Wait for elements
  async waitForElement(selector: string | Locator, state: 'visible' | 'hidden' | 'attached' = 'visible') {
    const element = typeof selector === 'string' ? this.page.locator(selector) : selector;
    await element.waitFor({ state });
  }

  async waitForText(selector: string | Locator, text: string) {
    const element = typeof selector === 'string' ? this.page.locator(selector) : selector;
    await element.waitFor({ state: 'visible' });
    await this.page.waitForFunction(
      (el: Element, expectedText: string) => el.textContent?.includes(expectedText),
      await element.elementHandle(),
      text
    );
  }

  // Alert handling
  async handleAlert(action: 'accept' | 'dismiss' = 'accept') {
    this.page.on('dialog', dialog => {
      if (action === 'accept') {
        dialog.accept();
      } else {
        dialog.dismiss();
      }
    });
  }

  // Screenshot
  async takeScreenshot(name: string) {
    await this.page.screenshot({ path: `test-results/screenshots/${name}.png` });
  }

  // Network intercepts
  async interceptAPICall(url: string, response: any) {
    await this.page.route(`**/${url}`, route => {
      route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify(response)
      });
    });
  }

  async waitForAPICall(url: string, timeout: number = 30000) {
    return await this.page.waitForResponse(
      response => response.url().includes(url) && response.status() === 200,
      { timeout }
    );
  }

  // Accessibility helpers
  async checkAccessibility() {
    // This would integrate with axe-core or similar
    const violations: any[] = [];
    
    // Basic accessibility checks
    const images = await this.page.locator('img').all();
    for (const img of images) {
      const alt = await img.getAttribute('alt');
      if (!alt) {
        violations.push({
          type: 'missing-alt-text',
          element: await img.innerHTML(),
          message: 'Image missing alt attribute'
        });
      }
    }

    return violations;
  }

  // Performance helpers
  async measurePageLoadTime() {
    const start = Date.now();
    await this.waitForPageLoad();
    return Date.now() - start;
  }

  async measureElementLoadTime(selector: string) {
    const start = Date.now();
    await this.waitForElement(selector);
    return Date.now() - start;
  }
}