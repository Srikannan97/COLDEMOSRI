// Export all AI components for easy importing

export { DailyInsightsFeed } from './DailyInsightsFeed';
export { SmartGoalSetter } from './SmartGoalSetter';
export { InsightCorrelationDisplay } from './InsightCorrelationDisplay';

// Re-export types for convenience
export type {
  DailyInsight,
  SmartGoal,
  GoalSuggestion,
  InsightCorrelation,
  AIAnalysisRequest,
  AIAnalysisResult,
  WeatherCorrelation,
  EnvironmentalContext,
  AIInsightsPreferences,
  InsightsAPIResponse,
  GoalsAPIResponse
} from '../../types/ai-insights';