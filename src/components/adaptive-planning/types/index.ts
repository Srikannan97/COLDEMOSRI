// Types for Adaptive Coaching Plan System
export interface CoachingPlan {
  id: string;
  coupleId: string;
  title: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  status: 'active' | 'paused' | 'completed' | 'archived';
  adaptationLevel: 'low' | 'medium' | 'high';
  goals: CoachingGoal[];
  tasks: CoachingTask[];
  milestones: Milestone[];
  adaptationHistory: AdaptationRecord[];
  seasonalPatterns: SeasonalPattern[];
  obstacleLog: ObstacleRecord[];
  successMetrics: SuccessMetric[];
}

export interface CoachingGoal {
  id: string;
  planId: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  targetDate: Date;
  originalTargetDate: Date;
  status: 'pending' | 'in_progress' | 'completed' | 'paused' | 'adjusted';
  progressPercentage: number;
  adaptationCount: number;
  tags: string[];
  partnerAlignment: PartnerAlignment;
}

export interface CoachingTask {
  id: string;
  goalId: string;
  title: string;
  description: string;
  type: 'individual' | 'couple' | 'reflection' | 'action' | 'communication';
  difficulty: 1 | 2 | 3 | 4 | 5;
  originalDifficulty: 1 | 2 | 3 | 4 | 5;
  estimatedDuration: number; // minutes
  actualDuration?: number;
  dueDate: Date;
  originalDueDate: Date;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped' | 'adapted';
  completionRate: number;
  engagementScore: number;
  effectiveness: number;
  adaptationReason?: string;
  alternativeApproaches: string[];
  resources: TaskResource[];
  feedback: TaskFeedback[];
}

export interface Milestone {
  id: string;
  planId: string;
  title: string;
  description: string;
  targetDate: Date;
  achievedDate?: Date;
  status: 'pending' | 'achieved' | 'missed' | 'adjusted';
  significance: 'minor' | 'moderate' | 'major' | 'critical';
  celebrationPlan?: string;
  impactAssessment?: string;
}

export interface AdaptationRecord {
  id: string;
  planId: string;
  timestamp: Date;
  type: 'goal_adjustment' | 'task_modification' | 'timeline_change' | 'difficulty_calibration' | 'approach_change';
  trigger: 'progress_pattern' | 'life_event' | 'obstacle' | 'success_amplification' | 'seasonal_pattern';
  description: string;
  previousState: any;
  newState: any;
  reasoningProcess: string[];
  confidence: number;
  effectiveness?: number; // measured after adaptation
}

export interface SeasonalPattern {
  id: string;
  name: string;
  type: 'annual' | 'monthly' | 'weekly' | 'custom';
  startDate: Date;
  endDate?: Date;
  recurrence: 'yearly' | 'monthly' | 'weekly' | 'once';
  impact: 'positive' | 'negative' | 'neutral' | 'mixed';
  severity: 'low' | 'medium' | 'high';
  description: string;
  proactiveActions: string[];
  supportResources: string[];
  historicalData: SeasonalData[];
}

export interface ObstacleRecord {
  id: string;
  planId: string;
  title: string;
  description: string;
  type: 'time_constraint' | 'motivation' | 'communication' | 'external_pressure' | 'skill_gap' | 'other';
  severity: 'low' | 'medium' | 'high' | 'critical';
  frequency: 'rare' | 'occasional' | 'frequent' | 'persistent';
  firstEncountered: Date;
  lastEncountered: Date;
  occurrenceCount: number;
  successfulInterventions: Intervention[];
  failedInterventions: Intervention[];
  alternativeApproaches: AlternativeApproach[];
  resolutionStrategies: ResolutionStrategy[];
}

export interface SuccessMetric {
  id: string;
  planId: string;
  name: string;
  type: 'progress_velocity' | 'engagement_level' | 'satisfaction_score' | 'goal_completion_rate' | 'relationship_quality';
  currentValue: number;
  targetValue: number;
  historicalValues: MetricHistory[];
  trendDirection: 'improving' | 'stable' | 'declining';
  lastUpdated: Date;
  adaptationTrigger: boolean; // true if this metric can trigger adaptations
}

export interface PartnerAlignment {
  partner1Commitment: number; // 1-10 scale
  partner2Commitment: number;
  alignmentScore: number; // calculated alignment between partners
  syncStatus: 'synchronized' | 'misaligned' | 'conflicting';
  lastSyncDate: Date;
  syncNotes: string;
}

export interface TaskResource {
  id: string;
  type: 'article' | 'video' | 'exercise' | 'tool' | 'template' | 'book' | 'app';
  title: string;
  url?: string;
  description: string;
  effectiveness: number;
  usageCount: number;
  lastUsed?: Date;
}

export interface TaskFeedback {
  id: string;
  taskId: string;
  userId: string;
  rating: number; // 1-5 scale
  difficulty: number; // 1-5 scale
  helpfulness: number; // 1-5 scale
  comments: string;
  suggestions: string[];
  timestamp: Date;
}

export interface Intervention {
  id: string;
  type: 'resource_reallocation' | 'approach_change' | 'goal_modification' | 'support_increase' | 'timeline_adjustment';
  description: string;
  implementedDate: Date;
  effectiveness: number;
  duration: number; // days
  cost?: number; // resource cost
  outcome: string;
}

export interface AlternativeApproach {
  id: string;
  title: string;
  description: string;
  suitabilityScore: number;
  complexity: 'simple' | 'moderate' | 'complex';
  estimatedEffectiveness: number;
  requiredResources: string[];
  prerequisites: string[];
  timeline: number; // days
}

export interface ResolutionStrategy {
  id: string;
  name: string;
  description: string;
  steps: string[];
  successRate: number;
  averageTimeToResolution: number; // days
  applicableObstacleTypes: string[];
  requiredSupport: string[];
}

export interface SeasonalData {
  year: number;
  impactLevel: number;
  adaptationsUsed: string[];
  effectiveness: number;
  notes: string;
}

export interface MetricHistory {
  timestamp: Date;
  value: number;
  context?: string;
  triggeringEvent?: string;
}

// ML Model Types
export interface PatternRecognitionModel {
  id: string;
  type: 'success_amplification' | 'obstacle_detection' | 'seasonal_prediction' | 'adaptation_recommendation';
  version: string;
  accuracy: number;
  trainingData: TrainingDatapoint[];
  lastTrained: Date;
  parameters: ModelParameters;
}

export interface TrainingDatapoint {
  id: string;
  input: any;
  expectedOutput: any;
  actualOutput?: any;
  timestamp: Date;
  weight: number; // importance weighting
}

export interface ModelParameters {
  learningRate: number;
  epochs: number;
  batchSize: number;
  regularization: number;
  [key: string]: any;
}

// API Response Types
export interface AdaptationRecommendation {
  type: 'goal_adjustment' | 'task_modification' | 'timeline_change' | 'approach_change' | 'resource_reallocation';
  confidence: number;
  reasoning: string[];
  suggestedChanges: any;
  expectedImprovement: number;
  riskAssessment: string;
  implementationPlan: string[];
}

export interface ProgressAnalysis {
  overallProgress: number;
  velocityTrend: 'accelerating' | 'steady' | 'slowing' | 'stalled';
  engagementLevel: number;
  obstacleImpact: number;
  seasonalInfluence: number;
  partnerSyncStatus: 'excellent' | 'good' | 'fair' | 'poor';
  recommendations: AdaptationRecommendation[];
}

export interface PlanHealthScore {
  score: number; // 0-100
  factors: {
    progressVelocity: number;
    goalAlignment: number;
    taskEngagement: number;
    obstacleManagement: number;
    seasonalAdaptation: number;
    partnerSynchronization: number;
  };
  alerts: PlanAlert[];
  strengths: string[];
  concerns: string[];
}

export interface PlanAlert {
  id: string;
  type: 'warning' | 'critical' | 'info';
  title: string;
  description: string;
  suggestedAction: string;
  priority: 'low' | 'medium' | 'high';
  timestamp: Date;
  dismissed?: boolean;
}