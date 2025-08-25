// Main regression detection and prevention system exports
export * from './types';
export { RegressionDetectionEngine } from './RegressionDetectionEngine';
export { CoachNotificationSystem } from './CoachNotificationSystem';
export { ProactiveSupportSystem } from './ProactiveSupportSystem';
export { RecoveryPlanGenerator } from './RecoveryPlanGenerator';
export { RegressionAnalytics } from './RegressionAnalytics';

// Detector exports
export { BaseDetector } from './detectors/BaseDetector';
export { TrendAnalysisDetector } from './detectors/TrendAnalysisDetector';
export { PatternRecognitionDetector } from './detectors/PatternRecognitionDetector';
export { MLModelDetector } from './detectors/MLModelDetector';

// Main system class that orchestrates all components
import { RegressionDetectionEngine } from './RegressionDetectionEngine';
import { CoachNotificationSystem } from './CoachNotificationSystem';
import { ProactiveSupportSystem } from './ProactiveSupportSystem';
import { RecoveryPlanGenerator } from './RecoveryPlanGenerator';
import { RegressionAnalytics } from './RegressionAnalytics';
import { 
  RegressionMetric, 
  RegressionAlert, 
  RegressionConfig, 
  RecoveryPlan 
} from './types';

export class RegressionPreventionSystem {
  private detectionEngine: RegressionDetectionEngine;
  private notificationSystem: CoachNotificationSystem;
  private supportSystem: ProactiveSupportSystem;
  private planGenerator: RecoveryPlanGenerator;
  private analytics: RegressionAnalytics;
  private isInitialized: boolean;

  constructor(config?: Partial<RegressionConfig>) {
    this.detectionEngine = new RegressionDetectionEngine(config);
    this.notificationSystem = new CoachNotificationSystem();
    this.supportSystem = new ProactiveSupportSystem();
    this.planGenerator = new RecoveryPlanGenerator();
    this.analytics = new RegressionAnalytics();
    this.isInitialized = false;
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.warn('Regression prevention system already initialized');
      return;
    }

    try {
      console.log('Initializing AI-powered regression detection and prevention system...');
      
      // Start monitoring
      await this.detectionEngine.startMonitoring();
      
      // Initialize sample coaches (in real implementation, would load from database)
      this.initializeSampleCoaches();
      
      this.isInitialized = true;
      console.log('Regression prevention system successfully initialized');
    } catch (error) {
      console.error('Failed to initialize regression prevention system:', error);
      throw error;
    }
  }

  async processRegressionCheck(
    coupleId: string,
    metrics: RegressionMetric[],
    historicalData?: any[],
    context?: any
  ): Promise<{
    alert?: RegressionAlert;
    recoveryPlan?: RecoveryPlan;
    supportActivated?: boolean;
    notificationsSent?: number;
  }> {
    if (!this.isInitialized) {
      throw new Error('System not initialized. Call initialize() first.');
    }

    try {
      console.log(`Processing regression check for couple ${coupleId}`);

      // Step 1: Run regression detection
      const alert = await this.detectionEngine.detectRegression(
        coupleId,
        metrics,
        historicalData,
        context
      );

      if (!alert) {
        console.log(`No regression detected for couple ${coupleId}`);
        return { supportActivated: false, notificationsSent: 0 };
      }

      // Record alert for analytics
      this.analytics.recordAlert(alert);
      this.analytics.recordMetrics(coupleId, metrics);

      // Step 2: Send notifications to coaches
      const notifications = await this.notificationSystem.sendNotifications(alert);
      console.log(`Sent ${notifications.length} notifications for alert ${alert.id}`);

      // Step 3: Activate proactive support system
      const supportResult = await this.supportSystem.activateSupport(alert);
      console.log(`Support system activated: ${supportResult.scheduledInterventions.length} interventions scheduled`);

      // Step 4: Generate recovery plan
      const recoveryPlan = await this.planGenerator.generateRecoveryPlan(alert);
      this.analytics.recordRecoveryPlan(recoveryPlan);
      console.log(`Recovery plan generated: ${recoveryPlan.id}`);

      return {
        alert,
        recoveryPlan,
        supportActivated: true,
        notificationsSent: notifications.length
      };
    } catch (error) {
      console.error(`Failed to process regression check for couple ${coupleId}:`, error);
      throw error;
    }
  }

  async generateAnalyticsReport(timeframe?: { start: Date; end: Date }) {
    const defaultTimeframe = {
      start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      end: new Date()
    };

    return await this.analytics.generateAnalyticsReport(timeframe || defaultTimeframe);
  }

  async updateRecoveryPlanProgress(
    planId: string,
    progressMetric: any
  ): Promise<boolean> {
    return await this.planGenerator.updatePlanProgress(planId, progressMetric);
  }

  async acknowledgeAlert(alertId: string, coachId: string): Promise<boolean> {
    // Find the notification and acknowledge it
    const notifications = this.notificationSystem.getNotificationHistory(coachId, alertId);
    
    for (const notification of notifications) {
      if (notification.alertId === alertId) {
        return await this.notificationSystem.acknowledgeNotification(notification.id, coachId);
      }
    }

    return false;
  }

  getSystemStatus(): {
    isRunning: boolean;
    detectorStatus: Array<{ name: string; enabled: boolean; weight: number }>;
    systemMetrics: any;
    config: RegressionConfig;
  } {
    return {
      isRunning: this.isInitialized,
      detectorStatus: this.detectionEngine.getDetectorStatus(),
      systemMetrics: this.analytics.getSystemPerformanceMetrics(),
      config: this.detectionEngine.getConfig()
    };
  }

  updateConfiguration(config: Partial<RegressionConfig>): void {
    this.detectionEngine.updateConfig(config);
    console.log('Regression detection configuration updated');
  }

  async testDetector(detectorName: string, metrics: RegressionMetric[]) {
    return await this.detectionEngine.testDetector(detectorName, metrics);
  }

  async shutdown(): Promise<void> {
    if (!this.isInitialized) {
      return;
    }

    console.log('Shutting down regression prevention system...');
    
    try {
      await this.detectionEngine.stopMonitoring();
      this.isInitialized = false;
      console.log('Regression prevention system shut down successfully');
    } catch (error) {
      console.error('Error during shutdown:', error);
      throw error;
    }
  }

  // Helper methods for system setup
  private initializeSampleCoaches(): void {
    const sampleCoaches = [
      {
        id: 'coach_001',
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@heartconnect.com',
        phone: '+1-555-0101',
        specialties: ['communication', 'conflict_resolution'],
        availability: {
          isAvailable: true,
          workingHours: { start: '09:00', end: '17:00' },
          timeZone: 'America/New_York'
        },
        workload: 60,
        responseTime: 45, // minutes
        successRate: 0.85
      },
      {
        id: 'coach_002',
        name: 'Michael Chen',
        email: 'michael.chen@heartconnect.com',
        phone: '+1-555-0102',
        specialties: ['trust_building', 'intimacy'],
        availability: {
          isAvailable: true,
          workingHours: { start: '10:00', end: '18:00' },
          timeZone: 'America/Los_Angeles'
        },
        workload: 45,
        responseTime: 30, // minutes
        successRate: 0.92
      },
      {
        id: 'coach_003',
        name: 'Dr. Emily Rodriguez',
        email: 'emily.rodriguez@heartconnect.com',
        phone: '+1-555-0103',
        specialties: ['crisis_intervention', 'commitment_therapy'],
        availability: {
          isAvailable: true,
          workingHours: { start: '08:00', end: '20:00' },
          timeZone: 'America/Chicago'
        },
        workload: 70,
        responseTime: 20, // minutes
        successRate: 0.88
      }
    ];

    sampleCoaches.forEach(coach => {
      this.notificationSystem.addCoach(coach);
    });

    console.log(`Initialized ${sampleCoaches.length} sample coaches`);
  }

  // Static factory method for easy instantiation
  static async create(config?: Partial<RegressionConfig>): Promise<RegressionPreventionSystem> {
    const system = new RegressionPreventionSystem(config);
    await system.initialize();
    return system;
  }
}

// Convenience function for creating sample regression metrics (for testing)
export function createSampleRegressionMetrics(coupleId: string, count: number = 10): RegressionMetric[] {
  const metrics: RegressionMetric[] = [];
  const metricTypes = [
    'relationship_satisfaction',
    'communication_quality',
    'intimacy_level',
    'trust_level',
    'conflict_frequency',
    'emotional_connection',
    'future_commitment'
  ];

  const now = Date.now();
  
  for (let i = 0; i < count; i++) {
    const timestamp = new Date(now - (i * 24 * 60 * 60 * 1000)); // Daily metrics
    const metricType = metricTypes[i % metricTypes.length];
    
    // Simulate declining values for testing regression detection
    const baseValue = 8.0 - (i * 0.3); // Declining from 8.0
    const value = Math.max(1.0, baseValue + (Math.random() - 0.5) * 0.5);
    const previousValue = Math.min(10.0, value + 0.2 + Math.random() * 0.3);
    
    metrics.push({
      id: `metric_${coupleId}_${i}`,
      coupleId,
      timestamp,
      metricType,
      value,
      previousValue,
      changePercent: ((value - previousValue) / previousValue) * 100,
      severity: value < 4.0 ? 'severe' as any : value < 6.0 ? 'moderate' as any : 'mild' as any,
      riskFactors: value < 5.0 ? [metricType.replace('_', ' ')] : []
    });
  }

  return metrics.reverse(); // Return in chronological order
}