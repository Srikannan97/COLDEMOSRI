// Coach Alert Management System
// Handles automatic coach notifications, alert prioritization, and intervention workflows

import { supabase } from '../../database';
import type { CoachAlert, EmotionalContext } from './emotional-context-engine';
import { sendSystemNotification } from '../../database';

// =====================================================
// Coach Alert Manager Class
// =====================================================

export interface AlertSettings {
  enabled: boolean;
  escalation_threshold: number;
  crisis_threshold: number;
  response_time_minutes: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  notification_channels: {
    email: boolean;
    sms: boolean;
    in_app: boolean;
    push: boolean;
  };
  auto_response_enabled: boolean;
  business_hours_only: boolean;
}

export interface AlertFilter {
  severity?: ('low' | 'medium' | 'high' | 'critical')[];
  status?: ('pending' | 'acknowledged' | 'resolved')[];
  couple_id?: string;
  date_from?: string;
  date_to?: string;
  alert_type?: string[];
}

export interface AlertStats {
  total_alerts: number;
  critical_alerts: number;
  pending_alerts: number;
  average_response_time: number;
  resolution_rate: number;
  escalation_trends: {
    period: string;
    alert_count: number;
    severity_breakdown: Record<string, number>;
  }[];
}

export class CoachAlertManager {
  private defaultSettings: AlertSettings = {
    enabled: true,
    escalation_threshold: 0.6,
    crisis_threshold: 0.8,
    response_time_minutes: {
      critical: 5,
      high: 30,
      medium: 120,
      low: 480
    },
    notification_channels: {
      email: true,
      sms: false,
      in_app: true,
      push: true
    },
    auto_response_enabled: true,
    business_hours_only: false
  };

  /**
   * Create and process a new coach alert
   */
  async createAlert(emotionalContext: EmotionalContext): Promise<CoachAlert> {
    try {
      // Generate alert from emotional context
      const alert = await this.generateAlertFromContext(emotionalContext);
      
      // Store alert in database
      const storedAlert = await this.storeAlert(alert);
      
      // Send notifications to assigned coaches
      await this.notifyCoaches(storedAlert, emotionalContext);
      
      // Handle auto-response if enabled
      await this.handleAutoResponse(storedAlert, emotionalContext);
      
      return storedAlert;
    } catch (error) {
      console.error('Error creating coach alert:', error);
      throw error;
    }
  }

  /**
   * Get alerts with filtering and pagination
   */
  async getAlerts(
    coachId?: string,
    filter?: AlertFilter,
    limit: number = 50,
    offset: number = 0
  ): Promise<{
    alerts: CoachAlert[];
    total_count: number;
    has_more: boolean;
  }> {
    try {
      let query = supabase
        .from('coach_alerts')
        .select(`
          *,
          couples (
            id,
            pair_code,
            couple_members (
              user_profiles (first_name, last_name)
            )
          )
        `, { count: 'exact' });

      // Filter by coach if specified
      if (coachId) {
        // First get couples assigned to this coach
        const { data: assignments } = await supabase
          .from('coach_assignments')
          .select('couple_id')
          .eq('coach_id', coachId)
          .eq('is_active', true);

        if (assignments?.length) {
          const coupleIds = assignments.map(a => a.couple_id);
          query = query.in('couple_id', coupleIds);
        } else {
          // No couples assigned, return empty result
          return { alerts: [], total_count: 0, has_more: false };
        }
      }

      // Apply filters
      if (filter?.severity?.length) {
        query = query.in('severity', filter.severity);
      }
      
      if (filter?.alert_type?.length) {
        query = query.in('alert_type', filter.alert_type);
      }
      
      if (filter?.couple_id) {
        query = query.eq('couple_id', filter.couple_id);
      }
      
      if (filter?.date_from) {
        query = query.gte('created_at', filter.date_from);
      }
      
      if (filter?.date_to) {
        query = query.lte('created_at', filter.date_to);
      }

      // Apply pagination and ordering
      const { data, error, count } = await query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return {
        alerts: data || [],
        total_count: count || 0,
        has_more: (count || 0) > offset + limit
      };
    } catch (error) {
      console.error('Error getting alerts:', error);
      throw error;
    }
  }

  /**
   * Acknowledge an alert
   */
  async acknowledgeAlert(alertId: string, coachId: string, notes?: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('coach_alerts')
        .update({
          acknowledged_at: new Date().toISOString(),
          acknowledged_by: coachId,
          acknowledgment_notes: notes
        })
        .eq('id', alertId);

      if (error) throw error;

      // Log the acknowledgment
      await this.logAlertAction(alertId, 'acknowledged', coachId, notes);
    } catch (error) {
      console.error('Error acknowledging alert:', error);
      throw error;
    }
  }

  /**
   * Resolve an alert
   */
  async resolveAlert(
    alertId: string, 
    coachId: string, 
    resolution: string,
    outcome: 'resolved' | 'escalated' | 'false_positive'
  ): Promise<void> {
    try {
      const { error } = await supabase
        .from('coach_alerts')
        .update({
          resolved_at: new Date().toISOString(),
          resolved_by: coachId,
          resolution_notes: resolution,
          resolution_outcome: outcome
        })
        .eq('id', alertId);

      if (error) throw error;

      // Log the resolution
      await this.logAlertAction(alertId, 'resolved', coachId, `${outcome}: ${resolution}`);
    } catch (error) {
      console.error('Error resolving alert:', error);
      throw error;
    }
  }

  /**
   * Get alert statistics for dashboard
   */
  async getAlertStats(
    coachId?: string,
    timeframeDays: number = 30
  ): Promise<AlertStats> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - timeframeDays);

      let query = supabase
        .from('coach_alerts')
        .select('*');

      // Filter by coach's couples if specified
      if (coachId) {
        const { data: assignments } = await supabase
          .from('coach_assignments')
          .select('couple_id')
          .eq('coach_id', coachId)
          .eq('is_active', true);

        if (assignments?.length) {
          const coupleIds = assignments.map(a => a.couple_id);
          query = query.in('couple_id', coupleIds);
        }
      }

      const { data: alerts, error } = await query
        .gte('created_at', startDate.toISOString());

      if (error) throw error;

      const totalAlerts = alerts?.length || 0;
      const criticalAlerts = alerts?.filter(a => a.severity === 'critical').length || 0;
      const pendingAlerts = alerts?.filter(a => !a.resolved_at).length || 0;

      // Calculate average response time
      const acknowledgedAlerts = alerts?.filter(a => a.acknowledged_at) || [];
      const avgResponseTime = acknowledgedAlerts.length > 0
        ? acknowledgedAlerts.reduce((acc, alert) => {
            const created = new Date(alert.created_at).getTime();
            const acknowledged = new Date(alert.acknowledged_at!).getTime();
            return acc + (acknowledged - created);
          }, 0) / acknowledgedAlerts.length / (1000 * 60) // Convert to minutes
        : 0;

      const resolutionRate = totalAlerts > 0
        ? (alerts?.filter(a => a.resolved_at).length || 0) / totalAlerts
        : 0;

      // Calculate weekly trends
      const weeklyTrends = this.calculateWeeklyTrends(alerts || [], timeframeDays);

      return {
        total_alerts: totalAlerts,
        critical_alerts: criticalAlerts,
        pending_alerts: pendingAlerts,
        average_response_time: Math.round(avgResponseTime),
        resolution_rate: Math.round(resolutionRate * 100) / 100,
        escalation_trends: weeklyTrends
      };
    } catch (error) {
      console.error('Error getting alert stats:', error);
      throw error;
    }
  }

  /**
   * Get alert settings for a coach or system
   */
  async getAlertSettings(coachId?: string): Promise<AlertSettings> {
    try {
      if (!coachId) {
        return this.defaultSettings;
      }

      const { data, error } = await supabase
        .from('coach_alert_settings')
        .select('*')
        .eq('coach_id', coachId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      return data ? {
        ...this.defaultSettings,
        ...data.settings
      } : this.defaultSettings;
    } catch (error) {
      console.error('Error getting alert settings:', error);
      return this.defaultSettings;
    }
  }

  /**
   * Update alert settings
   */
  async updateAlertSettings(coachId: string, settings: Partial<AlertSettings>): Promise<void> {
    try {
      const currentSettings = await this.getAlertSettings(coachId);
      const updatedSettings = { ...currentSettings, ...settings };

      const { error } = await supabase
        .from('coach_alert_settings')
        .upsert({
          coach_id: coachId,
          settings: updatedSettings,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error updating alert settings:', error);
      throw error;
    }
  }

  /**
   * Get pending alerts count for a coach
   */
  async getPendingAlertsCount(coachId: string): Promise<number> {
    try {
      // Get couples assigned to this coach
      const { data: assignments } = await supabase
        .from('coach_assignments')
        .select('couple_id')
        .eq('coach_id', coachId)
        .eq('is_active', true);

      if (!assignments?.length) return 0;

      const coupleIds = assignments.map(a => a.couple_id);

      const { count, error } = await supabase
        .from('coach_alerts')
        .select('*', { count: 'exact', head: true })
        .in('couple_id', coupleIds)
        .is('resolved_at', null);

      if (error) throw error;
      return count || 0;
    } catch (error) {
      console.error('Error getting pending alerts count:', error);
      return 0;
    }
  }

  // =====================================================
  // Private Helper Methods
  // =====================================================

  private async generateAlertFromContext(context: EmotionalContext): Promise<Omit<CoachAlert, 'id'>> {
    const alertType = this.determineAlertType(context);
    const severity = this.mapInterventionPriorityToSeverity(context.intervention_priority);
    const description = this.generateAlertDescription(context);
    const suggestedActions = this.generateSuggestedActions(context);

    return {
      couple_id: context.couple_id,
      message_id: context.message_id,
      alert_type: alertType,
      severity,
      description,
      suggested_actions: suggestedActions,
      estimated_response_time: this.calculateResponseTime(context.intervention_priority),
      auto_generated_response: context.suggested_coach_response,
      created_at: new Date().toISOString()
    };
  }

  private determineAlertType(context: EmotionalContext): CoachAlert['alert_type'] {
    if (context.crisis_indicators.length > 0) {
      return 'crisis_detected';
    }
    
    if (context.escalation_risk_score > 0.7) {
      return 'escalation_risk';
    }
    
    if (context.relationship_stress_indicators.length > 2) {
      return 'relationship_distress';
    }
    
    return 'pattern_concern';
  }

  private mapInterventionPriorityToSeverity(priority: string): CoachAlert['severity'] {
    const mapping = {
      'none': 'low',
      'low': 'low',
      'medium': 'medium',
      'high': 'high',
      'critical': 'critical'
    };
    return mapping[priority as keyof typeof mapping] || 'medium';
  }

  private generateAlertDescription(context: EmotionalContext): string {
    if (context.crisis_indicators.length > 0) {
      const indicators = context.crisis_indicators.map(ci => ci.type).join(', ');
      return `CRISIS ALERT: ${indicators} detected in conversation`;
    }
    
    if (context.escalation_risk_score > 0.7) {
      const risk = Math.round(context.escalation_risk_score * 100);
      return `High escalation risk (${risk}%) detected with ${context.dominant_emotion} emotional state`;
    }
    
    if (context.relationship_stress_indicators.length > 0) {
      const stress = context.relationship_stress_indicators.join(', ');
      return `Relationship stress indicators: ${stress}`;
    }
    
    return `Communication pattern concern: ${context.communication_pattern}`;
  }

  private generateSuggestedActions(context: EmotionalContext): string[] {
    const actions = [];
    
    if (context.crisis_indicators.length > 0) {
      actions.push('Contact couple immediately via phone');
      actions.push('Assess need for emergency services');
      actions.push('Provide crisis hotline numbers');
      actions.push('Schedule emergency intervention session');
    } else if (context.escalation_risk_score > 0.7) {
      actions.push('Reach out within 30 minutes');
      actions.push('Provide de-escalation guidance');
      actions.push('Suggest cooling-off period');
      actions.push('Monitor conversation closely');
    } else if (context.relationship_stress_indicators.length > 0) {
      actions.push('Schedule check-in call this week');
      actions.push('Review communication patterns');
      actions.push('Suggest relevant exercises or resources');
    }
    
    if (context.cooling_off_recommended) {
      actions.push('Recommend 20-30 minute break before continuing conversation');
    }
    
    return actions.length > 0 ? actions : ['Review and monitor situation'];
  }

  private calculateResponseTime(priority: string): number {
    const responseTimes = {
      'critical': 5,   // 5 minutes
      'high': 30,      // 30 minutes
      'medium': 120,   // 2 hours
      'low': 480,      // 8 hours
      'none': 1440     // 24 hours
    };
    return responseTimes[priority as keyof typeof responseTimes] || 480;
  }

  private async storeAlert(alert: Omit<CoachAlert, 'id'>): Promise<CoachAlert> {
    const { data, error } = await supabase
      .from('coach_alerts')
      .insert({
        ...alert,
        id: this.generateAlertId()
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  private async notifyCoaches(alert: CoachAlert, context: EmotionalContext): Promise<void> {
    try {
      // Get assigned coaches for this couple
      const { data: assignments } = await supabase
        .from('coach_assignments')
        .select(`
          coach_id,
          user_profiles!coach_id (
            email,
            first_name,
            last_name
          )
        `)
        .eq('couple_id', alert.couple_id)
        .eq('is_active', true);

      if (!assignments?.length) return;

      // Send notifications to each coach
      for (const assignment of assignments) {
        const coach = assignment.user_profiles as any;
        if (coach?.email) {
          await this.sendCoachNotification(coach, alert, context);
        }
      }
    } catch (error) {
      console.error('Error notifying coaches:', error);
      // Don't throw - alert creation should still succeed
    }
  }

  private async sendCoachNotification(coach: any, alert: CoachAlert, context: EmotionalContext): Promise<void> {
    const subject = `${alert.severity.toUpperCase()} Alert: ${alert.alert_type}`;
    const urgencyText = alert.severity === 'critical' ? 'IMMEDIATE ACTION REQUIRED' : 
                       alert.severity === 'high' ? 'Urgent Response Needed' : 
                       'Review Required';

    const emailContent = `
      Dear ${coach.first_name},
      
      ${urgencyText}
      
      Alert Details:
      - Type: ${alert.alert_type}
      - Severity: ${alert.severity}
      - Couple ID: ${alert.couple_id}
      - Description: ${alert.description}
      
      Emotional Context:
      - Dominant Emotion: ${context.dominant_emotion}
      - Escalation Risk: ${Math.round(context.escalation_risk_score * 100)}%
      - Communication Pattern: ${context.communication_pattern}
      
      Suggested Actions:
      ${alert.suggested_actions.map(action => `- ${action}`).join('\n')}
      
      ${alert.auto_generated_response ? `Suggested Response: ${alert.auto_generated_response}` : ''}
      
      Please log into your coach dashboard to view full details and take appropriate action.
      
      Response Time Target: ${alert.estimated_response_time} minutes
      
      Best regards,
      HeartConnect AI System
    `;

    // Use the existing system notification function
    try {
      await sendSystemNotification('coach_alert', [coach.email], {
        name: coach.first_name,
        subject,
        content: emailContent,
        alertType: alert.alert_type,
        severity: alert.severity
      });
    } catch (error) {
      console.error('Error sending coach email notification:', error);
    }
  }

  private async handleAutoResponse(alert: CoachAlert, context: EmotionalContext): Promise<void> {
    // Auto-responses would be implemented here for non-critical alerts
    // This would send automated guidance to couples while waiting for coach response
    if (alert.severity === 'critical') {
      return; // No auto-response for critical alerts
    }

    if (context.cooling_off_recommended) {
      // Could send an automated message suggesting a break
      // Implementation would depend on messaging system
    }
  }

  private async logAlertAction(
    alertId: string,
    action: 'acknowledged' | 'resolved' | 'escalated',
    coachId: string,
    notes?: string
  ): Promise<void> {
    try {
      const { error } = await supabase
        .from('alert_action_log')
        .insert({
          alert_id: alertId,
          action,
          coach_id: coachId,
          notes,
          created_at: new Date().toISOString()
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error logging alert action:', error);
    }
  }

  private calculateWeeklyTrends(alerts: any[], timeframeDays: number): AlertStats['escalation_trends'] {
    const weeks = Math.min(Math.ceil(timeframeDays / 7), 8); // Max 8 weeks
    const trends = [];
    
    for (let i = 0; i < weeks; i++) {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - (i + 1) * 7);
      const weekEnd = new Date();
      weekEnd.setDate(weekEnd.getDate() - i * 7);
      
      const weekAlerts = alerts.filter(alert => {
        const alertDate = new Date(alert.created_at);
        return alertDate >= weekStart && alertDate < weekEnd;
      });
      
      const severityBreakdown = weekAlerts.reduce((acc, alert) => {
        acc[alert.severity] = (acc[alert.severity] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      trends.unshift({
        period: `Week of ${weekStart.toLocaleDateString()}`,
        alert_count: weekAlerts.length,
        severity_breakdown: severityBreakdown
      });
    }
    
    return trends;
  }

  private generateAlertId(): string {
    return `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// =====================================================
// Export singleton instance
// =====================================================

export const coachAlertManager = new CoachAlertManager();
export default coachAlertManager;