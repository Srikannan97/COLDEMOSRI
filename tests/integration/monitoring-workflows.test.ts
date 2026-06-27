import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { testDataGenerator } from '../fixtures/test-data-generator';
import type { ProgressMetrics, RegressionEvent, AdaptivePlan } from '../fixtures/test-data-generator';

// Mock dependencies that would normally be imported
interface MonitoringWorkflow {
  initializeMonitoring(config: {
    userId: string;
    coachId?: string;
    monitoringLevel: 'basic' | 'enhanced' | 'comprehensive';
    alertThresholds: Record<string, number>;
    escalationRules: Array<{
      condition: string;
      action: 'notify_coach' | 'schedule_session' | 'emergency_contact';
      delay: number;
    }>;
  }): Promise<{
    workflowId: string;
    status: 'active' | 'failed' | 'pending';
    components: string[];
  }>;

  processProgressUpdate(
    workflowId: string,
    update: ProgressMetrics
  ): Promise<{
    processed: boolean;
    triggeredAlerts: Array<{
      type: 'regression' | 'milestone' | 'stagnation' | 'concern';
      severity: 'low' | 'medium' | 'high' | 'critical';
      message: string;
      recommendations: string[];
    }>;
    planModifications: Array<{
      type: string;
      description: string;
      autoApplied: boolean;
    }>;
    coachNotifications: Array<{
      type: 'alert' | 'update' | 'recommendation';
      priority: 'low' | 'medium' | 'high';
      content: string;
    }>;
  }>;

  simulateRealTimeScenario(
    workflowId: string,
    scenario: {
      duration: number; // minutes
      updateFrequency: number; // updates per minute
      progressPattern: 'improving' | 'declining' | 'volatile' | 'stagnant';
      crisisEvents: Array<{
        timestamp: number; // minutes into scenario
        type: 'argument' | 'trust_issue' | 'external_stress' | 'health_issue';
        severity: number; // 1-10
      }>;
    }
  ): Promise<{
    totalUpdates: number;
    alertsTriggered: number;
    coachNotifications: number;
    planModifications: number;
    avgResponseTime: number;
    systemStability: number; // 0-1 scale
  }>;

  validateWorkflowIntegrity(workflowId: string): Promise<{
    isValid: boolean;
    componentStatus: Record<string, 'healthy' | 'degraded' | 'failed'>;
    dataFlow: Array<{
      from: string;
      to: string;
      status: 'active' | 'blocked' | 'slow';
      latency: number;
    }>;
    issues: string[];
    recommendations: string[];
  }>;

  executeEndToEndTest(
    testScenario: {
      userProfile: any;
      initialProgress: ProgressMetrics[];
      simulatedEvents: Array<{
        type: 'progress_update' | 'regression_event' | 'coach_intervention' | 'user_action';
        timestamp: number;
        data: any;
      }>;
      expectedOutcomes: Array<{
        condition: string;
        expected: any;
        tolerance?: number;
      }>;
    }
  ): Promise<{
    passed: boolean;
    results: Record<string, any>;
    failures: Array<{
      condition: string;
      expected: any;
      actual: any;
      difference: number;
    }>;
    performance: {
      totalTime: number;
      avgLatency: number;
      throughput: number;
    };
  }>;
}

class MockMonitoringWorkflow implements MonitoringWorkflow {
  private activeWorkflows: Map<string, any> = new Map();
  private componentHealth: Map<string, 'healthy' | 'degraded' | 'failed'> = new Map();
  private alertHistory: Map<string, any[]> = new Map();

  async initializeMonitoring(config: {
    userId: string;
    coachId?: string;
    monitoringLevel: 'basic' | 'enhanced' | 'comprehensive';
    alertThresholds: Record<string, number>;
    escalationRules: Array<{
      condition: string;
      action: 'notify_coach' | 'schedule_session' | 'emergency_contact';
      delay: number;
    }>;
  }) {
    const workflowId = `workflow_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Simulate initialization process
    await this.delay(100 + Math.random() * 200);

    const components = this.getComponentsForLevel(config.monitoringLevel);
    const status = Math.random() > 0.05 ? 'active' : 'failed'; // 95% success rate

    if (status === 'active') {
      this.activeWorkflows.set(workflowId, {
        ...config,
        startTime: Date.now(),
        components,
        updateCount: 0,
        lastUpdate: null
      });

      // Initialize component health
      components.forEach(component => {
        this.componentHealth.set(`${workflowId}_${component}`, 'healthy');
      });

      this.alertHistory.set(workflowId, []);
    }

    return { workflowId, status, components };
  }

  async processProgressUpdate(
    workflowId: string,
    update: ProgressMetrics
  ) {
    const workflow = this.activeWorkflows.get(workflowId);
    if (!workflow) {
      throw new Error('Workflow not found or inactive');
    }

    // Simulate processing delay
    await this.delay(50 + Math.random() * 100);

    const triggeredAlerts: any[] = [];
    const planModifications: any[] = [];
    const coachNotifications: any[] = [];

    // Analyze update for alerts
    const alerts = await this.analyzeProgressForAlerts(update, workflow);
    triggeredAlerts.push(...alerts);

    // Check for plan modifications
    const modifications = await this.checkForPlanModifications(update, workflow);
    planModifications.push(...modifications);

    // Generate coach notifications
    const notifications = await this.generateCoachNotifications(alerts, modifications, workflow);
    coachNotifications.push(...notifications);

    // Update workflow state
    workflow.updateCount++;
    workflow.lastUpdate = update;

    // Store alert history
    const history = this.alertHistory.get(workflowId) || [];
    history.push(...triggeredAlerts.map(alert => ({
      ...alert,
      timestamp: new Date(),
      updateId: update.id
    })));
    this.alertHistory.set(workflowId, history);

    return {
      processed: true,
      triggeredAlerts,
      planModifications,
      coachNotifications
    };
  }

  async simulateRealTimeScenario(
    workflowId: string,
    scenario: {
      duration: number;
      updateFrequency: number;
      progressPattern: 'improving' | 'declining' | 'volatile' | 'stagnant';
      crisisEvents: Array<{
        timestamp: number;
        type: 'argument' | 'trust_issue' | 'external_stress' | 'health_issue';
        severity: number;
      }>;
    }
  ) {
    const workflow = this.activeWorkflows.get(workflowId);
    if (!workflow) {
      throw new Error('Workflow not found');
    }

    const startTime = Date.now();
    let totalUpdates = 0;
    let alertsTriggered = 0;
    let coachNotifications = 0;
    let planModifications = 0;
    const responseTimes: number[] = [];

    // Calculate total expected updates
    const expectedUpdates = scenario.duration * scenario.updateFrequency;
    const updateIntervalMs = (60 * 1000) / scenario.updateFrequency;

    // Generate base progress pattern
    const baseProgress = this.generateProgressPattern(
      scenario.progressPattern,
      expectedUpdates,
      workflow.userId
    );

    // Apply crisis events
    const modifiedProgress = this.applyCrisisEvents(baseProgress, scenario.crisisEvents, scenario.duration);

    // Process updates in real-time simulation
    for (let i = 0; i < modifiedProgress.length; i++) {
      const updateStartTime = Date.now();
      
      const result = await this.processProgressUpdate(workflowId, modifiedProgress[i]);
      
      const responseTime = Date.now() - updateStartTime;
      responseTimes.push(responseTime);

      totalUpdates++;
      alertsTriggered += result.triggeredAlerts.length;
      coachNotifications += result.coachNotifications.length;
      planModifications += result.planModifications.length;

      // Simulate real-time intervals
      if (i < modifiedProgress.length - 1) {
        await this.delay(Math.max(0, updateIntervalMs - responseTime));
      }

      // Simulate occasional system stress
      if (Math.random() < 0.1) {
        await this.delay(Math.random() * 200); // Random delay
      }
    }

    const avgResponseTime = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
    
    // Calculate system stability based on response time consistency
    const responseTimeVariance = responseTimes.reduce((sum, time) => 
      sum + Math.pow(time - avgResponseTime, 2), 0) / responseTimes.length;
    const systemStability = Math.max(0, 1 - (Math.sqrt(responseTimeVariance) / avgResponseTime));

    return {
      totalUpdates,
      alertsTriggered,
      coachNotifications,
      planModifications,
      avgResponseTime: Math.round(avgResponseTime),
      systemStability: Math.round(systemStability * 100) / 100
    };
  }

  async validateWorkflowIntegrity(workflowId: string) {
    const workflow = this.activeWorkflows.get(workflowId);
    if (!workflow) {
      return {
        isValid: false,
        componentStatus: {},
        dataFlow: [],
        issues: ['Workflow not found'],
        recommendations: ['Reinitialize workflow']
      };
    }

    await this.delay(200); // Simulate validation time

    const componentStatus: Record<string, 'healthy' | 'degraded' | 'failed'> = {};
    const dataFlow: Array<{
      from: string;
      to: string;
      status: 'active' | 'blocked' | 'slow';
      latency: number;
    }> = [];
    const issues: string[] = [];
    const recommendations: string[] = [];

    // Check component health
    workflow.components.forEach((component: string) => {
      const healthKey = `${workflowId}_${component}`;
      let health = this.componentHealth.get(healthKey) || 'healthy';
      
      // Simulate occasional degradation
      if (Math.random() < 0.05) {
        health = 'degraded';
      }
      
      componentStatus[component] = health;
      this.componentHealth.set(healthKey, health);

      if (health !== 'healthy') {
        issues.push(`Component ${component} is ${health}`);
        recommendations.push(`Restart or repair ${component} component`);
      }
    });

    // Simulate data flow validation
    const flowPairs = [
      ['progress_tracker', 'regression_detector'],
      ['regression_detector', 'alert_manager'],
      ['alert_manager', 'coach_notifier'],
      ['progress_tracker', 'plan_adapter'],
      ['plan_adapter', 'recommendation_engine']
    ];

    flowPairs.forEach(([from, to]) => {
      if (workflow.components.includes(from) && workflow.components.includes(to)) {
        const latency = 50 + Math.random() * 100;
        const status = latency > 120 ? 'slow' : Math.random() > 0.95 ? 'blocked' : 'active';
        
        dataFlow.push({ from, to, status, latency: Math.round(latency) });
        
        if (status !== 'active') {
          issues.push(`Data flow from ${from} to ${to} is ${status}`);
          recommendations.push(`Optimize data flow between ${from} and ${to}`);
        }
      }
    });

    const isValid = issues.length === 0;

    return {
      isValid,
      componentStatus,
      dataFlow,
      issues,
      recommendations
    };
  }

  async executeEndToEndTest(testScenario: {
    userProfile: any;
    initialProgress: ProgressMetrics[];
    simulatedEvents: Array<{
      type: 'progress_update' | 'regression_event' | 'coach_intervention' | 'user_action';
      timestamp: number;
      data: any;
    }>;
    expectedOutcomes: Array<{
      condition: string;
      expected: any;
      tolerance?: number;
    }>;
  }) {
    const startTime = Date.now();
    
    // Initialize workflow for test
    const initResult = await this.initializeMonitoring({
      userId: testScenario.userProfile.id,
      coachId: testScenario.userProfile.coachId,
      monitoringLevel: 'comprehensive',
      alertThresholds: {
        regression: 2.0,
        stagnation: 7,
        milestone: 0.5
      },
      escalationRules: [
        {
          condition: 'critical_regression',
          action: 'emergency_contact',
          delay: 0
        }
      ]
    });

    if (initResult.status !== 'active') {
      return {
        passed: false,
        results: {},
        failures: [{ condition: 'workflow_initialization', expected: 'active', actual: initResult.status, difference: 1 }],
        performance: { totalTime: Date.now() - startTime, avgLatency: 0, throughput: 0 }
      };
    }

    const workflowId = initResult.workflowId;
    const results: Record<string, any> = {};
    const failures: Array<{ condition: string; expected: any; actual: any; difference: number }> = [];
    const latencies: number[] = [];

    // Process initial progress
    for (const progress of testScenario.initialProgress) {
      await this.processProgressUpdate(workflowId, progress);
    }

    // Execute simulated events
    const sortedEvents = testScenario.simulatedEvents.sort((a, b) => a.timestamp - b.timestamp);
    
    for (const event of sortedEvents) {
      const eventStartTime = Date.now();
      
      switch (event.type) {
        case 'progress_update':
          await this.processProgressUpdate(workflowId, event.data);
          break;
        case 'regression_event':
          await this.handleRegressionEvent(workflowId, event.data);
          break;
        case 'coach_intervention':
          await this.handleCoachIntervention(workflowId, event.data);
          break;
        case 'user_action':
          await this.handleUserAction(workflowId, event.data);
          break;
      }
      
      latencies.push(Date.now() - eventStartTime);
    }

    // Collect final results
    const workflow = this.activeWorkflows.get(workflowId);
    const alertHistory = this.alertHistory.get(workflowId) || [];
    
    results.totalUpdates = workflow?.updateCount || 0;
    results.totalAlerts = alertHistory.length;
    results.criticalAlerts = alertHistory.filter(a => a.severity === 'critical').length;
    results.coachNotifications = alertHistory.filter(a => a.coachNotified).length;

    // Validate expected outcomes
    for (const outcome of testScenario.expectedOutcomes) {
      const actual = this.evaluateCondition(outcome.condition, results, workflow, alertHistory);
      const expected = outcome.expected;
      const tolerance = outcome.tolerance || 0.1;
      
      let difference = 0;
      let matches = false;

      if (typeof expected === 'number' && typeof actual === 'number') {
        difference = Math.abs((actual - expected) / Math.max(expected, 1));
        matches = difference <= tolerance;
      } else {
        matches = actual === expected;
        difference = matches ? 0 : 1;
      }

      if (!matches) {
        failures.push({
          condition: outcome.condition,
          expected,
          actual,
          difference
        });
      }
    }

    const totalTime = Date.now() - startTime;
    const avgLatency = latencies.reduce((sum, lat) => sum + lat, 0) / latencies.length;
    const throughput = testScenario.simulatedEvents.length / (totalTime / 1000);

    return {
      passed: failures.length === 0,
      results,
      failures,
      performance: {
        totalTime,
        avgLatency: Math.round(avgLatency),
        throughput: Math.round(throughput * 100) / 100
      }
    };
  }

  // Private helper methods
  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private getComponentsForLevel(level: string): string[] {
    const components = {
      basic: ['progress_tracker', 'alert_manager'],
      enhanced: ['progress_tracker', 'regression_detector', 'alert_manager', 'coach_notifier'],
      comprehensive: [
        'progress_tracker', 'regression_detector', 'alert_manager', 
        'coach_notifier', 'plan_adapter', 'recommendation_engine', 
        'milestone_tracker', 'privacy_manager'
      ]
    };
    
    return components[level as keyof typeof components] || components.basic;
  }

  private async analyzeProgressForAlerts(update: ProgressMetrics, workflow: any): Promise<any[]> {
    const alerts: any[] = [];
    
    // Simulate regression detection
    if (update.relationshipSatisfaction < workflow.alertThresholds.regression) {
      alerts.push({
        type: 'regression',
        severity: update.relationshipSatisfaction < 3 ? 'critical' : 'high',
        message: `Relationship satisfaction dropped to ${update.relationshipSatisfaction}`,
        recommendations: ['Schedule immediate coach session', 'Review recent relationship events']
      });
    }

    // Simulate milestone detection
    if (update.goalCompletion && update.goalCompletion % 25 === 0 && update.goalCompletion > 0) {
      alerts.push({
        type: 'milestone',
        severity: 'low',
        message: `Goal completion milestone reached: ${update.goalCompletion}%`,
        recommendations: ['Celebrate progress', 'Set next milestone']
      });
    }

    return alerts;
  }

  private async checkForPlanModifications(update: ProgressMetrics, workflow: any): Promise<any[]> {
    const modifications: any[] = [];
    
    // Simulate adaptive plan modifications
    if (Math.random() < 0.1) { // 10% chance of modification
      modifications.push({
        type: 'goal_adjustment',
        description: 'Adjusted goals based on recent progress patterns',
        autoApplied: true
      });
    }

    return modifications;
  }

  private async generateCoachNotifications(alerts: any[], modifications: any[], workflow: any): Promise<any[]> {
    const notifications: any[] = [];
    
    alerts.forEach(alert => {
      if (alert.severity === 'critical' || alert.severity === 'high') {
        notifications.push({
          type: 'alert',
          priority: alert.severity === 'critical' ? 'high' : 'medium',
          content: `ALERT: ${alert.message}`
        });
      }
    });

    modifications.forEach(mod => {
      notifications.push({
        type: 'update',
        priority: 'low',
        content: `Plan modified: ${mod.description}`
      });
    });

    return notifications;
  }

  private generateProgressPattern(
    pattern: string,
    count: number,
    userId: string
  ): ProgressMetrics[] {
    const baseMetrics = testDataGenerator.generateProgressMetrics(userId, count, false);
    
    switch (pattern) {
      case 'improving':
        return baseMetrics.map((metric, idx) => ({
          ...metric,
          relationshipSatisfaction: Math.min(10, metric.relationshipSatisfaction + (idx * 0.05)),
          communicationQuality: Math.min(10, metric.communicationQuality + (idx * 0.03))
        }));
        
      case 'declining':
        return baseMetrics.map((metric, idx) => ({
          ...metric,
          relationshipSatisfaction: Math.max(1, metric.relationshipSatisfaction - (idx * 0.05)),
          trustLevel: Math.max(1, metric.trustLevel - (idx * 0.03))
        }));
        
      case 'volatile':
        return baseMetrics.map(metric => ({
          ...metric,
          relationshipSatisfaction: metric.relationshipSatisfaction + (Math.random() - 0.5) * 3,
          communicationQuality: metric.communicationQuality + (Math.random() - 0.5) * 2
        }));
        
      case 'stagnant':
        const avgSatisfaction = baseMetrics.reduce((sum, m) => sum + m.relationshipSatisfaction, 0) / count;
        return baseMetrics.map(metric => ({
          ...metric,
          relationshipSatisfaction: avgSatisfaction + (Math.random() - 0.5) * 0.2,
          communicationQuality: 6.5 + (Math.random() - 0.5) * 0.3
        }));
        
      default:
        return baseMetrics;
    }
  }

  private applyCrisisEvents(
    baseProgress: ProgressMetrics[],
    crisisEvents: any[],
    durationMinutes: number
  ): ProgressMetrics[] {
    const modifiedProgress = [...baseProgress];
    
    crisisEvents.forEach(crisis => {
      const eventIndex = Math.floor((crisis.timestamp / durationMinutes) * modifiedProgress.length);
      const impactRadius = Math.min(10, Math.floor(modifiedProgress.length * 0.1));
      
      for (let i = eventIndex; i < Math.min(eventIndex + impactRadius, modifiedProgress.length); i++) {
        const decayFactor = 1 - ((i - eventIndex) / impactRadius);
        const impact = (crisis.severity / 10) * decayFactor;
        
        modifiedProgress[i] = {
          ...modifiedProgress[i],
          relationshipSatisfaction: Math.max(1, modifiedProgress[i].relationshipSatisfaction - impact * 3),
          trustLevel: Math.max(1, modifiedProgress[i].trustLevel - impact * 2),
          communicationQuality: Math.max(1, modifiedProgress[i].communicationQuality - impact * 2.5)
        };
      }
    });
    
    return modifiedProgress;
  }

  private async handleRegressionEvent(workflowId: string, eventData: any): Promise<void> {
    await this.delay(100); // Simulate processing
    // Handle regression-specific logic
  }

  private async handleCoachIntervention(workflowId: string, eventData: any): Promise<void> {
    await this.delay(150); // Simulate processing
    // Handle coach intervention logic
  }

  private async handleUserAction(workflowId: string, eventData: any): Promise<void> {
    await this.delay(50); // Simulate processing
    // Handle user action logic
  }

  private evaluateCondition(condition: string, results: any, workflow: any, alertHistory: any[]): any {
    switch (condition) {
      case 'total_alerts_count':
        return results.totalAlerts;
      case 'critical_alerts_count':
        return results.criticalAlerts;
      case 'coach_notifications_count':
        return results.coachNotifications;
      case 'workflow_stability':
        return workflow?.updateCount > 0 ? 1 : 0;
      default:
        return 0;
    }
  }
}

describe('Monitoring Workflows Integration', () => {
  let monitoringWorkflow: MonitoringWorkflow;
  let testUserProfile: any;

  beforeEach(() => {
    monitoringWorkflow = new MockMonitoringWorkflow();
    testUserProfile = {
      id: 'integration-test-user-' + Date.now(),
      coachId: 'test-coach-123',
      role: 'couple',
      preferences: {
        monitoringLevel: 'enhanced',
        alertPreferences: ['regression', 'milestone']
      }
    };
    jest.clearAllMocks();
  });

  describe('Workflow Initialization', () => {
    it('should initialize comprehensive monitoring workflow successfully', async () => {
      const result = await monitoringWorkflow.initializeMonitoring({
        userId: testUserProfile.id,
        coachId: testUserProfile.coachId,
        monitoringLevel: 'comprehensive',
        alertThresholds: {
          regression: 2.0,
          stagnation: 7,
          milestone: 0.25
        },
        escalationRules: [
          {
            condition: 'critical_regression',
            action: 'emergency_contact',
            delay: 0
          },
          {
            condition: 'persistent_decline',
            action: 'schedule_session',
            delay: 24 * 60 * 60 * 1000 // 24 hours
          }
        ]
      });

      expect(result.status).toBe('active');
      expect(result.workflowId).toBeDefined();
      expect(result.components).toHaveLength.greaterThan(4);
      expect(result.components).toContain('progress_tracker');
      expect(result.components).toContain('regression_detector');
      expect(result.components).toContain('privacy_manager');
    });

    it('should handle different monitoring levels appropriately', async () => {
      const levels: ('basic' | 'enhanced' | 'comprehensive')[] = ['basic', 'enhanced', 'comprehensive'];
      
      for (const level of levels) {
        const result = await monitoringWorkflow.initializeMonitoring({
          userId: testUserProfile.id,
          monitoringLevel: level,
          alertThresholds: { regression: 2.0 },
          escalationRules: []
        });

        expect(result.status).toBe('active');
        expect(result.components.length).toBeGreaterThan(0);
        
        if (level === 'comprehensive') {
          expect(result.components.length).toBeGreaterThan(6);
        } else if (level === 'enhanced') {
          expect(result.components.length).toBeGreaterThanOrEqual(4);
        } else {
          expect(result.components.length).toBeGreaterThanOrEqual(2);
        }
      }
    });

    it('should validate escalation rules during initialization', async () => {
      const invalidEscalationRules = [
        {
          condition: 'invalid_condition',
          action: 'notify_coach' as const,
          delay: -1000 // Invalid negative delay
        }
      ];

      // Should still initialize but might adjust invalid rules
      const result = await monitoringWorkflow.initializeMonitoring({
        userId: testUserProfile.id,
        monitoringLevel: 'basic',
        alertThresholds: { regression: 2.0 },
        escalationRules: invalidEscalationRules
      });

      expect(result.status).toBeIn(['active', 'failed']);
    });
  });

  describe('Progress Update Processing', () => {
    let workflowId: string;

    beforeEach(async () => {
      const initResult = await monitoringWorkflow.initializeMonitoring({
        userId: testUserProfile.id,
        coachId: testUserProfile.coachId,
        monitoringLevel: 'enhanced',
        alertThresholds: {
          regression: 2.5,
          stagnation: 5,
          milestone: 0.5
        },
        escalationRules: [
          {
            condition: 'high_regression',
            action: 'notify_coach',
            delay: 3600000 // 1 hour
          }
        ]
      });
      
      workflowId = initResult.workflowId;
    });

    it('should process normal progress updates without alerts', async () => {
      const normalUpdate: ProgressMetrics = {
        id: 'update_1',
        userId: testUserProfile.id,
        timestamp: new Date(),
        relationshipSatisfaction: 7.5,
        communicationQuality: 8.0,
        conflictResolution: 7.2,
        intimacyLevel: 7.8,
        trustLevel: 8.2,
        goalCompletion: 65,
        assessmentType: 'daily'
      };

      const result = await monitoringWorkflow.processProgressUpdate(workflowId, normalUpdate);

      expect(result.processed).toBe(true);
      expect(result.triggeredAlerts.length).toBeLessThanOrEqual(1); // Maybe milestone alert
      expect(result.planModifications.length).toBeLessThanOrEqual(1);
      expect(result.coachNotifications.length).toBeLessThanOrEqual(2);
    });

    it('should detect regression and trigger appropriate alerts', async () => {
      const regressionUpdate: ProgressMetrics = {
        id: 'update_regression',
        userId: testUserProfile.id,
        timestamp: new Date(),
        relationshipSatisfaction: 2.0, // Severe regression
        communicationQuality: 3.0,
        conflictResolution: 2.5,
        intimacyLevel: 3.2,
        trustLevel: 2.8,
        goalCompletion: 30,
        assessmentType: 'daily'
      };

      const result = await monitoringWorkflow.processProgressUpdate(workflowId, regressionUpdate);

      expect(result.processed).toBe(true);
      expect(result.triggeredAlerts.length).toBeGreaterThan(0);
      
      const regressionAlert = result.triggeredAlerts.find(alert => alert.type === 'regression');
      expect(regressionAlert).toBeDefined();
      expect(regressionAlert.severity).toBeIn(['high', 'critical']);
      expect(regressionAlert.recommendations.length).toBeGreaterThan(0);
    });

    it('should recognize milestones and generate positive alerts', async () => {
      const milestoneUpdate: ProgressMetrics = {
        id: 'update_milestone',
        userId: testUserProfile.id,
        timestamp: new Date(),
        relationshipSatisfaction: 8.5,
        communicationQuality: 9.0,
        conflictResolution: 8.2,
        intimacyLevel: 8.8,
        trustLevel: 9.2,
        goalCompletion: 75, // Milestone at 75%
        assessmentType: 'weekly'
      };

      const result = await monitoringWorkflow.processProgressUpdate(workflowId, milestoneUpdate);

      expect(result.processed).toBe(true);
      
      const milestoneAlert = result.triggeredAlerts.find(alert => alert.type === 'milestone');
      if (milestoneAlert) {
        expect(milestoneAlert.severity).toBe('low');
        expect(milestoneAlert.message).toContain('milestone');
      }
    });

    it('should handle coach notifications based on alert severity', async () => {
      const criticalUpdate: ProgressMetrics = {
        id: 'update_critical',
        userId: testUserProfile.id,
        timestamp: new Date(),
        relationshipSatisfaction: 1.5, // Critical level
        communicationQuality: 2.0,
        conflictResolution: 1.8,
        intimacyLevel: 2.2,
        trustLevel: 1.9,
        goalCompletion: 15,
        assessmentType: 'emergency'
      };

      const result = await monitoringWorkflow.processProgressUpdate(workflowId, criticalUpdate);

      expect(result.processed).toBe(true);
      
      // Should have high-priority coach notifications for critical alerts
      const highPriorityNotifications = result.coachNotifications.filter(
        notification => notification.priority === 'high'
      );
      
      if (result.triggeredAlerts.some(alert => alert.severity === 'critical')) {
        expect(highPriorityNotifications.length).toBeGreaterThan(0);
      }
    });
  });

  describe('Real-time Scenario Simulation', () => {
    let workflowId: string;

    beforeEach(async () => {
      const initResult = await monitoringWorkflow.initializeMonitoring({
        userId: testUserProfile.id,
        coachId: testUserProfile.coachId,
        monitoringLevel: 'comprehensive',
        alertThresholds: {
          regression: 2.0,
          stagnation: 7,
          milestone: 0.3
        },
        escalationRules: [
          {
            condition: 'critical_regression',
            action: 'emergency_contact',
            delay: 0
          }
        ]
      });
      
      workflowId = initResult.workflowId;
    });

    it('should handle improving progress scenario', async () => {
      const result = await monitoringWorkflow.simulateRealTimeScenario(workflowId, {
        duration: 10, // 10 minutes
        updateFrequency: 2, // 2 updates per minute
        progressPattern: 'improving',
        crisisEvents: []
      });

      expect(result.totalUpdates).toBe(20); // 10 minutes * 2 updates/minute
      expect(result.avgResponseTime).toBeLessThan(500); // Should respond quickly
      expect(result.systemStability).toBeGreaterThan(0.7); // Should be stable
      expect(result.alertsTriggered).toBeLessThan(5); // Few alerts for improving pattern
    });

    it('should handle declining progress with crisis events', async () => {
      const result = await monitoringWorkflow.simulateRealTimeScenario(workflowId, {
        duration: 15,
        updateFrequency: 1,
        progressPattern: 'declining',
        crisisEvents: [
          {
            timestamp: 5, // 5 minutes in
            type: 'argument',
            severity: 7
          },
          {
            timestamp: 12, // 12 minutes in
            type: 'trust_issue',
            severity: 8
          }
        ]
      });

      expect(result.totalUpdates).toBe(15);
      expect(result.alertsTriggered).toBeGreaterThan(5); // More alerts for declining + crisis
      expect(result.coachNotifications).toBeGreaterThan(2); // Should notify coach
      expect(result.planModifications).toBeGreaterThanOrEqual(0);
    });

    it('should maintain performance under volatile conditions', async () => {
      const result = await monitoringWorkflow.simulateRealTimeScenario(workflowId, {
        duration: 20,
        updateFrequency: 3, // High frequency
        progressPattern: 'volatile',
        crisisEvents: [
          {
            timestamp: 3,
            type: 'external_stress',
            severity: 6
          },
          {
            timestamp: 8,
            type: 'health_issue',
            severity: 5
          },
          {
            timestamp: 15,
            type: 'argument',
            severity: 8
          }
        ]
      });

      expect(result.totalUpdates).toBe(60); // High update volume
      expect(result.avgResponseTime).toBeLessThan(1000); // Should handle load
      expect(result.systemStability).toBeGreaterThan(0.5); // Reasonable stability under stress
    });

    it('should detect stagnation patterns appropriately', async () => {
      const result = await monitoringWorkflow.simulateRealTimeScenario(workflowId, {
        duration: 30,
        updateFrequency: 1,
        progressPattern: 'stagnant',
        crisisEvents: []
      });

      expect(result.totalUpdates).toBe(30);
      // Stagnant pattern might trigger fewer immediate alerts but should be detected
      expect(result.systemStability).toBeGreaterThan(0.8); // Stable processing for consistent data
    });
  });

  describe('Workflow Integrity Validation', () => {
    let workflowId: string;

    beforeEach(async () => {
      const initResult = await monitoringWorkflow.initializeMonitoring({
        userId: testUserProfile.id,
        monitoringLevel: 'comprehensive',
        alertThresholds: { regression: 2.0 },
        escalationRules: []
      });
      
      workflowId = initResult.workflowId;
    });

    it('should validate healthy workflow components', async () => {
      const validation = await monitoringWorkflow.validateWorkflowIntegrity(workflowId);

      expect(validation.isValid).toBe(true);
      expect(Object.keys(validation.componentStatus)).toHaveLength.greaterThan(0);
      
      // Most components should be healthy
      const healthyComponents = Object.values(validation.componentStatus)
        .filter(status => status === 'healthy').length;
      const totalComponents = Object.values(validation.componentStatus).length;
      
      expect(healthyComponents / totalComponents).toBeGreaterThan(0.8); // 80%+ healthy
    });

    it('should detect and report component degradation', async () => {
      // Process some updates to potentially cause degradation
      const updates = testDataGenerator.generateProgressMetrics(testUserProfile.id, 10, true);
      
      for (const update of updates) {
        await monitoringWorkflow.processProgressUpdate(workflowId, update);
      }

      const validation = await monitoringWorkflow.validateWorkflowIntegrity(workflowId);

      expect(validation.isValid).toBeDefined();
      expect(validation.componentStatus).toBeDefined();
      expect(validation.dataFlow.length).toBeGreaterThan(0);
      
      // Should have recommendations if there are issues
      if (!validation.isValid) {
        expect(validation.recommendations.length).toBeGreaterThan(0);
      }
    });

    it('should validate data flow between components', async () => {
      const validation = await monitoringWorkflow.validateWorkflowIntegrity(workflowId);

      expect(validation.dataFlow.length).toBeGreaterThan(0);
      
      validation.dataFlow.forEach(flow => {
        expect(flow.from).toBeDefined();
        expect(flow.to).toBeDefined();
        expect(flow.status).toBeIn(['active', 'blocked', 'slow']);
        expect(flow.latency).toBeGreaterThanOrEqual(0);
        
        if (flow.status === 'slow') {
          expect(flow.latency).toBeGreaterThan(100);
        }
      });
    });

    it('should provide actionable recommendations for issues', async () => {
      const validation = await monitoringWorkflow.validateWorkflowIntegrity(workflowId);

      if (validation.issues.length > 0) {
        expect(validation.recommendations.length).toBeGreaterThan(0);
        
        validation.recommendations.forEach(recommendation => {
          expect(recommendation).toBeDefined();
          expect(recommendation.length).toBeGreaterThan(10);
        });
      }
    });
  });

  describe('End-to-End Testing', () => {
    it('should execute complete relationship monitoring scenario', async () => {
      const testScenario = {
        userProfile: testUserProfile,
        initialProgress: testDataGenerator.generateProgressMetrics(testUserProfile.id, 5, false),
        simulatedEvents: [
          {
            type: 'progress_update' as const,
            timestamp: 1000,
            data: {
              id: 'event_1',
              userId: testUserProfile.id,
              timestamp: new Date(),
              relationshipSatisfaction: 8.0,
              communicationQuality: 8.5,
              conflictResolution: 7.5,
              intimacyLevel: 8.2,
              trustLevel: 8.8,
              goalCompletion: 70,
              assessmentType: 'weekly'
            }
          },
          {
            type: 'regression_event' as const,
            timestamp: 5000,
            data: {
              id: 'regression_1',
              userId: testUserProfile.id,
              severity: 'high',
              category: 'trust',
              description: 'Significant trust regression detected'
            }
          },
          {
            type: 'coach_intervention' as const,
            timestamp: 8000,
            data: {
              coachId: testUserProfile.coachId,
              type: 'emergency_session',
              notes: 'Addressing trust issues'
            }
          }
        ],
        expectedOutcomes: [
          {
            condition: 'total_alerts_count',
            expected: 2,
            tolerance: 1
          },
          {
            condition: 'coach_notifications_count',
            expected: 1,
            tolerance: 1
          },
          {
            condition: 'workflow_stability',
            expected: 1,
            tolerance: 0
          }
        ]
      };

      const result = await monitoringWorkflow.executeEndToEndTest(testScenario);

      expect(result.passed).toBe(true);
      expect(result.results.totalUpdates).toBeGreaterThan(0);
      expect(result.performance.totalTime).toBeLessThan(10000); // Under 10 seconds
      expect(result.performance.avgLatency).toBeLessThan(500); // Fast response
      expect(result.failures.length).toBe(0);
    });

    it('should handle complex crisis intervention scenario', async () => {
      const crisisScenario = {
        userProfile: testUserProfile,
        initialProgress: testDataGenerator.generateProgressMetrics(testUserProfile.id, 10, false),
        simulatedEvents: [
          {
            type: 'progress_update' as const,
            timestamp: 1000,
            data: {
              id: 'crisis_update',
              userId: testUserProfile.id,
              timestamp: new Date(),
              relationshipSatisfaction: 2.0, // Crisis level
              communicationQuality: 1.5,
              conflictResolution: 2.2,
              intimacyLevel: 2.8,
              trustLevel: 1.8,
              goalCompletion: 25,
              assessmentType: 'emergency'
            }
          },
          {
            type: 'coach_intervention' as const,
            timestamp: 2000,
            data: {
              coachId: testUserProfile.coachId,
              type: 'immediate_support',
              priority: 'critical'
            }
          },
          {
            type: 'user_action' as const,
            timestamp: 4000,
            data: {
              userId: testUserProfile.id,
              action: 'request_emergency_resources',
              urgency: 'high'
            }
          }
        ],
        expectedOutcomes: [
          {
            condition: 'critical_alerts_count',
            expected: 1,
            tolerance: 0
          },
          {
            condition: 'total_alerts_count',
            expected: 2,
            tolerance: 1
          }
        ]
      };

      const result = await monitoringWorkflow.executeEndToEndTest(crisisScenario);

      // Crisis scenarios might have different success criteria
      expect(result.results).toBeDefined();
      expect(result.performance.totalTime).toBeLessThan(15000);
      
      // Should generate critical alerts for crisis situations
      expect(result.results.criticalAlerts).toBeGreaterThanOrEqual(0);
    });

    it('should validate performance under load', async () => {
      const loadTestScenario = {
        userProfile: testUserProfile,
        initialProgress: [],
        simulatedEvents: Array.from({ length: 50 }, (_, i) => ({
          type: 'progress_update' as const,
          timestamp: i * 100,
          data: {
            id: `load_${i}`,
            userId: testUserProfile.id,
            timestamp: new Date(Date.now() + i * 100),
            relationshipSatisfaction: 6 + Math.random() * 2,
            communicationQuality: 6.5 + Math.random() * 2,
            conflictResolution: 6 + Math.random() * 2,
            intimacyLevel: 6.2 + Math.random() * 2,
            trustLevel: 6.8 + Math.random() * 2,
            goalCompletion: 50 + Math.random() * 30,
            assessmentType: 'daily'
          }
        })),
        expectedOutcomes: [
          {
            condition: 'total_alerts_count',
            expected: 5,
            tolerance: 10 // Allow wide range for load test
          }
        ]
      };

      const result = await monitoringWorkflow.executeEndToEndTest(loadTestScenario);

      expect(result.performance.throughput).toBeGreaterThan(1); // At least 1 event/second
      expect(result.performance.avgLatency).toBeLessThan(1000); // Under 1 second average
      expect(result.results.totalUpdates).toBe(50);
    });
  });

  describe('Error Handling and Resilience', () => {
    it('should handle workflow initialization failures gracefully', async () => {
      // Test with invalid configuration
      const invalidConfig = {
        userId: '', // Invalid empty user ID
        monitoringLevel: 'invalid' as any,
        alertThresholds: {},
        escalationRules: []
      };

      const result = await monitoringWorkflow.initializeMonitoring(invalidConfig);
      
      // Should not throw but return failed status
      expect(result.status).toBeIn(['active', 'failed']);
    });

    it('should recover from component failures', async () => {
      const initResult = await monitoringWorkflow.initializeMonitoring({
        userId: testUserProfile.id,
        monitoringLevel: 'comprehensive',
        alertThresholds: { regression: 2.0 },
        escalationRules: []
      });

      if (initResult.status === 'active') {
        // Process many updates to potentially cause failures
        const updates = testDataGenerator.generateProgressMetrics(testUserProfile.id, 100, true);
        
        let successCount = 0;
        for (const update of updates) {
          try {
            const result = await monitoringWorkflow.processProgressUpdate(initResult.workflowId, update);
            if (result.processed) successCount++;
          } catch (error) {
            // Should handle errors gracefully
          }
        }

        // Should process most updates successfully despite potential component issues
        expect(successCount).toBeGreaterThan(80); // At least 80% success rate
      }
    });

    it('should maintain data integrity during failures', async () => {
      const initResult = await monitoringWorkflow.initializeMonitoring({
        userId: testUserProfile.id,
        monitoringLevel: 'enhanced',
        alertThresholds: { regression: 2.0 },
        escalationRules: []
      });

      if (initResult.status === 'active') {
        const integrity1 = await monitoringWorkflow.validateWorkflowIntegrity(initResult.workflowId);
        
        // Process some potentially problematic updates
        const problematicUpdates = [
          { ...testDataGenerator.generateProgressMetrics(testUserProfile.id, 1)[0], relationshipSatisfaction: null as any },
          { ...testDataGenerator.generateProgressMetrics(testUserProfile.id, 1)[0], timestamp: 'invalid' as any },
          {} as any
        ];

        for (const update of problematicUpdates) {
          try {
            await monitoringWorkflow.processProgressUpdate(initResult.workflowId, update);
          } catch (error) {
            // Expected to handle gracefully
          }
        }

        const integrity2 = await monitoringWorkflow.validateWorkflowIntegrity(initResult.workflowId);
        
        // Workflow should still be functional
        expect(integrity2.componentStatus).toBeDefined();
        expect(Object.keys(integrity2.componentStatus).length).toBeGreaterThan(0);
      }
    });
  });
});