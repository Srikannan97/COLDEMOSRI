import { EventEmitter } from 'events';
import { VideoSession, Participant } from '../types';
import { supabase } from '../../../lib/database';

export class SessionScheduler extends EventEmitter {
  private sessions: Map<string, VideoSession> = new Map();
  private reminders: Map<string, NodeJS.Timeout> = new Map();

  async scheduleSession(sessionData: Partial<VideoSession>): Promise<VideoSession> {
    try {
      const session: VideoSession = {
        id: this.generateSessionId(),
        type: sessionData.type || 'individual',
        status: 'scheduled',
        participants: sessionData.participants || [],
        coach: sessionData.coach,
        scheduledAt: sessionData.scheduledAt || new Date(),
        duration: sessionData.duration || 60,
        recordingConsent: sessionData.recordingConsent || {
          recording: false,
          analysis: false,
          sharing: false,
          consentedBy: [],
          consentedAt: new Date()
        },
        metadata: {
          title: sessionData.metadata?.title || 'Therapy Session',
          description: sessionData.metadata?.description,
          agenda: sessionData.metadata?.agenda || [],
          goals: sessionData.metadata?.goals || [],
          tags: sessionData.metadata?.tags || [],
          environment: 'production',
          quality: {
            resolution: '1920x1080',
            fps: 30,
            bitrate: 2500000,
            codec: 'h264'
          }
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Save to database
      const { data, error } = await supabase
        .from('video_sessions')
        .insert({
          id: session.id,
          type: session.type,
          status: session.status,
          participants: session.participants,
          coach_id: session.coach?.id,
          scheduled_at: session.scheduledAt.toISOString(),
          duration: session.duration,
          recording_consent: session.recordingConsent,
          metadata: session.metadata,
          created_at: session.createdAt.toISOString(),
          updated_at: session.updatedAt.toISOString()
        });

      if (error) {
        throw new Error(`Failed to save session: ${error.message}`);
      }

      // Store in memory
      this.sessions.set(session.id, session);

      // Set up reminders
      this.scheduleReminders(session);

      // Notify participants
      await this.notifyParticipants(session, 'scheduled');

      this.emit('sessionScheduled', session);
      return session;
    } catch (error) {
      console.error('Failed to schedule session:', error);
      this.emit('schedulingError', error);
      throw error;
    }
  }

  async updateSession(sessionId: string, updates: Partial<VideoSession>): Promise<VideoSession> {
    try {
      const existingSession = this.sessions.get(sessionId);
      if (!existingSession) {
        throw new Error(`Session ${sessionId} not found`);
      }

      const updatedSession: VideoSession = {
        ...existingSession,
        ...updates,
        updatedAt: new Date()
      };

      // Update in database
      const { error } = await supabase
        .from('video_sessions')
        .update({
          type: updatedSession.type,
          status: updatedSession.status,
          participants: updatedSession.participants,
          coach_id: updatedSession.coach?.id,
          scheduled_at: updatedSession.scheduledAt.toISOString(),
          duration: updatedSession.duration,
          recording_consent: updatedSession.recordingConsent,
          metadata: updatedSession.metadata,
          updated_at: updatedSession.updatedAt.toISOString()
        })
        .eq('id', sessionId);

      if (error) {
        throw new Error(`Failed to update session: ${error.message}`);
      }

      // Update in memory
      this.sessions.set(sessionId, updatedSession);

      // Update reminders if schedule changed
      if (updates.scheduledAt) {
        this.clearReminders(sessionId);
        this.scheduleReminders(updatedSession);
      }

      // Notify participants of changes
      await this.notifyParticipants(updatedSession, 'updated');

      this.emit('sessionUpdated', updatedSession);
      return updatedSession;
    } catch (error) {
      console.error('Failed to update session:', error);
      this.emit('updateError', error);
      throw error;
    }
  }

  async cancelSession(sessionId: string, reason?: string): Promise<void> {
    try {
      const session = this.sessions.get(sessionId);
      if (!session) {
        throw new Error(`Session ${sessionId} not found`);
      }

      // Update status
      const cancelledSession = await this.updateSession(sessionId, {
        status: 'cancelled',
        metadata: {
          ...session.metadata,
          cancellationReason: reason
        }
      });

      // Clear reminders
      this.clearReminders(sessionId);

      // Notify participants
      await this.notifyParticipants(cancelledSession, 'cancelled', reason);

      this.emit('sessionCancelled', { sessionId, reason });
    } catch (error) {
      console.error('Failed to cancel session:', error);
      this.emit('cancellationError', error);
      throw error;
    }
  }

  async getSession(sessionId: string): Promise<VideoSession | null> {
    try {
      // Check memory first
      let session = this.sessions.get(sessionId);
      if (session) {
        return session;
      }

      // Load from database
      const { data, error } = await supabase
        .from('video_sessions')
        .select('*')
        .eq('id', sessionId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') { // Not found
          return null;
        }
        throw new Error(`Failed to load session: ${error.message}`);
      }

      session = this.mapDatabaseToSession(data);
      this.sessions.set(sessionId, session);
      return session;
    } catch (error) {
      console.error('Failed to get session:', error);
      return null;
    }
  }

  async getUpcomingSessions(participantId: string, limit = 10): Promise<VideoSession[]> {
    try {
      const now = new Date().toISOString();
      
      const { data, error } = await supabase
        .from('video_sessions')
        .select('*')
        .contains('participants', [{ id: participantId }])
        .eq('status', 'scheduled')
        .gte('scheduled_at', now)
        .order('scheduled_at', { ascending: true })
        .limit(limit);

      if (error) {
        throw new Error(`Failed to load upcoming sessions: ${error.message}`);
      }

      return data.map(this.mapDatabaseToSession);
    } catch (error) {
      console.error('Failed to get upcoming sessions:', error);
      return [];
    }
  }

  async getSessionHistory(participantId: string, limit = 50): Promise<VideoSession[]> {
    try {
      const { data, error } = await supabase
        .from('video_sessions')
        .select('*')
        .contains('participants', [{ id: participantId }])
        .eq('status', 'completed')
        .order('scheduled_at', { ascending: false })
        .limit(limit);

      if (error) {
        throw new Error(`Failed to load session history: ${error.message}`);
      }

      return data.map(this.mapDatabaseToSession);
    } catch (error) {
      console.error('Failed to get session history:', error);
      return [];
    }
  }

  private scheduleReminders(session: VideoSession): void {
    const sessionTime = session.scheduledAt.getTime();
    const now = Date.now();

    // Schedule 24-hour reminder
    const dayBefore = sessionTime - 24 * 60 * 60 * 1000;
    if (dayBefore > now) {
      const dayTimeout = setTimeout(() => {
        this.sendReminder(session, '24 hours');
      }, dayBefore - now);
      this.reminders.set(`${session.id}_day`, dayTimeout);
    }

    // Schedule 1-hour reminder
    const hourBefore = sessionTime - 60 * 60 * 1000;
    if (hourBefore > now) {
      const hourTimeout = setTimeout(() => {
        this.sendReminder(session, '1 hour');
      }, hourBefore - now);
      this.reminders.set(`${session.id}_hour`, hourTimeout);
    }

    // Schedule 15-minute reminder
    const fifteenMinBefore = sessionTime - 15 * 60 * 1000;
    if (fifteenMinBefore > now) {
      const fifteenTimeout = setTimeout(() => {
        this.sendReminder(session, '15 minutes');
      }, fifteenMinBefore - now);
      this.reminders.set(`${session.id}_fifteen`, fifteenTimeout);
    }
  }

  private clearReminders(sessionId: string): void {
    ['day', 'hour', 'fifteen'].forEach(type => {
      const key = `${sessionId}_${type}`;
      const timeout = this.reminders.get(key);
      if (timeout) {
        clearTimeout(timeout);
        this.reminders.delete(key);
      }
    });
  }

  private async sendReminder(session: VideoSession, timeframe: string): Promise<void> {
    try {
      this.emit('reminderSent', { session, timeframe });
      await this.notifyParticipants(session, 'reminder', timeframe);
    } catch (error) {
      console.error('Failed to send reminder:', error);
    }
  }

  private async notifyParticipants(
    session: VideoSession, 
    event: 'scheduled' | 'updated' | 'cancelled' | 'reminder',
    context?: string
  ): Promise<void> {
    try {
      const notifications = session.participants.map(participant => ({
        type: 'video_session',
        event,
        sessionId: session.id,
        participantId: participant.id,
        data: {
          session,
          context,
          timestamp: new Date()
        }
      }));

      // Send notifications (implementation depends on notification service)
      await Promise.all(notifications.map(notification => 
        this.sendNotification(notification)
      ));
    } catch (error) {
      console.error('Failed to notify participants:', error);
    }
  }

  private async sendNotification(notification: any): Promise<void> {
    // Implementation would integrate with notification service
    console.log('Notification:', notification);
  }

  private mapDatabaseToSession(data: any): VideoSession {
    return {
      id: data.id,
      type: data.type,
      status: data.status,
      participants: data.participants || [],
      coach: data.coach_id ? { 
        id: data.coach_id,
        name: data.coach_name || 'Coach',
        avatar: data.coach_avatar
      } : undefined,
      scheduledAt: new Date(data.scheduled_at),
      duration: data.duration,
      recordingConsent: data.recording_consent,
      analysis: data.analysis,
      metadata: data.metadata,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at)
    };
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async findAvailableSlots(
    participantIds: string[],
    duration: number,
    startDate: Date,
    endDate: Date
  ): Promise<Date[]> {
    try {
      // This would implement complex scheduling logic
      // For now, return mock available slots
      const slots: Date[] = [];
      const current = new Date(startDate);
      
      while (current <= endDate) {
        // Check if slot is available (9 AM to 5 PM, weekdays)
        if (current.getDay() >= 1 && current.getDay() <= 5) {
          const hour = current.getHours();
          if (hour >= 9 && hour <= 17) {
            slots.push(new Date(current));
          }
        }
        current.setHours(current.getHours() + 1);
      }
      
      return slots.slice(0, 20); // Return first 20 available slots
    } catch (error) {
      console.error('Failed to find available slots:', error);
      return [];
    }
  }

  destroy(): void {
    // Clear all reminders
    this.reminders.forEach(timeout => clearTimeout(timeout));
    this.reminders.clear();
    this.sessions.clear();
    this.removeAllListeners();
  }
}