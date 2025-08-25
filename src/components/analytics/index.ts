// Existing analytics components
export { default as RelationshipCompatibilityRadar } from './RelationshipCompatibilityRadar';
export { default as ProgressVisualization } from './ProgressVisualization';
export { default as PartnerComparisonCharts } from './PartnerComparisonCharts';
export { default as GoalTrackingDashboard } from './GoalTrackingDashboard';
export { default as RelationshipHealthMeter } from './RelationshipHealthMeter';
export { default as AnalyticsDashboard } from './AnalyticsDashboard';
export { default as MatchmakingSuccessMetrics } from './MatchmakingSuccessMetrics';

// New comprehensive analytics dashboard and components
export * from './progress';
export * from './charts';
export * from './health';
export * from './coach';
export * from './admin';

// Export hooks
export { useAnalyticsData, useChartExport } from '../hooks/useAnalyticsData';
export { useMatchmakingMetrics } from '../hooks/useMatchmakingMetrics';

// Export types
export type {
  RelationshipMetric,
  CompatibilityData,
  ProgressDataPoint,
  GoalProgress,
  Milestone,
  HealthScore,
  ComparisonData,
  ChartExportOptions,
  VisualizationConfig
} from '../types/analytics';