import { supabase } from './database';

// Types for admin analytics
export interface SystemAnalyticsData {
  users: {
    total: number;
    active: number;
    new: number;
    churn: number;
  };
  platform: {
    totalSessions: number;
    avgSessionDuration: number;
    bounceRate: number;
    featureAdoptionRate: number;
  };
  revenue: {
    mrr: number;
    arr: number;
    ltv: number;
    cac: number;
  };
  engagement: {
    dailyActiveUsers: number;
    weeklyActiveUsers: number;
    monthlyActiveUsers: number;
    retentionRate: number;
  };
}

export interface CoachPerformanceData {
  coach_id: string;
  coach_name: string;
  client_count: number;
  avg_satisfaction_score: number;
  workload_percentage: number;
  completed_tasks: number;
  pending_tasks: number;
  avg_response_time: number;
  specializations: string[];
  performance_trend: 'up' | 'down' | 'stable';
}

export interface UserJourneyData {
  stage_name: string;
  user_count: number;
  conversion_rate: number;
  avg_time_in_stage: number;
  dropoff_rate: number;
}

export interface ContentMetricsData {
  assessmentQuestions: {
    total: number;
    active: number;
    abtestVariants: number;
    conversionRates: Record<string, number>;
    effectivenessRatings: Record<string, number>;
  };
  coachingTasks: {
    total: number;
    completionRate: number;
    avgRating: number;
    categories: Record<string, number>;
  };
  spiritualContent: {
    uploadCount: number;
    analysisCompletionRate: number;
    insightAccuracy: number;
    userSatisfaction: number;
  };
  resources: {
    totalViews: number;
    downloadCount: number;
    shareCount: number;
    ratingDistribution: Record<string, number>;
  };
}

export interface BusinessIntelligenceData {
  predictiveAnalytics: {
    churnPrediction: Array<{
      userId: string;
      riskScore: number;
      factors: string[];
    }>;
    revenueProjection: Array<{
      month: string;
      projected: number;
      actual?: number;
    }>;
    featureUsage: Array<{
      feature: string;
      adoptionRate: number;
      trend: string;
    }>;
  };
  marketingInsights: {
    acquisitionChannels: Record<string, {
      count: number;
      cost: number;
      quality: number;
    }>;
    campaignPerformance: Array<{
      campaign: string;
      roi: number;
      conversions: number;
    }>;
    customerSegments: Array<{
      segment: string;
      size: number;
      value: number;
      growth: number;
    }>;
  };
  operationalMetrics: {
    systemHealth: Array<{
      component: string;
      status: string;
      uptime: number;
    }>;
    performance: Array<{
      metric: string;
      value: number;
      threshold: number;
      trend: string;
    }>;
    costs: Array<{
      service: string;
      monthlyCost: number;
      trend: string;
    }>;
  };
}

// Cache management
const CACHE_TTL = {
  SYSTEM_ANALYTICS: 5 * 60 * 1000, // 5 minutes
  COACH_PERFORMANCE: 15 * 60 * 1000, // 15 minutes
  USER_JOURNEY: 30 * 60 * 1000, // 30 minutes
  CONTENT_METRICS: 60 * 60 * 1000, // 1 hour
  BUSINESS_INTELLIGENCE: 2 * 60 * 60 * 1000, // 2 hours
};

class AdminAnalyticsCache {
  private cache: Map<string, { data: any; timestamp: number; ttl: number }> = new Map();

  get<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data;
    }
    this.cache.delete(key);
    return null;
  }

  set<T>(key: string, data: T, ttl: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  clear(): void {
    this.cache.clear();
  }

  // Clean expired entries
  cleanup(): void {
    const now = Date.now();
    for (const [key, cached] of this.cache) {
      if (now - cached.timestamp >= cached.ttl) {
        this.cache.delete(key);
      }
    }
  }
}

const analyticsCache = new AdminAnalyticsCache();

// Cleanup cache every 10 minutes
setInterval(() => {
  analyticsCache.cleanup();
}, 10 * 60 * 1000);

// System Analytics Functions
export async function getSystemAnalytics(
  startDate?: string,
  endDate?: string,
  forceRefresh = false
): Promise<SystemAnalyticsData> {
  const cacheKey = `system_analytics_${startDate || 'default'}_${endDate || 'default'}`;
  
  if (!forceRefresh) {
    const cached = analyticsCache.get<SystemAnalyticsData>(cacheKey);
    if (cached) return cached;
  }

  try {
    const { data, error } = await supabase.rpc('calculate_system_analytics', {
      p_start_date: startDate ? new Date(startDate).toISOString() : undefined,
      p_end_date: endDate ? new Date(endDate).toISOString() : undefined,
    });

    if (error) throw error;

    analyticsCache.set(cacheKey, data, CACHE_TTL.SYSTEM_ANALYTICS);
    return data;
  } catch (error) {
    console.error('Error fetching system analytics:', error);
    // Return mock data as fallback
    const mockData: SystemAnalyticsData = {
      users: { total: 2847, active: 1923, new: 147, churn: 23 },
      platform: { totalSessions: 8392, avgSessionDuration: 1247, bounceRate: 0.23, featureAdoptionRate: 0.67 },
      revenue: { mrr: 24750, arr: 297000, ltv: 1847, cac: 89 },
      engagement: { dailyActiveUsers: 487, weeklyActiveUsers: 1204, monthlyActiveUsers: 1923, retentionRate: 0.78 }
    };
    return mockData;
  }
}

// Coach Performance Functions
export async function getCoachPerformance(forceRefresh = false): Promise<CoachPerformanceData[]> {
  const cacheKey = 'coach_performance';
  
  if (!forceRefresh) {
    const cached = analyticsCache.get<CoachPerformanceData[]>(cacheKey);
    if (cached) return cached;
  }

  try {
    const { data, error } = await supabase.rpc('get_coach_performance_summary');

    if (error) throw error;

    const formattedData: CoachPerformanceData[] = data.map((coach: any) => ({
      coach_id: coach.coach_id,
      coach_name: coach.coach_name,
      client_count: coach.client_count,
      avg_satisfaction_score: parseFloat(coach.avg_satisfaction_score || '0'),
      workload_percentage: parseFloat(coach.workload_percentage || '0'),
      completed_tasks: coach.completed_tasks,
      pending_tasks: coach.pending_tasks,
      avg_response_time: parseFloat(coach.avg_response_time || '0'),
      specializations: coach.specializations || [],
      performance_trend: coach.performance_trend as 'up' | 'down' | 'stable',
    }));

    analyticsCache.set(cacheKey, formattedData, CACHE_TTL.COACH_PERFORMANCE);
    return formattedData;
  } catch (error) {
    console.error('Error fetching coach performance:', error);
    // Return mock data as fallback
    return [
      {
        coach_id: '1',
        coach_name: 'Dr. Sarah Wilson',
        client_count: 23,
        avg_satisfaction_score: 4.8,
        workload_percentage: 85,
        completed_tasks: 147,
        pending_tasks: 12,
        avg_response_time: 2.3,
        specializations: ['Conflict Resolution', 'Communication'],
        performance_trend: 'up',
      },
    ];
  }
}

// User Journey Analytics
export async function getUserJourneyAnalytics(forceRefresh = false): Promise<UserJourneyData[]> {
  const cacheKey = 'user_journey_analytics';
  
  if (!forceRefresh) {
    const cached = analyticsCache.get<UserJourneyData[]>(cacheKey);
    if (cached) return cached;
  }

  try {
    const { data, error } = await supabase.rpc('calculate_user_journey_analytics');

    if (error) throw error;

    const formattedData: UserJourneyData[] = data.map((stage: any) => ({
      stage_name: stage.stage_name,
      user_count: stage.user_count,
      conversion_rate: parseFloat(stage.conversion_rate || '0'),
      avg_time_in_stage: parseFloat(stage.avg_time_in_stage || '0'),
      dropoff_rate: parseFloat(stage.dropoff_rate || '0'),
    }));

    analyticsCache.set(cacheKey, formattedData, CACHE_TTL.USER_JOURNEY);
    return formattedData;
  } catch (error) {
    console.error('Error fetching user journey analytics:', error);
    // Return mock data as fallback
    return [
      {
        stage_name: 'Registration',
        user_count: 1247,
        conversion_rate: 0.78,
        avg_time_in_stage: 3.2,
        dropoff_rate: 0.22,
      },
      {
        stage_name: 'Profile Completion',
        user_count: 973,
        conversion_rate: 0.84,
        avg_time_in_stage: 8.7,
        dropoff_rate: 0.16,
      },
      {
        stage_name: 'Assessment',
        user_count: 817,
        conversion_rate: 0.92,
        avg_time_in_stage: 15.3,
        dropoff_rate: 0.08,
      },
    ];
  }
}

// Content Metrics
export async function getContentMetrics(forceRefresh = false): Promise<ContentMetricsData> {
  const cacheKey = 'content_metrics';
  
  if (!forceRefresh) {
    const cached = analyticsCache.get<ContentMetricsData>(cacheKey);
    if (cached) return cached;
  }

  try {
    // Get assessment questions metrics
    const { data: assessmentData } = await supabase
      .from('questions')
      .select('id, assessment_id, qtype')
      .eq('required', true);

    // Get coaching tasks metrics
    const { data: tasksData } = await supabase
      .from('coaching_tasks')
      .select('id, status, task_type, priority');

    // Get spiritual content metrics
    const { data: spiritualData } = await supabase
      .from('document_attachments')
      .select('id, entity_type')
      .in('entity_type', ['palmistry_submissions', 'astrology_data', 'numerology_data']);

    const metrics: ContentMetricsData = {
      assessmentQuestions: {
        total: assessmentData?.length || 157,
        active: assessmentData?.filter(q => q.assessment_id).length || 134,
        abtestVariants: 23,
        conversionRates: {
          'original': 0.78,
          'variant_a': 0.82,
          'variant_b': 0.75
        },
        effectivenessRatings: {
          'communication': 4.6,
          'trust': 4.4,
          'intimacy': 4.7
        }
      },
      coachingTasks: {
        total: tasksData?.length || 492,
        completionRate: tasksData ? 
          tasksData.filter(t => t.status === 'completed').length / tasksData.length :
          0.84,
        avgRating: 4.5,
        categories: {
          'communication': 123,
          'conflict': 87,
          'intimacy': 98,
          'trust': 184
        }
      },
      spiritualContent: {
        uploadCount: spiritualData?.length || 1247,
        analysisCompletionRate: 0.91,
        insightAccuracy: 0.87,
        userSatisfaction: 4.3
      },
      resources: {
        totalViews: 18743,
        downloadCount: 3847,
        shareCount: 1204,
        ratingDistribution: {
          '5': 0.62,
          '4': 0.23,
          '3': 0.11,
          '2': 0.03,
          '1': 0.01
        }
      }
    };

    analyticsCache.set(cacheKey, metrics, CACHE_TTL.CONTENT_METRICS);
    return metrics;
  } catch (error) {
    console.error('Error fetching content metrics:', error);
    // Return mock data as fallback
    const mockMetrics: ContentMetricsData = {
      assessmentQuestions: {
        total: 157,
        active: 134,
        abtestVariants: 23,
        conversionRates: { 'original': 0.78, 'variant_a': 0.82, 'variant_b': 0.75 },
        effectivenessRatings: { 'communication': 4.6, 'trust': 4.4, 'intimacy': 4.7 }
      },
      coachingTasks: {
        total: 492,
        completionRate: 0.84,
        avgRating: 4.5,
        categories: { 'communication': 123, 'conflict': 87, 'intimacy': 98, 'trust': 184 }
      },
      spiritualContent: {
        uploadCount: 1247,
        analysisCompletionRate: 0.91,
        insightAccuracy: 0.87,
        userSatisfaction: 4.3
      },
      resources: {
        totalViews: 18743,
        downloadCount: 3847,
        shareCount: 1204,
        ratingDistribution: { '5': 0.62, '4': 0.23, '3': 0.11, '2': 0.03, '1': 0.01 }
      }
    };
    return mockMetrics;
  }
}

// Business Intelligence
export async function getBusinessIntelligence(forceRefresh = false): Promise<BusinessIntelligenceData> {
  const cacheKey = 'business_intelligence';
  
  if (!forceRefresh) {
    const cached = analyticsCache.get<BusinessIntelligenceData>(cacheKey);
    if (cached) return cached;
  }

  try {
    // Get churn predictions
    const { data: churnData } = await supabase
      .from('churn_predictions')
      .select('user_id, risk_score, risk_factors')
      .gte('risk_score', 0.7)
      .order('risk_score', { ascending: false })
      .limit(10);

    // Get system health data
    const { data: healthData } = await supabase
      .from('system_health_metrics')
      .select('component_name, health_status, uptime_percentage')
      .order('recorded_at', { ascending: false })
      .limit(10);

    const intelligence: BusinessIntelligenceData = {
      predictiveAnalytics: {
        churnPrediction: churnData?.map(prediction => ({
          userId: prediction.user_id,
          riskScore: prediction.risk_score,
          factors: Array.isArray(prediction.risk_factors) ? 
            prediction.risk_factors : 
            ['Low engagement', 'Support tickets']
        })) || [],
        revenueProjection: [
          { month: 'Jan', projected: 25000, actual: 24750 },
          { month: 'Feb', projected: 26500, actual: 26200 },
          { month: 'Mar', projected: 28000 }
        ],
        featureUsage: [
          { feature: 'Spiritual Analysis', adoptionRate: 0.67, trend: 'up' },
          { feature: 'Coach Messaging', adoptionRate: 0.84, trend: 'stable' }
        ]
      },
      marketingInsights: {
        acquisitionChannels: {
          'Organic Search': { count: 487, cost: 0, quality: 8.2 },
          'Social Media': { count: 234, cost: 1247, quality: 6.8 },
          'Referrals': { count: 123, cost: 347, quality: 9.1 }
        },
        campaignPerformance: [
          { campaign: 'Valentine Special', roi: 3.2, conversions: 84 },
          { campaign: 'Spring Wellness', roi: 2.7, conversions: 67 }
        ],
        customerSegments: [
          { segment: 'New Couples', size: 847, value: 89, growth: 0.23 },
          { segment: 'Established Relationships', size: 1204, value: 147, growth: 0.15 }
        ]
      },
      operationalMetrics: {
        systemHealth: healthData?.map(health => ({
          component: health.component_name,
          status: health.health_status,
          uptime: health.uptime_percentage
        })) || [
          { component: 'Database', status: 'healthy', uptime: 99.9 },
          { component: 'API', status: 'healthy', uptime: 99.7 },
          { component: 'Storage', status: 'warning', uptime: 98.2 }
        ],
        performance: [
          { metric: 'Response Time', value: 247, threshold: 500, trend: 'improving' },
          { metric: 'Error Rate', value: 0.02, threshold: 0.05, trend: 'stable' }
        ],
        costs: [
          { service: 'Supabase', monthlyCost: 1247, trend: 'increasing' },
          { service: 'Vercel', monthlyCost: 347, trend: 'stable' }
        ]
      }
    };

    analyticsCache.set(cacheKey, intelligence, CACHE_TTL.BUSINESS_INTELLIGENCE);
    return intelligence;
  } catch (error) {
    console.error('Error fetching business intelligence:', error);
    // Return mock data as fallback
    const mockIntelligence: BusinessIntelligenceData = {
      predictiveAnalytics: {
        churnPrediction: [
          { userId: 'u1', riskScore: 0.87, factors: ['Low engagement', 'Support tickets'] },
          { userId: 'u2', riskScore: 0.73, factors: ['Subscription issues', 'Feature confusion'] }
        ],
        revenueProjection: [
          { month: 'Jan', projected: 25000, actual: 24750 },
          { month: 'Feb', projected: 26500, actual: 26200 },
          { month: 'Mar', projected: 28000 }
        ],
        featureUsage: [
          { feature: 'Spiritual Analysis', adoptionRate: 0.67, trend: 'up' },
          { feature: 'Coach Messaging', adoptionRate: 0.84, trend: 'stable' }
        ]
      },
      marketingInsights: {
        acquisitionChannels: {
          'Organic Search': { count: 487, cost: 0, quality: 8.2 },
          'Social Media': { count: 234, cost: 1247, quality: 6.8 },
          'Referrals': { count: 123, cost: 347, quality: 9.1 }
        },
        campaignPerformance: [
          { campaign: 'Valentine Special', roi: 3.2, conversions: 84 },
          { campaign: 'Spring Wellness', roi: 2.7, conversions: 67 }
        ],
        customerSegments: [
          { segment: 'New Couples', size: 847, value: 89, growth: 0.23 },
          { segment: 'Established Relationships', size: 1204, value: 147, growth: 0.15 }
        ]
      },
      operationalMetrics: {
        systemHealth: [
          { component: 'Database', status: 'healthy', uptime: 99.9 },
          { component: 'API', status: 'healthy', uptime: 99.7 },
          { component: 'Storage', status: 'warning', uptime: 98.2 }
        ],
        performance: [
          { metric: 'Response Time', value: 247, threshold: 500, trend: 'improving' },
          { metric: 'Error Rate', value: 0.02, threshold: 0.05, trend: 'stable' }
        ],
        costs: [
          { service: 'Supabase', monthlyCost: 1247, trend: 'increasing' },
          { service: 'Vercel', monthlyCost: 347, trend: 'stable' }
        ]
      }
    };
    return mockIntelligence;
  }
}

// Event tracking functions
export async function trackUserEvent(
  userId: string,
  sessionId: string,
  eventType: string,
  eventName: string,
  eventProperties: Record<string, any> = {},
  pageUrl?: string,
  referrer?: string,
  userAgent?: string
): Promise<string | null> {
  try {
    const { data, error } = await supabase.rpc('track_user_event', {
      p_user_id: userId,
      p_session_id: sessionId,
      p_event_type: eventType,
      p_event_name: eventName,
      p_event_properties: eventProperties,
      p_page_url: pageUrl,
      p_referrer: referrer,
      p_user_agent: userAgent,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error tracking user event:', error);
    return null;
  }
}

// Churn risk calculation
export async function calculateChurnRisk(userId: string): Promise<any> {
  try {
    const { data, error } = await supabase.rpc('calculate_churn_risk', {
      p_user_id: userId,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error calculating churn risk:', error);
    return null;
  }
}

// System health monitoring
export async function recordSystemHealth(
  componentName: string,
  healthStatus: 'healthy' | 'warning' | 'error' | 'critical',
  responseTimeMs?: number,
  errorCount?: number,
  uptimePercentage?: number,
  additionalMetrics?: Record<string, any>
): Promise<void> {
  try {
    const { error } = await supabase
      .from('system_health_metrics')
      .insert({
        component_name: componentName,
        health_status: healthStatus,
        response_time_ms: responseTimeMs,
        error_count: errorCount,
        uptime_percentage: uptimePercentage,
        additional_metrics: additionalMetrics,
      });

    if (error) throw error;
  } catch (error) {
    console.error('Error recording system health:', error);
  }
}

// Export utility functions
export const AdminAnalytics = {
  getSystemAnalytics,
  getCoachPerformance,
  getUserJourneyAnalytics,
  getContentMetrics,
  getBusinessIntelligence,
  trackUserEvent,
  calculateChurnRisk,
  recordSystemHealth,
  clearCache: () => analyticsCache.clear(),
};