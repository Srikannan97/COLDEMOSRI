export interface RegressionMetric {
  id: string;
  coupleId: string;
  timestamp: Date;
  metricType: string;
  value: number;
  previousValue: number;
  changePercent: number;
  severity: RegressionSeverity;
  riskFactors: string[];
  context?: string;
}

export enum RegressionSeverity {
  MILD = 'mild',
  MODERATE = 'moderate',
  SEVERE = 'severe',
  CRITICAL = 'critical'
}

export interface RegressionAlert {
  id: string;
  coupleId: string;
  detectedAt: Date;
  severity: RegressionSeverity;
  confidence: number;
  description: string;
  riskFactors: RiskFactor[];
  recommendedActions: string[];
  assignedCoachId?: string;
  status: AlertStatus;
  escalationLevel: number;
  responseTime?: Date;
  resolutionTime?: Date;
}

export enum AlertStatus {
  PENDING = 'pending',
  ACKNOWLEDGED = 'acknowledged',
  IN_PROGRESS = 'in_progress',
  ESCALATED = 'escalated',
  RESOLVED = 'resolved'
}

export interface RiskFactor {
  type: string;
  description: string;
  severity: number;
  probability: number;
  impact: number;
  indicators: string[];
}

export interface RecoveryPlan {
  id: string;
  coupleId: string;
  alertId: string;
  createdAt: Date;
  updatedAt: Date;
  status: RecoveryStatus;
  goals: RecoveryGoal[];
  interventions: Intervention[];
  timeline: RecoveryTimeline;
  assignedCoaches: string[];
  progressTracking: ProgressMetric[];
  successMetrics: SuccessMetric[];
}

export enum RecoveryStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  DISCONTINUED = 'discontinued'
}

export interface RecoveryGoal {
  id: string;
  description: string;
  priority: number;
  targetValue: number;
  currentValue: number;
  deadline: Date;
  milestones: Milestone[];
  status: GoalStatus;
}

export enum GoalStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  AT_RISK = 'at_risk',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

export interface Intervention {
  id: string;
  type: InterventionType;
  description: string;
  priority: number;
  scheduledDate: Date;
  completedDate?: Date;
  assignedCoachId: string;
  resources: InterventionResource[];
  outcomes: InterventionOutcome[];
  effectiveness: number;
}

export enum InterventionType {
  EMERGENCY_SESSION = 'emergency_session',
  ADDITIONAL_COACHING = 'additional_coaching',
  PEER_SUPPORT = 'peer_support',
  RESOURCE_DEPLOYMENT = 'resource_deployment',
  CRISIS_INTERVENTION = 'crisis_intervention',
  SKILL_BUILDING = 'skill_building',
  BEHAVIORAL_MODIFICATION = 'behavioral_modification'
}

export interface InterventionResource {
  id: string;
  type: string;
  name: string;
  url?: string;
  description: string;
  accessLevel: string;
}

export interface InterventionOutcome {
  id: string;
  description: string;
  effectivenessScore: number;
  timestamp: Date;
  notes?: string;
}

export interface RecoveryTimeline {
  phases: RecoveryPhase[];
  totalDuration: number;
  criticalMilestones: Date[];
  checkpoints: Date[];
}

export interface RecoveryPhase {
  id: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  goals: string[];
  interventions: string[];
  successCriteria: string[];
  status: PhaseStatus;
}

export enum PhaseStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  DELAYED = 'delayed',
  FAILED = 'failed'
}

export interface ProgressMetric {
  id: string;
  timestamp: Date;
  metricType: string;
  value: number;
  target: number;
  improvement: number;
  trend: TrendDirection;
  notes?: string;
}

export enum TrendDirection {
  IMPROVING = 'improving',
  STABLE = 'stable',
  DECLINING = 'declining',
  VOLATILE = 'volatile'
}

export interface SuccessMetric {
  id: string;
  name: string;
  description: string;
  targetValue: number;
  currentValue: number;
  achievementDate?: Date;
  weight: number;
  category: string;
}

export interface Milestone {
  id: string;
  description: string;
  targetDate: Date;
  completedDate?: Date;
  status: MilestoneStatus;
  criteria: string[];
  evidence?: string[];
}

export enum MilestoneStatus {
  UPCOMING = 'upcoming',
  DUE_SOON = 'due_soon',
  OVERDUE = 'overdue',
  COMPLETED = 'completed',
  SKIPPED = 'skipped'
}

export interface CoachNotification {
  id: string;
  coachId: string;
  alertId: string;
  timestamp: Date;
  priority: NotificationPriority;
  channel: NotificationChannel;
  message: string;
  actionRequired: boolean;
  responseDeadline?: Date;
  acknowledged: boolean;
  acknowledgedAt?: Date;
}

export enum NotificationPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
  CRITICAL = 'critical'
}

export enum NotificationChannel {
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
  IN_APP = 'in_app',
  PHONE_CALL = 'phone_call'
}

export interface RegressionConfig {
  detectionThresholds: {
    mild: number;
    moderate: number;
    severe: number;
    critical: number;
  };
  monitoringFrequency: number;
  alertEscalationTimes: {
    mild: number;
    moderate: number;
    severe: number;
    critical: number;
  };
  coachResponseTimes: {
    mild: number;
    moderate: number;
    severe: number;
    critical: number;
  };
  enabledDetectors: string[];
  riskFactorWeights: Record<string, number>;
}

export interface DetectionResult {
  isRegression: boolean;
  confidence: number;
  severity: RegressionSeverity;
  riskFactors: RiskFactor[];
  recommendedActions: string[];
  alertData: Partial<RegressionAlert>;
}

export interface MLModelPrediction {
  regression_probability: number;
  severity_prediction: RegressionSeverity;
  risk_factors: RiskFactor[];
  confidence_score: number;
  feature_importance: Record<string, number>;
  explanation: string;
}