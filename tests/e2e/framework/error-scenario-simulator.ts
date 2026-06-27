/**
 * Error Scenario Simulator for E2E Tests
 * Simulates various error conditions and validates error handling
 */

import { Page, BrowserContext } from '@playwright/test';

export interface ErrorScenario {
  type: string;
  description: string;
  setup: () => Promise<void>;
  cleanup: () => Promise<void>;
  expectedBehavior: string[];
}

export interface ErrorSimulationResult {
  scenarioType: string;
  handled: boolean;
  errorMessage?: string;
  userExperience: {
    errorDisplayed: boolean;
    recoveryOptionShown: boolean;
    functionalityMaintained: boolean;
  };
  timestamp: number;
}

export class ErrorScenarioSimulator {
  private page: Page;
  private context?: BrowserContext;
  private results: ErrorSimulationResult[] = [];
  private originalNetworkConditions: any = null;

  constructor(page: Page, context?: BrowserContext) {
    this.page = page;
    this.context = context;
  }

  /**
   * Simulate various error scenarios
   */
  async simulateError(scenarioType: string, options?: any): Promise<ErrorSimulationResult> {
    const timestamp = Date.now();
    
    try {
      let result: ErrorSimulationResult;
      
      switch (scenarioType) {
        case 'network-failure':
          result = await this.simulateNetworkFailure(options);
          break;
        case 'api-timeout':
          result = await this.simulateApiTimeout(options);
          break;
        case 'server-error':
          result = await this.simulateServerError(options);
          break;
        case 'javascript-error':
          result = await this.simulateJavaScriptError(options);
          break;
        case 'memory-exhaustion':
          result = await this.simulateMemoryExhaustion(options);
          break;
        case 'storage-quota-exceeded':
          result = await this.simulateStorageQuotaExceeded(options);
          break;
        case 'permission-denied':
          result = await this.simulatePermissionDenied(options);
          break;
        case 'cors-error':
          result = await this.simulateCorsError(options);
          break;
        case 'session-timeout':
          result = await this.simulateSessionTimeout(options);
          break;
        case 'payment-failure':
          result = await this.simulatePaymentFailure(options);
          break;
        case 'file-upload-failure':
          result = await this.simulateFileUploadFailure(options);
          break;
        case 'real-time-connection-loss':
          result = await this.simulateRealTimeConnectionLoss(options);
          break;
        default:
          throw new Error(`Unknown error scenario: ${scenarioType}`);
      }
      
      result.timestamp = timestamp;
      this.results.push(result);
      
      return result;
      
    } catch (error) {
      const result: ErrorSimulationResult = {
        scenarioType,
        handled: false,
        errorMessage: error.message,
        userExperience: {
          errorDisplayed: false,
          recoveryOptionShown: false,
          functionalityMaintained: false
        },
        timestamp
      };
      
      this.results.push(result);
      throw error;
    }
  }

  /**
   * Simulate network failure
   */
  private async simulateNetworkFailure(options = {}): Promise<ErrorSimulationResult> {
    if (!this.context) {
      throw new Error('Browser context required for network simulation');
    }
    
    // Go offline
    await this.context.setOffline(true);
    
    // Wait for error state
    await this.page.waitForTimeout(2000);
    
    // Check error handling
    const errorDisplayed = await this.checkForErrorDisplay();
    const recoveryOptionShown = await this.checkForRecoveryOptions();
    
    // Test offline functionality
    const functionalityMaintained = await this.testOfflineFunctionality();
    
    // Restore network
    await this.context.setOffline(false);
    await this.page.waitForTimeout(1000);
    
    // Test recovery
    const recoveredSuccessfully = await this.testNetworkRecovery();
    
    return {
      scenarioType: 'network-failure',
      handled: errorDisplayed || functionalityMaintained,
      userExperience: {
        errorDisplayed,
        recoveryOptionShown,
        functionalityMaintained: functionalityMaintained || recoveredSuccessfully
      },
      timestamp: 0
    };
  }

  /**
   * Simulate API timeout
   */
  private async simulateApiTimeout(options = {}): Promise<ErrorSimulationResult> {
    // Intercept and delay API calls
    await this.page.route('**/api/**', async (route) => {
      await new Promise(resolve => setTimeout(resolve, 15000)); // 15 second delay
      await route.continue();
    });
    
    // Trigger an API call
    await this.triggerApiCall();
    
    // Wait for timeout handling
    await this.page.waitForTimeout(5000);
    
    // Check error handling
    const errorDisplayed = await this.checkForErrorDisplay();
    const recoveryOptionShown = await this.checkForRecoveryOptions();
    
    // Clear route intercept
    await this.page.unroute('**/api/**');
    
    return {
      scenarioType: 'api-timeout',
      handled: errorDisplayed,
      userExperience: {
        errorDisplayed,
        recoveryOptionShown,
        functionalityMaintained: false
      },
      timestamp: 0
    };
  }

  /**
   * Simulate server error (5xx responses)
   */
  private async simulateServerError(options = {}): Promise<ErrorSimulationResult> {
    // Intercept API calls and return server errors
    await this.page.route('**/api/**', async (route) => {
      await route.fulfill({
        status: options.statusCode || 500,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Internal Server Error',
          message: 'Something went wrong on our end'
        })
      });
    });
    
    // Trigger an API call
    await this.triggerApiCall();
    
    // Wait for error handling
    await this.page.waitForTimeout(2000);
    
    // Check error handling
    const errorDisplayed = await this.checkForErrorDisplay();
    const recoveryOptionShown = await this.checkForRecoveryOptions();
    
    // Clear route intercept
    await this.page.unroute('**/api/**');
    
    return {
      scenarioType: 'server-error',
      handled: errorDisplayed,
      userExperience: {
        errorDisplayed,
        recoveryOptionShown,
        functionalityMaintained: false
      },
      timestamp: 0
    };
  }

  /**
   * Simulate JavaScript runtime error
   */
  private async simulateJavaScriptError(options = {}): Promise<ErrorSimulationResult> {
    // Inject JavaScript error
    await this.page.evaluate(() => {
      // Simulate a runtime error
      setTimeout(() => {
        throw new Error('Simulated JavaScript runtime error');
      }, 1000);
    });
    
    // Wait for error handling
    await this.page.waitForTimeout(3000);
    
    // Check if error boundary caught the error
    const errorBoundaryActive = await this.page.locator('[data-testid="error-boundary"], .error-boundary').count() > 0;
    const errorDisplayed = await this.checkForErrorDisplay();
    const pageStillFunctional = await this.testBasicFunctionality();
    
    return {
      scenarioType: 'javascript-error',
      handled: errorBoundaryActive || errorDisplayed,
      userExperience: {
        errorDisplayed: errorBoundaryActive || errorDisplayed,
        recoveryOptionShown: errorBoundaryActive,
        functionalityMaintained: pageStillFunctional
      },
      timestamp: 0
    };
  }

  /**
   * Simulate memory exhaustion
   */
  private async simulateMemoryExhaustion(options = {}): Promise<ErrorSimulationResult> {
    // Create memory pressure
    await this.page.evaluate(() => {
      const memoryWaster = [];
      try {
        for (let i = 0; i < 1000000; i++) {
          memoryWaster.push(new Array(1000).fill('memory-waster'));
        }
      } catch (error) {
        console.warn('Memory exhaustion simulated:', error.message);
      }
    });
    
    // Wait for potential out-of-memory handling
    await this.page.waitForTimeout(3000);
    
    // Check if application handled memory pressure gracefully
    const pageResponsive = await this.testBasicFunctionality();
    const errorDisplayed = await this.checkForErrorDisplay();
    
    return {
      scenarioType: 'memory-exhaustion',
      handled: pageResponsive,
      userExperience: {
        errorDisplayed,
        recoveryOptionShown: false,
        functionalityMaintained: pageResponsive
      },
      timestamp: 0
    };
  }

  /**
   * Simulate storage quota exceeded
   */
  private async simulateStorageQuotaExceeded(options = {}): Promise<ErrorSimulationResult> {
    // Fill up localStorage
    await this.page.evaluate(() => {
      try {
        const largeData = 'x'.repeat(1024 * 1024); // 1MB string
        for (let i = 0; i < 10; i++) {
          localStorage.setItem(`large-data-${i}`, largeData);
        }
      } catch (error) {
        console.log('Storage quota exceeded as expected:', error.message);
        window.storageQuotaExceeded = true;
      }
    });
    
    // Try to save more data
    await this.page.evaluate(() => {
      try {
        localStorage.setItem('test-save', 'This should fail');
      } catch (error) {
        window.storageError = error.message;
      }
    });
    
    // Check error handling
    const storageError = await this.page.evaluate(() => window.storageError);
    const errorDisplayed = await this.checkForErrorDisplay();
    const recoveryOptionShown = await this.checkForRecoveryOptions();
    
    // Clean up
    await this.page.evaluate(() => {
      for (let i = 0; i < 10; i++) {
        localStorage.removeItem(`large-data-${i}`);
      }
    });
    
    return {
      scenarioType: 'storage-quota-exceeded',
      handled: !!storageError || errorDisplayed,
      errorMessage: storageError,
      userExperience: {
        errorDisplayed,
        recoveryOptionShown,
        functionalityMaintained: true
      },
      timestamp: 0
    };
  }

  /**
   * Simulate permission denied (camera, microphone, etc.)
   */
  private async simulatePermissionDenied(options = {}): Promise<ErrorSimulationResult> {
    if (!this.context) {
      throw new Error('Browser context required for permission simulation');
    }
    
    // Block camera and microphone permissions
    await this.context.grantPermissions([], { origin: this.page.url() });
    
    // Try to access blocked permissions
    const permissionError = await this.page.evaluate(async () => {
      try {
        await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        return null;
      } catch (error) {
        return error.message;
      }
    });
    
    // Check error handling
    const errorDisplayed = await this.checkForErrorDisplay();
    const recoveryOptionShown = await this.checkForRecoveryOptions();
    
    return {
      scenarioType: 'permission-denied',
      handled: !!permissionError || errorDisplayed,
      errorMessage: permissionError,
      userExperience: {
        errorDisplayed,
        recoveryOptionShown,
        functionalityMaintained: true
      },
      timestamp: 0
    };
  }

  /**
   * Simulate CORS error
   */
  private async simulateCorsError(options = {}): Promise<ErrorSimulationResult> {
    // Intercept requests and return CORS error
    await this.page.route('**/api/**', async (route) => {
      await route.fulfill({
        status: 403,
        headers: {
          'Access-Control-Allow-Origin': 'https://different-origin.com'
        },
        body: 'CORS error'
      });
    });
    
    // Trigger a cross-origin request
    const corsError = await this.page.evaluate(async () => {
      try {
        await fetch('/api/test', { method: 'GET' });
        return null;
      } catch (error) {
        return error.message;
      }
    });
    
    // Check error handling
    const errorDisplayed = await this.checkForErrorDisplay();
    const recoveryOptionShown = await this.checkForRecoveryOptions();
    
    // Clear route intercept
    await this.page.unroute('**/api/**');
    
    return {
      scenarioType: 'cors-error',
      handled: !!corsError || errorDisplayed,
      errorMessage: corsError,
      userExperience: {
        errorDisplayed,
        recoveryOptionShown,
        functionalityMaintained: false
      },
      timestamp: 0
    };
  }

  /**
   * Simulate session timeout
   */
  private async simulateSessionTimeout(options = {}): Promise<ErrorSimulationResult> {
    // Clear auth token to simulate session timeout
    await this.page.evaluate(() => {
      localStorage.removeItem('authToken');
      localStorage.removeItem('sessionToken');
      document.cookie = 'session=; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    });
    
    // Try to access protected resource
    await this.page.goto('/dashboard');
    await this.page.waitForTimeout(2000);
    
    // Check if redirected to login
    const currentUrl = this.page.url();
    const redirectedToLogin = currentUrl.includes('/login') || currentUrl.includes('/auth');
    
    const errorDisplayed = await this.checkForErrorDisplay();
    const recoveryOptionShown = redirectedToLogin || await this.checkForRecoveryOptions();
    
    return {
      scenarioType: 'session-timeout',
      handled: redirectedToLogin || errorDisplayed,
      userExperience: {
        errorDisplayed,
        recoveryOptionShown,
        functionalityMaintained: false
      },
      timestamp: 0
    };
  }

  /**
   * Simulate payment failure
   */
  private async simulatePaymentFailure(options = {}): Promise<ErrorSimulationResult> {
    // Mock payment API to return failure
    await this.page.route('**/payment/**', async (route) => {
      await route.fulfill({
        status: 402,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'payment_failed',
          message: 'Your payment could not be processed'
        })
      });
    });
    
    // Trigger payment process
    const paymentButton = this.page.locator('[data-testid="pay-now"], .payment-button, button:has-text("Pay")');
    if (await paymentButton.count() > 0) {
      await paymentButton.first().click();
      await this.page.waitForTimeout(3000);
    }
    
    // Check error handling
    const errorDisplayed = await this.checkForErrorDisplay();
    const recoveryOptionShown = await this.checkForRecoveryOptions();
    const retryOptionShown = await this.page.locator('button:has-text("Retry"), button:has-text("Try Again")').count() > 0;
    
    // Clear route intercept
    await this.page.unroute('**/payment/**');
    
    return {
      scenarioType: 'payment-failure',
      handled: errorDisplayed,
      userExperience: {
        errorDisplayed,
        recoveryOptionShown: recoveryOptionShown || retryOptionShown,
        functionalityMaintained: true
      },
      timestamp: 0
    };
  }

  /**
   * Simulate file upload failure
   */
  private async simulateFileUploadFailure(options = {}): Promise<ErrorSimulationResult> {
    // Mock file upload to fail
    await this.page.route('**/upload/**', async (route) => {
      await route.fulfill({
        status: 413,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'file_too_large',
          message: 'File size exceeds maximum allowed limit'
        })
      });
    });
    
    // Try to upload a file
    const fileInput = this.page.locator('input[type="file"]');
    if (await fileInput.count() > 0) {
      await fileInput.first().setInputFiles({
        name: 'test-file.jpg',
        mimeType: 'image/jpeg',
        buffer: Buffer.from('fake-large-file-content')
      });
      
      await this.page.waitForTimeout(3000);
    }
    
    // Check error handling
    const errorDisplayed = await this.checkForErrorDisplay();
    const recoveryOptionShown = await this.checkForRecoveryOptions();
    
    // Clear route intercept
    await this.page.unroute('**/upload/**');
    
    return {
      scenarioType: 'file-upload-failure',
      handled: errorDisplayed,
      userExperience: {
        errorDisplayed,
        recoveryOptionShown,
        functionalityMaintained: true
      },
      timestamp: 0
    };
  }

  /**
   * Simulate real-time connection loss
   */
  private async simulateRealTimeConnectionLoss(options = {}): Promise<ErrorSimulationResult> {
    // Block WebSocket connections
    await this.page.route('**/ws/**', async (route) => {
      await route.abort();
    });
    
    // Wait for connection loss detection
    await this.page.waitForTimeout(5000);
    
    // Check error handling
    const connectionStatus = await this.page.evaluate(() => {
      return window.navigator.onLine;
    });
    
    const errorDisplayed = await this.checkForErrorDisplay();
    const recoveryOptionShown = await this.checkForRecoveryOptions();
    const offlineMode = await this.page.locator('[data-testid="offline-indicator"], .offline-mode').count() > 0;
    
    // Clear route intercept
    await this.page.unroute('**/ws/**');
    
    return {
      scenarioType: 'real-time-connection-loss',
      handled: errorDisplayed || offlineMode,
      userExperience: {
        errorDisplayed,
        recoveryOptionShown,
        functionalityMaintained: offlineMode
      },
      timestamp: 0
    };
  }

  // Helper methods

  private async checkForErrorDisplay(): Promise<boolean> {
    const errorSelectors = [
      '[data-testid="error-message"]',
      '.error-message',
      '.error-banner',
      '.alert-error',
      '[role="alert"]',
      '.notification-error'
    ];
    
    for (const selector of errorSelectors) {
      if (await this.page.locator(selector).count() > 0) {
        return true;
      }
    }
    
    return false;
  }

  private async checkForRecoveryOptions(): Promise<boolean> {
    const recoverySelectors = [
      'button:has-text("Retry")',
      'button:has-text("Try Again")',
      'button:has-text("Reload")',
      'button:has-text("Refresh")',
      '[data-testid="retry-button"]',
      '.retry-button',
      'a:has-text("Go Back")'
    ];
    
    for (const selector of recoverySelectors) {
      if (await this.page.locator(selector).count() > 0) {
        return true;
      }
    }
    
    return false;
  }

  private async testBasicFunctionality(): Promise<boolean> {
    try {
      // Test if basic page elements are still interactive
      const buttons = await this.page.locator('button').all();
      if (buttons.length > 0) {
        await buttons[0].click();
        await this.page.waitForTimeout(500);
      }
      
      // Test if navigation still works
      const links = await this.page.locator('a[href]').all();
      if (links.length > 0) {
        // Just check if the link is clickable, don't actually navigate
        const isClickable = await links[0].isEnabled();
        return isClickable;
      }
      
      return true;
    } catch (error) {
      return false;
    }
  }

  private async testOfflineFunctionality(): Promise<boolean> {
    // Test if app provides offline functionality
    const offlineIndicators = await this.page.locator(
      '[data-testid="offline-mode"], .offline-indicator, .offline-banner'
    ).count();
    
    // Test if cached content is available
    const cachedContent = await this.page.evaluate(() => {
      return 'serviceWorker' in navigator && 'caches' in window;
    });
    
    return offlineIndicators > 0 || cachedContent;
  }

  private async testNetworkRecovery(): Promise<boolean> {
    // Test if app recovers when network is restored
    await this.page.reload({ waitUntil: 'networkidle' });
    
    return await this.testBasicFunctionality();
  }

  private async triggerApiCall(): Promise<void> {
    // Try to trigger an API call by interacting with the page
    const apiTriggers = [
      'button:has-text("Load")',
      'button:has-text("Save")',
      'button:has-text("Submit")',
      '[data-testid="api-trigger"]'
    ];
    
    for (const selector of apiTriggers) {
      if (await this.page.locator(selector).count() > 0) {
        await this.page.locator(selector).first().click();
        break;
      }
    }
  }

  /**
   * Get all error simulation results
   */
  getResults(): ErrorSimulationResult[] {
    return [...this.results];
  }

  /**
   * Generate error handling report
   */
  generateReport(): string {
    const totalScenarios = this.results.length;
    const handledScenarios = this.results.filter(r => r.handled).length;
    
    const report = {
      summary: {
        totalScenarios,
        handledScenarios,
        unhandledScenarios: totalScenarios - handledScenarios,
        handlingRate: totalScenarios > 0 ? ((handledScenarios / totalScenarios) * 100).toFixed(2) + '%' : '0%'
      },
      results: this.results,
      timestamp: new Date().toISOString()
    };
    
    return JSON.stringify(report, null, 2);
  }

  /**
   * Reset error simulation state
   */
  reset() {
    this.results = [];
  }
}

export default ErrorScenarioSimulator;
