import { 
  RegressionAlert,
  CoachNotification,
  NotificationPriority,
  NotificationChannel,
  RegressionSeverity,
  AlertStatus
} from './types';

interface Coach {
  id: string;
  name: string;
  email: string;
  phone?: string;
  specialties: string[];
  availability: {
    isAvailable: boolean;
    workingHours: { start: string; end: string; };
    timeZone: string;
  };
  workload: number;
  responseTime: number;
  successRate: number;
}

interface NotificationTemplate {
  subject: string;
  body: string;
  urgencyIndicators: string[];
  actionItems: string[];
}

export class CoachNotificationSystem {
  private notificationQueue: CoachNotification[];
  private coaches: Map<string, Coach>;
  private templates: Map<string, NotificationTemplate>;
  private escalationTimers: Map<string, NodeJS.Timeout>;

  constructor() {
    this.notificationQueue = [];
    this.coaches = new Map();
    this.templates = new Map();
    this.escalationTimers = new Map();
    
    this.initializeTemplates();
  }

  private initializeTemplates(): void {
    this.templates.set('mild', {
      subject: 'Relationship Monitoring Alert - Attention Needed',
      body: `A mild regression has been detected in one of your assigned couples' relationship metrics. 
             
             Please review the situation and consider scheduling a check-in session within the next 48 hours.`,
      urgencyIndicators: ['Declining trend detected', 'Early intervention recommended'],
      actionItems: [
        'Review couple\'s recent progress',
        'Schedule check-in session',
        'Provide additional resources if needed'
      ]
    });

    this.templates.set('moderate', {
      subject: 'Relationship Alert - Moderate Concern',
      body: `A moderate regression has been detected requiring your attention. 
             
             The couple may be experiencing challenges that need professional guidance.`,
      urgencyIndicators: ['Multiple metrics declining', 'Intervention required'],
      actionItems: [
        'Contact couple within 12 hours',
        'Schedule coaching session',
        'Assess need for additional support',
        'Implement targeted interventions'
      ]
    });

    this.templates.set('severe', {
      subject: 'URGENT: Severe Relationship Regression Detected',
      body: `A severe regression has been detected that requires immediate attention.
             
             This couple needs urgent professional intervention to prevent further deterioration.`,
      urgencyIndicators: ['Severe decline detected', 'High risk of relationship failure', 'Immediate action required'],
      actionItems: [
        'Contact couple within 4 hours',
        'Schedule emergency session',
        'Activate additional support resources',
        'Consider peer support involvement',
        'Implement crisis intervention protocols'
      ]
    });

    this.templates.set('critical', {
      subject: 'CRITICAL ALERT: Emergency Relationship Intervention Required',
      body: `A critical regression has been detected indicating potential relationship crisis.
             
             IMMEDIATE intervention is required. This is a high-priority emergency situation.`,
      urgencyIndicators: ['Critical relationship crisis', 'Emergency intervention required', 'Relationship at severe risk'],
      actionItems: [
        'Contact couple IMMEDIATELY (within 30 minutes)',
        'Schedule emergency intervention session',
        'Activate crisis response team',
        'Consider safety assessment if needed',
        'Implement full support protocol'
      ]
    });
  }

  async sendNotifications(alert: RegressionAlert): Promise<CoachNotification[]> {
    try {
      console.log(`Processing notifications for alert ${alert.id} with severity ${alert.severity}`);

      // Find optimal coach for this alert
      const assignedCoach = await this.findOptimalCoach(alert);
      
      if (!assignedCoach) {
        console.error(`No available coach found for alert ${alert.id}`);
        return [];
      }

      // Update alert with assigned coach
      alert.assignedCoachId = assignedCoach.id;

      // Create notifications for all appropriate channels
      const notifications = await this.createNotifications(alert, assignedCoach);

      // Send notifications
      const sentNotifications = await this.dispatchNotifications(notifications);

      // Set up escalation if needed
      this.setupEscalation(alert, assignedCoach);

      console.log(`Sent ${sentNotifications.length} notifications for alert ${alert.id}`);
      return sentNotifications;
    } catch (error) {
      console.error('Failed to send notifications:', error);
      return [];
    }
  }

  private async findOptimalCoach(alert: RegressionAlert): Promise<Coach | null> {
    const availableCoaches = Array.from(this.coaches.values())
      .filter(coach => coach.availability.isAvailable);

    if (availableCoaches.length === 0) {
      return null;
    }

    // Score coaches based on various factors
    const scoredCoaches = availableCoaches.map(coach => ({
      coach,
      score: this.calculateCoachScore(coach, alert)
    }));

    // Sort by score (highest first)
    scoredCoaches.sort((a, b) => b.score - a.score);

    return scoredCoaches[0].coach;
  }

  private calculateCoachScore(coach: Coach, alert: RegressionAlert): number {
    let score = 0;

    // Base score from success rate
    score += coach.successRate * 40;

    // Workload consideration (lower workload is better)
    score += (100 - coach.workload) * 0.3;

    // Response time (faster is better)
    score += Math.max(0, 50 - coach.responseTime) * 0.2;

    // Specialty matching
    const relevantSpecialties = this.getRelevantSpecialties(alert);
    const specialtyMatches = coach.specialties.filter(spec => 
      relevantSpecialties.includes(spec)
    ).length;
    score += specialtyMatches * 10;

    // Severity urgency multiplier
    const urgencyMultiplier = this.getSeverityUrgencyMultiplier(alert.severity);
    score *= urgencyMultiplier;

    return score;
  }

  private getRelevantSpecialties(alert: RegressionAlert): string[] {
    const specialties: string[] = [];

    alert.riskFactors.forEach(factor => {
      switch (factor.type) {
        case 'communication':
        case 'communication_breakdown':
          specialties.push('communication');
          break;
        case 'intimacy':
        case 'intimacy_withdrawal':
          specialties.push('intimacy');
          break;
        case 'trust':
        case 'trust_erosion':
          specialties.push('trust_building');
          break;
        case 'conflict':
        case 'conflict_escalation':
          specialties.push('conflict_resolution');
          break;
        case 'commitment':
        case 'commitment_doubt':
          specialties.push('commitment_therapy');
          break;
        default:
          specialties.push('general');
      }
    });

    return [...new Set(specialties)];
  }

  private getSeverityUrgencyMultiplier(severity: RegressionSeverity): number {
    const multipliers = {
      [RegressionSeverity.MILD]: 1.0,
      [RegressionSeverity.MODERATE]: 1.2,
      [RegressionSeverity.SEVERE]: 1.5,
      [RegressionSeverity.CRITICAL]: 2.0
    };
    return multipliers[severity] || 1.0;
  }

  private async createNotifications(
    alert: RegressionAlert, 
    coach: Coach
  ): Promise<CoachNotification[]> {
    const notifications: CoachNotification[] = [];
    const template = this.templates.get(alert.severity);
    const priority = this.getPriorityFromSeverity(alert.severity);
    const channels = this.getChannelsForSeverity(alert.severity);

    if (!template) {
      throw new Error(`No template found for severity: ${alert.severity}`);
    }

    for (const channel of channels) {
      const notification: CoachNotification = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        coachId: coach.id,
        alertId: alert.id,
        timestamp: new Date(),
        priority,
        channel,
        message: this.formatNotificationMessage(alert, template, coach, channel),
        actionRequired: priority !== NotificationPriority.LOW,
        responseDeadline: this.calculateResponseDeadline(alert.severity),
        acknowledged: false
      };

      notifications.push(notification);
    }

    return notifications;
  }

  private getPriorityFromSeverity(severity: RegressionSeverity): NotificationPriority {
    const mapping = {
      [RegressionSeverity.MILD]: NotificationPriority.MEDIUM,
      [RegressionSeverity.MODERATE]: NotificationPriority.HIGH,
      [RegressionSeverity.SEVERE]: NotificationPriority.URGENT,
      [RegressionSeverity.CRITICAL]: NotificationPriority.CRITICAL
    };
    return mapping[severity] || NotificationPriority.MEDIUM;
  }

  private getChannelsForSeverity(severity: RegressionSeverity): NotificationChannel[] {
    const channelMap = {
      [RegressionSeverity.MILD]: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
      [RegressionSeverity.MODERATE]: [NotificationChannel.EMAIL, NotificationChannel.IN_APP, NotificationChannel.PUSH],
      [RegressionSeverity.SEVERE]: [NotificationChannel.EMAIL, NotificationChannel.IN_APP, NotificationChannel.PUSH, NotificationChannel.SMS],
      [RegressionSeverity.CRITICAL]: [NotificationChannel.EMAIL, NotificationChannel.IN_APP, NotificationChannel.PUSH, NotificationChannel.SMS, NotificationChannel.PHONE_CALL]
    };
    return channelMap[severity] || [NotificationChannel.EMAIL];
  }

  private formatNotificationMessage(
    alert: RegressionAlert,
    template: NotificationTemplate,
    coach: Coach,
    channel: NotificationChannel
  ): string {
    const baseMessage = `
${template.subject}

Hello ${coach.name},

${template.body}

ALERT DETAILS:
- Couple ID: ${alert.coupleId}
- Severity: ${alert.severity.toUpperCase()}
- Confidence: ${(alert.confidence * 100).toFixed(1)}%
- Detected: ${alert.detectedAt.toLocaleString()}

RISK FACTORS:
${alert.riskFactors.map(factor => `- ${factor.description} (Impact: ${(factor.impact * 100).toFixed(1)}%)`).join('\n')}

RECOMMENDED ACTIONS:
${alert.recommendedActions.map(action => `- ${action}`).join('\n')}

ACTION ITEMS FOR YOU:
${template.actionItems.map(item => `- ${item}`).join('\n')}
`;

    // Customize based on channel
    switch (channel) {
      case NotificationChannel.SMS:
        return this.formatSMSMessage(alert, template, coach);
      case NotificationChannel.PUSH:
        return this.formatPushMessage(alert, template);
      default:
        return baseMessage;
    }
  }

  private formatSMSMessage(
    alert: RegressionAlert,
    template: NotificationTemplate,
    coach: Coach
  ): string {
    return `URGENT: ${alert.severity.toUpperCase()} regression detected for couple ${alert.coupleId}. 
Action required within response time. Check your email for full details. - HeartConnect`;
  }

  private formatPushMessage(
    alert: RegressionAlert,
    template: NotificationTemplate
  ): string {
    return `${alert.severity.toUpperCase()} Alert: Regression detected for couple ${alert.coupleId}. Immediate review required.`;
  }

  private calculateResponseDeadline(severity: RegressionSeverity): Date {
    const responseTimeMs = {
      [RegressionSeverity.MILD]: 48 * 60 * 60 * 1000,    // 48 hours
      [RegressionSeverity.MODERATE]: 12 * 60 * 60 * 1000, // 12 hours
      [RegressionSeverity.SEVERE]: 4 * 60 * 60 * 1000,    // 4 hours
      [RegressionSeverity.CRITICAL]: 30 * 60 * 1000       // 30 minutes
    };

    return new Date(Date.now() + (responseTimeMs[severity] || responseTimeMs[RegressionSeverity.MILD]));
  }

  private async dispatchNotifications(notifications: CoachNotification[]): Promise<CoachNotification[]> {
    const sentNotifications: CoachNotification[] = [];

    for (const notification of notifications) {
      try {
        await this.sendNotificationViaChannel(notification);
        this.notificationQueue.push(notification);
        sentNotifications.push(notification);
        console.log(`Notification sent via ${notification.channel} to coach ${notification.coachId}`);
      } catch (error) {
        console.error(`Failed to send notification via ${notification.channel}:`, error);
      }
    }

    return sentNotifications;
  }

  private async sendNotificationViaChannel(notification: CoachNotification): Promise<void> {
    switch (notification.channel) {
      case NotificationChannel.EMAIL:
        await this.sendEmail(notification);
        break;
      case NotificationChannel.SMS:
        await this.sendSMS(notification);
        break;
      case NotificationChannel.PUSH:
        await this.sendPushNotification(notification);
        break;
      case NotificationChannel.IN_APP:
        await this.createInAppNotification(notification);
        break;
      case NotificationChannel.PHONE_CALL:
        await this.initiatePhoneCall(notification);
        break;
      default:
        throw new Error(`Unsupported notification channel: ${notification.channel}`);
    }
  }

  private async sendEmail(notification: CoachNotification): Promise<void> {
    // Implementation would integrate with email service (SendGrid, AWS SES, etc.)
    console.log(`Sending email notification to coach ${notification.coachId}`);
    // Simulate async operation
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  private async sendSMS(notification: CoachNotification): Promise<void> {
    // Implementation would integrate with SMS service (Twilio, AWS SNS, etc.)
    console.log(`Sending SMS notification to coach ${notification.coachId}`);
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  private async sendPushNotification(notification: CoachNotification): Promise<void> {
    // Implementation would integrate with push service (Firebase, APNs, etc.)
    console.log(`Sending push notification to coach ${notification.coachId}`);
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  private async createInAppNotification(notification: CoachNotification): Promise<void> {
    // Implementation would create in-app notification in database
    console.log(`Creating in-app notification for coach ${notification.coachId}`);
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  private async initiatePhoneCall(notification: CoachNotification): Promise<void> {
    // Implementation would integrate with calling service (Twilio Voice, etc.)
    console.log(`Initiating phone call to coach ${notification.coachId}`);
    await new Promise(resolve => setTimeout(resolve, 200));
  }

  private setupEscalation(alert: RegressionAlert, coach: Coach): void {
    if (alert.severity === RegressionSeverity.MILD) {
      return; // No escalation for mild alerts
    }

    const escalationTimeMs = this.getEscalationTime(alert.severity);
    const timerId = setTimeout(async () => {
      await this.handleEscalation(alert, coach);
    }, escalationTimeMs);

    this.escalationTimers.set(alert.id, timerId);
  }

  private getEscalationTime(severity: RegressionSeverity): number {
    const escalationTimes = {
      [RegressionSeverity.MILD]: 24 * 60 * 60 * 1000,      // 24 hours
      [RegressionSeverity.MODERATE]: 8 * 60 * 60 * 1000,   // 8 hours
      [RegressionSeverity.SEVERE]: 2 * 60 * 60 * 1000,     // 2 hours
      [RegressionSeverity.CRITICAL]: 15 * 60 * 1000        // 15 minutes
    };
    return escalationTimes[severity] || escalationTimes[RegressionSeverity.MODERATE];
  }

  private async handleEscalation(alert: RegressionAlert, coach: Coach): Promise<void> {
    console.log(`Escalating alert ${alert.id} - no response from coach ${coach.id}`);
    
    // Find supervisor or backup coach
    const backupCoach = await this.findBackupCoach(coach, alert);
    
    if (backupCoach) {
      alert.assignedCoachId = backupCoach.id;
      alert.escalationLevel = (alert.escalationLevel || 0) + 1;
      
      // Send notifications to backup coach
      await this.sendNotifications(alert);
    } else {
      // No backup available - notify system administrators
      console.error(`No backup coach available for escalated alert ${alert.id}`);
    }
  }

  private async findBackupCoach(originalCoach: Coach, alert: RegressionAlert): Promise<Coach | null> {
    const availableCoaches = Array.from(this.coaches.values())
      .filter(coach => 
        coach.id !== originalCoach.id && 
        coach.availability.isAvailable &&
        coach.workload < 80 // Not overloaded
      );

    if (availableCoaches.length === 0) {
      return null;
    }

    // Find coach with similar specialties
    const bestMatch = availableCoaches.reduce((best, coach) => {
      const matchCount = coach.specialties.filter(spec => 
        originalCoach.specialties.includes(spec)
      ).length;
      
      if (!best || matchCount > best.matchCount) {
        return { coach, matchCount };
      }
      return best;
    }, null as { coach: Coach; matchCount: number } | null);

    return bestMatch ? bestMatch.coach : availableCoaches[0];
  }

  async acknowledgeNotification(notificationId: string, coachId: string): Promise<boolean> {
    const notification = this.notificationQueue.find(n => 
      n.id === notificationId && n.coachId === coachId
    );

    if (!notification) {
      return false;
    }

    notification.acknowledged = true;
    notification.acknowledgedAt = new Date();

    // Cancel escalation timer if this was the primary notification
    if (this.escalationTimers.has(notification.alertId)) {
      clearTimeout(this.escalationTimers.get(notification.alertId));
      this.escalationTimers.delete(notification.alertId);
    }

    console.log(`Notification ${notificationId} acknowledged by coach ${coachId}`);
    return true;
  }

  // Coach management methods
  addCoach(coach: Coach): void {
    this.coaches.set(coach.id, coach);
  }

  updateCoachAvailability(coachId: string, available: boolean): void {
    const coach = this.coaches.get(coachId);
    if (coach) {
      coach.availability.isAvailable = available;
    }
  }

  getNotificationHistory(coachId?: string, alertId?: string): CoachNotification[] {
    return this.notificationQueue.filter(notification => {
      if (coachId && notification.coachId !== coachId) return false;
      if (alertId && notification.alertId !== alertId) return false;
      return true;
    });
  }
}