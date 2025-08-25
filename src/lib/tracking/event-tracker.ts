/**
 * Event Tracking System
 * User interaction tracking, progress milestone detection, and automated celebration triggers
 */

import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from '../../types/database';

export interface TrackingEvent {
  id?: string;
  userId: string;
  sessionId: string;
  eventType: string;
  eventCategory: 'interaction' | 'navigation' | 'milestone' | 'error' | 'performance';
  eventData: Record<string, any>;
  timestamp: Date;
  url?: string;
  userAgent?: string;
  metadata?: Record<string, any>;
}

export interface MilestoneDefinition {
  id: string;
  name: string;
  description: string;
  category: 'profile' | 'matching' | 'coaching' | 'relationship' | 'engagement';
  conditions: MilestoneCondition[];
  celebrationTrigger: CelebrationTrigger;
  points?: number;
  badge?: string;
}

export interface MilestoneCondition {
  type: 'event_count' | 'time_spent' | 'profile_completion' | 'custom_query';
  operator: 'gte' | 'lte' | 'eq' | 'in' | 'contains';
  value: any;
  timeframe?: string; // '24h', '7d', '30d', etc.
  eventType?: string;
}

export interface CelebrationTrigger {
  type: 'notification' | 'modal' | 'email' | 'badge' | 'points';
  title: string;
  message: string;
  actionUrl?: string;
  imageUrl?: string;
  delay?: number; // milliseconds
}

export interface UserProgress {
  userId: string;
  milestones: CompletedMilestone[];
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  lastActivity: Date;
  engagementScore: number;
}

export interface CompletedMilestone {
  milestoneId: string;
  completedAt: Date;
  points: number;
  metadata?: Record<string, any>;
}

export interface EventPattern {
  id: string;
  name: string;
  pattern: string[]; // Sequence of event types
  timeWindow: number; // milliseconds
  callback: (events: TrackingEvent[], userId: string) => void;
}

export interface AnalyticsInsight {
  type: 'conversion' | 'dropout' | 'engagement' | 'performance';
  severity: 'low' | 'medium' | 'high';
  message: string;
  affectedUsers: number;
  recommendation: string;
  metadata: Record<string, any>;
}

export class EventTracker {
  private client: SupabaseClient<Database>;
  private eventQueue: TrackingEvent[] = [];
  private batchSize = 50;
  private flushInterval = 5000; // 5 seconds
  private milestones = new Map<string, MilestoneDefinition>();
  private eventPatterns = new Map<string, EventPattern>();
  private userProgress = new Map<string, UserProgress>();
  private sessionStorage = new Map<string, any>();
  private flushTimer: NodeJS.Timeout | null = null;
  private subscribers = new Map<string, Set<(event: TrackingEvent) => void>>();

  constructor(client: SupabaseClient<Database>) {
    this.client = client;
    this.startBatchFlush();
    this.loadMilestones();
    this.setupEventPatterns();
  }

  /**
   * Track a user interaction event
   */
  async trackEvent(
    userId: string,
    eventType: string,
    eventCategory: TrackingEvent['eventCategory'],
    eventData: Record<string, any> = {},
    metadata: Record<string, any> = {}
  ): Promise<void> {
    const sessionId = this.getOrCreateSessionId(userId);
    
    const event: TrackingEvent = {
      userId,
      sessionId,
      eventType,
      eventCategory,
      eventData,
      timestamp: new Date(),
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
      metadata
    };

    // Add to queue for batch processing
    this.eventQueue.push(event);

    // Process real-time checks
    this.processRealtimeChecks(event);

    // Notify subscribers
    this.notifySubscribers(eventType, event);

    // Check if we need to flush immediately
    if (this.eventQueue.length >= this.batchSize) {
      await this.flushEvents();
    }
  }

  /**
   * Track page view
   */
  async trackPageView(
    userId: string,
    path: string,
    title?: string,
    metadata: Record<string, any> = {}
  ): Promise<void> {
    await this.trackEvent(
      userId,
      'page_view',
      'navigation',
      {
        path,
        title,
        referrer: typeof document !== 'undefined' ? document.referrer : undefined
      },
      metadata
    );
  }

  /**
   * Track user interaction
   */
  async trackInteraction(
    userId: string,
    element: string,
    action: string,
    context: Record<string, any> = {}
  ): Promise<void> {
    await this.trackEvent(
      userId,
      'user_interaction',
      'interaction',
      {
        element,
        action,
        ...context
      }
    );
  }

  /**
   * Track milestone completion
   */
  async trackMilestone(
    userId: string,
    milestoneId: string,
    metadata: Record<string, any> = {}
  ): Promise<void> {
    const milestone = this.milestones.get(milestoneId);
    if (!milestone) {
      console.warn(`Milestone ${milestoneId} not found`);
      return;
    }

    await this.trackEvent(
      userId,
      'milestone_completed',
      'milestone',
      {
        milestoneId,
        milestoneName: milestone.name,
        points: milestone.points || 0,
        category: milestone.category
      },
      metadata
    );

    // Update user progress
    await this.updateUserProgress(userId, milestone);

    // Trigger celebration
    await this.triggerCelebration(userId, milestone);
  }

  /**
   * Track error event
   */
  async trackError(
    userId: string,
    error: Error | string,
    context: Record<string, any> = {}
  ): Promise<void> {
    const errorData = typeof error === 'string' 
      ? { message: error }
      : {
          message: error.message,
          stack: error.stack,
          name: error.name
        };

    await this.trackEvent(
      userId,
      'error_occurred',
      'error',
      {
        ...errorData,
        ...context
      }
    );
  }

  /**
   * Track performance metrics
   */
  async trackPerformance(
    userId: string,
    metrics: {
      loadTime?: number;
      renderTime?: number;
      apiResponseTime?: number;
      bundleSize?: number;
      [key: string]: any;
    }
  ): Promise<void> {
    await this.trackEvent(
      userId,
      'performance_metrics',
      'performance',
      metrics
    );
  }

  /**
   * Register milestone definition
   */
  registerMilestone(milestone: MilestoneDefinition): void {
    this.milestones.set(milestone.id, milestone);
  }

  /**
   * Register event pattern
   */
  registerEventPattern(pattern: EventPattern): void {
    this.eventPatterns.set(pattern.id, pattern);
  }

  /**
   * Subscribe to events
   */
  subscribeToEvents(
    eventType: string,
    callback: (event: TrackingEvent) => void
  ): () => void {
    if (!this.subscribers.has(eventType)) {
      this.subscribers.set(eventType, new Set());
    }
    
    this.subscribers.get(eventType)!.add(callback);
    
    return () => {
      const subs = this.subscribers.get(eventType);
      if (subs) {
        subs.delete(callback);
        if (subs.size === 0) {
          this.subscribers.delete(eventType);
        }
      }
    };
  }

  /**
   * Get user progress
   */
  async getUserProgress(userId: string): Promise<UserProgress> {
    // Check cache first
    if (this.userProgress.has(userId)) {
      return this.userProgress.get(userId)!;
    }

    // Load from database
    const progress = await this.loadUserProgress(userId);
    this.userProgress.set(userId, progress);
    
    return progress;
  }

  /**
   * Get analytics insights
   */
  async getAnalyticsInsights(timeframe = '24h'): Promise<AnalyticsInsight[]> {
    const insights: AnalyticsInsight[] = [];

    // Analyze conversion rates
    const conversionInsight = await this.analyzeConversionRates(timeframe);
    if (conversionInsight) insights.push(conversionInsight);

    // Analyze dropout points
    const dropoutInsight = await this.analyzeDropoutPoints(timeframe);
    if (dropoutInsight) insights.push(dropoutInsight);

    // Analyze engagement patterns
    const engagementInsight = await this.analyzeEngagementPatterns(timeframe);
    if (engagementInsight) insights.push(engagementInsight);

    // Analyze performance issues
    const performanceInsight = await this.analyzePerformanceIssues(timeframe);
    if (performanceInsight) insights.push(performanceInsight);

    return insights;
  }

  /**
   * Get event analytics
   */
  async getEventAnalytics(
    eventType: string,
    timeframe = '24h',
    userId?: string
  ): Promise<{
    totalEvents: number;
    uniqueUsers: number;
    averageEventsPerUser: number;
    topProperties: Array<{ key: string; value: any; count: number }>;
    timeDistribution: Array<{ hour: number; count: number }>;
  }> {
    const timeFilter = this.getTimeFilter(timeframe);
    const userFilter = userId ? `AND user_id = '${userId}'` : '';

    try {
      const { data: events, error } = await this.client
        .from('user_events')
        .select('*')
        .eq('event_type', eventType)
        .gte('timestamp', timeFilter)
        .neq('user_id', userId ? null : 'dummy'); // Placeholder for user filter

      if (error) throw error;

      const totalEvents = events?.length || 0;
      const uniqueUsers = new Set(events?.map(e => e.user_id)).size;
      const averageEventsPerUser = uniqueUsers > 0 ? totalEvents / uniqueUsers : 0;

      // Analyze top properties
      const propertyCount = new Map<string, Map<any, number>>();
      const timeDistribution = new Array(24).fill(0);

      events?.forEach(event => {
        // Count properties
        Object.entries(event.event_data || {}).forEach(([key, value]) => {
          if (!propertyCount.has(key)) {
            propertyCount.set(key, new Map());
          }
          const valueMap = propertyCount.get(key)!;
          valueMap.set(value, (valueMap.get(value) || 0) + 1);
        });

        // Count time distribution
        const hour = new Date(event.timestamp).getHours();
        timeDistribution[hour]++;
      });

      // Get top properties
      const topProperties: Array<{ key: string; value: any; count: number }> = [];
      propertyCount.forEach((valueMap, key) => {
        const sortedValues = Array.from(valueMap.entries())
          .sort(([,a], [,b]) => b - a)
          .slice(0, 5);
        
        sortedValues.forEach(([value, count]) => {
          topProperties.push({ key, value, count });
        });
      });

      return {
        totalEvents,
        uniqueUsers,
        averageEventsPerUser,
        topProperties: topProperties.slice(0, 20),
        timeDistribution: timeDistribution.map((count, hour) => ({ hour, count }))
      };

    } catch (error) {
      console.error(`Error getting event analytics for ${eventType}:`, error);
      return {
        totalEvents: 0,
        uniqueUsers: 0,
        averageEventsPerUser: 0,
        topProperties: [],
        timeDistribution: []
      };
    }
  }

  /**
   * Flush events to database
   */
  private async flushEvents(): Promise<void> {
    if (this.eventQueue.length === 0) return;

    const eventsToFlush = this.eventQueue.splice(0, this.batchSize);
    
    try {
      const { error } = await this.client
        .from('user_events')
        .insert(eventsToFlush.map(event => ({
          user_id: event.userId,
          session_id: event.sessionId,
          event_type: event.eventType,
          event_category: event.eventCategory,
          event_data: event.eventData,
          timestamp: event.timestamp.toISOString(),
          url: event.url,
          user_agent: event.userAgent,
          metadata: event.metadata
        })));

      if (error) {
        console.error('Error flushing events to database:', error);
        // Re-add events to queue on failure
        this.eventQueue.unshift(...eventsToFlush);
      }
    } catch (error) {
      console.error('Error flushing events:', error);
      this.eventQueue.unshift(...eventsToFlush);
    }
  }

  /**
   * Start batch flush timer
   */
  private startBatchFlush(): void {
    this.flushTimer = setInterval(() => {
      this.flushEvents();
    }, this.flushInterval);
  }

  /**
   * Process real-time checks
   */
  private processRealtimeChecks(event: TrackingEvent): void {
    // Check milestone conditions
    this.checkMilestones(event);

    // Check event patterns
    this.checkEventPatterns(event);

    // Update session data
    this.updateSessionData(event);
  }

  /**
   * Check milestone conditions
   */
  private async checkMilestones(event: TrackingEvent): Promise<void> {
    for (const [id, milestone] of this.milestones) {
      const isCompleted = await this.evaluateMilestoneConditions(
        milestone,
        event.userId,
        event
      );

      if (isCompleted) {
        // Check if milestone is already completed
        const userProgress = await this.getUserProgress(event.userId);
        const alreadyCompleted = userProgress.milestones.some(
          m => m.milestoneId === id
        );

        if (!alreadyCompleted) {
          await this.trackMilestone(event.userId, id);
        }
      }
    }
  }

  /**
   * Check event patterns
   */
  private checkEventPatterns(event: TrackingEvent): void {
    // Get recent events for user
    const sessionData = this.sessionStorage.get(event.sessionId) || { events: [] };
    sessionData.events.push(event);

    // Keep only recent events within time window
    const now = Date.now();
    sessionData.events = sessionData.events.filter(
      (e: TrackingEvent) => now - e.timestamp.getTime() < 300000 // 5 minutes
    );

    this.sessionStorage.set(event.sessionId, sessionData);

    // Check patterns
    this.eventPatterns.forEach((pattern, patternId) => {
      const recentEvents = sessionData.events.filter(
        (e: TrackingEvent) => now - e.timestamp.getTime() <= pattern.timeWindow
      );

      if (this.matchesPattern(recentEvents, pattern.pattern)) {
        pattern.callback(recentEvents, event.userId);
      }
    });
  }

  /**
   * Utility methods
   */
  private getOrCreateSessionId(userId: string): string {
    // In a real implementation, this would generate or retrieve a session ID
    return `session_${userId}_${Date.now()}`;
  }

  private getTimeFilter(timeframe: string): string {
    const now = new Date();
    const hours = timeframe.endsWith('h') ? parseInt(timeframe) : 24;
    const filterDate = new Date(now.getTime() - hours * 60 * 60 * 1000);
    return filterDate.toISOString();
  }

  private notifySubscribers(eventType: string, event: TrackingEvent): void {
    const subscribers = this.subscribers.get(eventType);
    if (subscribers) {
      subscribers.forEach(callback => {
        try {
          callback(event);
        } catch (error) {
          console.error(`Error notifying event subscriber:`, error);
        }
      });
    }
  }

  private async loadMilestones(): Promise<void> {
    // Load milestone definitions from database or configuration
    // For now, using default milestones
    const defaultMilestones: MilestoneDefinition[] = [
      {
        id: 'profile_complete',
        name: 'Profile Master',
        description: 'Complete your profile',
        category: 'profile',
        conditions: [
          {
            type: 'custom_query',
            operator: 'eq',
            value: true
          }
        ],
        celebrationTrigger: {
          type: 'notification',
          title: 'Profile Complete!',
          message: 'Great job completing your profile!'
        },
        points: 100
      },
      {
        id: 'first_match',
        name: 'First Connection',
        description: 'Make your first match',
        category: 'matching',
        conditions: [
          {
            type: 'event_count',
            operator: 'gte',
            value: 1,
            eventType: 'match_created'
          }
        ],
        celebrationTrigger: {
          type: 'modal',
          title: 'First Match!',
          message: 'Congratulations on your first match!'
        },
        points: 200
      }
    ];

    defaultMilestones.forEach(milestone => {
      this.registerMilestone(milestone);
    });
  }

  private setupEventPatterns(): void {
    // Setup common event patterns
    this.registerEventPattern({
      id: 'engagement_streak',
      name: 'High Engagement Pattern',
      pattern: ['page_view', 'user_interaction', 'user_interaction', 'user_interaction'],
      timeWindow: 300000, // 5 minutes
      callback: (events, userId) => {
        this.trackEvent(userId, 'high_engagement_detected', 'milestone', {
          eventCount: events.length,
          duration: events[events.length - 1].timestamp.getTime() - events[0].timestamp.getTime()
        });
      }
    });
  }

  private matchesPattern(events: TrackingEvent[], pattern: string[]): boolean {
    if (events.length < pattern.length) return false;
    
    const eventTypes = events.map(e => e.eventType);
    
    // Check if pattern matches the end of events array
    for (let i = 0; i < pattern.length; i++) {
      if (eventTypes[eventTypes.length - pattern.length + i] !== pattern[i]) {
        return false;
      }
    }
    
    return true;
  }

  private async evaluateMilestoneConditions(
    milestone: MilestoneDefinition,
    userId: string,
    currentEvent: TrackingEvent
  ): Promise<boolean> {
    // Simplified milestone evaluation
    // In production, this would be more sophisticated
    return milestone.conditions.every(condition => {
      switch (condition.type) {
        case 'event_count':
          return true; // Placeholder
        case 'profile_completion':
          return true; // Placeholder
        default:
          return false;
      }
    });
  }

  private async loadUserProgress(userId: string): Promise<UserProgress> {
    // Load user progress from database
    return {
      userId,
      milestones: [],
      totalPoints: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastActivity: new Date(),
      engagementScore: 0
    };
  }

  private async updateUserProgress(userId: string, milestone: MilestoneDefinition): Promise<void> {
    // Update user progress in database
  }

  private async triggerCelebration(userId: string, milestone: MilestoneDefinition): Promise<void> {
    // Trigger celebration based on milestone configuration
    const trigger = milestone.celebrationTrigger;
    
    switch (trigger.type) {
      case 'notification':
        // Send push notification
        break;
      case 'email':
        // Send email
        break;
      case 'modal':
        // Show modal (handled on frontend)
        break;
    }
  }

  private updateSessionData(event: TrackingEvent): void {
    // Update session-specific data
  }

  private async analyzeConversionRates(timeframe: string): Promise<AnalyticsInsight | null> {
    // Analyze conversion rates and return insights
    return null;
  }

  private async analyzeDropoutPoints(timeframe: string): Promise<AnalyticsInsight | null> {
    // Analyze dropout points
    return null;
  }

  private async analyzeEngagementPatterns(timeframe: string): Promise<AnalyticsInsight | null> {
    // Analyze engagement patterns
    return null;
  }

  private async analyzePerformanceIssues(timeframe: string): Promise<AnalyticsInsight | null> {
    // Analyze performance issues
    return null;
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
    
    // Flush any remaining events
    this.flushEvents();
    
    this.eventQueue = [];
    this.sessionStorage.clear();
    this.userProgress.clear();
    this.subscribers.clear();
  }
}

// Singleton instance
let eventTracker: EventTracker | null = null;

export const getEventTracker = (client?: SupabaseClient<Database>): EventTracker => {
  if (!eventTracker && client) {
    eventTracker = new EventTracker(client);
  }
  if (!eventTracker) {
    throw new Error('EventTracker not initialized. Provide a Supabase client.');
  }
  return eventTracker;
};

export const initializeEventTracker = (client: SupabaseClient<Database>): EventTracker => {
  eventTracker = new EventTracker(client);
  return eventTracker;
};