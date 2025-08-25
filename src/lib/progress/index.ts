// =====================================================
// Progress Tracking Library Export Index
// Phase 4 Implementation
// =====================================================

export { ProgressAnalyticsEngine } from './analytics-engine';
export { PredictiveModelingEngine } from './predictive-modeling';

// Re-export all types
export * from './types';

// Utility functions
export const formatProgressScore = (score: number): string => {
  return `${score.toFixed(1)}%`;
};

export const getProgressLevel = (score: number): 'excellent' | 'good' | 'fair' | 'needs_improvement' => {
  if (score >= 85) return 'excellent';
  if (score >= 70) return 'good';
  if (score >= 55) return 'fair';
  return 'needs_improvement';
};

export const calculateProgressChange = (current: number, previous: number): number => {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
};

export const formatProgressChange = (change: number): string => {
  const sign = change >= 0 ? '+' : '';
  return `${sign}${change.toFixed(1)}%`;
};

export const getProgressTrend = (scores: number[]): 'improving' | 'stable' | 'declining' => {
  if (scores.length < 2) return 'stable';
  
  const recent = scores.slice(-3);
  const older = scores.slice(-6, -3);
  
  if (recent.length === 0 || older.length === 0) return 'stable';
  
  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
  const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
  
  const change = recentAvg - olderAvg;
  
  if (change > 2) return 'improving';
  if (change < -2) return 'declining';
  return 'stable';
};

export const generateMilestoneId = (coupleId: string, category: string, date: Date): string => {
  const timestamp = date.getTime();
  const categoryHash = category.toLowerCase().replace(/[^a-z0-9]/g, '');
  return `milestone_${coupleId}_${categoryHash}_${timestamp}`;
};

export const calculateMilestoneSignificance = (
  improvementPercentage: number,
  baselineScore: number,
  domainImportance: number = 1
): 'minor' | 'moderate' | 'major' | 'transformational' => {
  const weightedImprovement = improvementPercentage * domainImportance;
  
  if (weightedImprovement >= 30 || (baselineScore < 40 && improvementPercentage >= 20)) {
    return 'transformational';
  }
  
  if (weightedImprovement >= 20 || (baselineScore < 60 && improvementPercentage >= 15)) {
    return 'major';
  }
  
  if (weightedImprovement >= 10) {
    return 'moderate';
  }
  
  return 'minor';
};

// Constants
export const PROGRESS_DOMAINS = [
  'communication',
  'trust',
  'conflict',
  'intimacy',
  'time',
  'money',
  'family',
  'responsibility',
  'repair',
  'wellbeing',
  'sexual_intimacy',
  'affection',
  'power_equity',
  'boundaries',
  'digital_life',
  'parenting',
  'household',
  'culture_spirituality',
  'mental_health',
  'substance_use',
  'safety',
  'commitment'
] as const;

export const MILESTONE_CATEGORIES = [
  'communication',
  'trust',
  'intimacy',
  'conflict_resolution',
  'personal_growth',
  'spiritual_alignment',
  'behavioral_change',
  'relationship_skills',
  'life_goals',
  'emotional_connection'
] as const;

export const RISK_LEVELS = ['low', 'moderate', 'high', 'critical'] as const;

export const SIGNIFICANCE_LEVELS = ['minor', 'moderate', 'major', 'transformational'] as const;