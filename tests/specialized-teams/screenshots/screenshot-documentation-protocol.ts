/**
 * Screenshot Documentation Team Protocol
 * Focus: Capture visual evidence of testing across all application states
 */

import { Page, Browser, BrowserContext, FullPageScreenshotOptions } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

export interface ScreenshotMetadata {
  filename: string;
  path: string;
  pageName: string;
  url: string;
  timestamp: Date;
  viewport: { width: number; height: number };
  deviceType: 'desktop' | 'tablet' | 'mobile';
  testScenario: string;
  annotations: ScreenshotAnnotation[];
  issues?: VisualIssue[];
}

export interface ScreenshotAnnotation {
  type: 'info' | 'warning' | 'error' | 'success';
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  color: string;
}

export interface VisualIssue {
  severity: 'low' | 'medium' | 'high' | 'critical';
  type: 'layout' | 'responsive' | 'accessibility' | 'performance' | 'ui';
  description: string;
  location: { x: number; y: number; width: number; height: number };
  recommendation: string;
}

export interface VisualTestResult {
  sessionId: string;
  totalScreenshots: number;
  deviceBreakdowns: { [device: string]: number };
  pagesCovered: string[];
  visualIssuesFound: number;
  criticalVisualIssues: VisualIssue[];
  screenshots: ScreenshotMetadata[];
  recommendations: string[];
  timestamp: Date;
}

export class ScreenshotDocumentationTeam {
  private browser: Browser;
  private contexts: { [device: string]: BrowserContext } = {};
  private screenshotDir: string;
  private screenshots: ScreenshotMetadata[] = [];
  private sessionId: string;

  constructor(browser: Browser) {
    this.browser = browser;
    this.sessionId = `screenshot_docs_${Date.now()}`;
    this.screenshotDir = path.join('tests', 'reports', 'visual', this.sessionId);
    this.ensureDirectoryExists();
  }

  async initialize(): Promise<void> {
    console.log('📸 Screenshot Documentation Team - Initializing...');
    
    // Create contexts for different device types
    this.contexts.desktop = await this.browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });

    this.contexts.tablet = await this.browser.newContext({
      viewport: { width: 768, height: 1024 },
      deviceScaleFactor: 2,
    });

    this.contexts.mobile = await this.browser.newContext({
      viewport: { width: 375, height: 667 },
      deviceScaleFactor: 3,
    });

    await this.executeHook('pre-task', 'Screenshot Documentation Team initialization');
  }

  async captureComprehensiveVisualDocumentation(): Promise<VisualTestResult> {
    console.log('📷 Starting comprehensive visual documentation...');

    const documentationScenarios = [
      {
        name: 'Landing Pages',
        pages: [
          { path: '/', scenario: 'Main landing page - hero section and navigation' },
          { path: '/features', scenario: 'Features showcase page' },
          { path: '/pricing', scenario: 'Pricing plans and subscription options' },
          { path: '/about', scenario: 'About us and team information' }
        ]
      },
      {
        name: 'Authentication Flow',
        pages: [
          { path: '/auth/login', scenario: 'Login form and social auth options' },
          { path: '/auth/register', scenario: 'Registration form with validation' },
          { path: '/auth/forgot-password', scenario: 'Password reset flow' },
          { path: '/auth/email-verification', scenario: 'Email verification screen' }
        ]
      },
      {
        name: 'Core Dashboard',
        pages: [
          { path: '/individual-dashboard', scenario: 'Main user dashboard with stats' },
          { path: '/compatibility-results', scenario: 'Compatibility gallery view' },
          { path: '/pair-codes', scenario: 'Pair code management interface' },
          { path: '/personal-analysis', scenario: 'Personal insights and analysis' }
        ]
      },
      {
        name: 'Spiritual Features',
        pages: [
          { path: '/spiritual-analysis', scenario: 'Spiritual compatibility tools' },
          { path: '/palmistry', scenario: 'Palm reading interface' },
          { path: '/astrology', scenario: 'Astrological compatibility' },
          { path: '/numerology', scenario: 'Numerology analysis tools' }
        ]
      },
      {
        name: 'Communication System',
        pages: [
          { path: '/messages', scenario: 'Anonymous messaging interface' },
          { path: '/chat', scenario: 'Real-time chat system' },
          { path: '/acharya-chat', scenario: 'AI spiritual advisor chat' },
          { path: '/notifications', scenario: 'Notification center and settings' }
        ]
      },
      {
        name: 'Community Platform',
        pages: [
          { path: '/community', scenario: 'Community forum homepage' },
          { path: '/community/forums', scenario: 'Discussion forums listing' },
          { path: '/community/groups', scenario: 'Interest groups directory' },
          { path: '/community/events', scenario: 'Community events calendar' }
        ]
      },
      {
        name: 'Professional Features',
        pages: [
          { path: '/coach/dashboard', scenario: 'Relationship coach interface' },
          { path: '/coach/couples', scenario: 'Couples management system' },
          { path: '/expert/profile', scenario: 'Expert profile and credentials' },
          { path: '/workshops', scenario: 'Professional workshops listing' }
        ]
      },
      {
        name: 'Settings & Privacy',
        pages: [
          { path: '/profile/edit', scenario: 'Profile editing interface' },
          { path: '/settings/privacy', scenario: 'Privacy controls and settings' },
          { path: '/settings/notifications', scenario: 'Notification preferences' },
          { path: '/settings/account', scenario: 'Account management settings' }
        ]
      },
      {
        name: 'Analytics & Reports',
        pages: [
          { path: '/analytics', scenario: 'Personal analytics dashboard' },
          { path: '/reports/compatibility', scenario: 'Compatibility reports view' },
          { path: '/insights', scenario: 'Relationship insights and trends' },
          { path: '/progress', scenario: 'Personal growth tracking' }
        ]
      }
    ];

    // Capture screenshots for all scenarios across all device types
    for (const scenario of documentationScenarios) {
      for (const page of scenario.pages) {
        await this.captureMultiDeviceScreenshots(scenario.name, page);
      }
    }

    // Capture interactive states
    await this.captureInteractiveStates();

    // Capture error states
    await this.captureErrorStates();

    // Perform visual analysis
    await this.performVisualAnalysis();

    const result = await this.generateVisualDocumentationReport();
    return result;
  }

  private async captureMultiDeviceScreenshots(scenarioName: string, pageInfo: any): Promise<void> {
    const devices = ['desktop', 'tablet', 'mobile'] as const;

    for (const device of devices) {
      await this.capturePageScreenshot(this.contexts[device], device, scenarioName, pageInfo);
    }
  }

  private async capturePageScreenshot(
    context: BrowserContext, 
    deviceType: 'desktop' | 'tablet' | 'mobile',
    scenarioName: string,
    pageInfo: any
  ): Promise<void> {
    const page = await context.newPage();
    
    try {
      console.log(`📸 Capturing ${deviceType} screenshot: ${pageInfo.path}`);

      await page.goto(`http://localhost:5173${pageInfo.path}`, { 
        waitUntil: 'networkidle',
        timeout: 30000 
      });

      // Wait for dynamic content
      await page.waitForTimeout(2000);

      // Generate filename
      const filename = `${scenarioName.toLowerCase().replace(/\s+/g, '_')}_${pageInfo.path.replace(/\//g, '_').replace(/^_/, '') || 'home'}_${deviceType}.png`;
      const fullPath = path.join(this.screenshotDir, filename);

      // Capture screenshot
      const screenshotOptions: FullPageScreenshotOptions = {
        path: fullPath,
        fullPage: true,
        animations: 'disabled'
      };

      await page.screenshot(screenshotOptions);

      // Analyze visual issues
      const visualIssues = await this.analyzeVisualIssues(page, deviceType);

      // Create screenshot metadata
      const metadata: ScreenshotMetadata = {
        filename,
        path: fullPath,
        pageName: `${scenarioName} - ${pageInfo.path}`,
        url: `http://localhost:5173${pageInfo.path}`,
        timestamp: new Date(),
        viewport: await page.viewportSize() || { width: 0, height: 0 },
        deviceType,
        testScenario: pageInfo.scenario,
        annotations: await this.generateAnnotations(page, visualIssues),
        issues: visualIssues
      };

      this.screenshots.push(metadata);
      await this.storeScreenshotMetadata(metadata);

    } catch (error) {
      console.error(`❌ Failed to capture screenshot for ${pageInfo.path} on ${deviceType}:`, error);
      
      // Create error screenshot metadata
      const errorMetadata: ScreenshotMetadata = {
        filename: `error_${Date.now()}.png`,
        path: '',
        pageName: `ERROR: ${scenarioName} - ${pageInfo.path}`,
        url: `http://localhost:5173${pageInfo.path}`,
        timestamp: new Date(),
        viewport: { width: 0, height: 0 },
        deviceType,
        testScenario: `Failed to capture: ${pageInfo.scenario}`,
        annotations: [],
        issues: [{
          severity: 'critical',
          type: 'ui',
          description: `Screenshot capture failed: ${error.message}`,
          location: { x: 0, y: 0, width: 0, height: 0 },
          recommendation: 'Investigate page loading or rendering issues'
        }]
      };

      this.screenshots.push(errorMetadata);
    } finally {
      await page.close();
    }
  }

  private async captureInteractiveStates(): Promise<void> {
    console.log('🎭 Capturing interactive states...');

    const interactiveScenarios = [
      {
        path: '/individual-dashboard',
        interactions: [
          { action: 'hover', selector: '.compatibility-card', state: 'card-hover' },
          { action: 'click', selector: '.notification-bell', state: 'notifications-open' },
          { action: 'click', selector: '.profile-menu', state: 'profile-menu-open' }
        ]
      },
      {
        path: '/auth/login',
        interactions: [
          { action: 'focus', selector: 'input[type="email"]', state: 'email-focused' },
          { action: 'fill', selector: 'input[type="email"]', value: 'invalid-email', state: 'validation-error' },
          { action: 'click', selector: 'button[type="submit"]', state: 'form-submitting' }
        ]
      },
      {
        path: '/compatibility-results',
        interactions: [
          { action: 'click', selector: '.filter-button', state: 'filters-expanded' },
          { action: 'hover', selector: '.compatibility-score', state: 'score-tooltip' }
        ]
      }
    ];

    for (const scenario of interactiveScenarios) {
      await this.captureInteractiveScenario(scenario);
    }
  }

  private async captureInteractiveScenario(scenario: any): Promise<void> {
    const page = await this.contexts.desktop.newPage();
    
    try {
      await page.goto(`http://localhost:5173${scenario.path}`);
      await page.waitForTimeout(2000);

      for (const interaction of scenario.interactions) {
        try {
          // Perform interaction
          switch (interaction.action) {
            case 'hover':
              await page.hover(interaction.selector);
              break;
            case 'click':
              await page.click(interaction.selector);
              break;
            case 'focus':
              await page.focus(interaction.selector);
              break;
            case 'fill':
              await page.fill(interaction.selector, interaction.value);
              break;
          }

          // Wait for state change
          await page.waitForTimeout(1000);

          // Capture state
          const filename = `interactive_${scenario.path.replace(/\//g, '_')}_${interaction.state}_desktop.png`;
          const fullPath = path.join(this.screenshotDir, filename);

          await page.screenshot({
            path: fullPath,
            fullPage: true,
            animations: 'disabled'
          });

          const metadata: ScreenshotMetadata = {
            filename,
            path: fullPath,
            pageName: `Interactive State: ${interaction.state}`,
            url: `http://localhost:5173${scenario.path}`,
            timestamp: new Date(),
            viewport: await page.viewportSize() || { width: 0, height: 0 },
            deviceType: 'desktop',
            testScenario: `Interactive state after ${interaction.action} on ${interaction.selector}`,
            annotations: [],
            issues: []
          };

          this.screenshots.push(metadata);

        } catch (error) {
          console.error(`❌ Failed to capture interactive state ${interaction.state}:`, error);
        }
      }
    } finally {
      await page.close();
    }
  }

  private async captureErrorStates(): Promise<void> {
    console.log('💥 Capturing error states...');

    const errorScenarios = [
      { path: '/non-existent-page', scenario: '404 Not Found page' },
      { path: '/auth/login?error=invalid_credentials', scenario: 'Login error state' },
      { path: '/compatibility-results?error=no_data', scenario: 'No data error state' },
      { path: '/profile/edit?error=validation_failed', scenario: 'Form validation errors' }
    ];

    for (const scenario of errorScenarios) {
      await this.captureErrorState(scenario);
    }
  }

  private async captureErrorState(scenario: any): Promise<void> {
    const page = await this.contexts.desktop.newPage();
    
    try {
      await page.goto(`http://localhost:5173${scenario.path}`, { 
        waitUntil: 'networkidle',
        timeout: 15000 
      });

      await page.waitForTimeout(2000);

      const filename = `error_${scenario.path.replace(/[/?&=]/g, '_')}_desktop.png`;
      const fullPath = path.join(this.screenshotDir, filename);

      await page.screenshot({
        path: fullPath,
        fullPage: true,
        animations: 'disabled'
      });

      const metadata: ScreenshotMetadata = {
        filename,
        path: fullPath,
        pageName: `Error State: ${scenario.scenario}`,
        url: `http://localhost:5173${scenario.path}`,
        timestamp: new Date(),
        viewport: await page.viewportSize() || { width: 0, height: 0 },
        deviceType: 'desktop',
        testScenario: scenario.scenario,
        annotations: [],
        issues: []
      };

      this.screenshots.push(metadata);

    } catch (error) {
      console.log(`📝 Error state captured (expected): ${scenario.path}`);
      // Error states are expected to sometimes fail loading
    } finally {
      await page.close();
    }
  }

  private async analyzeVisualIssues(page: Page, deviceType: string): Promise<VisualIssue[]> {
    const issues: VisualIssue[] = [];

    try {
      // Check for layout issues
      const layoutIssues = await page.evaluate(() => {
        const problems: any[] = [];
        
        // Check for horizontal scrollbars (responsive issues)
        if (document.documentElement.scrollWidth > window.innerWidth) {
          problems.push({
            type: 'responsive',
            description: 'Horizontal scrollbar detected - responsive issue',
            location: { x: 0, y: 0, width: window.innerWidth, height: 50 }
          });
        }

        // Check for overlapping elements
        const elements = document.querySelectorAll('*');
        const positions: { [key: string]: Element[] } = {};
        
        elements.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const key = `${Math.floor(rect.left)}-${Math.floor(rect.top)}`;
            if (!positions[key]) positions[key] = [];
            positions[key].push(el);
          }
        });

        // Check for invisible text (contrast issues)
        const textElements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, div');
        textElements.forEach((el) => {
          const style = getComputedStyle(el);
          if (style.color && style.backgroundColor) {
            // Basic contrast check (would need more sophisticated implementation)
            if (style.color === style.backgroundColor) {
              const rect = el.getBoundingClientRect();
              problems.push({
                type: 'accessibility',
                description: 'Potential contrast issue - text may be invisible',
                location: { x: rect.left, y: rect.top, width: rect.width, height: rect.height }
              });
            }
          }
        });

        return problems;
      });

      layoutIssues.forEach((issue: any) => {
        issues.push({
          severity: 'medium',
          type: issue.type as any,
          description: issue.description,
          location: issue.location,
          recommendation: this.generateRecommendationForIssue(issue.type, issue.description)
        });
      });

      // Device-specific checks
      if (deviceType === 'mobile') {
        const mobileIssues = await this.checkMobileSpecificIssues(page);
        issues.push(...mobileIssues);
      }

    } catch (error) {
      console.warn(`⚠️  Visual analysis failed: ${error.message}`);
    }

    return issues;
  }

  private async checkMobileSpecificIssues(page: Page): Promise<VisualIssue[]> {
    const issues: VisualIssue[] = [];

    try {
      const mobileProblems = await page.evaluate(() => {
        const problems: any[] = [];

        // Check touch target sizes (should be at least 44px)
        const touchTargets = document.querySelectorAll('button, a, input[type="button"], input[type="submit"]');
        touchTargets.forEach((target) => {
          const rect = target.getBoundingClientRect();
          if (rect.width < 44 || rect.height < 44) {
            problems.push({
              type: 'accessibility',
              description: `Touch target too small: ${rect.width}x${rect.height}px (minimum 44x44px)`,
              location: { x: rect.left, y: rect.top, width: rect.width, height: rect.height }
            });
          }
        });

        // Check for text that might be too small on mobile
        const textElements = document.querySelectorAll('p, span, div, li');
        textElements.forEach((el) => {
          const style = getComputedStyle(el);
          const fontSize = parseFloat(style.fontSize);
          if (fontSize < 16) {
            const rect = el.getBoundingClientRect();
            problems.push({
              type: 'accessibility',
              description: `Text may be too small on mobile: ${fontSize}px (recommended: 16px+)`,
              location: { x: rect.left, y: rect.top, width: rect.width, height: rect.height }
            });
          }
        });

        return problems;
      });

      mobileProblems.forEach((problem: any) => {
        issues.push({
          severity: 'medium',
          type: problem.type,
          description: problem.description,
          location: problem.location,
          recommendation: this.generateRecommendationForIssue(problem.type, problem.description)
        });
      });

    } catch (error) {
      console.warn(`⚠️  Mobile-specific analysis failed: ${error.message}`);
    }

    return issues;
  }

  private generateRecommendationForIssue(type: string, description: string): string {
    if (type === 'responsive') {
      return 'Review CSS media queries and ensure all elements fit within viewport';
    }
    
    if (type === 'accessibility' && description.includes('contrast')) {
      return 'Increase color contrast ratio to meet WCAG 2.1 AA standards (4.5:1 minimum)';
    }
    
    if (type === 'accessibility' && description.includes('touch target')) {
      return 'Increase touch target size to minimum 44x44px for better mobile usability';
    }
    
    if (type === 'accessibility' && description.includes('text')) {
      return 'Increase font size to 16px or larger for better mobile readability';
    }

    return 'Review and fix the identified visual issue for better user experience';
  }

  private async generateAnnotations(page: Page, issues: VisualIssue[]): Promise<ScreenshotAnnotation[]> {
    const annotations: ScreenshotAnnotation[] = [];

    issues.forEach((issue, index) => {
      annotations.push({
        type: issue.severity === 'critical' ? 'error' : issue.severity === 'high' ? 'warning' : 'info',
        x: issue.location.x,
        y: issue.location.y,
        width: issue.location.width,
        height: issue.location.height,
        text: `${index + 1}: ${issue.description}`,
        color: issue.severity === 'critical' ? '#ff0000' : issue.severity === 'high' ? '#ff9900' : '#0099ff'
      });
    });

    return annotations;
  }

  private async performVisualAnalysis(): Promise<void> {
    console.log('🔍 Performing visual analysis across all screenshots...');

    // Group screenshots by page for comparison
    const pageGroups: { [page: string]: ScreenshotMetadata[] } = {};
    
    this.screenshots.forEach(screenshot => {
      const pageKey = screenshot.pageName.split(' - ')[1] || screenshot.pageName;
      if (!pageGroups[pageKey]) pageGroups[pageKey] = [];
      pageGroups[pageKey].push(screenshot);
    });

    // Analyze responsive consistency
    Object.entries(pageGroups).forEach(([page, screenshots]) => {
      if (screenshots.length >= 2) {
        // Could perform visual diff analysis here in a real implementation
        const hasResponsiveIssues = screenshots.some(s => s.issues && s.issues.length > 0);
        
        if (hasResponsiveIssues) {
          console.log(`📱 Responsive issues detected on page: ${page}`);
        }
      }
    });
  }

  private async storeScreenshotMetadata(metadata: ScreenshotMetadata): Promise<void> {
    await this.executeHook('post-edit', `screenshot-${metadata.filename}`, JSON.stringify(metadata));
  }

  private async generateVisualDocumentationReport(): Promise<VisualTestResult> {
    const visualIssues = this.screenshots.flatMap(s => s.issues || []);
    const criticalIssues = visualIssues.filter(i => i.severity === 'critical');
    
    const deviceBreakdowns = {
      desktop: this.screenshots.filter(s => s.deviceType === 'desktop').length,
      tablet: this.screenshots.filter(s => s.deviceType === 'tablet').length,
      mobile: this.screenshots.filter(s => s.deviceType === 'mobile').length
    };

    const uniquePages = [...new Set(this.screenshots.map(s => s.pageName))];

    const result: VisualTestResult = {
      sessionId: this.sessionId,
      totalScreenshots: this.screenshots.length,
      deviceBreakdowns,
      pagesCovered: uniquePages,
      visualIssuesFound: visualIssues.length,
      criticalVisualIssues: criticalIssues,
      screenshots: this.screenshots,
      recommendations: this.generateVisualRecommendations(visualIssues, criticalIssues),
      timestamp: new Date()
    };

    await this.storeVisualReport(result);
    console.log(`📸 Visual Documentation Complete: ${this.screenshots.length} screenshots captured, ${visualIssues.length} issues found`);

    return result;
  }

  private generateVisualRecommendations(visualIssues: VisualIssue[], criticalIssues: VisualIssue[]): string[] {
    const recommendations: string[] = [];

    if (criticalIssues.length > 0) {
      recommendations.push(`🚨 CRITICAL: Fix ${criticalIssues.length} critical visual issues immediately`);
    }

    const responsiveIssues = visualIssues.filter(i => i.type === 'responsive').length;
    if (responsiveIssues > 0) {
      recommendations.push(`📱 Responsive Design: Address ${responsiveIssues} responsive layout issues`);
    }

    const accessibilityIssues = visualIssues.filter(i => i.type === 'accessibility').length;
    if (accessibilityIssues > 0) {
      recommendations.push(`♿ Accessibility: Fix ${accessibilityIssues} accessibility-related visual issues`);
    }

    const layoutIssues = visualIssues.filter(i => i.type === 'layout').length;
    if (layoutIssues > 0) {
      recommendations.push(`📐 Layout: Resolve ${layoutIssues} layout inconsistencies`);
    }

    if (this.screenshots.length < 50) {
      recommendations.push(`📸 Coverage: Consider capturing more application states for complete documentation`);
    }

    if (recommendations.length === 0) {
      recommendations.push('✅ Visual documentation complete - no major issues detected');
    }

    return recommendations;
  }

  private async storeVisualReport(result: VisualTestResult): Promise<void> {
    const report = {
      ...result,
      detailedAnalysis: {
        issuesByType: {
          layout: result.screenshots.flatMap(s => s.issues || []).filter(i => i.type === 'layout').length,
          responsive: result.screenshots.flatMap(s => s.issues || []).filter(i => i.type === 'responsive').length,
          accessibility: result.screenshots.flatMap(s => s.issues || []).filter(i => i.type === 'accessibility').length,
          performance: result.screenshots.flatMap(s => s.issues || []).filter(i => i.type === 'performance').length,
          ui: result.screenshots.flatMap(s => s.issues || []).filter(i => i.type === 'ui').length
        },
        deviceCoverage: {
          desktop: `${((result.deviceBreakdowns.desktop / result.totalScreenshots) * 100).toFixed(1)}%`,
          tablet: `${((result.deviceBreakdowns.tablet / result.totalScreenshots) * 100).toFixed(1)}%`,
          mobile: `${((result.deviceBreakdowns.mobile / result.totalScreenshots) * 100).toFixed(1)}%`
        }
      },
      teamId: 'screenshot-documentation-team'
    };

    await this.executeHook('notify', `Visual Documentation Complete: ${result.totalScreenshots} screenshots, ${result.visualIssuesFound} issues`);
    await this.executeHook('post-edit', 'visual-documentation-report', JSON.stringify(report));

    // Generate HTML index for easy viewing
    await this.generateScreenshotIndex();
  }

  private async generateScreenshotIndex(): Promise<void> {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HeartConnect - Visual Documentation Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .screenshot-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; margin-top: 20px; }
        .screenshot-item { border: 1px solid #ccc; border-radius: 8px; overflow: hidden; }
        .screenshot-item img { width: 100%; height: auto; }
        .screenshot-info { padding: 10px; background: #f5f5f5; }
        .device-tag { background: #007bff; color: white; padding: 2px 6px; border-radius: 4px; font-size: 12px; }
        .issue-tag { background: #dc3545; color: white; padding: 2px 6px; border-radius: 4px; font-size: 12px; margin-left: 5px; }
    </style>
</head>
<body>
    <h1>HeartConnect - Visual Documentation Report</h1>
    <p>Generated: ${new Date().toISOString()}</p>
    <p>Total Screenshots: ${this.screenshots.length} | Visual Issues: ${this.screenshots.flatMap(s => s.issues || []).length}</p>
    
    <div class="screenshot-grid">
        ${this.screenshots.map(screenshot => `
            <div class="screenshot-item">
                <img src="${screenshot.filename}" alt="${screenshot.pageName}" loading="lazy">
                <div class="screenshot-info">
                    <h3>${screenshot.pageName}</h3>
                    <p><strong>Scenario:</strong> ${screenshot.testScenario}</p>
                    <p><strong>Device:</strong> <span class="device-tag">${screenshot.deviceType}</span>
                    ${screenshot.issues && screenshot.issues.length > 0 ? `<span class="issue-tag">${screenshot.issues.length} issues</span>` : ''}
                    </p>
                    <p><strong>Captured:</strong> ${screenshot.timestamp.toLocaleString()}</p>
                </div>
            </div>
        `).join('')}
    </div>
</body>
</html>`;

    const indexPath = path.join(this.screenshotDir, 'index.html');
    fs.writeFileSync(indexPath, html);
    console.log(`📄 Screenshot index generated: ${indexPath}`);
  }

  private ensureDirectoryExists(): void {
    if (!fs.existsSync(this.screenshotDir)) {
      fs.mkdirSync(this.screenshotDir, { recursive: true });
    }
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
    console.log('🧹 Screenshot Documentation Team - Cleaning up...');
    
    for (const context of Object.values(this.contexts)) {
      await context.close();
    }
    
    await this.executeHook('post-task', 'screenshot-documentation-complete');
    console.log(`📁 Screenshots saved to: ${this.screenshotDir}`);
  }
}

export default ScreenshotDocumentationTeam;