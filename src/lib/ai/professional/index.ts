// AI Professional Coaching Tools - Main Export Module

// Real-time Coaching Assistant
export { RealTimeCoachingAssistant } from './coaching-assistant/real-time-assistant';

// Session Analysis and Effectiveness
export { SessionEffectivenessAnalyzer } from './session-analysis/effectiveness-analyzer';

// Professional Development
export { ProfessionalDevelopmentAI } from './professional-development/skill-recommender';

// Research and Analytics
export { CoachingOutcomeResearcher } from './research-analytics/outcome-researcher';

// Ethical AI and Bias Detection
export { EthicalAIBiasDetector } from './ethical-ai/bias-detector';

// Cultural Sensitivity and Adaptation
export { CulturalSensitivityAdapter } from './ethical-ai/cultural-sensitivity';

// Type exports for external use
export type {
  RealTimeInsight,
  SessionContext,
  CulturalContext,
  ClientBehaviorPattern
} from './coaching-assistant/real-time-assistant';

export type {
  EffectivenessAnalysis,
  SessionData,
  CoachPerformanceMetrics,
  Recommendation
} from './session-analysis/effectiveness-analyzer';

export type {
  DevelopmentPlan,
  SkillAssessment,
  PeerComparison,
  CoachingCompetency
} from './professional-development/skill-recommender';

export type {
  ResearchStudy,
  ResearchOutcome,
  StudyMethodology
} from './research-analytics/outcome-researcher';

export type {
  BiasDetectionResult,
  DetectedBias,
  BiasRecommendation,
  FairnessMetrics
} from './ethical-ai/bias-detector';

export type {
  CulturalProfile,
  CulturalAdaptation,
  SensitivityAlert,
  CulturalValidation
} from './ethical-ai/cultural-sensitivity';

// Utility functions and constants
export const AI_COACHING_CONSTANTS = {
  DEFAULT_ANALYSIS_INTERVAL: 30000, // 30 seconds
  MIN_CONFIDENCE_THRESHOLD: 0.7,
  BIAS_ALERT_THRESHOLD: 0.3,
  CULTURAL_SENSITIVITY_THRESHOLD: 0.8,
  MAX_REAL_TIME_INSIGHTS: 10,
  SESSION_TIMEOUT: 3600000, // 1 hour
} as const;

export const CULTURAL_DIMENSIONS = {
  POWER_DISTANCE: ['high', 'low', 'moderate'] as const,
  INDIVIDUALISM: ['individualist', 'collectivist', 'mixed'] as const,
  COMMUNICATION: ['direct', 'indirect', 'high_context', 'low_context', 'mixed'] as const,
  TIME_ORIENTATION: ['monochronic', 'polychronic', 'mixed'] as const,
  CONFLICT_STYLE: ['direct', 'indirect', 'avoidant', 'collaborative'] as const,
} as const;

export const COACHING_COMPETENCIES = {
  CORE: [
    'active_listening',
    'powerful_questioning',
    'creating_awareness',
    'designing_actions',
    'managing_progress'
  ] as const,
  CULTURAL: [
    'cultural_competence',
    'cultural_adaptation',
    'bias_awareness',
    'inclusive_communication'
  ] as const,
  ADVANCED: [
    'systems_thinking',
    'trauma_informed',
    'neurodiversity_aware',
    'lgbtq_affirmative'
  ] as const,
} as const;

// Helper functions
export const createCulturalProfile = (
  primaryCulture: string,
  options: Partial<CulturalProfile> = {}
): CulturalProfile => ({
  primaryCulture,
  communicationStyle: 'mixed',
  collectivismIndividualism: 'mixed',
  powerDistance: 'moderate',
  uncertaintyAvoidance: 'moderate',
  genderRoles: 'transitional',
  familyStructure: 'mixed',
  timeOrientation: 'mixed',
  conflictStyle: 'collaborative',
  languagePreferences: ['en'],
  ...options
});

export const assessBiasRisk = (score: number): 'low' | 'moderate' | 'high' | 'critical' => {
  if (score >= 70) return 'critical';
  if (score >= 50) return 'high';
  if (score >= 30) return 'moderate';
  return 'low';
};

export const calculateEffectivenessScore = (dimensions: Record<string, number>): number => {
  const weights = {
    objectiveAchievement: 0.25,
    clientEngagement: 0.20,
    interventionEffectiveness: 0.20,
    culturalSensitivity: 0.15,
    coachingSkills: 0.15,
    clientProgress: 0.05
  };

  return Object.entries(dimensions).reduce((total, [key, value]) => {
    const weight = (weights as any)[key] || 0;
    return total + (value * weight);
  }, 0);
};

// AI Professional Coaching Tools Version
export const VERSION = '1.0.0' as const;

// Module metadata
export const MODULE_INFO = {
  name: 'AI Professional Coaching Tools',
  version: VERSION,
  description: 'Comprehensive AI-powered tools for professional coaching enhancement and effectiveness tracking',
  features: [
    'Real-time coaching assistance with cultural sensitivity',
    'Comprehensive session analysis and effectiveness scoring',
    'Professional development planning with skill recommendations',
    'Research design and outcome analysis tools',
    'Ethical AI framework with bias detection and mitigation',
    'Cultural competence assessment and adaptation',
    'Cross-cultural communication guidance',
    'Performance tracking and benchmarking'
  ],
  culturalSupport: [
    'Hofstede cultural dimensions framework',
    'LGBTQ+ inclusive coaching approaches',
    'Religious and spiritual integration',
    'Cross-cultural communication patterns',
    'Bias detection across cultural contexts',
    'Community-based validation processes'
  ],
  ethicalConsiderations: [
    'Bias detection and mitigation',
    'Cultural sensitivity validation',
    'Privacy protection for sensitive data',
    'Transparent AI decision making',
    'Community input and validation',
    'Continuous monitoring and improvement'
  ]
} as const;