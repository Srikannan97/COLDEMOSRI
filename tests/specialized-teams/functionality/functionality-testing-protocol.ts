/**
 * Functionality Testing Team Protocol
 * Focus: Validate all features work as expected across HeartConnect platform
 */

import { Page, Browser, BrowserContext, expect } from '@playwright/test';
import { TestDatabaseManager } from '../../utils/test-database-manager';

export interface FunctionalityTestResult {
  testId: string;
  featureName: string;
  testSuite: string;
  passed: boolean;
  executionTime: number;
  failureReason?: string;
  stepsCompleted: number;
  totalSteps: number;
  functionalityScore: number; // 0-100%
  bugs: FunctionalityBug[];
  timestamp: Date;
}

export interface FunctionalityBug {
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'ui' | 'backend' | 'integration' | 'data' | 'security';
  title: string;
  description: string;
  stepsToReproduce: string[];
  expectedBehavior: string;
  actualBehavior: string;
  environment: string;
}

export class FunctionalityTestingTeam {
  private browser: Browser;
  private context: BrowserContext;
  private dbManager: TestDatabaseManager;
  private results: FunctionalityTestResult[] = [];
  private testUser: any;

  constructor(browser: Browser) {
    this.browser = browser;
    this.dbManager = new TestDatabaseManager();
  }

  async initialize(): Promise<void> {
    console.log('⚙️ Functionality Testing Team - Initializing...');
    this.context = await this.browser.newContext({
      viewport: { width: 1440, height: 900 },
      recordVideo: { dir: 'tests/reports/functionality/videos/' }
    });

    // Create test user for authenticated tests
    this.testUser = await this.dbManager.createTestUser({
      email: `functest_${Date.now()}@heartconnect.test`,
      name: 'Functionality Tester',
      role: 'individual'
    });

    await this.executeHook('pre-task', 'Functionality Testing Team initialization');
  }

  async runComprehensiveFunctionalityTests(): Promise<FunctionalityTestResult[]> {
    console.log('🔧 Starting comprehensive functionality testing suite...');

    const testSuites = [
      { name: 'Authentication System', tests: await this.getAuthenticationTests() },
      { name: 'User Profile Management', tests: await this.getProfileTests() },
      { name: 'Matchmaking Engine', tests: await this.getMatchmakingTests() },
      { name: 'Compatibility Analysis', tests: await this.getCompatibilityTests() },
      { name: 'Spiritual Features', tests: await this.getSpiritualTests() },
      { name: 'Communication System', tests: await this.getCommunicationTests() },
      { name: 'Coach Dashboard', tests: await this.getCoachTests() },
      { name: 'Community Features', tests: await this.getCommunityTests() },
      { name: 'Acharya Chatbot', tests: await this.getAcharyaChatbotTests() },
      { name: 'File Upload System', tests: await this.getFileUploadTests() },
      { name: 'Privacy Controls', tests: await this.getPrivacyTests() },
      { name: 'Notification System', tests: await this.getNotificationTests() },
      { name: 'Analytics Dashboard', tests: await this.getAnalyticsTests() },
      { name: 'Mobile Responsiveness', tests: await this.getMobileTests() }
    ];

    for (const suite of testSuites) {
      await this.runTestSuite(suite.name, suite.tests);
    }

    await this.generateFunctionalityReport();
    return this.results;
  }

  private async runTestSuite(suiteName: string, tests: any[]): Promise<void> {
    console.log(`📦 Running test suite: ${suiteName}`);

    for (const test of tests) {
      await this.runFunctionalityTest(suiteName, test);
    }
  }

  private async runFunctionalityTest(suiteName: string, test: any): Promise<void> {
    const page = await this.context.newPage();
    const startTime = Date.now();
    const bugs: FunctionalityBug[] = [];
    let stepsCompleted = 0;
    let testPassed = false;

    try {
      console.log(`🧪 Testing: ${test.name}`);

      // Navigate to test page
      await page.goto(`http://localhost:5173${test.path}`, { 
        waitUntil: 'networkidle',
        timeout: 30000 
      });

      // Execute test steps
      for (const [index, step] of test.steps.entries()) {
        try {
          await this.executeTestStep(page, step, test);
          stepsCompleted++;
          console.log(`✅ Step ${index + 1}: ${step.description}`);
        } catch (error) {
          console.error(`❌ Step ${index + 1} failed: ${step.description}`);
          bugs.push({
            severity: step.critical ? 'critical' : 'medium',
            category: step.category || 'ui',
            title: `${test.name} - Step ${index + 1} Failed`,
            description: step.description,
            stepsToReproduce: test.steps.slice(0, index + 1).map((s: any) => s.description),
            expectedBehavior: step.expected,
            actualBehavior: error.message,
            environment: 'localhost:5173'
          });
          
          if (step.critical) {
            break; // Stop test if critical step fails
          }
        }
      }

      testPassed = stepsCompleted === test.steps.length;
      const executionTime = Date.now() - startTime;
      const functionalityScore = (stepsCompleted / test.steps.length) * 100;

      const result: FunctionalityTestResult = {
        testId: `func_${Date.now()}_${test.name.toLowerCase().replace(/\s+/g, '_')}`,
        featureName: test.name,
        testSuite: suiteName,
        passed: testPassed,
        executionTime,
        failureReason: testPassed ? undefined : `${test.steps.length - stepsCompleted} steps failed`,
        stepsCompleted,
        totalSteps: test.steps.length,
        functionalityScore,
        bugs,
        timestamp: new Date()
      };

      this.results.push(result);
      await this.storeResultInMemory(result);

    } catch (error) {
      console.error(`💥 Test execution failed for ${test.name}:`, error);
      
      const result: FunctionalityTestResult = {
        testId: `func_${Date.now()}_${test.name.toLowerCase().replace(/\s+/g, '_')}_failed`,
        featureName: test.name,
        testSuite: suiteName,
        passed: false,
        executionTime: Date.now() - startTime,
        failureReason: `Test execution error: ${error.message}`,
        stepsCompleted,
        totalSteps: test.steps.length,
        functionalityScore: 0,
        bugs: [{
          severity: 'critical',
          category: 'integration',
          title: `${test.name} - Complete Test Failure`,
          description: 'Entire test execution failed',
          stepsToReproduce: ['Navigate to test page', 'Attempt to execute test'],
          expectedBehavior: 'Test should execute without errors',
          actualBehavior: error.message,
          environment: 'localhost:5173'
        }],
        timestamp: new Date()
      };

      this.results.push(result);
    } finally {
      await page.close();
    }
  }

  private async executeTestStep(page: Page, step: any, test: any): Promise<void> {
    switch (step.action) {
      case 'click':
        await page.click(step.selector, { timeout: 10000 });
        if (step.waitFor) {
          await page.waitForSelector(step.waitFor, { timeout: 10000 });
        }
        break;

      case 'fill':
        await page.fill(step.selector, step.value, { timeout: 10000 });
        break;

      case 'select':
        await page.selectOption(step.selector, step.value, { timeout: 10000 });
        break;

      case 'upload':
        await page.setInputFiles(step.selector, step.filePath, { timeout: 10000 });
        break;

      case 'wait':
        await page.waitForSelector(step.selector, { timeout: step.timeout || 10000 });
        break;

      case 'verify':
        const element = await page.$(step.selector);
        if (!element) {
          throw new Error(`Element not found: ${step.selector}`);
        }
        
        if (step.text) {
          const text = await element.textContent();
          if (!text?.includes(step.text)) {
            throw new Error(`Expected text "${step.text}" not found. Got: "${text}"`);
          }
        }
        
        if (step.attribute) {
          const value = await element.getAttribute(step.attribute.name);
          if (value !== step.attribute.value) {
            throw new Error(`Expected attribute ${step.attribute.name}="${step.attribute.value}", got "${value}"`);
          }
        }
        break;

      case 'authenticate':
        await this.authenticateUser(page);
        break;

      case 'wait_for_network':
        await page.waitForLoadState('networkidle', { timeout: 15000 });
        break;

      case 'scroll':
        await page.evaluate((selector) => {
          const element = document.querySelector(selector);
          if (element) element.scrollIntoView();
        }, step.selector);
        break;

      default:
        throw new Error(`Unknown test action: ${step.action}`);
    }

    // Add small delay between steps for stability
    await page.waitForTimeout(500);
  }

  private async authenticateUser(page: Page): Promise<void> {
    // Navigate to login page
    await page.goto('http://localhost:5173/auth/login');
    
    // Fill in test user credentials
    await page.fill('input[type="email"]', this.testUser.email);
    await page.fill('input[type="password"]', 'TestPassword123!');
    
    // Submit form
    await page.click('button[type="submit"]');
    
    // Wait for redirect
    await page.waitForURL('**/dashboard**', { timeout: 15000 });
  }

  private async getAuthenticationTests(): Promise<any[]> {
    return [
      {
        name: 'User Registration Flow',
        path: '/auth/register',
        steps: [
          { action: 'fill', selector: 'input[name="name"]', value: 'Test User', description: 'Fill name field' },
          { action: 'fill', selector: 'input[name="email"]', value: 'testuser@example.com', description: 'Fill email field' },
          { action: 'fill', selector: 'input[name="password"]', value: 'TestPassword123!', description: 'Fill password field' },
          { action: 'fill', selector: 'input[name="confirmPassword"]', value: 'TestPassword123!', description: 'Confirm password' },
          { action: 'click', selector: 'button[type="submit"]', description: 'Submit registration form', critical: true },
          { action: 'wait_for_network', description: 'Wait for registration processing' },
          { action: 'verify', selector: '.success-message', text: 'registration', description: 'Verify success message' }
        ]
      },
      {
        name: 'User Login Flow',
        path: '/auth/login',
        steps: [
          { action: 'fill', selector: 'input[type="email"]', value: this.testUser?.email, description: 'Fill email field' },
          { action: 'fill', selector: 'input[type="password"]', value: 'TestPassword123!', description: 'Fill password field' },
          { action: 'click', selector: 'button[type="submit"]', description: 'Submit login form', critical: true },
          { action: 'wait_for_network', description: 'Wait for authentication' },
          { action: 'verify', selector: '[data-testid="dashboard"]', description: 'Verify redirect to dashboard' }
        ]
      }
    ];
  }

  private async getProfileTests(): Promise<any[]> {
    return [
      {
        name: 'Profile Completion Flow',
        path: '/profile/edit',
        steps: [
          { action: 'authenticate', description: 'Login as test user' },
          { action: 'fill', selector: 'input[name="age"]', value: '28', description: 'Fill age field' },
          { action: 'select', selector: 'select[name="gender"]', value: 'female', description: 'Select gender' },
          { action: 'fill', selector: 'textarea[name="bio"]', value: 'Test bio for functionality testing', description: 'Fill bio field' },
          { action: 'click', selector: 'button[type="submit"]', description: 'Save profile changes', critical: true },
          { action: 'wait_for_network', description: 'Wait for profile update' },
          { action: 'verify', selector: '.profile-updated', description: 'Verify profile update success' }
        ]
      }
    ];
  }

  private async getMatchmakingTests(): Promise<any[]> {
    return [
      {
        name: 'Pair Code Creation',
        path: '/pair-codes',
        steps: [
          { action: 'authenticate', description: 'Login as test user' },
          { action: 'click', selector: 'button[data-testid="create-pair-code"]', description: 'Click create pair code button', critical: true },
          { action: 'wait', selector: '.pair-code-display', description: 'Wait for pair code generation' },
          { action: 'verify', selector: '.pair-code-display', description: 'Verify pair code is displayed' }
        ]
      }
    ];
  }

  private async getCompatibilityTests(): Promise<any[]> {
    return [
      {
        name: 'Compatibility Analysis View',
        path: '/compatibility-results',
        steps: [
          { action: 'authenticate', description: 'Login as test user' },
          { action: 'wait', selector: '.compatibility-gallery', description: 'Wait for compatibility results to load' },
          { action: 'click', selector: '.compatibility-card:first-child', description: 'Click first compatibility result' },
          { action: 'verify', selector: '.compatibility-details', description: 'Verify detailed analysis loads' }
        ]
      }
    ];
  }

  private async getSpiritualTests(): Promise<any[]> {
    return [
      {
        name: 'Spiritual Analysis Flow',
        path: '/spiritual-analysis',
        steps: [
          { action: 'authenticate', description: 'Login as test user' },
          { action: 'click', selector: 'button[data-testid="start-palmistry"]', description: 'Start palmistry analysis' },
          { action: 'upload', selector: 'input[type="file"]', filePath: 'tests/fixtures/test-palm.jpg', description: 'Upload palm image' },
          { action: 'wait_for_network', description: 'Wait for AI analysis' },
          { action: 'verify', selector: '.analysis-results', description: 'Verify analysis results appear' }
        ]
      }
    ];
  }

  private async getCommunicationTests(): Promise<any[]> {
    return [
      {
        name: 'Anonymous Messaging',
        path: '/messages',
        steps: [
          { action: 'authenticate', description: 'Login as test user' },
          { action: 'click', selector: 'button[data-testid="compose-message"]', description: 'Open message composer' },
          { action: 'fill', selector: 'textarea[name="message"]', value: 'Test anonymous message', description: 'Type message content' },
          { action: 'click', selector: 'button[data-testid="send-anonymous"]', description: 'Send anonymous message', critical: true },
          { action: 'verify', selector: '.message-sent', description: 'Verify message sent confirmation' }
        ]
      }
    ];
  }

  private async getCoachTests(): Promise<any[]> {
    return [
      {
        name: 'Coach Dashboard Access',
        path: '/coach/dashboard',
        steps: [
          { action: 'authenticate', description: 'Login as coach user' },
          { action: 'wait', selector: '.coach-stats', description: 'Wait for coach dashboard to load' },
          { action: 'verify', selector: '.couple-list', description: 'Verify couple assignments are displayed' }
        ]
      }
    ];
  }

  private async getCommunityTests(): Promise<any[]> {
    return [
      {
        name: 'Community Forum Participation',
        path: '/community',
        steps: [
          { action: 'authenticate', description: 'Login as test user' },
          { action: 'click', selector: 'button[data-testid="create-post"]', description: 'Create new forum post' },
          { action: 'fill', selector: 'input[name="title"]', value: 'Test Forum Post', description: 'Fill post title' },
          { action: 'fill', selector: 'textarea[name="content"]', value: 'Test content for community engagement', description: 'Fill post content' },
          { action: 'click', selector: 'button[type="submit"]', description: 'Submit forum post', critical: true },
          { action: 'verify', selector: '.post-created', description: 'Verify post creation success' }
        ]
      }
    ];
  }

  private async getAcharyaChatbotTests(): Promise<any[]> {
    return [
      {
        name: 'Acharya Chatbot Interaction',
        path: '/acharya-chat',
        steps: [
          { action: 'authenticate', description: 'Login as test user' },
          { action: 'fill', selector: 'input[data-testid="chat-input"]', value: 'What is the meaning of love in Hindu philosophy?', description: 'Ask spiritual question' },
          { action: 'click', selector: 'button[data-testid="send-message"]', description: 'Send message to Acharya', critical: true },
          { action: 'wait', selector: '.acharya-response', timeout: 15000, description: 'Wait for AI response' },
          { action: 'verify', selector: '.acharya-response', description: 'Verify Acharya responds with guidance' }
        ]
      }
    ];
  }

  private async getFileUploadTests(): Promise<any[]> {
    return [
      {
        name: 'Profile Image Upload',
        path: '/profile/edit',
        steps: [
          { action: 'authenticate', description: 'Login as test user' },
          { action: 'upload', selector: 'input[data-testid="profile-image"]', filePath: 'tests/fixtures/test-avatar.jpg', description: 'Upload profile image' },
          { action: 'wait_for_network', description: 'Wait for image processing' },
          { action: 'verify', selector: '.image-uploaded', description: 'Verify image upload success' }
        ]
      }
    ];
  }

  private async getPrivacyTests(): Promise<any[]> {
    return [
      {
        name: 'Privacy Settings Management',
        path: '/settings/privacy',
        steps: [
          { action: 'authenticate', description: 'Login as test user' },
          { action: 'click', selector: 'input[name="profileVisibility"][value="friends"]', description: 'Change profile visibility' },
          { action: 'click', selector: 'button[data-testid="save-privacy"]', description: 'Save privacy settings', critical: true },
          { action: 'verify', selector: '.settings-saved', description: 'Verify privacy settings saved' }
        ]
      }
    ];
  }

  private async getNotificationTests(): Promise<any[]> {
    return [
      {
        name: 'Notification System',
        path: '/notifications',
        steps: [
          { action: 'authenticate', description: 'Login as test user' },
          { action: 'wait', selector: '.notification-list', description: 'Wait for notifications to load' },
          { action: 'click', selector: '.notification-item:first-child', description: 'Click first notification' },
          { action: 'verify', selector: '.notification-read', description: 'Verify notification marked as read' }
        ]
      }
    ];
  }

  private async getAnalyticsTests(): Promise<any[]> {
    return [
      {
        name: 'Analytics Dashboard',
        path: '/analytics',
        steps: [
          { action: 'authenticate', description: 'Login as test user' },
          { action: 'wait', selector: '.analytics-charts', description: 'Wait for analytics to load' },
          { action: 'verify', selector: '.compatibility-chart', description: 'Verify compatibility analytics display' }
        ]
      }
    ];
  }

  private async getMobileTests(): Promise<any[]> {
    return [
      {
        name: 'Mobile Responsive Layout',
        path: '/',
        steps: [
          { action: 'wait', selector: '.main-content', description: 'Wait for page to load' },
          { action: 'verify', selector: '.mobile-menu', description: 'Verify mobile navigation exists' },
          { action: 'click', selector: '.mobile-menu-toggle', description: 'Toggle mobile menu' },
          { action: 'verify', selector: '.mobile-menu-open', description: 'Verify mobile menu opens' }
        ]
      }
    ];
  }

  private async storeResultInMemory(result: FunctionalityTestResult): Promise<void> {
    await this.executeHook('post-edit', `functionality-result-${result.testId}`, JSON.stringify(result));
  }

  private async generateFunctionalityReport(): Promise<void> {
    const report = {
      summary: {
        totalTests: this.results.length,
        passedTests: this.results.filter(r => r.passed).length,
        failedTests: this.results.filter(r => !r.passed).length,
        averageFunctionalityScore: this.results.reduce((sum, r) => sum + r.functionalityScore, 0) / this.results.length,
        totalBugs: this.results.reduce((sum, r) => sum + r.bugs.length, 0),
        criticalBugs: this.results.reduce((sum, r) => sum + r.bugs.filter(b => b.severity === 'critical').length, 0),
        averageExecutionTime: this.results.reduce((sum, r) => sum + r.executionTime, 0) / this.results.length
      },
      results: this.results,
      bugsByCategory: this.categorizeBugs(),
      recommendations: this.generateFunctionalityRecommendations(),
      timestamp: new Date(),
      teamId: 'functionality-testing-team'
    };

    await this.executeHook('notify', `Functionality Testing Complete: ${report.summary.passedTests}/${this.results.length} tests passed, ${report.summary.totalBugs} bugs found`);
    
    // Store comprehensive report
    await this.executeHook('post-edit', 'functionality-comprehensive-report', JSON.stringify(report));
  }

  private categorizeBugs(): any {
    const bugs = this.results.flatMap(r => r.bugs);
    return {
      ui: bugs.filter(b => b.category === 'ui').length,
      backend: bugs.filter(b => b.category === 'backend').length,
      integration: bugs.filter(b => b.category === 'integration').length,
      data: bugs.filter(b => b.category === 'data').length,
      security: bugs.filter(b => b.category === 'security').length
    };
  }

  private generateFunctionalityRecommendations(): string[] {
    const recommendations: string[] = [];
    const summary = {
      totalTests: this.results.length,
      passedTests: this.results.filter(r => r.passed).length,
      criticalBugs: this.results.reduce((sum, r) => sum + r.bugs.filter(b => b.severity === 'critical').length, 0)
    };

    const passRate = (summary.passedTests / summary.totalTests) * 100;

    if (passRate < 80) {
      recommendations.push(`🚨 CRITICAL: Test pass rate is ${passRate.toFixed(1)}% - requires immediate attention`);
    }

    if (summary.criticalBugs > 0) {
      recommendations.push(`💥 Fix ${summary.criticalBugs} critical bugs before deployment`);
    }

    const failedFeatures = this.results.filter(r => !r.passed).map(r => r.featureName);
    if (failedFeatures.length > 0) {
      recommendations.push(`🔧 Failed features requiring fixes: ${failedFeatures.slice(0, 5).join(', ')}`);
    }

    return recommendations;
  }

  private async executeHook(hookType: string, ...args: string[]): Promise<void> {
    try {
      const command = `npx claude-flow@alpha hooks ${hookType} ${args.map(arg => `"${arg}"`).join(' ')}`;
      console.log(`🔗 Executing hook: ${command}`);
    } catch (error) {
      console.warn(`⚠️  Hook execution failed: ${error.message}`);
    }
  }

  async cleanup(): Promise<void> {
    console.log('🧹 Functionality Testing Team - Cleaning up...');
    await this.dbManager.cleanupTestData();
    await this.context?.close();
    await this.executeHook('post-task', 'functionality-testing-complete');
  }
}

export default FunctionalityTestingTeam;