import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

interface SuccessMetrics {
  totalMatches: number;
  successfulMatches: number;
  successRate: number;
  averageResponseTime: number;
  userSatisfactionScore: number;
  retentionRate: number;
  trendData: Array<{
    date: string;
    successRate: number;
    averageSuccessRate: number;
    matches: number;
  }>;
}

interface CohortData {
  cohort: string;
  users: number;
  retention1w: number;
  retention1m: number;
  retention3m: number;
  retention6m: number;
  successRate: number;
}

interface ABTest {
  id: string;
  name: string;
  status: 'running' | 'completed' | 'paused';
  startDate: Date;
  endDate?: Date;
  variants: Array<{
    name: string;
    participants: number;
    conversionRate: number;
    successRate: number;
  }>;
  significance: number;
  winner?: string;
}

interface SuccessFactors {
  factor: string;
  correlation: number;
  impact: 'high' | 'medium' | 'low';
  trend: 'increasing' | 'stable' | 'decreasing';
}

interface PredictiveInsight {
  id: string;
  type: 'success_probability' | 'match_quality' | 'user_churn' | 'engagement';
  title: string;
  prediction: number;
  confidence: number;
  factors: string[];
  recommendation: string;
  impact: 'high' | 'medium' | 'low';
}

interface SuccessStory {
  id: string;
  anonymizedData: {
    matchDate: Date;
    relationshipDuration: number;
    compatibilityScore: number;
    successFactors: string[];
  };
  outcome: 'engaged' | 'married' | 'long_term_relationship' | 'ongoing';
  aggregatedMetrics: Record<string, number>;
}

interface PerformanceMetrics {
  averageProcessingTime: number;
  throughput: number;
  uptime: number;
  errorRate: number;
  trends: Array<{
    timestamp: string;
    responseTime: number;
    throughput: number;
    errorCount: number;
  }>;
}

export const useMatchmakingMetrics = (timeframe: string = '30d') => {
  const [successMetrics, setSuccessMetrics] = useState<SuccessMetrics | null>(null);
  const [cohortData, setCohortData] = useState<CohortData[] | null>(null);
  const [abTests, setAbTests] = useState<ABTest[] | null>(null);
  const [successFactors, setSuccessFactors] = useState<SuccessFactors[] | null>(null);
  const [predictiveInsights, setPredictiveInsights] = useState<PredictiveInsight[] | null>(null);
  const [successStories, setSuccessStories] = useState<SuccessStory[] | null>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getTimeframeDays = (timeframe: string): number => {
    switch (timeframe) {
      case '7d': return 7;
      case '30d': return 30;
      case '90d': return 90;
      case '180d': return 180;
      case '1y': return 365;
      default: return 30;
    }
  };

  const fetchSuccessMetrics = useCallback(async () => {
    try {
      const days = getTimeframeDays(timeframe);
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      // Fetch match success data
      const { data: matchData, error: matchError } = await supabase
        .from('compatibility_results')
        .select(`
          id,
          created_at,
          anonymous_compatibility_result,
          user_satisfaction_rating,
          relationship_outcome
        `)
        .gte('created_at', startDate.toISOString());

      if (matchError) throw matchError;

      // Calculate metrics
      const totalMatches = matchData?.length || 0;
      const successfulMatches = matchData?.filter(match => 
        match.relationship_outcome === 'ongoing' || 
        match.relationship_outcome === 'engaged' ||
        match.relationship_outcome === 'married'
      ).length || 0;

      const successRate = totalMatches > 0 ? successfulMatches / totalMatches : 0;
      const averageSatisfaction = matchData?.reduce((sum, match) => 
        sum + (match.user_satisfaction_rating || 0), 0
      ) / (matchData?.length || 1) || 0;

      // Generate trend data (mock for demonstration)
      const trendData = Array.from({ length: Math.min(days, 30) }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        return {
          date: date.toISOString().split('T')[0],
          successRate: successRate + (Math.random() - 0.5) * 0.1,
          averageSuccessRate: successRate,
          matches: Math.floor(totalMatches / days) + Math.floor(Math.random() * 10)
        };
      }).reverse();

      setSuccessMetrics({
        totalMatches,
        successfulMatches,
        successRate,
        averageResponseTime: 15 + Math.random() * 10, // Mock response time
        userSatisfactionScore: averageSatisfaction,
        retentionRate: 0.75 + Math.random() * 0.2, // Mock retention
        trendData
      });

    } catch (err) {
      console.error('Error fetching success metrics:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch success metrics');
    }
  }, [timeframe]);

  const fetchCohortData = useCallback(async () => {
    try {
      // Mock cohort data (in real implementation, this would come from user analytics)
      const cohorts = [
        'Jan 2024', 'Feb 2024', 'Mar 2024', 'Apr 2024', 'May 2024', 'Jun 2024'
      ];

      const cohortData: CohortData[] = cohorts.map(cohort => ({
        cohort,
        users: Math.floor(Math.random() * 1000) + 500,
        retention1w: Math.random() * 20 + 75,
        retention1m: Math.random() * 15 + 65,
        retention3m: Math.random() * 20 + 50,
        retention6m: Math.random() * 25 + 35,
        successRate: Math.random() * 0.3 + 0.5
      }));

      setCohortData(cohortData);
    } catch (err) {
      console.error('Error fetching cohort data:', err);
    }
  }, []);

  const fetchABTests = useCallback(async () => {
    try {
      // Mock A/B test data
      const tests: ABTest[] = [
        {
          id: 'test-1',
          name: 'Enhanced Compatibility Algorithm',
          status: 'running',
          startDate: new Date('2024-08-01'),
          variants: [
            {
              name: 'Control',
              participants: 2500,
              conversionRate: 0.12,
              successRate: 0.68
            },
            {
              name: 'Enhanced Algorithm',
              participants: 2600,
              conversionRate: 0.15,
              successRate: 0.72
            }
          ],
          significance: 0.97
        },
        {
          id: 'test-2',
          name: 'Onboarding Flow Optimization',
          status: 'completed',
          startDate: new Date('2024-07-15'),
          endDate: new Date('2024-08-15'),
          variants: [
            {
              name: 'Original Flow',
              participants: 1800,
              conversionRate: 0.45,
              successRate: 0.65
            },
            {
              name: 'Streamlined Flow',
              participants: 1750,
              conversionRate: 0.52,
              successRate: 0.67
            }
          ],
          significance: 0.94,
          winner: 'Streamlined Flow'
        }
      ];

      setAbTests(tests);
    } catch (err) {
      console.error('Error fetching A/B tests:', err);
    }
  }, []);

  const fetchSuccessFactors = useCallback(async () => {
    try {
      // Mock success factor correlations
      const factors: SuccessFactors[] = [
        {
          factor: 'Profile Completion',
          correlation: 0.72,
          impact: 'high',
          trend: 'increasing'
        },
        {
          factor: 'Spiritual Compatibility',
          correlation: 0.68,
          impact: 'high',
          trend: 'stable'
        },
        {
          factor: 'Communication Frequency',
          correlation: 0.55,
          impact: 'medium',
          trend: 'increasing'
        },
        {
          factor: 'Geographic Proximity',
          correlation: 0.42,
          impact: 'medium',
          trend: 'stable'
        },
        {
          factor: 'Age Difference',
          correlation: -0.28,
          impact: 'low',
          trend: 'decreasing'
        },
        {
          factor: 'Response Time',
          correlation: -0.35,
          impact: 'medium',
          trend: 'stable'
        }
      ];

      setSuccessFactors(factors);
    } catch (err) {
      console.error('Error fetching success factors:', err);
    }
  }, []);

  const fetchPredictiveInsights = useCallback(async () => {
    try {
      // Mock predictive insights
      const insights: PredictiveInsight[] = [
        {
          id: 'insight-1',
          type: 'success_probability',
          title: 'Match Success Probability Forecast',
          prediction: 0.73,
          confidence: 0.89,
          factors: ['Profile Quality', 'Communication Pattern', 'Timing'],
          recommendation: 'Focus on improving profile completion rates to increase success probability.',
          impact: 'high'
        },
        {
          id: 'insight-2',
          type: 'user_churn',
          title: 'User Churn Risk Assessment',
          prediction: 0.18,
          confidence: 0.82,
          factors: ['Engagement Level', 'Match Quality', 'Response Rate'],
          recommendation: 'Implement proactive engagement strategies for at-risk users.',
          impact: 'medium'
        },
        {
          id: 'insight-3',
          type: 'match_quality',
          title: 'Match Quality Optimization',
          prediction: 0.85,
          confidence: 0.91,
          factors: ['Algorithm Updates', 'User Feedback', 'Success Patterns'],
          recommendation: 'Deploy enhanced matching algorithm to improve quality scores.',
          impact: 'high'
        }
      ];

      setPredictiveInsights(insights);
    } catch (err) {
      console.error('Error fetching predictive insights:', err);
    }
  }, []);

  const fetchSuccessStories = useCallback(async () => {
    try {
      // Fetch anonymized success stories
      const { data: storiesData, error: storiesError } = await supabase
        .from('compatibility_results')
        .select(`
          id,
          created_at,
          anonymous_compatibility_result,
          relationship_outcome
        `)
        .in('relationship_outcome', ['engaged', 'married', 'long_term_relationship'])
        .limit(10);

      if (storiesError) throw storiesError;

      const stories: SuccessStory[] = storiesData?.map(story => ({
        id: story.id,
        anonymizedData: {
          matchDate: new Date(story.created_at),
          relationshipDuration: Math.floor(Math.random() * 24) + 3, // 3-27 months
          compatibilityScore: 0.7 + Math.random() * 0.3, // 70-100%
          successFactors: [
            'Strong Communication',
            'Spiritual Alignment',
            'Shared Values',
            'Physical Attraction'
          ].slice(0, Math.floor(Math.random() * 3) + 2)
        },
        outcome: story.relationship_outcome as any,
        aggregatedMetrics: {
          communicationScore: Math.random() * 30 + 70,
          compatibilityScore: Math.random() * 25 + 75,
          satisfactionScore: Math.random() * 20 + 80
        }
      })) || [];

      setSuccessStories(stories);
    } catch (err) {
      console.error('Error fetching success stories:', err);
    }
  }, []);

  const fetchPerformanceMetrics = useCallback(async () => {
    try {
      // Mock performance data
      const trends = Array.from({ length: 24 }, (_, i) => {
        const timestamp = new Date();
        timestamp.setHours(timestamp.getHours() - i);
        return {
          timestamp: timestamp.toISOString(),
          responseTime: 150 + Math.random() * 50,
          throughput: Math.floor(Math.random() * 100) + 200,
          errorCount: Math.floor(Math.random() * 5)
        };
      }).reverse();

      const metrics: PerformanceMetrics = {
        averageProcessingTime: 175,
        throughput: 250,
        uptime: 0.9985,
        errorRate: 0.0015,
        trends
      };

      setPerformanceMetrics(metrics);
    } catch (err) {
      console.error('Error fetching performance metrics:', err);
    }
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await Promise.all([
        fetchSuccessMetrics(),
        fetchCohortData(),
        fetchABTests(),
        fetchSuccessFactors(),
        fetchPredictiveInsights(),
        fetchSuccessStories(),
        fetchPerformanceMetrics()
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh data');
    } finally {
      setLoading(false);
    }
  }, [
    fetchSuccessMetrics,
    fetchCohortData,
    fetchABTests,
    fetchSuccessFactors,
    fetchPredictiveInsights,
    fetchSuccessStories,
    fetchPerformanceMetrics
  ]);

  const exportData = useCallback(async (type: string) => {
    try {
      let dataToExport: any = {};

      switch (type) {
        case 'dashboard':
          dataToExport = { successMetrics };
          break;
        case 'cohorts':
          dataToExport = { cohortData };
          break;
        case 'abtests':
          dataToExport = { abTests };
          break;
        case 'correlations':
          dataToExport = { successFactors };
          break;
        case 'predictions':
          dataToExport = { predictiveInsights };
          break;
        case 'stories':
          dataToExport = { successStories };
          break;
        case 'performance':
          dataToExport = { performanceMetrics };
          break;
        default:
          dataToExport = {
            successMetrics,
            cohortData,
            abTests,
            successFactors,
            predictiveInsights,
            successStories,
            performanceMetrics
          };
      }

      // Create and download file
      const dataStr = JSON.stringify(dataToExport, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `matchmaking-metrics-${type}-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting data:', err);
    }
  }, [
    successMetrics,
    cohortData,
    abTests,
    successFactors,
    predictiveInsights,
    successStories,
    performanceMetrics
  ]);

  // Initial data load
  useEffect(() => {
    refreshData();
  }, [timeframe, refreshData]);

  return {
    successMetrics,
    cohortData,
    abTests,
    successFactors,
    predictiveInsights,
    successStories,
    performanceMetrics,
    loading,
    error,
    refreshData,
    exportData
  };
};