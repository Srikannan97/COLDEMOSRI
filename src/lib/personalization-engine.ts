import { supabase } from './supabase';

interface PersonalizationProfile {
  userId: string;
  preferences: UserPreferences;
  behavior: UserBehavior;
  recommendations: Recommendations;
  adaptations: UIAdaptations;
}

interface UserPreferences {
  communicationStyle: 'detailed' | 'concise' | 'visual';
  learningStyle: 'reading' | 'watching' | 'doing' | 'discussing';
  timePreference: 'morning' | 'afternoon' | 'evening' | 'night';
  contentDepth: 'basic' | 'intermediate' | 'advanced';
  notificationFrequency: 'minimal' | 'moderate' | 'frequent';
  privacyLevel: 'open' | 'moderate' | 'private';
}

interface UserBehavior {
  avgSessionDuration: number;
  mostActiveHours: number[];
  frequentlyUsedFeatures: string[];
  completionRates: Record<string, number>;
  interactionPatterns: string[];
  responseTime: number;
}

interface Recommendations {
  nextSteps: string[];
  suggestedContent: ContentItem[];
  optimalTiming: TimeWindow[];
  personalizedGoals: Goal[];
  matchedResources: Resource[];
}

interface UIAdaptations {
  theme: 'light' | 'dark' | 'auto';
  fontSize: 'small' | 'medium' | 'large';
  complexity: 'simple' | 'standard' | 'advanced';
  shortcuts: string[];
  dashboardLayout: DashboardConfig;
  highlightedFeatures: string[];
}

interface ContentItem {
  id: string;
  type: 'article' | 'video' | 'worksheet' | 'exercise';
  title: string;
  relevanceScore: number;
  estimatedTime: number;
  reason: string;
}

interface TimeWindow {
  dayOfWeek: number;
  startHour: number;
  endHour: number;
  effectiveness: number;
}

interface Goal {
  id: string;
  title: string;
  milestones: Milestone[];
  deadline: Date;
  priority: 'low' | 'medium' | 'high';
  customized: boolean;
}

interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  dueDate: Date;
}

interface Resource {
  id: string;
  title: string;
  type: string;
  matchScore: number;
  reason: string;
}

interface DashboardConfig {
  layout: 'grid' | 'list' | 'cards';
  primaryMetrics: string[];
  widgets: WidgetConfig[];
  quickActions: string[];
}

interface WidgetConfig {
  id: string;
  type: string;
  position: { x: number; y: number; w: number; h: number };
  settings: Record<string, any>;
}

export class PersonalizationEngine {
  private static instance: PersonalisationEngine;
  private profiles: Map<string, PersonalizationProfile> = new Map();
  private learningQueue: Map<string, any[]> = new Map();

  private constructor() {}

  static getInstance(): PersonalisationEngine {
    if (!this.instance) {
      this.instance = new PersonalizationEngine();
    }
    return this.instance;
  }

  // Initialize personalisation for a user
  async initializeProfile(userId: string): Promise<PersonalizationProfile> {
    try {
      // Try to fetch existing profile from individual_user_profiles table
      let existingProfile = null;
      try {
        const { data, error } = await supabase
          .from('individual_user_profiles')
          .select(`
            *,
            spiritual_insights_preferences,
            personality_traits,
            interests_hobbies,
            lifestyle_preferences,
            values_beliefs,
            communication_style
          `)
          .eq('user_id', userId)
          .single();
        
        if (error && error.code !== 'PGRST116') {
          throw error;
        } else if (data) {
          // Convert individual profile to personalisation profile format
          existingProfile = this.convertIndividualProfileToPersonalisation(data);
        }
      } catch (dbError) {
        console.warn('Individual profile not available, using defaults:', dbError);
      }

      if (existingProfile) {
        const profile = this.deserializeProfile(existingProfile);
        this.profiles.set(userId, profile);
        return profile;
      }

      // Create new profile with fallback defaults
      const profile = await this.createInitialProfile(userId);
      
      // Try to save, but don't fail if table doesn't exist
      try {
        await this.saveProfile(profile);
      } catch (saveError) {
        console.warn('Could not save personalisation profile, continuing with memory-only:', saveError);
      }
      
      this.profiles.set(userId, profile);
      return profile;
    } catch (error) {
      console.error('Error initializing profile, using defaults:', error);
      // Return default profile as fallback
      return this.createDefaultProfile(userId);
    }
  }

  // Create initial profile based on assessment and personality data
  private async createInitialProfile(userId: string): Promise<PersonalizationProfile> {
    // Fetch user's assessment and personality data with fallbacks
    let personalityData = null;
    let assessmentData = null;

    try {
      const { data } = await supabase
        .from('personality_assessments')
        .select('*')
        .eq('user_id', userId)
        .single();
      personalityData = data;
    } catch (error) {
      console.warn('Personality assessments not available:', error);
    }

    try {
      const { data } = await supabase
        .from('v_partner_domain_scores')
        .select('*')
        .eq('user_id', userId);
      assessmentData = data;
    } catch (error) {
      console.warn('Assessment data not available:', error);
    }

    // Determine preferences based on personality type (with fallback to defaults)
    const preferences = this.derivePreferences(personalityData);
    
    // Initialize behavior tracking
    const behavior: UserBehavior = {
      avgSessionDuration: 0,
      mostActiveHours: [],
      frequentlyUsedFeatures: [],
      completionRates: {},
      interactionPatterns: [],
      responseTime: 0
    };

    // Generate initial recommendations
    const recommendations = await this.generateRecommendations(
      userId,
      personalityData,
      assessmentData
    );

    // Set UI adaptations based on personality
    const adaptations = this.deriveUIAdaptations(personalityData);

    return {
      userId,
      preferences,
      behavior,
      recommendations,
      adaptations
    };
  }

  // Derive user preferences from personality data
  private derivePreferences(personalityData: any): UserPreferences {
    const mbtiType = personalityData?.mbti_type || '';
    const attachmentStyle = personalityData?.attachment_style || '';
    
    // Map MBTI to communication style
    let communicationStyle: UserPreferences['communicationStyle'] = 'detailed';
    if (mbtiType.includes('S')) {
      communicationStyle = 'concise';
    } else if (mbtiType.includes('N')) {
      communicationStyle = mbtiType.includes('F') ? 'visual' : 'detailed';
    }

    // Map personality to learning style
    let learningStyle: UserPreferences['learningStyle'] = 'reading';
    if (mbtiType.includes('E') && mbtiType.includes('S')) {
      learningStyle = 'doing';
    } else if (mbtiType.includes('E') && mbtiType.includes('N')) {
      learningStyle = 'discussing';
    } else if (mbtiType.includes('I') && mbtiType.includes('S')) {
      learningStyle = 'watching';
    }

    // Determine privacy level based on attachment style
    let privacyLevel: UserPreferences['privacyLevel'] = 'moderate';
    if (attachmentStyle === 'secure') {
      privacyLevel = 'open';
    } else if (attachmentStyle === 'avoidant') {
      privacyLevel = 'private';
    }

    return {
      communicationStyle,
      learningStyle,
      timePreference: 'evening', // Default, will be learned
      contentDepth: 'intermediate',
      notificationFrequency: 'moderate',
      privacyLevel
    };
  }

  // Generate personalised recommendations
  private async generateRecommendations(
    userId: string,
    personalityData: any,
    assessmentData: any[]
  ): Promise<Recommendations> {
    const nextSteps: string[] = [];
    const suggestedContent: ContentItem[] = [];
    const personalizedGoals: Goal[] = [];

    // Analyze assessment scores to identify focus areas
    const lowScoreAreas = assessmentData
      ?.filter(d => d.score < 50)
      .map(d => d.domain_name) || [];

    // Generate next steps based on areas needing improvement
    lowScoreAreas.forEach(area => {
      nextSteps.push(`Improve ${area} through targeted exercises`);
      
      // Add relevant content
      suggestedContent.push({
        id: `content-${area}`,
        type: 'worksheet',
        title: `${area} Improvement Worksheet`,
        relevanceScore: 0.9,
        estimatedTime: 30,
        reason: `Your ${area} score indicates room for growth`
      });
    });

    // Add personality-specific recommendations
    if (personalityData?.mbti_type) {
      suggestedContent.push({
        id: 'mbti-guide',
        type: 'article',
        title: `Understanding Your ${personalityData.mbti_type} Personality`,
        relevanceScore: 0.95,
        estimatedTime: 15,
        reason: 'Learn how your personality type affects relationships'
      });
    }

    // Create personalized goals
    personalizedGoals.push({
      id: 'goal-1',
      title: 'Complete Weekly Check-ins',
      milestones: [
        {
          id: 'm1',
          title: 'First check-in',
          completed: false,
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        }
      ],
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      priority: 'high',
      customized: true
    });

    return {
      nextSteps,
      suggestedContent,
      optimalTiming: this.getDefaultTimeWindows(),
      personalizedGoals,
      matchedResources: []
    };
  }

  // Derive UI adaptations based on personality
  private deriveUIAdaptations(personalityData: any): UIAdaptations {
    const mbtiType = personalityData?.mbti_type || '';
    
    // Introverts might prefer darker themes
    const theme = mbtiType.includes('I') ? 'dark' : 'light';
    
    // Sensors prefer simpler interfaces
    const complexity = mbtiType.includes('S') ? 'simple' : 'standard';
    
    // Judgers like organised layouts
    const layout = mbtiType.includes('J') ? 'grid' : 'cards';

    return {
      theme,
      fontSize: 'medium',
      complexity,
      shortcuts: [],
      dashboardLayout: {
        layout,
        primaryMetrics: ['compatibility_score', 'weekly_progress', 'upcoming_tasks'],
        widgets: [
          {
            id: 'progress',
            type: 'progress-chart',
            position: { x: 0, y: 0, w: 6, h: 4 },
            settings: {}
          },
          {
            id: 'tasks',
            type: 'task-list',
            position: { x: 6, y: 0, w: 6, h: 4 },
            settings: {}
          }
        ],
        quickActions: ['check-in', 'message-partner', 'view-insights']
      },
      highlightedFeatures: []
    };
  }

  // Update profile based on user behavior
  async updateBehavior(userId: string, event: BehaviorEvent): Promise<void> {
    const profile = this.profiles.get(userId);
    if (!profile) return;

    // Update behavior metrics
    switch (event.type) {
      case 'session':
        profile.behavior.avgSessionDuration = this.updateAverage(
          profile.behavior.avgSessionDuration,
          event.duration
        );
        break;
      
      case 'feature_use':
        if (!profile.behavior.frequentlyUsedFeatures.includes(event.feature)) {
          profile.behavior.frequentlyUsedFeatures.push(event.feature);
        }
        break;
      
      case 'content_completion':
        profile.behavior.completionRates[event.contentType] = 
          (profile.behavior.completionRates[event.contentType] || 0) + 1;
        break;
      
      case 'interaction':
        profile.behavior.interactionPatterns.push(event.pattern);
        break;
    }

    // Add to learning queue for batch processing
    if (!this.learningQueue.has(userId)) {
      this.learningQueue.set(userId, []);
    }
    this.learningQueue.get(userId)?.push(event);

    // Process learning queue if it reaches threshold
    if (this.learningQueue.get(userId)?.length >= 10) {
      await this.processLearningQueue(userId);
    }
  }

  // Process accumulated behavior data to refine personalization
  private async processLearningQueue(userId: string): Promise<void> {
    const events = this.learningQueue.get(userId) || [];
    if (events.length === 0) return;

    const profile = this.profiles.get(userId);
    if (!profile) return;

    // Analyze patterns in events
    const timePatterns = events
      .filter(e => e.timestamp)
      .map(e => new Date(e.timestamp).getHours());
    
    // Update most active hours
    profile.behavior.mostActiveHours = this.findMostFrequent(timePatterns, 3);

    // Update time preference based on activity
    if (profile.behavior.mostActiveHours.length > 0) {
      const avgHour = profile.behavior.mostActiveHours.reduce((a, b) => a + b, 0) / 
                      profile.behavior.mostActiveHours.length;
      
      if (avgHour < 6) profile.preferences.timePreference = 'night';
      else if (avgHour < 12) profile.preferences.timePreference = 'morning';
      else if (avgHour < 17) profile.preferences.timePreference = 'afternoon';
      else profile.preferences.timePreference = 'evening';
    }

    // Clear processed events
    this.learningQueue.set(userId, []);

    // Save updated profile
    await this.saveProfile(profile);
  }

  // Get personalized content recommendations
  async getRecommendations(userId: string, context?: any): Promise<ContentItem[]> {
    const profile = this.profiles.get(userId) || await this.initializeProfile(userId);
    
    // Filter recommendations based on current context
    let recommendations = [...profile.recommendations.suggestedContent];
    
    if (context?.mood) {
      // Adjust recommendations based on user's current mood
      recommendations = recommendations.filter(item => {
        if (context.mood === 'stressed' && item.estimatedTime > 20) return false;
        if (context.mood === 'motivated' && item.estimatedTime < 30) return false;
        return true;
      });
    }

    if (context?.timeAvailable) {
      // Filter by available time
      recommendations = recommendations.filter(
        item => item.estimatedTime <= context.timeAvailable
      );
    }

    // Sort by relevance score
    recommendations.sort((a, b) => b.relevanceScore - a.relevanceScore);
    
    return recommendations.slice(0, 5);
  }

  // Get UI adaptations for the user
  async getUIAdaptations(userId: string): Promise<UIAdaptations> {
    const profile = this.profiles.get(userId) || await this.initializeProfile(userId);
    return profile.adaptations;
  }

  // Apply personalisation to content
  async personalizeContent(userId: string, content: any): Promise<any> {
    const profile = this.profiles.get(userId) || await this.initializeProfile(userId);
    
    // Adjust content based on preferences
    const personalizedContent = { ...content };
    
    // Adjust complexity based on content depth preference
    if (profile.preferences.contentDepth === 'basic') {
      personalizedContent.summary = this.simplifyText(content.text);
      personalizedContent.showAdvanced = false;
    } else if (profile.preferences.contentDepth === 'advanced') {
      personalizedContent.additionalResources = await this.findRelatedResources(content);
      personalizedContent.showAdvanced = true;
    }

    // Adjust format based on learning style
    if (profile.preferences.learningStyle === 'visual') {
      personalizedContent.includeVisuals = true;
      personalizedContent.preferredFormat = 'infographic';
    } else if (profile.preferences.learningStyle === 'watching') {
      personalizedContent.preferredFormat = 'video';
    }

    return personalizedContent;
  }

  // Helper methods
  private updateAverage(current: number, newValue: number): number {
    return current === 0 ? newValue : (current + newValue) / 2;
  }

  private findMostFrequent<T>(arr: T[], count: number): T[] {
    const frequency = new Map<T, number>();
    arr.forEach(item => {
      frequency.set(item, (frequency.get(item) || 0) + 1);
    });
    
    return Array.from(frequency.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, count)
      .map(entry => entry[0]);
  }

  private getDefaultTimeWindows(): TimeWindow[] {
    return [
      { dayOfWeek: 1, startHour: 19, endHour: 21, effectiveness: 0.8 },
      { dayOfWeek: 3, startHour: 19, endHour: 21, effectiveness: 0.8 },
      { dayOfWeek: 6, startHour: 10, endHour: 12, effectiveness: 0.9 }
    ];
  }

  private simplifyText(text: string): string {
    // Simplified implementation - in production, use NLP
    return text.split('.').slice(0, 3).join('.') + '.';
  }

  private async findRelatedResources(content: any): Promise<any[]> {
    // Placeholder - would query resource database
    return [];
  }

  private deserializeProfile(data: any): PersonalizationProfile {
    return {
      userId: data.user_id,
      preferences: data.preferences || {
        communicationStyle: 'detailed',
        learningStyle: 'reading',
        timePreference: 'evening',
        contentDepth: 'intermediate',
        notificationFrequency: 'moderate',
        privacyLevel: 'moderate'
      },
      behavior: data.behavior || {
        avgSessionDuration: 0,
        mostActiveHours: [19, 20, 21],
        frequentlyUsedFeatures: [],
        completionRates: {},
        interactionPatterns: [],
        responseTime: 0
      },
      recommendations: data.recommendations || {
        nextSteps: [],
        suggestedContent: [],
        optimalTiming: this.getDefaultTimeWindows(),
        personalizedGoals: [],
        matchedResources: []
      },
      adaptations: data.adaptations || {
        theme: 'auto',
        fontSize: 'medium',
        complexity: 'standard',
        shortcuts: [],
        dashboardLayout: {
          sections: ['monitoring', 'assessment', 'spiritual'],
          priority: 'analytics',
          widgets: []
        },
        highlightedFeatures: []
      }
    };
  }

  private async saveProfile(profile: PersonalizationProfile): Promise<void> {
    try {
      // Save personalization data to individual_user_profiles table
      await supabase
        .from('individual_user_profiles')
        .upsert({
          user_id: profile.userId,
          // Map personalization data to individual profile fields
          spiritual_insights_preferences: profile.preferences,
          personality_traits: {
            preferences: profile.preferences,
            behavior: profile.behavior,
            adaptations: profile.adaptations
          },
          communication_style: {
            style: profile.preferences.communicationStyle,
            learningStyle: profile.preferences.learningStyle
          },
          lifestyle_preferences: {
            timePreference: profile.preferences.timePreference,
            notificationFrequency: profile.preferences.notificationFrequency
          },
          updated_at: new Date().toISOString()
        });
    } catch (error) {
      console.warn('Could not save to individual_user_profiles, using fallback storage:', error);
      // Fallback to localStorage for development/testing
      localStorage.setItem(`personalization_${profile.userId}`, JSON.stringify(profile));
    }
  }

  private convertIndividualProfileToPersonalization(data: any): any {
    return {
      user_id: data.user_id,
      preferences: data.spiritual_insights_preferences || {
        communicationStyle: data.communication_style?.style || 'detailed',
        learningStyle: data.communication_style?.learningStyle || 'reading',
        timePreference: data.lifestyle_preferences?.timePreference || 'evening',
        contentDepth: 'intermediate',
        notificationFrequency: data.lifestyle_preferences?.notificationFrequency || 'moderate',
        privacyLevel: data.privacy_level <= 3 ? 'private' : data.privacy_level <= 5 ? 'moderate' : 'open'
      },
      behavior: data.personality_traits?.behavior || {
        avgSessionDuration: 0,
        mostActiveHours: [19, 20, 21],
        frequentlyUsedFeatures: [],
        completionRates: {},
        interactionPatterns: [],
        responseTime: 0
      },
      recommendations: {
        nextSteps: this.getNextStepsFromProfile(data),
        suggestedContent: [],
        optimalTiming: this.getDefaultTimeWindows(),
        personalizedGoals: [],
        matchedResources: []
      },
      adaptations: data.personality_traits?.adaptations || {
        theme: 'auto',
        fontSize: 'medium',
        complexity: 'standard',
        shortcuts: [],
        dashboardLayout: {
          sections: ['monitoring', 'assessment', 'spiritual'],
          priority: 'analytics',
          widgets: []
        },
        highlightedFeatures: this.getHighlightedFeaturesFromProfile(data)
      }
    };
  }

  private getNextStepsFromProfile(data: any): string[] {
    const steps = [];
    
    if (!data.psychological_assessment_completed) {
      steps.push('Complete personality assessment');
    }
    
    if (data.profile_completeness_score < 80) {
      steps.push('Complete your profile');
    }
    
    if (!data.palmistry_analysis_completed && data.spiritual_insights_preferences?.allow_palmistry) {
      steps.push('Upload palm photos for analysis');
    }
    
    if (!data.astrology_analysis_completed && data.spiritual_insights_preferences?.allow_astrology) {
      steps.push('Provide birth details for astrology');
    }
    
    return steps.length > 0 ? steps : ['Explore relationship compatibility features'];
  }

  private getHighlightedFeaturesFromProfile(data: any): string[] {
    const features = [];
    
    if (data.profile_completeness_score < 50) {
      features.push('profile-setup');
    }
    
    if (!data.psychological_assessment_completed) {
      features.push('assessment');
    }
    
    if (data.matchmaking_status === 'available') {
      features.push('matching');
    }
    
    return features;
  }

  private createDefaultProfile(userId: string): PersonalizationProfile {
    return {
      userId,
      preferences: {
        communicationStyle: 'detailed',
        learningStyle: 'reading',
        timePreference: 'evening',
        contentDepth: 'intermediate',
        notificationFrequency: 'moderate',
        privacyLevel: 'moderate'
      },
      behavior: {
        avgSessionDuration: 0,
        mostActiveHours: [19, 20, 21],
        frequentlyUsedFeatures: [],
        completionRates: {},
        interactionPatterns: [],
        responseTime: 0
      },
      recommendations: {
        nextSteps: ['Complete your profile assessment', 'Set up couple preferences'],
        suggestedContent: [],
        optimalTiming: this.getDefaultTimeWindows(),
        personalizedGoals: [],
        matchedResources: []
      },
      adaptations: {
        theme: 'auto',
        fontSize: 'medium',
        complexity: 'standard',
        shortcuts: [],
        dashboardLayout: {
          sections: ['monitoring', 'assessment', 'spiritual'],
          priority: 'analytics',
          widgets: []
        },
        highlightedFeatures: ['assessment', 'couple-setup']
      }
    };
  }
}

// Event types for behavior tracking
export interface BehaviorEvent {
  type: 'session' | 'feature_use' | 'content_completion' | 'interaction' | 'navigation';
  timestamp: Date;
  duration?: number;
  feature?: string;
  contentType?: string;
  pattern?: string;
  metadata?: Record<string, any>;
}

// Export singleton instance
export const personalizationEngine = PersonalizationEngine.getInstance();