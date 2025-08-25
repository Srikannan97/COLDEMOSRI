/**
 * TypeScript interfaces for real-time prediction system
 * Phase 3: Advanced Features & Privacy
 */

export interface PersonalPrediction {
  id: string
  user_id: string
  prediction_type: 'career' | 'health' | 'spiritual_growth' | 'life_goals'
  category: string
  prediction_data: any
  confidence_score: number
  cultural_context: string
  created_at: string
  updated_at: string
  expires_at?: string
}

export interface RelationshipPrediction {
  id: string
  couple_id: string
  prediction_type: 'compatibility' | 'milestones' | 'conflicts' | 'growth'
  category: string
  prediction_data: any
  confidence_score: number
  cultural_context: string
  created_at: string
  updated_at: string
  expires_at?: string
}

export interface PredictionUpdate {
  type: 'personal' | 'relationship'
  event: 'INSERT' | 'UPDATE' | 'DELETE'
  data: PersonalPrediction | RelationshipPrediction
  timestamp: Date
}

export interface RealtimePredictionConfig {
  enablePersonalUpdates?: boolean
  enableRelationshipUpdates?: boolean
  heartbeatInterval?: number
  batchUpdates?: boolean
  maxBatchSize?: number
  autoReconnect?: boolean
  updateThreshold?: number
}

export interface PredictionMetrics {
  totalPredictions: number
  accuracyScore: number
  lastUpdateTime: Date
  averageLatency: number
  successfulUpdates: number
  failedUpdates: number
}

export interface SynchronizedUpdate {
  partner1_data: any
  partner2_data: any
  synchronized_at: Date
  update_trigger: 'manual' | 'automatic' | 'scheduled'
  success: boolean
}

export interface NotificationTiming {
  user_id: string
  optimal_times: string[]
  timezone: string
  preference_score: number
  last_engagement: Date
  notification_history: {
    sent_at: Date
    opened: boolean
    action_taken: boolean
  }[]
}

export interface SmartNotification {
  id: string
  user_id: string
  type: 'prediction_update' | 'milestone_reached' | 'insight_available' | 'partner_activity'
  title: string
  message: string
  data: any
  priority: 'low' | 'medium' | 'high' | 'urgent'
  scheduled_for: Date
  delivered_at?: Date
  read_at?: Date
  action_taken?: boolean
  channels: ('push' | 'email' | 'sms' | 'in_app')[]
}