/**
 * Data Consistency Checker for E2E Tests
 * Validates data integrity and consistency across user flows
 */

import { Page } from '@playwright/test';

export interface DataConsistencyRule {
  name: string;
  description: string;
  validator: (data: any) => boolean | Promise<boolean>;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface DataConsistencyViolation {
  rule: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  data: any;
  timestamp: number;
  stepName?: string;
}

export interface DataConsistencyResult {
  testName: string;
  passed: boolean;
  violations: DataConsistencyViolation[];
  checkedRules: number;
  timestamp: number;
}

export class DataConsistencyChecker {
  private page: Page;
  private rules: DataConsistencyRule[] = [];
  private results: DataConsistencyResult[] = [];
  private dataSnapshots: Record<string, any> = {};

  constructor(page: Page) {
    this.page = page;
    this.initializeDefaultRules();
  }

  /**
   * Initialize default data consistency rules
   */
  private initializeDefaultRules() {
    // User profile consistency rules
    this.addRule({
      name: 'user-profile-completeness',
      description: 'User profile data should be complete and consistent',
      severity: 'high',
      validator: (data) => {
        if (!data.userProfile) return true; // Skip if no user profile data
        
        const requiredFields = ['email', 'created_at'];
        return requiredFields.every(field => 
          data.userProfile[field] !== null && 
          data.userProfile[field] !== undefined
        );
      }
    });

    // Assessment data consistency
    this.addRule({
      name: 'assessment-completion-consistency',
      description: 'Assessment completion status should match answered questions',
      severity: 'high',
      validator: (data) => {
        if (!data.assessmentData) return true;
        
        const { totalQuestions, answeredQuestions, completionStatus } = data.assessmentData;
        const expectedCompletion = answeredQuestions >= totalQuestions;
        
        return completionStatus === expectedCompletion;
      }
    });

    // Relationship data consistency
    this.addRule({
      name: 'couple-pairing-consistency',
      description: 'Couple pairing data should be symmetric',
      severity: 'critical',
      validator: (data) => {
        if (!data.coupleData) return true;
        
        const { partnerA, partnerB } = data.coupleData;
        if (!partnerA || !partnerB) return true;
        
        // Check if both partners reference each other
        return partnerA.partnerId === partnerB.id && partnerB.partnerId === partnerA.id;
      }
    });

    // Privacy settings consistency
    this.addRule({
      name: 'privacy-settings-consistency',
      description: 'Privacy settings should be respected across all data access',
      severity: 'critical',
      validator: (data) => {
        if (!data.privacySettings || !data.exposedData) return true;
        
        const { allowDataSharing, allowProfileVisibility } = data.privacySettings;
        const { sharedData, visibleProfile } = data.exposedData;
        
        return (!allowDataSharing || sharedData) && (!allowProfileVisibility || visibleProfile);
      }
    });

    // Spiritual analysis data consistency
    this.addRule({
      name: 'spiritual-analysis-consistency',
      description: 'Spiritual analysis results should match input data',
      severity: 'medium',
      validator: (data) => {
        if (!data.spiritualAnalysis) return true;
        
        const { inputData, results } = data.spiritualAnalysis;
        if (!inputData || !results) return true;
        
        // Check that all input types have corresponding results
        const inputTypes = Object.keys(inputData);
        const resultTypes = Object.keys(results);
        
        return inputTypes.every(type => resultTypes.includes(type));
      }
    });

    // Session data consistency
    this.addRule({
      name: 'session-data-consistency',
      description: 'Session data should remain consistent across page reloads',
      severity: 'medium',
      validator: async (data) => {
        if (!data.sessionBefore || !data.sessionAfter) return true;
        
        const criticalFields = ['userId', 'userRole', 'authStatus'];
        return criticalFields.every(field => 
          data.sessionBefore[field] === data.sessionAfter[field]
        );
      }
    });

    // Notification consistency
    this.addRule({
      name: 'notification-consistency',
      description: 'Notification read status should be consistent across views',
      severity: 'low',
      validator: (data) => {
        if (!data.notifications) return true;
        
        const { listView, badgeCount, individualViews } = data.notifications;
        
        // Count unread notifications in list view
        const unreadInList = listView?.filter(n => !n.read)?.length || 0;
        
        // Badge count should match unread count
        return badgeCount === unreadInList;
      }
    });

    // Data synchronization consistency
    this.addRule({
      name: 'real-time-sync-consistency',
      description: 'Real-time updates should be reflected consistently across all views',
      severity: 'high',
      validator: (data) => {
        if (!data.realtimeSync) return true;
        
        const { beforeUpdate, afterUpdate, expectedChanges } = data.realtimeSync;
        
        // Check that expected changes are reflected
        return expectedChanges.every(change => {
          const beforeValue = this.getNestedValue(beforeUpdate, change.path);
          const afterValue = this.getNestedValue(afterUpdate, change.path);
          return afterValue === change.expectedValue;
        });
      }
    });
  }

  /**
   * Add a custom data consistency rule
   */
  addRule(rule: DataConsistencyRule) {
    this.rules.push(rule);
  }

  /**
   * Validate data consistency for current page state
   */
  async validateDataConsistency(testName: string, customData?: any): Promise<DataConsistencyResult> {
    const timestamp = Date.now();
    const violations: DataConsistencyViolation[] = [];
    
    try {
      // Collect current page data
      const pageData = await this.collectPageData();
      
      // Merge with custom data if provided
      const allData = { ...pageData, ...customData };
      
      // Run all consistency rules
      for (const rule of this.rules) {
        try {
          const isValid = await rule.validator(allData);
          
          if (!isValid) {
            violations.push({
              rule: rule.name,
              description: rule.description,
              severity: rule.severity,
              data: allData,
              timestamp,
              stepName: testName
            });
          }
        } catch (error) {
          console.warn(`Failed to execute rule '${rule.name}':`, error.message);
          violations.push({
            rule: rule.name,
            description: `Rule execution failed: ${error.message}`,
            severity: 'medium',
            data: { error: error.message },
            timestamp,
            stepName: testName
          });
        }
      }
      
      const result: DataConsistencyResult = {
        testName,
        passed: violations.filter(v => v.severity === 'critical' || v.severity === 'high').length === 0,
        violations,
        checkedRules: this.rules.length,
        timestamp
      };
      
      this.results.push(result);
      
      // Log violations
      if (violations.length > 0) {
        console.warn(`Data consistency violations in ${testName}:`, violations);
      }
      
      return result;
      
    } catch (error) {
      console.error(`Failed to validate data consistency for ${testName}:`, error);
      throw error;
    }
  }

  /**
   * Create a data snapshot for comparison
   */
  async createDataSnapshot(snapshotName: string): Promise<void> {
    const data = await this.collectPageData();
    this.dataSnapshots[snapshotName] = {
      timestamp: Date.now(),
      data
    };
  }

  /**
   * Compare current data with a snapshot
   */
  async compareWithSnapshot(snapshotName: string, testName: string): Promise<DataConsistencyResult> {
    const snapshot = this.dataSnapshots[snapshotName];
    if (!snapshot) {
      throw new Error(`Snapshot '${snapshotName}' not found`);
    }
    
    const currentData = await this.collectPageData();
    const violations: DataConsistencyViolation[] = [];
    
    // Compare critical fields
    const criticalPaths = [
      'userProfile.id',
      'userProfile.email',
      'sessionData.userId',
      'assessmentData.id'
    ];
    
    for (const path of criticalPaths) {
      const snapshotValue = this.getNestedValue(snapshot.data, path);
      const currentValue = this.getNestedValue(currentData, path);
      
      if (snapshotValue !== undefined && currentValue !== snapshotValue) {
        violations.push({
          rule: 'data-snapshot-comparison',
          description: `Data field '${path}' changed unexpectedly`,
          severity: 'high',
          data: { 
            path, 
            snapshotValue, 
            currentValue, 
            snapshotTime: snapshot.timestamp 
          },
          timestamp: Date.now(),
          stepName: testName
        });
      }
    }
    
    return {
      testName: `${testName}-snapshot-comparison`,
      passed: violations.length === 0,
      violations,
      checkedRules: criticalPaths.length,
      timestamp: Date.now()
    };
  }

  /**
   * Validate data persistence across page reloads
   */
  async validateDataPersistence(testName: string): Promise<DataConsistencyResult> {
    // Create snapshot before reload
    const beforeReload = await this.collectPageData();
    
    // Reload page
    await this.page.reload({ waitUntil: 'networkidle' });
    
    // Wait for data to load
    await this.page.waitForTimeout(2000);
    
    // Collect data after reload
    const afterReload = await this.collectPageData();
    
    // Validate persistence
    return await this.validateDataConsistency(`${testName}-persistence`, {
      sessionBefore: beforeReload.sessionData,
      sessionAfter: afterReload.sessionData,
      userProfileBefore: beforeReload.userProfile,
      userProfileAfter: afterReload.userProfile
    });
  }

  /**
   * Validate real-time data synchronization
   */
  async validateRealtimeSync(
    testName: string,
    triggerUpdate: () => Promise<void>,
    expectedChanges: Array<{ path: string; expectedValue: any }>
  ): Promise<DataConsistencyResult> {
    // Capture data before update
    const beforeUpdate = await this.collectPageData();
    
    // Trigger the update
    await triggerUpdate();
    
    // Wait for real-time update to propagate
    await this.page.waitForTimeout(2000);
    
    // Capture data after update
    const afterUpdate = await this.collectPageData();
    
    // Validate synchronization
    return await this.validateDataConsistency(`${testName}-realtime-sync`, {
      realtimeSync: {
        beforeUpdate,
        afterUpdate,
        expectedChanges
      }
    });
  }

  /**
   * Collect data from the current page
   */
  private async collectPageData(): Promise<any> {
    return await this.page.evaluate(() => {
      const data: any = {};
      
      // Collect user profile data
      if (window.localStorage.getItem('userProfile')) {
        try {
          data.userProfile = JSON.parse(window.localStorage.getItem('userProfile') || '{}');
        } catch (e) {
          data.userProfile = null;
        }
      }
      
      // Collect session data
      data.sessionData = {
        userId: window.localStorage.getItem('userId'),
        authToken: window.localStorage.getItem('authToken'),
        sessionStartTime: window.localStorage.getItem('sessionStartTime')
      };
      
      // Collect assessment data
      if (window.localStorage.getItem('assessmentData')) {
        try {
          data.assessmentData = JSON.parse(window.localStorage.getItem('assessmentData') || '{}');
        } catch (e) {
          data.assessmentData = null;
        }
      }
      
      // Collect spiritual analysis data
      if (window.localStorage.getItem('spiritualAnalysis')) {
        try {
          data.spiritualAnalysis = JSON.parse(window.localStorage.getItem('spiritualAnalysis') || '{}');
        } catch (e) {
          data.spiritualAnalysis = null;
        }
      }
      
      // Collect couple data
      if (window.localStorage.getItem('coupleData')) {
        try {
          data.coupleData = JSON.parse(window.localStorage.getItem('coupleData') || '{}');
        } catch (e) {
          data.coupleData = null;
        }
      }
      
      // Collect privacy settings
      if (window.localStorage.getItem('privacySettings')) {
        try {
          data.privacySettings = JSON.parse(window.localStorage.getItem('privacySettings') || '{}');
        } catch (e) {
          data.privacySettings = null;
        }
      }
      
      // Collect notifications data
      const notificationElements = Array.from(document.querySelectorAll('[data-notification]'));
      if (notificationElements.length > 0) {
        data.notifications = {
          listView: notificationElements.map(el => ({
            id: el.getAttribute('data-notification-id'),
            read: el.getAttribute('data-notification-read') === 'true'
          })),
          badgeCount: parseInt(document.querySelector('[data-notification-badge]')?.textContent || '0')
        };
      }
      
      // Collect form data
      const forms = Array.from(document.querySelectorAll('form'));
      data.formData = forms.map(form => {
        const formData = new FormData(form);
        const formObject = {};
        for (const [key, value] of formData.entries()) {
          formObject[key] = value;
        }
        return {
          formId: form.id || 'unnamed',
          data: formObject
        };
      });
      
      return data;
    });
  }

  /**
   * Get nested value from object using dot notation path
   */
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : undefined;
    }, obj);
  }

  /**
   * Generate data consistency report
   */
  generateReport(): string {
    const totalTests = this.results.length;
    const passedTests = this.results.filter(r => r.passed).length;
    const failedTests = totalTests - passedTests;
    
    const allViolations = this.results.flatMap(r => r.violations);
    const violationsBySeverity = {
      critical: allViolations.filter(v => v.severity === 'critical').length,
      high: allViolations.filter(v => v.severity === 'high').length,
      medium: allViolations.filter(v => v.severity === 'medium').length,
      low: allViolations.filter(v => v.severity === 'low').length
    };
    
    const report = {
      summary: {
        totalTests,
        passedTests,
        failedTests,
        passRate: totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(2) + '%' : '0%',
        totalRules: this.rules.length
      },
      violations: {
        total: allViolations.length,
        bySeverity: violationsBySeverity
      },
      results: this.results,
      rules: this.rules.map(rule => ({
        name: rule.name,
        description: rule.description,
        severity: rule.severity
      })),
      timestamp: new Date().toISOString()
    };
    
    return JSON.stringify(report, null, 2);
  }

  /**
   * Get all data consistency results
   */
  getResults(): DataConsistencyResult[] {
    return [...this.results];
  }

  /**
   * Clear all snapshots and results
   */
  reset() {
    this.results = [];
    this.dataSnapshots = {};
  }
}

export default DataConsistencyChecker;
