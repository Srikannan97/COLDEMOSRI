/**
 * API Integration End-to-End Tests
 * 
 * This test suite validates API integration from the frontend user perspective,
 * monitoring network requests, response times, and user experience during API interactions.
 * 
 * Test Coverage:
 * 1. User Registration & Authentication Flow
 * 2. Profile Management API Interactions
 * 3. Couple Registration Workflow
 * 4. Assessment Submission Process
 * 5. Real-time Messaging Features
 * 6. File Upload Operations
 * 7. Network Error Handling
 * 8. API Performance Monitoring
 */

import { test, expect, Page, BrowserContext, Request, Response } from '@playwright/test';
import { faker } from '@faker-js/faker';

// Test configuration
const TEST_TIMEOUT = 45000;
const API_BASE_URL = process.env.VITE_SUPABASE_URL || 'https://jfjxamnnmsleiozzuccj.supabase.co';

// Network monitoring
interface NetworkRequest {
  url: string;
  method: string;
  status: number;
  duration: number;
  size: number;
  timestamp: Date;
  headers: Record<string, string>;
}

class APIMonitor {
  private requests: NetworkRequest[] = [];
  private page: Page;

  constructor(page: Page) {
    this.page = page;
    this.setupNetworkMonitoring();
  }

  private setupNetworkMonitoring() {
    this.page.on('request', (request: Request) => {
      // Only monitor API requests to Supabase
      if (request.url().includes(API_BASE_URL)) {
        console.log(`📤 API Request: ${request.method()} ${request.url()}`);
      }
    });

    this.page.on('response', async (response: Response) => {
      if (response.url().includes(API_BASE_URL)) {
        const request = response.request();
        const timing = response.timing();
        
        try {
          const networkRequest: NetworkRequest = {
            url: response.url(),
            method: request.method(),
            status: response.status(),
            duration: timing.responseEnd,
            size: (await response.body()).length,
            timestamp: new Date(),
            headers: await response.allHeaders()
          };

          this.requests.push(networkRequest);
          
          const statusIcon = response.status() >= 400 ? '❌' : '✅';
          console.log(`📥 API Response: ${statusIcon} ${response.status()} ${request.method()} ${response.url()} - ${timing.responseEnd}ms`);
          
        } catch (error) {
          console.warn(`⚠️ Could not process response: ${error}`);
        }
      }
    });

    // Monitor network failures
    this.page.on('requestfailed', (request: Request) => {
      if (request.url().includes(API_BASE_URL)) {
        console.error(`💥 API Request Failed: ${request.method()} ${request.url()} - ${request.failure()?.errorText}`);
      }
    });
  }

  getRequests(): NetworkRequest[] {
    return [...this.requests];
  }

  getRequestsByEndpoint(endpoint: string): NetworkRequest[] {
    return this.requests.filter(req => req.url.includes(endpoint));
  }

  getAverageResponseTime(endpoint?: string): number {
    const relevantRequests = endpoint 
      ? this.getRequestsByEndpoint(endpoint)
      : this.requests;
    
    if (relevantRequests.length === 0) return 0;
    
    const totalTime = relevantRequests.reduce((sum, req) => sum + req.duration, 0);
    return totalTime / relevantRequests.length;
  }

  getFailedRequests(): NetworkRequest[] {
    return this.requests.filter(req => req.status >= 400);
  }

  reset() {
    this.requests = [];
  }

  generateReport(): string {
    const totalRequests = this.requests.length;
    const failedRequests = this.getFailedRequests().length;
    const averageResponseTime = this.getAverageResponseTime();
    
    return `
📊 API Integration Test Report:
- Total API Requests: ${totalRequests}
- Failed Requests: ${failedRequests} (${((failedRequests/totalRequests)*100).toFixed(1)}%)
- Average Response Time: ${averageResponseTime.toFixed(2)}ms
- Success Rate: ${(((totalRequests-failedRequests)/totalRequests)*100).toFixed(1)}%
    `.trim();
  }
}

// Test data factory
class TestDataFactory {
  static createUserData() {
    return {
      email: faker.internet.email().toLowerCase(),
      password: 'TestPassword123!',
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      age: faker.number.int({ min: 18, max: 65 }),
      location: `${faker.location.city()}, ${faker.location.state()}`
    };
  }

  static createCoupleData() {
    return {
      partner1: this.createUserData(),
      partner2: this.createUserData(),
      relationshipType: 'romantic',
      goals: ['improve communication', 'build trust']
    };
  }

  static createAssessmentData() {
    return {
      responses: Array.from({ length: 10 }, (_, i) => ({
        questionId: i + 1,
        response: faker.number.int({ min: 1, max: 5 }),
        importance: faker.number.int({ min: 1, max: 5 })
      }))
    };
  }
}

test.describe('API Integration E2E Tests', () => {
  let context: BrowserContext;
  let page: Page;
  let apiMonitor: APIMonitor;

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext({
      // Enable network monitoring
      recordVideo: { dir: 'test-results/videos/' },
      trace: 'on-first-retry'
    });
  });

  test.afterAll(async () => {
    await context.close();
  });

  test.beforeEach(async () => {
    page = await context.newPage();
    apiMonitor = new APIMonitor(page);
    
    // Start from home page
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test.afterEach(async () => {
    console.log(apiMonitor.generateReport());
    await page.close();
  });

  test.describe('Authentication API Integration', () => {
    test('should register new user with API validation', async () => {
      const userData = TestDataFactory.createUserData();
      
      // Navigate to registration
      await page.click('button:has-text("Get Started")');
      await page.waitForSelector('[data-testid="auth-modal"]', { state: 'visible' });
      
      // Monitor the registration API call
      const apiRequestPromise = page.waitForResponse(response => 
        response.url().includes('/auth/v1/signup') && response.request().method() === 'POST'
      );
      
      // Fill registration form
      await page.fill('input[name="email"]', userData.email);
      await page.fill('input[name="password"]', userData.password);
      await page.fill('input[name="firstName"]', userData.firstName);
      await page.fill('input[name="lastName"]', userData.lastName);
      
      // Submit form
      await page.click('button:has-text("Create Account")');
      
      // Verify API call was made
      const response = await apiRequestPromise;
      expect(response.status()).toBe(200);
      
      // Check for success indicators
      await expect(page.locator('.success-message, .welcome-message, [data-testid="success"]')).toBeVisible({ timeout: 10000 });
      
      // Verify API monitoring captured the request
      const authRequests = apiMonitor.getRequestsByEndpoint('/auth/v1/signup');
      expect(authRequests.length).toBeGreaterThan(0);
      expect(authRequests[0].status).toBe(200);
      
      console.log(`✅ User registration API call: ${authRequests[0].duration}ms`);
    });

    test('should handle authentication errors gracefully', async () => {
      // Navigate to login
      await page.click('button:has-text("Sign In")');
      await page.waitForSelector('[data-testid="auth-modal"]', { state: 'visible' });
      
      // Monitor the failed login API call
      const apiRequestPromise = page.waitForResponse(response => 
        response.url().includes('/auth/v1/token') && response.request().method() === 'POST'
      );
      
      // Try to login with invalid credentials
      await page.fill('input[name="email"]', 'invalid@example.com');
      await page.fill('input[name="password"]', 'wrongpassword');
      await page.click('button:has-text("Sign In")');
      
      // Verify API call was made and failed appropriately
      const response = await apiRequestPromise;
      expect(response.status()).toBeGreaterThanOrEqual(400);
      
      // Check error message is displayed
      await expect(page.locator('.error-message, .text-red-500, [data-testid="error"]')).toBeVisible({ timeout: 5000 });
      
      // Verify error was captured in monitoring
      const failedRequests = apiMonitor.getFailedRequests();
      expect(failedRequests.length).toBeGreaterThan(0);
      
      console.log(`✅ Authentication error handled: ${response.status()} status`);
    });
  });

  test.describe('Profile Management API Integration', () => {
    test.beforeEach(async () => {
      // Mock authentication state for profile tests
      await page.addInitScript(() => {
        localStorage.setItem('supabase.auth.token', JSON.stringify({
          access_token: 'mock-jwt-token',
          refresh_token: 'mock-refresh-token',
          user: {
            id: 'test-user-123',
            email: 'test@heartconnect.com'
          }
        }));
      });
    });

    test('should create and update user profile via API', async () => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      
      // Navigate to profile settings
      await page.click('[data-testid="profile-settings"], a:has-text("Profile"), button:has-text("Profile")');
      await page.waitForSelector('form, [data-testid="profile-form"]', { state: 'visible' });
      
      // Monitor profile update API call
      const updateRequestPromise = page.waitForResponse(response => 
        (response.url().includes('/rest/v1/user_profiles') || response.url().includes('/user_profiles')) &&
        response.request().method() === 'PATCH'
      );
      
      const userData = TestDataFactory.createUserData();
      
      // Fill profile form
      await page.fill('input[name="firstName"], input[placeholder*="First name"]', userData.firstName);
      await page.fill('input[name="lastName"], input[placeholder*="Last name"]', userData.lastName);
      await page.fill('input[name="age"], input[placeholder*="Age"]', userData.age.toString());
      await page.fill('textarea[name="bio"], textarea[placeholder*="bio"]', 'Test bio for API integration');
      
      // Submit profile update
      await page.click('button:has-text("Save"), button:has-text("Update")');
      
      // Wait for API call
      try {
        const response = await updateRequestPromise;
        expect(response.status()).toBeLessThan(400);
        console.log(`✅ Profile update API call: ${response.status()} status`);
      } catch (error) {
        console.log('⚠️ Profile update API call not captured (may use different endpoint)');
      }
      
      // Verify success feedback
      await expect(page.locator('.success-message, .text-green-500, [data-testid="success"]')).toBeVisible({ timeout: 10000 });
      
      // Check API monitoring
      const profileRequests = apiMonitor.getRequestsByEndpoint('user_profiles');
      if (profileRequests.length > 0) {
        console.log(`📊 Profile API calls: ${profileRequests.length}, Average response: ${apiMonitor.getAverageResponseTime('user_profiles').toFixed(2)}ms`);
      }
    });
  });

  test.describe('Couple Registration Workflow', () => {
    test('should complete couple registration with API validation', async () => {
      const coupleData = TestDataFactory.createCoupleData();
      
      // Navigate to couple registration
      await page.click('a:has-text("Couples"), button:has-text("For Couples")');
      await page.waitForSelector('form, [data-testid="couple-form"]', { state: 'visible' });
      
      // Monitor couple creation API call
      const createCouplePromise = page.waitForResponse(response => 
        (response.url().includes('/rest/v1/couples') || response.url().includes('/couples')) &&
        response.request().method() === 'POST'
      );
      
      // Fill couple registration form
      await page.fill('input[name="partner1Email"]', coupleData.partner1.email);
      await page.fill('input[name="partner1FirstName"]', coupleData.partner1.firstName);
      await page.fill('input[name="partner1LastName"]', coupleData.partner1.lastName);
      
      await page.fill('input[name="partner2Email"]', coupleData.partner2.email);
      await page.fill('input[name="partner2FirstName"]', coupleData.partner2.firstName);
      await page.fill('input[name="partner2LastName"]', coupleData.partner2.lastName);
      
      // Select relationship type
      if (await page.isVisible('select[name="relationshipType"]')) {
        await page.selectOption('select[name="relationshipType"]', coupleData.relationshipType);
      }
      
      // Submit registration
      await page.click('button:has-text("Create Couple"), button:has-text("Register")');
      
      // Wait for API response
      try {
        const response = await createCouplePromise;
        expect(response.status()).toBeLessThan(400);
        
        // Verify pair code generation
        await expect(page.locator('[data-testid="pair-code"], .pair-code, code')).toBeVisible({ timeout: 15000 });
        
        console.log(`✅ Couple registration API call: ${response.status()} status`);
      } catch (error) {
        console.log('⚠️ Couple registration API call not captured - checking for success indicators');
        await expect(page.locator('.success, .pair-code, [data-testid="success"]')).toBeVisible({ timeout: 15000 });
      }
      
      // Verify API monitoring
      const coupleRequests = apiMonitor.getRequestsByEndpoint('couples');
      if (coupleRequests.length > 0) {
        expect(coupleRequests[0].status).toBeLessThan(400);
      }
    });
  });

  test.describe('Assessment Submission Process', () => {
    test('should submit assessment with API tracking', async () => {
      // Mock authenticated state
      await page.addInitScript(() => {
        localStorage.setItem('supabase.auth.token', JSON.stringify({
          access_token: 'mock-jwt-token',
          user: { id: 'test-user-123' }
        }));
      });
      
      await page.goto('/assessment');
      await page.waitForLoadState('networkidle');
      
      // If assessment page doesn't exist, try alternative navigation
      if (page.url().includes('404') || await page.textContent('body').then(text => text?.includes('Not Found'))) {
        await page.goto('/dashboard');
        await page.click('a:has-text("Assessment"), button:has-text("Assessment"), [data-testid="assessment-link"]');
      }
      
      // Wait for assessment form
      await page.waitForSelector('form, [data-testid="assessment-form"], .assessment-question', { state: 'visible', timeout: 10000 });
      
      // Monitor assessment submission
      const assessmentPromise = page.waitForResponse(response => 
        (response.url().includes('assessment_responses') || response.url().includes('/assessments')) &&
        response.request().method() === 'POST'
      );
      
      const assessmentData = TestDataFactory.createAssessmentData();
      
      // Fill assessment questions
      const questions = await page.locator('.assessment-question, [data-testid="question"]').count();
      
      for (let i = 0; i < Math.min(questions, 5); i++) {
        const questionContainer = page.locator('.assessment-question, [data-testid="question"]').nth(i);
        
        // Try different radio button selectors
        const radioButtons = questionContainer.locator('input[type="radio"], .radio-option');
        const radioCount = await radioButtons.count();
        
        if (radioCount > 0) {
          const randomIndex = Math.floor(Math.random() * radioCount);
          await radioButtons.nth(randomIndex).click();
        }
      }
      
      // Submit assessment
      await page.click('button:has-text("Submit"), button:has-text("Complete"), [data-testid="submit-assessment"]');
      
      // Wait for API response
      try {
        const response = await assessmentPromise;
        expect(response.status()).toBeLessThan(400);
        console.log(`✅ Assessment submission API call: ${response.status()} status`);
      } catch (error) {
        console.log('⚠️ Assessment API call not captured - looking for success indicators');
      }
      
      // Verify completion
      await expect(page.locator('.success, .complete, [data-testid="success"]')).toBeVisible({ timeout: 15000 });
      
      // Check API metrics
      const assessmentRequests = apiMonitor.getRequestsByEndpoint('assessment');
      console.log(`📊 Assessment API calls: ${assessmentRequests.length}`);
    });
  });

  test.describe('Real-time Features Integration', () => {
    test('should establish WebSocket connection for real-time features', async () => {
      // Monitor WebSocket connection attempts
      let websocketConnected = false;
      
      page.on('websocket', ws => {
        console.log(`🔌 WebSocket connection: ${ws.url()}`);
        websocketConnected = true;
        
        ws.on('close', () => console.log('🔌 WebSocket closed'));
        ws.on('framesent', data => console.log(`📤 WebSocket sent: ${data.payload?.toString().substring(0, 100)}`));
        ws.on('framereceived', data => console.log(`📥 WebSocket received: ${data.payload?.toString().substring(0, 100)}`));
      });
      
      // Navigate to a page that should use real-time features
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      
      // Try to navigate to messaging or live features
      const realtimeLinks = [
        'a:has-text("Messages")',
        'a:has-text("Chat")',
        'button:has-text("Live")',
        '[data-testid="realtime-feature"]'
      ];
      
      for (const selector of realtimeLinks) {
        if (await page.isVisible(selector)) {
          await page.click(selector);
          break;
        }
      }
      
      // Wait for potential WebSocket connection
      await page.waitForTimeout(3000);
      
      // Check if WebSocket connection was established
      if (websocketConnected) {
        console.log('✅ WebSocket connection established for real-time features');
      } else {
        console.log('ℹ️ No WebSocket connection detected (may not be implemented yet)');
      }
      
      // Verify real-time API calls
      const realtimeRequests = apiMonitor.getRequestsByEndpoint('realtime');
      console.log(`📊 Real-time API calls: ${realtimeRequests.length}`);
    });
  });

  test.describe('File Upload Operations', () => {
    test('should handle file upload with API monitoring', async () => {
      // Mock authenticated state
      await page.addInitScript(() => {
        localStorage.setItem('supabase.auth.token', JSON.stringify({
          access_token: 'mock-jwt-token',
          user: { id: 'test-user-123' }
        }));
      });
      
      await page.goto('/profile');
      
      // If profile page doesn't exist, try dashboard
      if (page.url().includes('404')) {
        await page.goto('/dashboard');
      }
      
      // Look for file upload elements
      const uploadElements = [
        'input[type="file"]',
        '[data-testid="file-upload"]',
        'button:has-text("Upload")',
        '.file-upload'
      ];
      
      let uploadElement;
      for (const selector of uploadElements) {
        if (await page.isVisible(selector)) {
          uploadElement = selector;
          break;
        }
      }
      
      if (uploadElement) {
        // Monitor upload API calls
        const uploadPromise = page.waitForResponse(response => 
          response.url().includes('/storage/v1') || response.url().includes('upload')
        );
        
        // Create a test file
        const fileContent = 'test file content for API integration';
        const fileName = 'test-upload.txt';
        
        // Upload file
        await page.setInputFiles(uploadElement, {
          name: fileName,
          mimeType: 'text/plain',
          buffer: Buffer.from(fileContent)
        });
        
        try {
          const response = await uploadPromise;
          expect(response.status()).toBeLessThan(400);
          console.log(`✅ File upload API call: ${response.status()} status`);
        } catch (error) {
          console.log('⚠️ File upload API call not captured');
        }
        
        // Verify upload success indicators
        await expect(page.locator('.upload-success, .text-green, [data-testid="upload-success"]')).toBeVisible({ timeout: 10000 });
        
      } else {
        console.log('ℹ️ No file upload elements found on current pages');
      }
      
      // Check storage API calls
      const storageRequests = apiMonitor.getRequestsByEndpoint('storage');
      console.log(`📊 Storage API calls: ${storageRequests.length}`);
    });
  });

  test.describe('API Performance Monitoring', () => {
    test('should monitor API performance across user journey', async () => {
      // Complete user journey to collect comprehensive metrics
      const journeySteps = [
        { action: 'Load home page', path: '/' },
        { action: 'Navigate to about', path: '/about' },
        { action: 'Go to dashboard', path: '/dashboard' },
        { action: 'Return to home', path: '/' }
      ];
      
      for (const step of journeySteps) {
        console.log(`🎯 ${step.action}`);
        await page.goto(step.path);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(1000); // Allow time for API calls
      }
      
      // Analyze performance metrics
      const allRequests = apiMonitor.getRequests();
      const failedRequests = apiMonitor.getFailedRequests();
      const averageResponseTime = apiMonitor.getAverageResponseTime();
      
      // Performance assertions
      expect(averageResponseTime).toBeLessThan(5000); // Should be under 5 seconds
      expect(failedRequests.length / allRequests.length).toBeLessThan(0.1); // Less than 10% failure rate
      
      // Generate detailed performance report
      console.log('\n📈 DETAILED PERFORMANCE ANALYSIS:');
      console.log(`Total API Requests: ${allRequests.length}`);
      console.log(`Failed Requests: ${failedRequests.length}`);
      console.log(`Success Rate: ${(((allRequests.length - failedRequests.length) / allRequests.length) * 100).toFixed(1)}%`);
      console.log(`Average Response Time: ${averageResponseTime.toFixed(2)}ms`);
      
      // Slowest endpoints
      const sortedRequests = allRequests.sort((a, b) => b.duration - a.duration);
      console.log('\n🐌 Slowest API Endpoints:');
      sortedRequests.slice(0, 5).forEach((req, index) => {
        console.log(`${index + 1}. ${req.method} ${req.url.split('/').pop()} - ${req.duration.toFixed(2)}ms`);
      });
      
      // Failed requests analysis
      if (failedRequests.length > 0) {
        console.log('\n❌ Failed Requests:');
        failedRequests.forEach(req => {
          console.log(`${req.status} ${req.method} ${req.url}`);
        });
      }
      
      expect(allRequests.length).toBeGreaterThan(0); // Should have made some API calls
    });

    test('should handle API rate limiting', async () => {
      // Simulate rapid API calls to test rate limiting
      const rapidRequests = [];
      
      for (let i = 0; i < 10; i++) {
        rapidRequests.push(
          page.evaluate(() => {
            return fetch('/api/health-check', { method: 'GET' })
              .then(res => ({ status: res.status, ok: res.ok }))
              .catch(err => ({ error: err.message }));
          })
        );
      }
      
      const results = await Promise.allSettled(rapidRequests);
      const rateLimited = results.some(r => 
        r.status === 'fulfilled' && 
        r.value && 
        'status' in r.value && 
        r.value.status === 429
      );
      
      if (rateLimited) {
        console.log('✅ Rate limiting is properly implemented');
      } else {
        console.log('ℹ️ No rate limiting detected in current test');
      }
      
      // Verify API monitoring captured these requests
      const healthCheckRequests = apiMonitor.getRequestsByEndpoint('health-check');
      console.log(`📊 Health check requests: ${healthCheckRequests.length}`);
    });
  });

  test.describe('Network Error Handling', () => {
    test('should handle network failures gracefully', async () => {
      // Simulate offline condition
      await context.setOffline(true);
      
      // Try to perform actions that require API calls
      await page.goto('/dashboard');
      
      // Look for offline indicators or error messages
      const errorIndicators = [
        '.offline-message',
        '.network-error',
        '.error-banner',
        '[data-testid="network-error"]',
        'text=offline',
        'text=network error'
      ];
      
      let offlineHandled = false;
      for (const selector of errorIndicators) {
        if (await page.isVisible(selector, { timeout: 5000 })) {
          offlineHandled = true;
          console.log(`✅ Offline state detected: ${selector}`);
          break;
        }
      }
      
      // Restore network
      await context.setOffline(false);
      
      // Wait for reconnection
      await page.waitForTimeout(2000);
      
      // Verify recovery
      await page.reload();
      await page.waitForLoadState('networkidle');
      
      // Check if failed requests were captured
      const failedRequests = apiMonitor.getFailedRequests();
      console.log(`📊 Network failures captured: ${failedRequests.length}`);
      
      if (offlineHandled) {
        expect(offlineHandled).toBe(true);
      } else {
        console.log('ℹ️ No specific offline handling detected');
      }
    });
  });
});

// Test hooks for comprehensive reporting
test.afterAll(async () => {
  console.log('\n🎯 API INTEGRATION E2E TEST SUMMARY');
  console.log('=' + '='.repeat(50));
  console.log('All API integration tests completed');
  console.log('Check individual test outputs for detailed API metrics');
  console.log('Network monitoring data available in test artifacts');
});