export interface SharedGoal {
  id: string;
  coupleId: string;
  title: string;
  description: string;
  category: 'communication' | 'intimacy' | 'spiritual' | 'lifestyle' | 'financial' | 'family';
  targetDate: Date;
  createdAt: Date;
  status: 'active' | 'paused' | 'completed' | 'archived';
  priority: 'low' | 'medium' | 'high';
  
  // Progress tracking
  milestones: GoalMilestone[];
  progress: number; // 0-100
  completedMilestones: number;
  totalMilestones: number;
  
  // Coach oversight
  coachId?: string;
  coachNotes?: string;
  lastCoachReview?: Date;
  requiresCoachApproval: boolean;
  
  // Partner engagement
  partner1Progress: number;
  partner2Progress: number;
  lastActivityDate: Date;
  
  // Rewards & gamification
  pointsAwarded: number;
  celebrationTriggers: CelebrationTrigger[];
}

export interface GoalMilestone {
  id: string;
  goalId: string;
  title: string;
  description: string;
  targetDate: Date;
  completedDate?: Date;
  pointValue: number;
  isCompleted: boolean;
  
  // Partner requirements
  requiresBothPartners: boolean;
  partner1Completed: boolean;
  partner2Completed: boolean;
  
  // Evidence & verification
  evidenceRequired: boolean;
  evidenceSubmitted: boolean;
  evidenceApproved: boolean;
  evidenceFiles: string[];
}

export interface CelebrationTrigger {
  id: string;
  type: 'milestone' | 'goal_completion' | 'streak' | 'improvement';
  threshold: number;
  title: string;
  description: string;
  rewardType: 'points' | 'badge' | 'custom_message' | 'date_suggestion';
  rewardData: any;
  isTriggered: boolean;
  triggeredDate?: Date;
}

export interface JournalEntry {
  id: string;
  coupleId: string;
  authorId: string;
  type: 'individual' | 'shared' | 'prompted';
  title?: string;
  content: string;
  
  // Privacy & sharing
  isShared: boolean;
  shareRequestSent: boolean;
  shareApproved: boolean;
  sharedDate?: Date;
  
  // AI prompts & analysis
  promptId?: string;
  promptQuestion?: string;
  aiInsights?: string;
  sentimentScore?: number;
  keyThemes?: string[];
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  moodRating?: number; // 1-10
  tags: string[];
  
  // Progress correlation
  relatedGoals: string[];
  relationshipImpact?: number; // -5 to +5
}

export interface ReflectionPrompt {
  id: string;
  category: 'communication' | 'intimacy' | 'gratitude' | 'growth' | 'conflict' | 'dreams';
  question: string;
  followUpQuestions: string[];
  estimatedTime: number; // minutes
  difficulty: 'easy' | 'medium' | 'challenging';
  requiresPartnerInput: boolean;
  isPersonalized: boolean;
}

export interface RelationshipExercise {
  id: string;
  title: string;
  description: string;
  category: 'communication' | 'intimacy' | 'trust' | 'spiritual' | 'fun';
  duration: number; // minutes
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  
  // Requirements
  requiresBothPartners: boolean;
  requiresRealTime: boolean;
  requiresPrivateSpace: boolean;
  materialsNeeded: string[];
  
  // Structure
  steps: ExerciseStep[];
  checkpoints: ExerciseCheckpoint[];
  
  // AI & personalization
  personalizedInstructions: boolean;
  adaptsToCoupleData: boolean;
  aiGeneratedVariations: ExerciseVariation[];
  
  // Effectiveness tracking
  averageRating: number;
  completionRate: number;
  improvementCorrelation: number;
  
  // Gamification
  pointsAwarded: number;
  badgeUnlocked?: string;
  streakBonus: number;
}

export interface ExerciseStep {
  id: string;
  stepNumber: number;
  title: string;
  instructions: string;
  duration?: number;
  
  // Partner coordination
  requiresPartnerConfirmation: boolean;
  allowsIndependentProgress: boolean;
  
  // Real-time features
  hasTimer: boolean;
  allowsRealTimeNotes: boolean;
  requiresSynchronization: boolean;
  
  // Feedback
  feedbackPrompts: string[];
  ratingRequired: boolean;
}

export interface ExerciseCheckpoint {
  id: string;
  stepId: string;
  type: 'reflection' | 'feedback' | 'rating' | 'sync_point';
  question: string;
  isRequired: boolean;
  allowsSkip: boolean;
  timeoutSeconds?: number;
}

export interface ExerciseVariation {
  id: string;
  baseExerciseId: string;
  title: string;
  description: string;
  modifications: string[];
  suitableFor: string[]; // personality types, relationship stages, etc.
  aiGenerated: boolean;
  effectivenessScore: number;
}

export interface ExerciseSession {
  id: string;
  exerciseId: string;
  coupleId: string;
  startedAt: Date;
  completedAt?: Date;
  status: 'in_progress' | 'paused' | 'completed' | 'abandoned';
  
  // Partner participation
  partner1Id: string;
  partner2Id: string;
  partner1Status: 'waiting' | 'active' | 'completed';
  partner2Status: 'waiting' | 'active' | 'completed';
  
  // Progress tracking
  currentStepId: string;
  completedSteps: string[];
  stepResponses: Record<string, any>;
  
  // Real-time sync
  syncEnabled: boolean;
  lastSyncAt?: Date;
  syncConflicts: string[];
  
  // Feedback & outcomes
  partner1Rating?: number;
  partner2Rating?: number;
  partner1Feedback?: string;
  partner2Feedback?: string;
  outcomeNotes?: string;
  
  // AI analysis
  effectivenessScore?: number;
  aiInsights?: string;
  improvementAreas?: string[];
  recommendedFollowUp?: string[];
}

export interface CrisisProtocol {
  id: string;
  name: string;
  description: string;
  triggerConditions: CrisisTrigger[];
  severityLevel: 'low' | 'medium' | 'high' | 'critical';
  
  // Response actions
  immediateActions: CrisisAction[];
  followUpActions: CrisisAction[];
  coachNotificationRequired: boolean;
  emergencyContactRequired: boolean;
  
  // De-escalation tools
  deEscalationSteps: DeEscalationStep[];
  coolDownPeriod: number; // minutes
  reunionProtocol: ReunionProtocol;
  
  // Monitoring
  isActive: boolean;
  activatedCount: number;
  lastActivated?: Date;
  effectivenessRating: number;
}

export interface CrisisTrigger {
  id: string;
  type: 'keyword' | 'mood_drop' | 'activity_cessation' | 'goal_abandonment' | 'manual';
  condition: string;
  threshold: number;
  timeWindow: number; // minutes
  isActive: boolean;
}

export interface CrisisAction {
  id: string;
  type: 'notification' | 'resource_display' | 'exercise_suggestion' | 'coach_alert' | 'emergency_contact';
  title: string;
  description: string;
  priority: number;
  delay: number; // seconds
  
  // Content
  message?: string;
  resourceLinks?: string[];
  exerciseIds?: string[];
  
  // Targeting
  targetAudience: 'individual' | 'couple' | 'coach' | 'emergency';
  isRequired: boolean;
  allowsSkip: boolean;
}

export interface DeEscalationStep {
  id: string;
  stepNumber: number;
  title: string;
  instructions: string;
  duration: number; // minutes
  
  // Effectiveness
  successRate: number;
  userRating: number;
  
  // Requirements
  requiresBothPartners: boolean;
  requiresPrivacy: boolean;
  requiresCoachGuidance: boolean;
}

export interface ReunionProtocol {
  id: string;
  name: string;
  description: string;
  waitPeriod: number; // minutes
  
  // Structure
  checklistItems: ReunionChecklistItem[];
  conversationFramework: string[];
  safetyGuidelines: string[];
  
  // Monitoring
  successRate: number;
  averageResolutionTime: number;
}

export interface ReunionChecklistItem {
  id: string;
  title: string;
  description: string;
  isRequired: boolean;
  partner1Confirmed: boolean;
  partner2Confirmed: boolean;
  coachApprovalRequired: boolean;
}

export interface GamificationProfile {
  id: string;
  coupleId: string;
  
  // Points & levels
  totalPoints: number;
  currentLevel: number;
  pointsToNextLevel: number;
  
  // Achievements
  badges: Badge[];
  achievements: Achievement[];
  streaks: Streak[];
  
  // Progress stats
  goalsCompleted: number;
  exercisesCompleted: number;
  journalEntriesShared: number;
  milestonesReached: number;
  
  // Engagement metrics
  dailyStreakCurrent: number;
  dailyStreakLongest: number;
  weeklyGoalCompletionRate: number;
  monthlyActivityScore: number;
  
  // Rewards & celebrations
  pendingRewards: Reward[];
  claimedRewards: Reward[];
  celebrationPreferences: CelebrationPreferences;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
  category: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  unlockedDate: Date;
  pointValue: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  category: string;
  requirement: string;
  progress: number;
  maxProgress: number;
  isCompleted: boolean;
  completedDate?: Date;
  pointsAwarded: number;
  badgeUnlocked?: string;
}

export interface Streak {
  id: string;
  type: 'daily_activity' | 'goal_progress' | 'exercise_completion' | 'journal_writing';
  current: number;
  longest: number;
  startDate: Date;
  lastActivityDate: Date;
  isActive: boolean;
  bonusMultiplier: number;
}

export interface Reward {
  id: string;
  type: 'badge' | 'points' | 'date_idea' | 'custom_message' | 'unlock_content';
  title: string;
  description: string;
  value: any;
  earnedDate: Date;
  claimedDate?: Date;
  expiresAt?: Date;
  isSpecial: boolean;
}

export interface CelebrationPreferences {
  enableNotifications: boolean;
  preferredNotificationTime: string;
  celebrationStyle: 'subtle' | 'moderate' | 'enthusiastic';
  shareAchievements: boolean;
  customMessages: boolean;
  dateIdeaSuggestions: boolean;
}

export interface MoodTracking {
  id: string;
  coupleId: string;
  userId: string;
  
  // Mood data
  overallMood: number; // 1-10
  relationshipSatisfaction: number; // 1-10
  communicationQuality: number; // 1-10
  intimacyLevel: number; // 1-10
  stressLevel: number; // 1-10
  
  // Context
  date: Date;
  notes?: string;
  triggers?: string[];
  
  // Correlation analysis
  correlatedGoals: string[];
  correlatedExercises: string[];
  relationshipHealthImpact: number; // -5 to +5
  
  // Trends
  weeklyTrend: 'improving' | 'stable' | 'declining';
  monthlyTrend: 'improving' | 'stable' | 'declining';
  comparedToPrevious: number; // difference from previous entry
}

export interface CollaborationSync {
  sessionId: string;
  coupleId: string;
  type: 'exercise' | 'goal_planning' | 'journal_review';
  
  // Participants
  participant1Id: string;
  participant2Id: string;
  participant1Status: 'connected' | 'disconnected' | 'waiting';
  participant2Status: 'connected' | 'disconnected' | 'waiting';
  
  // Sync state
  isActive: boolean;
  startedAt: Date;
  lastSyncAt: Date;
  syncVersion: number;
  
  // Data synchronization
  sharedState: Record<string, any>;
  pendingChanges: Record<string, any>;
  conflictResolution: 'latest_wins' | 'merge' | 'manual_review';
  
  // Real-time communication
  messages: SyncMessage[];
  currentActivity: string;
  activityProgress: number;
}

export interface SyncMessage {
  id: string;
  senderId: string;
  type: 'status' | 'progress' | 'reaction' | 'note';
  content: string;
  timestamp: Date;
  isSystemMessage: boolean;
}

export interface CoachOversight {
  coachId: string;
  coupleId: string;
  
  // Monitoring
  activeAlerts: CoachAlert[];
  reviewSchedule: ReviewSchedule;
  interventionHistory: Intervention[];
  
  // Dashboard data
  coupleProgress: CoupleProgress;
  riskFactors: RiskFactor[];
  recommendedActions: CoachAction[];
  
  // Communication
  lastContactDate: Date;
  nextScheduledContact: Date;
  preferredContactMethod: 'app' | 'email' | 'phone' | 'video';
  urgencyLevel: 'routine' | 'elevated' | 'high' | 'critical';
}

export interface CoachAlert {
  id: string;
  type: 'crisis_detected' | 'goal_abandonment' | 'activity_drop' | 'mood_decline' | 'manual_request';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  createdAt: Date;
  isAcknowledged: boolean;
  acknowledgedAt?: Date;
  response?: string;
  actionTaken?: string;
}

export interface ReviewSchedule {
  frequency: 'weekly' | 'biweekly' | 'monthly';
  dayOfWeek: number;
  timeOfDay: string;
  timezone: string;
  lastReview: Date;
  nextReview: Date;
  isActive: boolean;
}

export interface Intervention {
  id: string;
  type: 'guidance' | 'exercise_recommendation' | 'goal_adjustment' | 'crisis_response' | 'referral';
  description: string;
  implementedAt: Date;
  effectiveness: number; // 1-10
  followUpRequired: boolean;
  followUpDate?: Date;
  outcome?: string;
}

export interface CoupleProgress {
  overallScore: number; // 1-100
  communicationScore: number;
  intimacyScore: number;
  goalProgressScore: number;
  engagementScore: number;
  
  // Trends
  weeklyChange: number;
  monthlyChange: number;
  trendDirection: 'improving' | 'stable' | 'declining';
  
  // Milestones
  milestonesThisMonth: number;
  goalsCompletedThisQuarter: number;
  exerciseCompletionRate: number;
  journalEngagementRate: number;
}

export interface RiskFactor {
  id: string;
  type: 'communication_breakdown' | 'goal_abandonment' | 'mood_decline' | 'activity_cessation' | 'crisis_pattern';
  severity: 'low' | 'medium' | 'high';
  description: string;
  detectedAt: Date;
  isActive: boolean;
  recommendedAction: string;
  priority: number;
}

export interface CoachAction {
  id: string;
  type: 'contact_couple' | 'adjust_goals' | 'recommend_exercise' | 'schedule_session' | 'provide_resources';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  estimatedTime: number; // minutes
  isCompleted: boolean;
  dueDate?: Date;
}