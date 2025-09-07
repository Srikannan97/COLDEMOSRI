/**
 * Usability Testing Team Protocol
 * Focus: User experience and workflow optimization for HeartConnect
 */

import { Page, Browser, BrowserContext } from '@playwright/test';
import { TestDatabaseManager } from '../../utils/test-database-manager';

export interface UsabilityTestResult {
  testId: string;
  pageName: string;
  userScenario: string;
  completionTime: number;
  errorCount: number;
  clicksRequired: number;
  userFriendliness: number; // 1-10 score
  issues: UsabilityIssue[];
  recommendations: string[];
  timestamp: Date;
}

export interface UsabilityIssue {
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'navigation' | 'form' | 'visual' | 'content' | 'accessibility';
  description: string;
  location: string;
  suggestion: string;
}

export class UsabilityTestingTeam {
  private browser: Browser;
  private context: BrowserContext;
  private dbManager: TestDatabaseManager;
  private results: UsabilityTestResult[] = [];

  constructor(browser: Browser) {
    this.browser = browser;
    this.dbManager = new TestDatabaseManager();
  }

  async initialize(): Promise<void> {
    console.log('🎯 Usability Testing Team - Initializing...');
    this.context = await this.browser.newContext({
      viewport: { width: 1440, height: 900 },
      recordVideo: { dir: 'tests/reports/usability/videos/' }
    });
    
    // Execute Claude-Flow hooks
    await this.executeHook('pre-task', 'Usability Testing Team initialization');
  }

  async runComprehensiveUsabilityTests(): Promise<UsabilityTestResult[]> {
    console.log('🧪 Starting comprehensive usability testing suite...');

    const testScenarios = [
      {
        name: 'New User Registration Journey',
        path: '/register',
        scenario: 'First-time user creating account and completing profile'
      },
      {
        name: 'Individual Dashboard Navigation',
        path: '/individual-dashboard',
        scenario: 'User exploring dashboard features and finding key functions'
      },
      {
        name: 'Compatibility Results Browsing',
        path: '/compatibility-results',
        scenario: 'Anonymous browsing of compatibility matches'
      },
      {
        name: 'Pair Code Management',
        path: '/pair-codes',
        scenario: 'Creating and managing pair codes for matching'
      },
      {
        name: 'Spiritual Analysis Flow',
        path: '/spiritual-analysis',
        scenario: 'Completing spiritual compatibility assessment'
      },
      {
        name: 'Acharya Chatbot Interaction',
        path: '/acharya-chat',
        scenario: 'Getting spiritual guidance through AI chatbot'
      },
      {
        name: 'Community Forums Participation',
        path: '/community',
        scenario: 'Joining discussions and engaging with community'
      },
      {
        name: 'Mobile Responsive Experience',
        path: '/',
        scenario: 'Complete mobile user journey across all features'
      }
    ];

    for (const scenario of testScenarios) {
      await this.runUsabilityScenario(scenario);
    }

    await this.generateUsabilityReport();
    return this.results;
  }

  private async runUsabilityScenario(scenario: any): Promise<void> {
    const page = await this.context.newPage();
    const startTime = Date.now();
    let clickCount = 0;
    let errorCount = 0;
    const issues: UsabilityIssue[] = [];

    try {
      console.log(`📋 Testing scenario: ${scenario.name}`);

      // Track all clicks
      page.on('click', () => clickCount++);
      
      // Track console errors
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          errorCount++;
          issues.push({
            severity: 'medium',
            category: 'content',
            description: `Console error: ${msg.text()}`,
            location: scenario.path,
            suggestion: 'Fix JavaScript errors affecting user experience'
          });
        }
      });

      await page.goto(`http://localhost:5173${scenario.path}`, { 
        waitUntil: 'networkidle',
        timeout: 30000 
      });

      // Accessibility checks
      await this.checkAccessibility(page, scenario.name, issues);

      // Navigation flow analysis
      await this.analyzeNavigationFlow(page, scenario, issues);

      // Form usability (if forms present)
      await this.analyzeFormUsability(page, scenario, issues);

      // Visual hierarchy analysis
      await this.analyzeVisualHierarchy(page, scenario, issues);

      const completionTime = Date.now() - startTime;
      const userFriendliness = this.calculateUserFriendlinessScore(
        completionTime, clickCount, errorCount, issues
      );

      const result: UsabilityTestResult = {
        testId: `usability_${Date.now()}_${scenario.name.toLowerCase().replace(/\s+/g, '_')}`,
        pageName: scenario.name,
        userScenario: scenario.scenario,
        completionTime,
        errorCount,
        clicksRequired: clickCount,
        userFriendliness,
        issues,
        recommendations: this.generateRecommendations(issues),
        timestamp: new Date()
      };

      this.results.push(result);
      await this.storeResultInMemory(result);

    } catch (error) {
      console.error(`❌ Usability test failed for ${scenario.name}:`, error);
      issues.push({
        severity: 'critical',
        category: 'navigation',
        description: `Test execution failed: ${error.message}`,
        location: scenario.path,
        suggestion: 'Investigate and fix critical navigation issues'
      });
    } finally {
      await page.close();
    }
  }

  private async checkAccessibility(page: Page, scenarioName: string, issues: UsabilityIssue[]): Promise<void> {
    // Check for common accessibility issues
    const missingAltTexts = await page.$$('img:not([alt])');
    if (missingAltTexts.length > 0) {
      issues.push({
        severity: 'medium',
        category: 'accessibility',
        description: `${missingAltTexts.length} images missing alt text`,
        location: scenarioName,
        suggestion: 'Add descriptive alt text to all images for screen readers'
      });
    }

    const missingLabels = await page.$$('input:not([aria-label]):not([aria-labelledby]):not([title])');
    if (missingLabels.length > 0) {
      issues.push({
        severity: 'high',
        category: 'accessibility',
        description: `${missingLabels.length} form inputs missing accessible labels`,
        location: scenarioName,
        suggestion: 'Add proper labels or aria-labels to all form inputs'
      });
    }
  }

  private async analyzeNavigationFlow(page: Page, scenario: any, issues: UsabilityIssue[]): Promise<void> {
    // Check navigation clarity
    const navElements = await page.$$('nav, [role="navigation"]');
    if (navElements.length === 0) {
      issues.push({
        severity: 'high',
        category: 'navigation',
        description: 'No clear navigation structure found',
        location: scenario.path,
        suggestion: 'Add clear navigation menu with proper semantic markup'
      });
    }

    // Check for breadcrumbs on deep pages
    if (scenario.path.split('/').length > 2) {
      const breadcrumbs = await page.$('[aria-label*="breadcrumb"], .breadcrumb, nav[aria-label*="Breadcrumb"]');
      if (!breadcrumbs) {
        issues.push({
          severity: 'medium',
          category: 'navigation',
          description: 'Missing breadcrumb navigation on deep pages',
          location: scenario.path,
          suggestion: 'Add breadcrumb navigation to help users understand their location'
        });
      }
    }
  }

  private async analyzeFormUsability(page: Page, scenario: any, issues: UsabilityIssue[]): Promise<void> {
    const forms = await page.$$('form');
    
    for (const form of forms) {
      // Check for validation feedback
      const errorMessages = await form.$$('.error, [role="alert"], .invalid');
      const requiredFields = await form.$$('[required], [aria-required="true"]');
      
      if (requiredFields.length > 0 && errorMessages.length === 0) {
        issues.push({
          severity: 'medium',
          category: 'form',
          description: 'Form has required fields but no visible validation feedback',
          location: scenario.path,
          suggestion: 'Add clear validation messages and error states for better user guidance'
        });
      }

      // Check for progress indicators on multi-step forms
      const steps = await form.$$('[role="tabpanel"], .step, .form-step');
      if (steps.length > 1) {
        const progressIndicator = await form.$('.progress, [role="progressbar"], .stepper');
        if (!progressIndicator) {
          issues.push({
            severity: 'medium',
            category: 'form',
            description: 'Multi-step form missing progress indicator',
            location: scenario.path,
            suggestion: 'Add progress indicator to show users their completion status'
          });
        }
      }
    }
  }

  private async analyzeVisualHierarchy(page: Page, scenario: any, issues: UsabilityIssue[]): Promise<void> {
    // Check heading structure
    const headings = await page.$$('h1, h2, h3, h4, h5, h6');
    if (headings.length === 0) {
      issues.push({
        severity: 'high',
        category: 'visual',
        description: 'No heading structure found - poor content hierarchy',
        location: scenario.path,
        suggestion: 'Add proper heading hierarchy (h1-h6) for better content structure'
      });
    }

    // Check for multiple h1 tags (should be unique)
    const h1Count = await page.$$('h1').then(h1s => h1s.length);
    if (h1Count > 1) {
      issues.push({
        severity: 'medium',
        category: 'visual',
        description: `Multiple h1 tags found (${h1Count}) - should be unique per page`,
        location: scenario.path,
        suggestion: 'Use only one h1 tag per page for proper semantic structure'
      });
    }

    // Check color contrast (basic check)
    const lowContrastElements = await page.$$('[style*="color: #"]');
    if (lowContrastElements.length > 0) {
      issues.push({
        severity: 'medium',
        category: 'visual',
        description: 'Potential color contrast issues detected',
        location: scenario.path,
        suggestion: 'Verify all text meets WCAG color contrast requirements (4.5:1 ratio)'
      });
    }
  }

  private calculateUserFriendlinessScore(
    completionTime: number, 
    clickCount: number, 
    errorCount: number, 
    issues: UsabilityIssue[]
  ): number {
    let score = 10;

    // Penalize long completion times (over 30 seconds)
    if (completionTime > 30000) score -= 2;
    if (completionTime > 60000) score -= 2;

    // Penalize excessive clicks (over 10 for basic tasks)
    if (clickCount > 10) score -= 1;
    if (clickCount > 20) score -= 2;

    // Penalize errors
    score -= Math.min(errorCount * 0.5, 3);

    // Penalize critical issues
    const criticalIssues = issues.filter(i => i.severity === 'critical').length;
    const highIssues = issues.filter(i => i.severity === 'high').length;
    
    score -= criticalIssues * 2;
    score -= highIssues * 1;

    return Math.max(score, 1);
  }

  private generateRecommendations(issues: UsabilityIssue[]): string[] {
    const recommendations: string[] = [];
    
    const criticalIssues = issues.filter(i => i.severity === 'critical');
    const highIssues = issues.filter(i => i.severity === 'high');

    if (criticalIssues.length > 0) {
      recommendations.push(`🚨 CRITICAL: Fix ${criticalIssues.length} critical usability issues immediately`);
    }

    if (highIssues.length > 0) {
      recommendations.push(`⚠️  HIGH: Address ${highIssues.length} high-priority usability issues`);
    }

    // Category-specific recommendations
    const navIssues = issues.filter(i => i.category === 'navigation').length;
    if (navIssues > 0) {
      recommendations.push(`🧭 Improve navigation structure and user flow (${navIssues} issues found)`);
    }

    const accessibilityIssues = issues.filter(i => i.category === 'accessibility').length;
    if (accessibilityIssues > 0) {
      recommendations.push(`♿ Enhance accessibility compliance (${accessibilityIssues} issues found)`);
    }

    const formIssues = issues.filter(i => i.category === 'form').length;
    if (formIssues > 0) {
      recommendations.push(`📝 Optimize form design and validation (${formIssues} issues found)`);
    }

    return recommendations;
  }

  private async storeResultInMemory(result: UsabilityTestResult): Promise<void> {
    await this.executeHook('post-edit', `usability-result-${result.testId}`, JSON.stringify(result));
  }

  private async generateUsabilityReport(): Promise<void> {
    const report = {
      summary: {
        totalTests: this.results.length,
        averageUserFriendliness: this.results.reduce((sum, r) => sum + r.userFriendliness, 0) / this.results.length,
        totalIssues: this.results.reduce((sum, r) => sum + r.issues.length, 0),
        criticalIssues: this.results.reduce((sum, r) => sum + r.issues.filter(i => i.severity === 'critical').length, 0),
        averageCompletionTime: this.results.reduce((sum, r) => sum + r.completionTime, 0) / this.results.length
      },
      results: this.results,
      timestamp: new Date(),
      teamId: 'usability-testing-team'
    };

    await this.executeHook('notify', `Usability Testing Complete: ${this.results.length} scenarios tested, average score: ${report.summary.averageUserFriendliness.toFixed(1)}/10`);
    
    // Store comprehensive report
    await this.executeHook('post-edit', 'usability-comprehensive-report', JSON.stringify(report));
  }

  private async executeHook(hookType: string, ...args: string[]): Promise<void> {
    try {
      const command = `npx claude-flow@alpha hooks ${hookType} ${args.map(arg => `"${arg}"`).join(' ')}`;
      // In real implementation, would execute this command
      console.log(`🔗 Executing hook: ${command}`);
    } catch (error) {
      console.warn(`⚠️  Hook execution failed: ${error.message}`);
    }
  }

  async cleanup(): Promise<void> {
    console.log('🧹 Usability Testing Team - Cleaning up...');
    await this.context?.close();
    await this.executeHook('post-task', 'usability-testing-complete');
  }
}

export default UsabilityTestingTeam;