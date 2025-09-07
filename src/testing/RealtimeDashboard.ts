/**
 * Real-time Reporting Dashboard
 * Provides live monitoring and reporting for the bug tracking and testing system
 */

import { BugReport, globalBugTracker } from './BugTracker';
import { TestExecutionContext } from './BugReporter';
import { TestSuiteResult, globalTestManagement } from './TestManagementIntegration';
import { globalDeveloperCommunication } from './DeveloperCommunicationSystem';
import { EventEmitter } from 'events';

export interface DashboardMetrics {
  timestamp: Date;
  testing: {
    totalTests: number;
    runningTests: number;
    passedTests: number;
    failedTests: number;
    skippedTests: number;
    averageDuration: number;
    successRate: number;
    currentExecutions: number;
  };
  bugs: {
    totalBugs: number;
    openBugs: number;
    criticalBugs: number;
    highBugs: number;
    resolvedToday: number;
    averageResolutionTime: number;
    bugsByCategory: Record<string, number>;
    newBugsToday: number;
  };
  performance: {
    slowestTests: Array<{
      testName: string;
      duration: number;
      file: string;
    }>;
    failurePatterns: Array<{
      pattern: string;
      count: number;
      trend: 'increasing' | 'decreasing' | 'stable';
    }>;
    systemHealth: 'healthy' | 'warning' | 'critical';
    memoryUsage: number;
    cpuUsage: number;
  };
  communication: {
    activeNotifications: number;
    openTickets: number;
    pendingVerifications: number;
    teamWorkload: Record<string, number>;
  };
}

export interface DashboardAlert {
  id: string;
  type: 'error' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'testing' | 'bugs' | 'performance' | 'communication' | 'system';
  timestamp: Date;
  acknowledged: boolean;
  autoResolve: boolean;
  resolveAfter?: number; // milliseconds
  actions?: Array<{
    label: string;
    action: string;
    data?: any;
  }>;
}

export interface DashboardConfig {
  refreshInterval: number; // milliseconds
  alertThresholds: {
    failureRate: number; // percentage
    slowTestDuration: number; // milliseconds
    criticalBugCount: number;
    memoryUsage: number; // percentage
    responseTime: number; // milliseconds
  };
  notifications: {
    enabled: boolean;
    channels: ('websocket' | 'email' | 'slack' | 'webhook')[];
    criticalOnly: boolean;
  };
  retentionPeriod: number; // days
}

export interface WebSocketMessage {
  type: 'metrics' | 'alert' | 'event' | 'status';
  timestamp: Date;
  data: any;
}

export class RealtimeDashboard extends EventEmitter {
  private metrics: DashboardMetrics[] = [];
  private alerts: Map<string, DashboardAlert> = new Map();
  private config: DashboardConfig;
  private isRunning: boolean = false;
  private refreshTimer?: NodeJS.Timeout;
  private connectedClients: Set<any> = new Set(); // WebSocket clients
  private alertRules: Map<string, (metrics: DashboardMetrics) => DashboardAlert[]> = new Map();

  constructor(config?: Partial<DashboardConfig>) {
    super();
    
    this.config = {
      refreshInterval: 5000, // 5 seconds
      alertThresholds: {
        failureRate: 20, // 20%
        slowTestDuration: 10000, // 10 seconds
        criticalBugCount: 5,
        memoryUsage: 90, // 90%
        responseTime: 5000 // 5 seconds
      },
      notifications: {
        enabled: true,
        channels: ['websocket'],
        criticalOnly: false
      },
      retentionPeriod: 7 // 7 days
      ,
      ...config
    };

    this.initializeAlertRules();
    this.setupEventHandlers();
  }

  /**
   * Initialize alert rules for automated monitoring
   */
  private initializeAlertRules() {
    // Test failure rate alert
    this.alertRules.set('test_failure_rate', (metrics) => {
      const alerts: DashboardAlert[] = [];
      
      if (metrics.testing.successRate < (100 - this.config.alertThresholds.failureRate)) {
        alerts.push({
          id: `alert_failure_rate_${Date.now()}`,
          type: 'error',
          title: 'High Test Failure Rate',
          message: `Test success rate (${metrics.testing.successRate.toFixed(1)}%) is below threshold (${100 - this.config.alertThresholds.failureRate}%)`,
          severity: metrics.testing.successRate < 50 ? 'critical' : 'high',
          category: 'testing',
          timestamp: new Date(),
          acknowledged: false,
          autoResolve: true,
          resolveAfter: 300000, // 5 minutes
          actions: [
            { label: 'View Failed Tests', action: 'navigate', data: { route: '/tests/failed' } },
            { label: 'Pause Execution', action: 'pause_tests' }
          ]
        });
      }
      
      return alerts;
    });

    // Critical bugs alert
    this.alertRules.set('critical_bugs', (metrics) => {
      const alerts: DashboardAlert[] = [];
      
      if (metrics.bugs.criticalBugs >= this.config.alertThresholds.criticalBugCount) {
        alerts.push({
          id: `alert_critical_bugs_${Date.now()}`,
          type: 'error',
          title: 'Multiple Critical Bugs Detected',
          message: `${metrics.bugs.criticalBugs} critical bugs require immediate attention`,
          severity: 'critical',
          category: 'bugs',
          timestamp: new Date(),
          acknowledged: false,
          autoResolve: false,
          actions: [
            { label: 'View Critical Bugs', action: 'navigate', data: { route: '/bugs?severity=critical' } },
            { label: 'Notify Team Lead', action: 'notify_lead' }
          ]
        });
      }
      
      return alerts;
    });

    // Performance degradation alert
    this.alertRules.set('performance', (metrics) => {
      const alerts: DashboardAlert[] = [];
      
      const slowTests = metrics.performance.slowestTests.filter(
        test => test.duration > this.config.alertThresholds.slowTestDuration
      );
      
      if (slowTests.length > 0) {
        alerts.push({
          id: `alert_slow_tests_${Date.now()}`,
          type: 'warning',
          title: 'Slow Test Execution Detected',
          message: `${slowTests.length} tests are running slower than ${this.config.alertThresholds.slowTestDuration}ms`,
          severity: 'medium',
          category: 'performance',
          timestamp: new Date(),
          acknowledged: false,
          autoResolve: true,
          resolveAfter: 600000, // 10 minutes
          actions: [
            { label: 'View Slow Tests', action: 'navigate', data: { route: '/performance/slow' } },
            { label: 'Optimize Tests', action: 'suggest_optimization' }
          ]
        });
      }
      
      return alerts;
    });

    // System health alert
    this.alertRules.set('system_health', (metrics) => {
      const alerts: DashboardAlert[] = [];
      
      if (metrics.performance.systemHealth === 'critical') {
        alerts.push({
          id: `alert_system_health_${Date.now()}`,
          type: 'error',
          title: 'System Health Critical',
          message: `System health is critical. Memory: ${metrics.performance.memoryUsage}%, CPU: ${metrics.performance.cpuUsage}%`,
          severity: 'critical',
          category: 'system',
          timestamp: new Date(),
          acknowledged: false,
          autoResolve: false,
          actions: [
            { label: 'View System Metrics', action: 'navigate', data: { route: '/system/health' } },
            { label: 'Scale Resources', action: 'scale_system' }
          ]
        });
      } else if (metrics.performance.systemHealth === 'warning') {
        alerts.push({
          id: `alert_system_warning_${Date.now()}`,
          type: 'warning',
          title: 'System Health Warning',
          message: `System health shows warning signs. Monitor resource usage closely.`,
          severity: 'medium',
          category: 'system',
          timestamp: new Date(),
          acknowledged: false,
          autoResolve: true,
          resolveAfter: 300000 // 5 minutes
        });
      }
      
      return alerts;
    });

    console.log(`✅ Initialized ${this.alertRules.size} alert rules`);
  }

  /**
   * Setup event handlers for real-time updates
   */
  private setupEventHandlers() {
    // Bug tracker events
    globalBugTracker.on('bugCreated', this.onBugCreated.bind(this));
    globalBugTracker.on('bugUpdated', this.onBugUpdated.bind(this));
    globalBugTracker.on('bugResolved', this.onBugResolved.bind(this));

    // Test management events
    globalTestManagement.on('testStarted', this.onTestStarted.bind(this));
    globalTestManagement.on('testCompleted', this.onTestCompleted.bind(this));

    // Developer communication events
    globalDeveloperCommunication.on('notificationSent', this.onNotificationSent.bind(this));
    globalDeveloperCommunication.on('ticketCreated', this.onTicketCreated.bind(this));

    console.log('✅ Dashboard event handlers set up');
  }

  /**
   * Start real-time dashboard monitoring
   */
  start(): void {
    if (this.isRunning) {
      console.warn('Dashboard is already running');
      return;
    }

    this.isRunning = true;
    this.refreshTimer = setInterval(() => {
      this.collectAndBroadcastMetrics();
    }, this.config.refreshInterval);

    // Initial metrics collection
    this.collectAndBroadcastMetrics();

    console.log(`✅ Real-time dashboard started (refresh interval: ${this.config.refreshInterval}ms)`);
    this.emit('started');
  }

  /**
   * Stop dashboard monitoring
   */
  stop(): void {
    if (!this.isRunning) {
      return;
    }

    this.isRunning = false;
    
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = undefined;
    }

    console.log('⏹️ Real-time dashboard stopped');
    this.emit('stopped');
  }

  /**
   * Collect current metrics from all systems
   */
  async collectMetrics(): Promise<DashboardMetrics> {
    const timestamp = new Date();
    
    // Collect bug metrics
    const bugStats = globalBugTracker.getStatistics();
    const failurePatterns = globalBugTracker.getFailurePatterns();
    
    // Collect test management metrics
    const testStats = globalTestManagement.getStatistics();
    
    // Collect communication metrics
    const commStats = globalDeveloperCommunication.getStatistics();

    // Get system metrics
    const systemMetrics = this.getSystemMetrics();

    const metrics: DashboardMetrics = {
      timestamp,
      testing: {
        totalTests: testStats.totalTests || 0,
        runningTests: 0, // Would come from active test tracking
        passedTests: 0, // Would come from recent executions
        failedTests: 0, // Would come from recent executions
        skippedTests: 0, // Would come from recent executions
        averageDuration: 0, // Would calculate from recent executions
        successRate: testStats.averageSuccessRate * 100 || 0,
        currentExecutions: 0 // Would come from active executions
      },
      bugs: {
        totalBugs: bugStats.total,
        openBugs: bugStats.open,
        criticalBugs: bugStats.bySewerity.critical,
        highBugs: bugStats.bySewerity.high,
        resolvedToday: 0, // Would calculate from today's resolutions
        averageResolutionTime: 0, // Would calculate from historical data
        bugsByCategory: bugStats.byCategory,
        newBugsToday: bugStats.recentActivity.last24Hours
      },
      performance: {
        slowestTests: failurePatterns.slice(0, 5).map(pattern => ({
          testName: pattern.affectedTests[0] || 'Unknown',
          duration: 5000, // Placeholder
          file: 'unknown'
        })),
        failurePatterns: failurePatterns.slice(0, 10).map(pattern => ({
          pattern: pattern.pattern,
          count: pattern.count,
          trend: this.calculatePatternTrend(pattern)
        })),
        systemHealth: systemMetrics.health,
        memoryUsage: systemMetrics.memory,
        cpuUsage: systemMetrics.cpu
      },
      communication: {
        activeNotifications: commStats.notifications.pending,
        openTickets: commStats.tickets.open,
        pendingVerifications: commStats.verifications.pending,
        teamWorkload: {
          'frontend-team': commStats.tickets.byPriority.P1 + commStats.tickets.byPriority.P2,
          'backend-team': commStats.tickets.byPriority.P2 + commStats.tickets.byPriority.P3,
          'security-team': commStats.tickets.byPriority.P1,
          'performance-team': commStats.tickets.byPriority.P3
        }
      }
    };

    return metrics;
  }

  /**
   * Collect and broadcast metrics to all connected clients
   */
  private async collectAndBroadcastMetrics(): Promise<void> {
    try {
      const metrics = await this.collectMetrics();
      
      // Store metrics (keep only last 24 hours)
      this.metrics.push(metrics);
      this.cleanupOldMetrics();

      // Check for alerts
      const newAlerts = this.checkAlerts(metrics);
      newAlerts.forEach(alert => this.addAlert(alert));

      // Broadcast to connected clients
      this.broadcast({
        type: 'metrics',
        timestamp: new Date(),
        data: metrics
      });

      this.emit('metricsUpdated', metrics);
    } catch (error) {
      console.error('Error collecting dashboard metrics:', error);
      this.createSystemAlert('Error collecting metrics', error);
    }
  }

  /**
   * Check for alerts based on current metrics
   */
  private checkAlerts(metrics: DashboardMetrics): DashboardAlert[] {
    const alerts: DashboardAlert[] = [];
    
    for (const [ruleName, rule] of this.alertRules) {
      try {
        const ruleAlerts = rule(metrics);
        alerts.push(...ruleAlerts);
      } catch (error) {
        console.error(`Error executing alert rule ${ruleName}:`, error);
      }
    }

    return alerts;
  }

  /**
   * Add alert to the system
   */
  private addAlert(alert: DashboardAlert): void {
    // Check for duplicate alerts
    const existingAlert = Array.from(this.alerts.values()).find(a => 
      a.title === alert.title && 
      a.category === alert.category && 
      !a.acknowledged &&
      (Date.now() - a.timestamp.getTime()) < 300000 // 5 minutes
    );

    if (existingAlert) {
      return; // Skip duplicate alert
    }

    this.alerts.set(alert.id, alert);

    // Auto-resolve if configured
    if (alert.autoResolve && alert.resolveAfter) {
      setTimeout(() => {
        this.resolveAlert(alert.id);
      }, alert.resolveAfter);
    }

    // Broadcast alert
    this.broadcast({
      type: 'alert',
      timestamp: new Date(),
      data: alert
    });

    // Send notifications if enabled
    if (this.config.notifications.enabled) {
      this.sendAlertNotification(alert);
    }

    this.emit('alertCreated', alert);
    console.log(`🚨 Alert created: ${alert.title} (${alert.severity})`);
  }

  /**
   * Acknowledge an alert
   */
  acknowledgeAlert(alertId: string): boolean {
    const alert = this.alerts.get(alertId);
    if (!alert) {
      return false;
    }

    alert.acknowledged = true;
    this.alerts.set(alertId, alert);

    this.broadcast({
      type: 'event',
      timestamp: new Date(),
      data: { type: 'alert_acknowledged', alertId, alert }
    });

    this.emit('alertAcknowledged', alert);
    return true;
  }

  /**
   * Resolve an alert
   */
  resolveAlert(alertId: string): boolean {
    const alert = this.alerts.get(alertId);
    if (!alert) {
      return false;
    }

    this.alerts.delete(alertId);

    this.broadcast({
      type: 'event',
      timestamp: new Date(),
      data: { type: 'alert_resolved', alertId, alert }
    });

    this.emit('alertResolved', alert);
    return true;
  }

  /**
   * Get system metrics
   */
  private getSystemMetrics(): { health: 'healthy' | 'warning' | 'critical'; memory: number; cpu: number } {
    const memoryUsage = process.memoryUsage();
    const totalMemory = memoryUsage.heapUsed + memoryUsage.external;
    const memoryPercent = (totalMemory / (1024 * 1024 * 1024)) * 100; // Convert to GB percentage

    // Simulate CPU usage (in a real implementation, you'd use actual CPU monitoring)
    const cpuPercent = Math.random() * 100;

    let health: 'healthy' | 'warning' | 'critical' = 'healthy';
    
    if (memoryPercent > this.config.alertThresholds.memoryUsage || cpuPercent > 90) {
      health = 'critical';
    } else if (memoryPercent > 70 || cpuPercent > 70) {
      health = 'warning';
    }

    return {
      health,
      memory: memoryPercent,
      cpu: cpuPercent
    };
  }

  /**
   * Calculate trend for failure patterns
   */
  private calculatePatternTrend(pattern: any): 'increasing' | 'decreasing' | 'stable' {
    // In a real implementation, this would analyze historical data
    // For now, we simulate trends
    const random = Math.random();
    if (random < 0.3) return 'increasing';
    if (random < 0.6) return 'decreasing';
    return 'stable';
  }

  /**
   * Clean up old metrics data
   */
  private cleanupOldMetrics(): void {
    const cutoffTime = new Date();
    cutoffTime.setHours(cutoffTime.getHours() - 24); // Keep last 24 hours

    this.metrics = this.metrics.filter(metric => metric.timestamp > cutoffTime);
  }

  /**
   * Create system alert for internal errors
   */
  private createSystemAlert(title: string, error: any): void {
    const alert: DashboardAlert = {
      id: `system_alert_${Date.now()}`,
      type: 'error',
      title,
      message: `System error: ${error?.message || 'Unknown error'}`,
      severity: 'high',
      category: 'system',
      timestamp: new Date(),
      acknowledged: false,
      autoResolve: true,
      resolveAfter: 300000 // 5 minutes
    };

    this.addAlert(alert);
  }

  /**
   * Send alert notification through configured channels
   */
  private async sendAlertNotification(alert: DashboardAlert): Promise<void> {
    if (this.config.notifications.criticalOnly && alert.severity !== 'critical') {
      return;
    }

    for (const channel of this.config.notifications.channels) {
      try {
        switch (channel) {
          case 'email':
            await this.sendEmailAlert(alert);
            break;
          case 'slack':
            await this.sendSlackAlert(alert);
            break;
          case 'webhook':
            await this.sendWebhookAlert(alert);
            break;
          case 'websocket':
            // Already handled in broadcast
            break;
        }
      } catch (error) {
        console.error(`Failed to send alert via ${channel}:`, error);
      }
    }
  }

  /**
   * Send email alert (placeholder)
   */
  private async sendEmailAlert(alert: DashboardAlert): Promise<void> {
    console.log(`📧 EMAIL ALERT: ${alert.title} - ${alert.message}`);
  }

  /**
   * Send Slack alert (placeholder)
   */
  private async sendSlackAlert(alert: DashboardAlert): Promise<void> {
    console.log(`💬 SLACK ALERT: ${alert.title} - ${alert.message}`);
  }

  /**
   * Send webhook alert (placeholder)
   */
  private async sendWebhookAlert(alert: DashboardAlert): Promise<void> {
    console.log(`🔗 WEBHOOK ALERT: ${alert.title} - ${alert.message}`);
  }

  /**
   * Broadcast message to all connected WebSocket clients
   */
  private broadcast(message: WebSocketMessage): void {
    const messageStr = JSON.stringify(message);
    
    for (const client of this.connectedClients) {
      try {
        if (client.readyState === 1) { // WebSocket.OPEN
          client.send(messageStr);
        }
      } catch (error) {
        console.error('Error broadcasting to client:', error);
        this.connectedClients.delete(client);
      }
    }

    // Also emit as event for other listeners
    this.emit('broadcast', message);
  }

  /**
   * Add WebSocket client
   */
  addClient(client: any): void {
    this.connectedClients.add(client);
    
    // Send current metrics to new client
    if (this.metrics.length > 0) {
      const latestMetrics = this.metrics[this.metrics.length - 1];
      client.send(JSON.stringify({
        type: 'metrics',
        timestamp: new Date(),
        data: latestMetrics
      }));
    }

    // Send active alerts
    const activeAlerts = Array.from(this.alerts.values()).filter(a => !a.acknowledged);
    if (activeAlerts.length > 0) {
      client.send(JSON.stringify({
        type: 'alert',
        timestamp: new Date(),
        data: activeAlerts
      }));
    }

    console.log(`📱 New dashboard client connected (${this.connectedClients.size} total)`);
  }

  /**
   * Remove WebSocket client
   */
  removeClient(client: any): void {
    this.connectedClients.delete(client);
    console.log(`📱 Dashboard client disconnected (${this.connectedClients.size} total)`);
  }

  /**
   * Get current dashboard status
   */
  getStatus(): {
    isRunning: boolean;
    connectedClients: number;
    metricsCount: number;
    activeAlerts: number;
    lastUpdate: Date | null;
    uptime: number;
  } {
    return {
      isRunning: this.isRunning,
      connectedClients: this.connectedClients.size,
      metricsCount: this.metrics.length,
      activeAlerts: Array.from(this.alerts.values()).filter(a => !a.acknowledged).length,
      lastUpdate: this.metrics.length > 0 ? this.metrics[this.metrics.length - 1].timestamp : null,
      uptime: this.isRunning ? Date.now() - (this.metrics[0]?.timestamp.getTime() || Date.now()) : 0
    };
  }

  /**
   * Get historical metrics
   */
  getHistoricalMetrics(hours: number = 24): DashboardMetrics[] {
    const cutoffTime = new Date();
    cutoffTime.setHours(cutoffTime.getHours() - hours);

    return this.metrics.filter(metric => metric.timestamp > cutoffTime);
  }

  /**
   * Get active alerts
   */
  getActiveAlerts(): DashboardAlert[] {
    return Array.from(this.alerts.values()).filter(alert => !alert.acknowledged);
  }

  /**
   * Get all alerts (including resolved)
   */
  getAllAlerts(): DashboardAlert[] {
    return Array.from(this.alerts.values());
  }

  /**
   * Generate dashboard report
   */
  generateReport(period: 'hourly' | 'daily' | 'weekly' = 'daily'): {
    period: string;
    startTime: Date;
    endTime: Date;
    summary: {
      totalTests: number;
      successRate: number;
      totalBugs: number;
      bugsResolved: number;
      criticalAlerts: number;
      systemUptime: number;
    };
    trends: {
      testSuccessRate: number[];
      bugCreationRate: number[];
      performanceMetrics: number[];
    };
    recommendations: string[];
  } {
    const endTime = new Date();
    const startTime = new Date();
    
    switch (period) {
      case 'hourly':
        startTime.setHours(startTime.getHours() - 1);
        break;
      case 'daily':
        startTime.setDate(startTime.getDate() - 1);
        break;
      case 'weekly':
        startTime.setDate(startTime.getDate() - 7);
        break;
    }

    const periodMetrics = this.metrics.filter(m => 
      m.timestamp >= startTime && m.timestamp <= endTime
    );

    const summary = this.calculateSummary(periodMetrics);
    const trends = this.calculateTrends(periodMetrics);
    const recommendations = this.generateRecommendations(summary, trends);

    return {
      period,
      startTime,
      endTime,
      summary,
      trends,
      recommendations
    };
  }

  /**
   * Calculate summary statistics
   */
  private calculateSummary(metrics: DashboardMetrics[]) {
    if (metrics.length === 0) {
      return {
        totalTests: 0,
        successRate: 0,
        totalBugs: 0,
        bugsResolved: 0,
        criticalAlerts: 0,
        systemUptime: 0
      };
    }

    const latest = metrics[metrics.length - 1];
    const criticalAlerts = Array.from(this.alerts.values())
      .filter(a => a.severity === 'critical' && 
               a.timestamp >= metrics[0].timestamp &&
               a.timestamp <= latest.timestamp).length;

    return {
      totalTests: latest.testing.totalTests,
      successRate: latest.testing.successRate,
      totalBugs: latest.bugs.totalBugs,
      bugsResolved: latest.bugs.resolvedToday,
      criticalAlerts,
      systemUptime: this.isRunning ? 100 : 0 // Simplified uptime calculation
    };
  }

  /**
   * Calculate trends
   */
  private calculateTrends(metrics: DashboardMetrics[]) {
    return {
      testSuccessRate: metrics.map(m => m.testing.successRate),
      bugCreationRate: metrics.map(m => m.bugs.newBugsToday),
      performanceMetrics: metrics.map(m => m.performance.memoryUsage)
    };
  }

  /**
   * Generate recommendations based on metrics
   */
  private generateRecommendations(summary: any, trends: any): string[] {
    const recommendations: string[] = [];

    if (summary.successRate < 80) {
      recommendations.push('🚨 Test success rate is below 80%. Review and fix failing tests.');
    }

    if (summary.criticalAlerts > 0) {
      recommendations.push('⚠️ Critical alerts detected. Address high-priority issues immediately.');
    }

    if (trends.testSuccessRate.length > 1) {
      const trend = trends.testSuccessRate[trends.testSuccessRate.length - 1] - 
                   trends.testSuccessRate[0];
      if (trend < -5) {
        recommendations.push('📉 Test success rate is declining. Investigate recent changes.');
      }
    }

    if (summary.totalBugs > 0 && summary.bugsResolved === 0) {
      recommendations.push('🐛 No bugs resolved recently. Consider prioritizing bug fixes.');
    }

    if (trends.performanceMetrics.some(m => m > 90)) {
      recommendations.push('🖥️ High system resource usage detected. Consider scaling resources.');
    }

    if (recommendations.length === 0) {
      recommendations.push('✅ System is performing well. Continue monitoring for any changes.');
    }

    return recommendations;
  }

  /**
   * Event handlers
   */
  private onBugCreated(bug: BugReport): void {
    this.broadcast({
      type: 'event',
      timestamp: new Date(),
      data: { type: 'bug_created', bug }
    });
  }

  private onBugUpdated(bug: BugReport): void {
    this.broadcast({
      type: 'event',
      timestamp: new Date(),
      data: { type: 'bug_updated', bug }
    });
  }

  private onBugResolved(bug: BugReport): void {
    this.broadcast({
      type: 'event',
      timestamp: new Date(),
      data: { type: 'bug_resolved', bug }
    });
  }

  private onTestStarted(context: TestExecutionContext): void {
    this.broadcast({
      type: 'event',
      timestamp: new Date(),
      data: { type: 'test_started', context }
    });
  }

  private onTestCompleted(result: any): void {
    this.broadcast({
      type: 'event',
      timestamp: new Date(),
      data: { type: 'test_completed', result }
    });
  }

  private onNotificationSent(notification: any): void {
    this.broadcast({
      type: 'event',
      timestamp: new Date(),
      data: { type: 'notification_sent', notification }
    });
  }

  private onTicketCreated(ticket: any): void {
    this.broadcast({
      type: 'event',
      timestamp: new Date(),
      data: { type: 'ticket_created', ticket }
    });
  }
}

// Global real-time dashboard instance
export const globalRealtimeDashboard = new RealtimeDashboard();