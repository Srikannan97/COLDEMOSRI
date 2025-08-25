/**
 * Calendar and Life Event Integration System
 * Integrates external calendar systems and life events with adaptive planning
 */

import {
  CoachingPlan,
  CoachingTask,
  CoachingGoal,
  SeasonalPattern,
  AdaptationRecommendation
} from '../../components/adaptive-planning/types';

interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  type: 'work' | 'personal' | 'family' | 'health' | 'social' | 'travel' | 'appointment';
  importance: 'low' | 'medium' | 'high' | 'critical';
  relationshipImpact: 'positive' | 'negative' | 'neutral' | 'unknown';
  stressLevel: 1 | 2 | 3 | 4 | 5;
  location?: string;
  attendees?: string[];
  recurring?: RecurrencePattern;
  source: 'google' | 'outlook' | 'apple' | 'manual' | 'inferred';
}

interface RecurrencePattern {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number; // Every N frequency units
  daysOfWeek?: number[]; // 0=Sunday, 1=Monday, etc.
  endDate?: Date;
  occurrences?: number;
}

interface LifeEvent {
  id: string;
  type: 'job_change' | 'move' | 'pregnancy' | 'marriage' | 'illness' | 'family_addition' | 'loss' | 'financial_change' | 'education';
  title: string;
  description: string;
  startDate: Date;
  estimatedDuration?: number; // days
  impact: 'minor' | 'moderate' | 'major' | 'life_changing';
  stressLevel: 1 | 2 | 3 | 4 | 5;
  adaptationRequirements: LifeEventAdaptation[];
  supportNeeds: string[];
  relatedEvents: string[]; // IDs of related events
  phases?: LifeEventPhase[];
}

interface LifeEventPhase {
  name: string;
  startOffset: number; // days from event start
  duration: number; // days
  stressLevel: 1 | 2 | 3 | 4 | 5;
  challenges: string[];
  supportNeeds: string[];
  adaptationStrategies: string[];
}

interface LifeEventAdaptation {
  type: 'goal_adjustment' | 'task_modification' | 'timeline_extension' | 'resource_reallocation' | 'support_increase';
  description: string;
  severity: 'minor' | 'moderate' | 'major';
  duration: number; // days
  applicablePhases?: string[];
}

interface CalendarAnalysis {
  upcomingHighStressEvents: CalendarEvent[];
  conflictingSchedules: ScheduleConflict[];
  availabilityWindows: TimeWindow[];
  stressProjection: StressProjection[];
  recommendedAdjustments: AdaptationRecommendation[];
}

interface ScheduleConflict {
  taskId: string;
  conflictingEvents: CalendarEvent[];
  severity: 'minor' | 'moderate' | 'major';
  resolution: 'reschedule_task' | 'reschedule_event' | 'adjust_duration' | 'find_alternative';
}

interface TimeWindow {
  startDate: Date;
  endDate: Date;
  availabilityScore: number; // 0-1, higher = more available
  suitabilityForTasks: string[]; // Task types suitable for this window
  stressLevel: number; // Expected stress level during this window
}

interface StressProjection {
  date: Date;
  projectedStressLevel: number; // 1-10
  contributors: string[]; // Event/life situation contributors
  relationshipImpact: number; // -1 to 1, negative is harmful
}

interface IntegrationConfig {
  calendarSources: CalendarSource[];
  lifeEventSources: LifeEventSource[];
  analysisSettings: AnalysisSettings;
  automationRules: AutomationRule[];
}

interface CalendarSource {
  type: 'google' | 'outlook' | 'apple' | 'manual';
  credentials: any;
  enabled: boolean;
  syncFrequency: number; // minutes
  filters: EventFilter[];
}

interface LifeEventSource {
  type: 'manual' | 'social_media' | 'survey' | 'inference';
  enabled: boolean;
  confidenceThreshold: number;
}

interface AnalysisSettings {
  lookaheadDays: number;
  stressThreshold: number;
  conflictDetectionEnabled: boolean;
  automaticAdjustments: boolean;
}

interface AutomationRule {
  trigger: string;
  condition: string;
  action: string;
  enabled: boolean;
}

interface EventFilter {
  include: string[];
  exclude: string[];
  minimumDuration: number; // minutes
  keywordMatching: boolean;
}

export class CalendarLifeEventIntegration {
  private calendarEvents: Map<string, CalendarEvent> = new Map();
  private lifeEvents: Map<string, LifeEvent> = new Map();
  private config: IntegrationConfig;
  private lastSyncTime: Date = new Date(0);

  constructor(config: IntegrationConfig) {
    this.config = config;
    this.initializeEventPatterns();
  }

  /**
   * Synchronizes with external calendar systems
   */
  async syncCalendars(): Promise<{
    eventsAdded: number;
    eventsUpdated: number;
    eventsRemoved: number;
    errors: string[];
  }> {
    const syncResults = {
      eventsAdded: 0,
      eventsUpdated: 0,
      eventsRemoved: 0,
      errors: []
    };

    for (const source of this.config.calendarSources) {
      if (!source.enabled) continue;

      try {
        const events = await this.fetchCalendarEvents(source);
        const processedEvents = this.processCalendarEvents(events, source);

        for (const event of processedEvents) {
          if (this.calendarEvents.has(event.id)) {
            // Update existing event
            this.calendarEvents.set(event.id, event);
            syncResults.eventsUpdated++;
          } else {
            // Add new event
            this.calendarEvents.set(event.id, event);
            syncResults.eventsAdded++;
          }
        }
      } catch (error) {
        syncResults.errors.push(`Error syncing ${source.type}: ${error}`);
      }
    }

    this.lastSyncTime = new Date();
    return syncResults;
  }

  /**
   * Analyzes calendar events for relationship coaching impact
   */
  async analyzeCalendarImpact(
    plan: CoachingPlan,
    timeRange: { start: Date; end: Date }
  ): Promise<CalendarAnalysis> {
    const relevantEvents = this.getEventsInRange(timeRange);
    const analysis: CalendarAnalysis = {
      upcomingHighStressEvents: [],
      conflictingSchedules: [],
      availabilityWindows: [],
      stressProjection: [],
      recommendedAdjustments: []
    };

    // Identify high-stress events
    analysis.upcomingHighStressEvents = relevantEvents.filter(event => 
      event.stressLevel >= 4 || 
      event.importance === 'critical' ||
      event.relationshipImpact === 'negative'
    );

    // Detect scheduling conflicts
    analysis.conflictingSchedules = await this.detectScheduleConflicts(plan, relevantEvents);

    // Calculate availability windows
    analysis.availabilityWindows = this.calculateAvailabilityWindows(relevantEvents, timeRange);

    // Project stress levels
    analysis.stressProjection = this.projectStressLevels(relevantEvents, timeRange);

    // Generate adjustment recommendations
    analysis.recommendedAdjustments = await this.generateCalendarBasedRecommendations(
      plan,
      analysis
    );

    return analysis;
  }

  /**
   * Detects and manages life events that impact relationship coaching
   */
  async detectLifeEvents(
    plan: CoachingPlan,
    sources: ('manual' | 'inference' | 'social_media' | 'survey')[] = ['inference']
  ): Promise<LifeEvent[]> {
    const detectedEvents: LifeEvent[] = [];

    for (const sourceType of sources) {
      const sourceConfig = this.config.lifeEventSources.find(s => s.type === sourceType);
      if (!sourceConfig?.enabled) continue;

      try {
        const events = await this.detectEventsFromSource(sourceType, plan);
        const validatedEvents = events.filter(event => 
          this.validateLifeEvent(event, sourceConfig.confidenceThreshold)
        );
        
        detectedEvents.push(...validatedEvents);
      } catch (error) {
        console.error(`Error detecting life events from ${sourceType}:`, error);
      }
    }

    // Store detected events
    for (const event of detectedEvents) {
      this.lifeEvents.set(event.id, event);
    }

    return detectedEvents;
  }

  /**
   * Adapts coaching plans based on life events
   */
  async adaptPlanForLifeEvents(
    plan: CoachingPlan,
    lifeEvents: LifeEvent[]
  ): Promise<CoachingPlan> {
    const adaptedPlan = { ...plan };

    for (const lifeEvent of lifeEvents) {
      // Apply adaptations based on life event type and impact
      const adaptations = await this.calculateLifeEventAdaptations(lifeEvent, plan);
      
      for (const adaptation of adaptations) {
        switch (adaptation.type) {
          case 'goal_adjustment':
            adaptedPlan.goals = this.adaptGoalsForLifeEvent(adaptedPlan.goals, lifeEvent, adaptation);
            break;
          
          case 'task_modification':
            adaptedPlan.tasks = this.adaptTasksForLifeEvent(adaptedPlan.tasks, lifeEvent, adaptation);
            break;
          
          case 'timeline_extension':
            adaptedPlan.goals = this.extendTimelinesForLifeEvent(adaptedPlan.goals, lifeEvent, adaptation);
            adaptedPlan.tasks = this.extendTaskTimelinesForLifeEvent(adaptedPlan.tasks, lifeEvent, adaptation);
            break;
          
          case 'support_increase':
            adaptedPlan.tasks = this.increaseSupportForLifeEvent(adaptedPlan.tasks, lifeEvent, adaptation);
            break;
        }
      }

      // Add life event as seasonal pattern for ongoing tracking
      const seasonalPattern = this.convertLifeEventToSeasonalPattern(lifeEvent);
      adaptedPlan.seasonalPatterns.push(seasonalPattern);
    }

    return adaptedPlan;
  }

  /**
   * Provides proactive scheduling recommendations
   */
  async generateSchedulingRecommendations(
    plan: CoachingPlan,
    timeHorizon: number = 30 // days
  ): Promise<{
    optimalTimeSlots: TimeWindow[];
    avoidTimeSlots: TimeWindow[];
    reschedulingRecommendations: any[];
    bufferTimeRecommendations: any[];
  }> {
    const endDate = new Date(Date.now() + timeHorizon * 24 * 60 * 60 * 1000);
    const analysis = await this.analyzeCalendarImpact(plan, { 
      start: new Date(), 
      end: endDate 
    });

    const recommendations = {
      optimalTimeSlots: analysis.availabilityWindows
        .filter(window => window.availabilityScore > 0.7 && window.stressLevel < 3)
        .sort((a, b) => b.availabilityScore - a.availabilityScore),
      
      avoidTimeSlots: analysis.availabilityWindows
        .filter(window => window.stressLevel > 4 || window.availabilityScore < 0.3),
      
      reschedulingRecommendations: analysis.conflictingSchedules.map(conflict => ({
        taskId: conflict.taskId,
        reason: `Conflict with ${conflict.conflictingEvents.map(e => e.title).join(', ')}`,
        suggestedAction: conflict.resolution,
        urgency: conflict.severity
      })),
      
      bufferTimeRecommendations: analysis.upcomingHighStressEvents.map(event => ({
        eventId: event.id,
        eventTitle: event.title,
        recommendedBuffer: this.calculateRequiredBuffer(event),
        reason: `${event.type} event with stress level ${event.stressLevel}`
      }))
    };

    return recommendations;
  }

  /**
   * Monitors for calendar changes and triggers adaptive responses
   */
  async monitorCalendarChanges(): Promise<AdaptationRecommendation[]> {
    if (!this.config.analysisSettings.automaticAdjustments) {
      return [];
    }

    const recentChanges = await this.detectRecentCalendarChanges();
    const recommendations: AdaptationRecommendation[] = [];

    for (const change of recentChanges) {
      const recommendation = await this.generateAdaptationForCalendarChange(change);
      if (recommendation) {
        recommendations.push(recommendation);
      }
    }

    return recommendations;
  }

  // Private Methods
  private initializeEventPatterns(): void {
    // Initialize common life event patterns
    const commonPatterns = [
      {
        type: 'job_change',
        phases: [
          { name: 'decision', duration: 14, stressLevel: 4 },
          { name: 'transition', duration: 30, stressLevel: 5 },
          { name: 'adaptation', duration: 90, stressLevel: 3 }
        ]
      },
      {
        type: 'move',
        phases: [
          { name: 'planning', duration: 30, stressLevel: 3 },
          { name: 'execution', duration: 7, stressLevel: 5 },
          { name: 'settling', duration: 60, stressLevel: 4 }
        ]
      }
    ];

    // These would be used to infer life events from calendar patterns
  }

  private async fetchCalendarEvents(source: CalendarSource): Promise<any[]> {
    // This would integrate with actual calendar APIs
    // Returning mock data for now
    switch (source.type) {
      case 'google':
        return this.fetchGoogleCalendarEvents(source);
      case 'outlook':
        return this.fetchOutlookCalendarEvents(source);
      case 'apple':
        return this.fetchAppleCalendarEvents(source);
      case 'manual':
        return this.fetchManualCalendarEvents(source);
      default:
        return [];
    }
  }

  private async fetchGoogleCalendarEvents(source: CalendarSource): Promise<any[]> {
    // Mock Google Calendar integration
    return [
      {
        id: 'google_event_1',
        summary: 'Work Meeting',
        start: { dateTime: '2024-02-01T09:00:00Z' },
        end: { dateTime: '2024-02-01T10:00:00Z' },
        description: 'Important project meeting'
      }
    ];
  }

  private async fetchOutlookCalendarEvents(source: CalendarSource): Promise<any[]> {
    // Mock Outlook Calendar integration
    return [];
  }

  private async fetchAppleCalendarEvents(source: CalendarSource): Promise<any[]> {
    // Mock Apple Calendar integration
    return [];
  }

  private async fetchManualCalendarEvents(source: CalendarSource): Promise<any[]> {
    // Mock manual calendar events
    return [];
  }

  private processCalendarEvents(rawEvents: any[], source: CalendarSource): CalendarEvent[] {
    return rawEvents.map(rawEvent => {
      const event: CalendarEvent = {
        id: `${source.type}_${rawEvent.id}`,
        title: rawEvent.summary || rawEvent.subject || 'Untitled Event',
        description: rawEvent.description || rawEvent.body?.content,
        startDate: new Date(rawEvent.start?.dateTime || rawEvent.start),
        endDate: new Date(rawEvent.end?.dateTime || rawEvent.end),
        type: this.inferEventType(rawEvent),
        importance: this.inferImportance(rawEvent),
        relationshipImpact: this.inferRelationshipImpact(rawEvent),
        stressLevel: this.inferStressLevel(rawEvent),
        location: rawEvent.location?.displayName || rawEvent.location,
        attendees: rawEvent.attendees?.map((a: any) => a.emailAddress?.address || a.email) || [],
        source: source.type
      };

      return event;
    }).filter(event => this.passesFilters(event, source.filters));
  }

  private inferEventType(rawEvent: any): CalendarEvent['type'] {
    const title = (rawEvent.summary || rawEvent.subject || '').toLowerCase();
    
    if (title.includes('work') || title.includes('meeting') || title.includes('conference')) {
      return 'work';
    } else if (title.includes('doctor') || title.includes('appointment') || title.includes('medical')) {
      return 'health';
    } else if (title.includes('family') || title.includes('kids') || title.includes('children')) {
      return 'family';
    } else if (title.includes('travel') || title.includes('flight') || title.includes('trip')) {
      return 'travel';
    } else if (title.includes('social') || title.includes('party') || title.includes('dinner')) {
      return 'social';
    }
    
    return 'personal';
  }

  private inferImportance(rawEvent: any): CalendarEvent['importance'] {
    // Check for importance indicators
    const isAllDay = rawEvent.start?.date !== undefined;
    const hasMultipleAttendees = (rawEvent.attendees?.length || 0) > 5;
    const isRecurring = rawEvent.recurrence !== undefined;
    const title = (rawEvent.summary || rawEvent.subject || '').toLowerCase();
    
    if (title.includes('urgent') || title.includes('critical') || title.includes('emergency')) {
      return 'critical';
    } else if (isAllDay || hasMultipleAttendees || title.includes('important')) {
      return 'high';
    } else if (isRecurring) {
      return 'medium';
    }
    
    return 'low';
  }

  private inferRelationshipImpact(rawEvent: any): CalendarEvent['relationshipImpact'] {
    const title = (rawEvent.summary || rawEvent.subject || '').toLowerCase();
    
    if (title.includes('date') || title.includes('together') || title.includes('couples') || title.includes('romantic')) {
      return 'positive';
    } else if (title.includes('work late') || title.includes('overtime') || title.includes('business trip')) {
      return 'negative';
    }
    
    return 'neutral';
  }

  private inferStressLevel(rawEvent: any): 1 | 2 | 3 | 4 | 5 {
    const importance = this.inferImportance(rawEvent);
    const type = this.inferEventType(rawEvent);
    const title = (rawEvent.summary || rawEvent.subject || '').toLowerCase();
    
    let stressLevel = 2; // Default
    
    // Adjust based on importance
    if (importance === 'critical') stressLevel = 5;
    else if (importance === 'high') stressLevel = 4;
    else if (importance === 'medium') stressLevel = 3;
    
    // Adjust based on type
    if (type === 'work' && title.includes('deadline')) stressLevel = Math.min(5, stressLevel + 1);
    if (type === 'health' && title.includes('surgery')) stressLevel = 5;
    if (type === 'travel') stressLevel = Math.min(5, stressLevel + 1);
    
    return Math.max(1, Math.min(5, stressLevel)) as 1 | 2 | 3 | 4 | 5;
  }

  private passesFilters(event: CalendarEvent, filters: EventFilter[]): boolean {
    // Apply filtering logic
    for (const filter of filters) {
      if (filter.minimumDuration > 0) {
        const duration = event.endDate.getTime() - event.startDate.getTime();
        if (duration < filter.minimumDuration * 60 * 1000) {
          return false;
        }
      }
      
      if (filter.exclude.length > 0) {
        const eventText = `${event.title} ${event.description || ''}`.toLowerCase();
        if (filter.exclude.some(exclude => eventText.includes(exclude.toLowerCase()))) {
          return false;
        }
      }
    }
    
    return true;
  }

  private getEventsInRange(timeRange: { start: Date; end: Date }): CalendarEvent[] {
    return Array.from(this.calendarEvents.values()).filter(event =>
      event.startDate >= timeRange.start && event.startDate <= timeRange.end
    );
  }

  private async detectScheduleConflicts(plan: CoachingPlan, events: CalendarEvent[]): Promise<ScheduleConflict[]> {
    const conflicts: ScheduleConflict[] = [];

    for (const task of plan.tasks) {
      if (task.status === 'completed') continue;

      const taskTimeSlots = this.getTaskTimeRequirements(task);
      const conflictingEvents = events.filter(event => 
        this.hasTimeOverlap(taskTimeSlots, { start: event.startDate, end: event.endDate })
      );

      if (conflictingEvents.length > 0) {
        conflicts.push({
          taskId: task.id,
          conflictingEvents,
          severity: this.assessConflictSeverity(task, conflictingEvents),
          resolution: this.suggestConflictResolution(task, conflictingEvents)
        });
      }
    }

    return conflicts;
  }

  private calculateAvailabilityWindows(events: CalendarEvent[], timeRange: { start: Date; end: Date }): TimeWindow[] {
    const windows: TimeWindow[] = [];
    const sortedEvents = events.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

    let currentTime = timeRange.start;
    
    for (const event of sortedEvents) {
      if (currentTime < event.startDate) {
        // Available window before this event
        windows.push({
          startDate: currentTime,
          endDate: event.startDate,
          availabilityScore: this.calculateAvailabilityScore(currentTime, event.startDate, events),
          suitabilityForTasks: this.determineSuitableTaskTypes(currentTime, event.startDate),
          stressLevel: this.calculateWindowStressLevel(currentTime, event.startDate, events)
        });
      }
      
      currentTime = event.endDate;
    }

    // Final window after last event
    if (currentTime < timeRange.end) {
      windows.push({
        startDate: currentTime,
        endDate: timeRange.end,
        availabilityScore: this.calculateAvailabilityScore(currentTime, timeRange.end, events),
        suitabilityForTasks: this.determineSuitableTaskTypes(currentTime, timeRange.end),
        stressLevel: this.calculateWindowStressLevel(currentTime, timeRange.end, events)
      });
    }

    return windows.filter(window => 
      window.endDate.getTime() - window.startDate.getTime() > 30 * 60 * 1000 // At least 30 minutes
    );
  }

  private projectStressLevels(events: CalendarEvent[], timeRange: { start: Date; end: Date }): StressProjection[] {
    const projections: StressProjection[] = [];
    const daysToProject = Math.ceil((timeRange.end.getTime() - timeRange.start.getTime()) / (24 * 60 * 60 * 1000));

    for (let i = 0; i <= daysToProject; i++) {
      const date = new Date(timeRange.start.getTime() + i * 24 * 60 * 60 * 1000);
      const dayEvents = events.filter(event => 
        event.startDate <= date && event.endDate >= date
      );

      const stressLevel = dayEvents.reduce((total, event) => total + event.stressLevel, 0) / Math.max(dayEvents.length, 1);
      const relationshipImpact = dayEvents.reduce((total, event) => {
        const impact = { positive: 1, negative: -1, neutral: 0, unknown: 0 }[event.relationshipImpact];
        return total + impact;
      }, 0) / Math.max(dayEvents.length, 1);

      projections.push({
        date,
        projectedStressLevel: Math.min(10, stressLevel * 2), // Scale to 1-10
        contributors: dayEvents.map(e => e.title),
        relationshipImpact
      });
    }

    return projections;
  }

  private async generateCalendarBasedRecommendations(
    plan: CoachingPlan,
    analysis: CalendarAnalysis
  ): Promise<AdaptationRecommendation[]> {
    const recommendations: AdaptationRecommendation[] = [];

    // Recommendations for high-stress periods
    if (analysis.upcomingHighStressEvents.length > 0) {
      recommendations.push({
        type: 'timeline_change',
        confidence: 0.8,
        reasoning: [
          `${analysis.upcomingHighStressEvents.length} high-stress events identified`,
          'Timeline adjustments recommended to reduce pressure',
          'Maintaining relationship focus during stressful periods is crucial'
        ],
        suggestedChanges: {
          extendDeadlines: true,
          addBufferTime: true,
          reduceTaskLoad: true
        },
        expectedImprovement: 0.3,
        riskAssessment: 'Low risk - preventive measure',
        implementationPlan: [
          'Extend task deadlines by 20-30%',
          'Add buffer time around high-stress events',
          'Reduce optional tasks during stressful periods'
        ]
      });
    }

    // Recommendations for scheduling conflicts
    if (analysis.conflictingSchedules.length > 0) {
      recommendations.push({
        type: 'task_modification',
        confidence: 0.9,
        reasoning: [
          `${analysis.conflictingSchedules.length} scheduling conflicts detected`,
          'Task rescheduling necessary to avoid overlap',
          'Proactive scheduling prevents task abandonment'
        ],
        suggestedChanges: {
          rescheduleTasks: analysis.conflictingSchedules.map(c => c.taskId),
          useOptimalTimeSlots: true
        },
        expectedImprovement: 0.4,
        riskAssessment: 'Very low risk - logistics optimization',
        implementationPlan: [
          'Review conflicting tasks and events',
          'Reschedule tasks to optimal time windows',
          'Set up automatic conflict detection'
        ]
      });
    }

    return recommendations;
  }

  // Additional helper methods would be implemented here...
  private getTaskTimeRequirements(task: CoachingTask): { start: Date; end: Date } {
    return {
      start: task.dueDate,
      end: new Date(task.dueDate.getTime() + task.estimatedDuration * 60 * 1000)
    };
  }

  private hasTimeOverlap(slot1: { start: Date; end: Date }, slot2: { start: Date; end: Date }): boolean {
    return slot1.start < slot2.end && slot1.end > slot2.start;
  }

  private assessConflictSeverity(task: CoachingTask, events: CalendarEvent[]): ScheduleConflict['severity'] {
    const highImportanceEvents = events.filter(e => e.importance === 'high' || e.importance === 'critical');
    
    if (highImportanceEvents.length > 0 && task.difficulty >= 4) {
      return 'major';
    } else if (events.some(e => e.stressLevel >= 4)) {
      return 'moderate';
    }
    
    return 'minor';
  }

  private suggestConflictResolution(task: CoachingTask, events: CalendarEvent[]): ScheduleConflict['resolution'] {
    const taskFlexibility = task.dueDate.getTime() > Date.now() + 7 * 24 * 60 * 60 * 1000; // More than a week away
    const eventFlexibility = events.every(e => e.type === 'personal');

    if (taskFlexibility) {
      return 'reschedule_task';
    } else if (eventFlexibility) {
      return 'reschedule_event';
    } else if (task.estimatedDuration > 60) {
      return 'adjust_duration';
    }
    
    return 'find_alternative';
  }

  private calculateAvailabilityScore(start: Date, end: Date, allEvents: CalendarEvent[]): number {
    const duration = end.getTime() - start.getTime();
    const nearbyEvents = allEvents.filter(event => 
      Math.abs(event.startDate.getTime() - start.getTime()) < 2 * 60 * 60 * 1000 || // Within 2 hours
      Math.abs(event.endDate.getTime() - end.getTime()) < 2 * 60 * 60 * 1000
    );

    let score = 1.0;
    
    // Reduce score based on nearby high-stress events
    score -= nearbyEvents.filter(e => e.stressLevel >= 4).length * 0.2;
    
    // Reduce score for very short windows
    if (duration < 60 * 60 * 1000) score *= 0.5; // Less than 1 hour
    
    // Increase score for longer windows
    if (duration > 2 * 60 * 60 * 1000) score *= 1.2; // More than 2 hours
    
    return Math.max(0, Math.min(1, score));
  }

  private determineSuitableTaskTypes(start: Date, end: Date): string[] {
    const duration = (end.getTime() - start.getTime()) / (60 * 1000); // minutes
    const hour = start.getHours();
    
    const suitable: string[] = [];
    
    if (duration >= 30) suitable.push('individual');
    if (duration >= 45) suitable.push('communication');
    if (duration >= 60) suitable.push('couple');
    if (duration >= 90) suitable.push('reflection');
    if (duration >= 120) suitable.push('action');
    
    // Time-based suitability
    if (hour >= 9 && hour <= 17) suitable.push('structured');
    if (hour >= 18 && hour <= 22) suitable.push('relaxed');
    
    return suitable;
  }

  private calculateWindowStressLevel(start: Date, end: Date, events: CalendarEvent[]): number {
    const surroundingEvents = events.filter(event => 
      Math.abs(event.startDate.getTime() - start.getTime()) < 4 * 60 * 60 * 1000 // Within 4 hours
    );

    const avgStressLevel = surroundingEvents.length > 0
      ? surroundingEvents.reduce((sum, e) => sum + e.stressLevel, 0) / surroundingEvents.length
      : 2; // Default low stress

    return avgStressLevel;
  }

  private calculateRequiredBuffer(event: CalendarEvent): number {
    // Calculate buffer time in minutes based on event characteristics
    let buffer = 30; // Default 30 minutes
    
    if (event.stressLevel >= 4) buffer += 30;
    if (event.importance === 'critical') buffer += 60;
    if (event.type === 'travel') buffer += 60;
    if (event.relationshipImpact === 'negative') buffer += 30;
    
    return buffer;
  }

  // Placeholder methods for life event detection and adaptation
  private async detectEventsFromSource(sourceType: string, plan: CoachingPlan): Promise<LifeEvent[]> { return []; }
  private validateLifeEvent(event: LifeEvent, threshold: number): boolean { return true; }
  private async calculateLifeEventAdaptations(event: LifeEvent, plan: CoachingPlan): Promise<LifeEventAdaptation[]> { return []; }
  private adaptGoalsForLifeEvent(goals: CoachingGoal[], event: LifeEvent, adaptation: LifeEventAdaptation): CoachingGoal[] { return goals; }
  private adaptTasksForLifeEvent(tasks: CoachingTask[], event: LifeEvent, adaptation: LifeEventAdaptation): CoachingTask[] { return tasks; }
  private extendTimelinesForLifeEvent(goals: CoachingGoal[], event: LifeEvent, adaptation: LifeEventAdaptation): CoachingGoal[] { return goals; }
  private extendTaskTimelinesForLifeEvent(tasks: CoachingTask[], event: LifeEvent, adaptation: LifeEventAdaptation): CoachingTask[] { return tasks; }
  private increaseSupportForLifeEvent(tasks: CoachingTask[], event: LifeEvent, adaptation: LifeEventAdaptation): CoachingTask[] { return tasks; }
  private convertLifeEventToSeasonalPattern(event: LifeEvent): SeasonalPattern {
    return {
      id: `life_event_${event.id}`,
      name: event.title,
      type: 'custom',
      startDate: event.startDate,
      endDate: event.estimatedDuration ? new Date(event.startDate.getTime() + event.estimatedDuration * 24 * 60 * 60 * 1000) : undefined,
      recurrence: 'once',
      impact: event.impact === 'major' ? 'negative' : 'mixed',
      severity: event.impact === 'life_changing' ? 'high' : 'medium',
      description: event.description,
      proactiveActions: event.adaptationRequirements.map(a => a.description),
      supportResources: event.supportNeeds,
      historicalData: []
    };
  }
  private async detectRecentCalendarChanges(): Promise<any[]> { return []; }
  private async generateAdaptationForCalendarChange(change: any): Promise<AdaptationRecommendation | null> { return null; }
}