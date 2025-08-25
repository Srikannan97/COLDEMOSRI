/**
 * Personalization Engine with AI-powered user experience adaptation
 * Phase 3: Sprint 4 - Personalization Engine
 * Learning user preferences and behavior patterns for adaptive UI
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'
import {
  UserIcon,
  CogIcon,
  SparklesIcon,
  ChartBarIcon,
  LightBulbIcon,
  EyeIcon,
  ClockIcon,
  HeartIcon
} from '@heroicons/react/24/outline'

interface UserBehaviorPattern {
  session_duration: number
  page_views: number
  feature_usage: { [key: string]: number }
  interaction_patterns: { [key: string]: any }
  optimal_times: string[]
  content_preferences: string[]
  ui_preferences: { [key: string]: any }
}

interface PersonalizationRule {
  id: string
  type: 'ui_layout' | 'content_priority' | 'feature_highlight' | 'timing_optimization'
  condition: string
  action: any
  confidence: number
  created_at: Date
  last_applied?: Date
  effectiveness_score?: number
}

interface PersonalizationRecommendation {
  id: string
  category: 'interface' | 'content' | 'workflow' | 'timing'
  title: string
  description: string
  impact: 'low' | 'medium' | 'high'
  implementation: any
  preview_available: boolean
}

interface PersonalizationEngineProps {
  userId: string
  onPersonalizationChange?: (changes: any) => void
  enableRealTimeAdaptation?: boolean
}

export const PersonalizationEngine: React.FC<PersonalizationEngineProps> = ({
  userId,
  onPersonalizationChange,
  enableRealTimeAdaptation = true
}) => {
  const { user } = useAuth()
  const [behaviorPattern, setBehaviorPattern] = useState<UserBehaviorPattern | null>(null)
  const [activeRules, setActiveRules] = useState<PersonalizationRule[]>([])
  const [recommendations, setRecommendations] = useState<PersonalizationRecommendation[]>([])
  const [isLearning, setIsLearning] = useState(false)
  const [personalizationLevel, setPersonalizationLevel] = useState<'basic' | 'advanced' | 'expert'>('basic')
  const [userPreferences, setUserPreferences] = useState<any>({
    theme: 'auto',
    layout_density: 'comfortable',
    information_detail: 'standard',
    animation_level: 'normal',
    content_frequency: 'balanced'
  })

  /**
   * Analyze user behavior patterns
   */
  const analyzeBehaviorPatterns = useCallback(async () => {
    if (!userId) return

    setIsLearning(true)
    try {
      // Fetch user engagement history
      const { data: engagementData, error } = await supabase
        .from('user_engagement_history')
        .select('*')
        .eq('user_id', userId)
        .order('timestamp', { ascending: false })
        .limit(100)

      if (error) throw error

      // Analyze patterns
      const sessions = groupEngagementBySessions(engagementData || [])
      const featureUsage = analyzeFeatureUsage(engagementData || [])
      const interactionPatterns = analyzeInteractionPatterns(engagementData || [])
      const optimalTimes = findOptimalEngagementTimes(engagementData || [])

      const pattern: UserBehaviorPattern = {
        session_duration: calculateAverageSessionDuration(sessions),
        page_views: calculatePageViewPatterns(engagementData || []),
        feature_usage: featureUsage,
        interaction_patterns: interactionPatterns,
        optimal_times: optimalTimes,
        content_preferences: inferContentPreferences(engagementData || []),
        ui_preferences: inferUIPreferences(engagementData || [])
      }

      setBehaviorPattern(pattern)

      // Generate personalization rules based on patterns
      const rules = await generatePersonalizationRules(pattern)
      setActiveRules(rules)

      // Generate recommendations
      const recs = await generateRecommendations(pattern, rules)
      setRecommendations(recs)

    } catch (error) {
      console.error('Error analyzing behavior patterns:', error)
    } finally {
      setIsLearning(false)
    }
  }, [userId])

  /**
   * Group engagement events into sessions
   */
  const groupEngagementBySessions = (events: any[]) => {
    const sessions = []
    let currentSession = []
    let lastEventTime = null

    for (const event of events) {
      const eventTime = new Date(event.timestamp)
      
      if (!lastEventTime || eventTime.getTime() - lastEventTime.getTime() > 30 * 60 * 1000) {
        // Start new session (30 minute gap)
        if (currentSession.length > 0) {
          sessions.push(currentSession)
        }
        currentSession = [event]
      } else {
        currentSession.push(event)
      }
      
      lastEventTime = eventTime
    }

    if (currentSession.length > 0) {
      sessions.push(currentSession)
    }

    return sessions
  }

  /**
   * Analyze feature usage patterns
   */
  const analyzeFeatureUsage = (events: any[]) => {
    const usage: { [key: string]: number } = {}
    
    events.forEach(event => {
      const feature = extractFeatureFromEvent(event)
      usage[feature] = (usage[feature] || 0) + 1
    })

    return usage
  }

  /**
   * Extract feature name from engagement event
   */
  const extractFeatureFromEvent = (event: any) => {
    const context = event.context || {}
    
    if (event.event_type === 'prediction_view') return 'predictions'
    if (event.event_type === 'dashboard_visit') return context.tab || 'monitoring'
    if (event.event_type === 'assessment_start') return 'assessment'
    if (event.event_type === 'message_send') return 'messaging'
    if (event.event_type === 'task_complete') return 'tasks'
    
    return 'general'
  }

  /**
   * Analyze interaction patterns
   */
  const analyzeInteractionPatterns = (events: any[]) => {
    const patterns = {
      click_frequency: 0,
      scroll_behavior: 'standard',
      feature_switching: 0,
      help_seeking: 0,
      completion_rate: 0
    }

    // Calculate metrics
    const totalEvents = events.length
    const completedTasks = events.filter(e => e.action_taken).length
    const helpEvents = events.filter(e => e.context?.help_requested).length
    
    patterns.completion_rate = totalEvents > 0 ? completedTasks / totalEvents : 0
    patterns.help_seeking = helpEvents
    patterns.click_frequency = totalEvents / Math.max(1, events.length > 0 ? 
      Math.ceil((new Date().getTime() - new Date(events[events.length - 1]?.timestamp || Date.now()).getTime()) / (24 * 60 * 60 * 1000)) : 1)

    return patterns
  }

  /**
   * Find optimal engagement times
   */
  const findOptimalEngagementTimes = (events: any[]) => {
    const hourCounts: { [hour: number]: number } = {}
    
    events.forEach(event => {
      const hour = new Date(event.timestamp).getHours()
      hourCounts[hour] = (hourCounts[hour] || 0) + 1
    })

    return Object.entries(hourCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([hour]) => `${hour.padStart(2, '0')}:00`)
  }

  /**
   * Calculate average session duration
   */
  const calculateAverageSessionDuration = (sessions: any[][]) => {
    if (sessions.length === 0) return 0
    
    const durations = sessions.map(session => {
      if (session.length < 2) return 0
      const start = new Date(session[session.length - 1].timestamp)
      const end = new Date(session[0].timestamp)
      return end.getTime() - start.getTime()
    })

    return durations.reduce((sum, duration) => sum + duration, 0) / durations.length / 60000 // minutes
  }

  /**
   * Calculate page view patterns
   */
  const calculatePageViewPatterns = (events: any[]) => {
    return events.filter(e => e.event_type === 'dashboard_visit').length
  }

  /**
   * Infer content preferences
   */
  const inferContentPreferences = (events: any[]) => {
    const preferences = []
    const featureUsage = analyzeFeatureUsage(events)
    
    if (featureUsage.predictions > 10) preferences.push('predictive_insights')
    if (featureUsage.spiritual > 5) preferences.push('spiritual_guidance')
    if (featureUsage.assessment > 3) preferences.push('detailed_analysis')
    if (featureUsage.visualization > 5) preferences.push('visual_data')
    
    return preferences
  }

  /**
   * Infer UI preferences
   */
  const inferUIPreferences = (events: any[]) => {
    const sessionDurations = events.filter(e => e.session_duration_seconds)
    const avgSessionDuration = sessionDurations.reduce((sum, e) => sum + e.session_duration_seconds, 0) / Math.max(sessionDurations.length, 1)
    
    return {
      prefers_detailed_views: avgSessionDuration > 300, // 5+ minutes
      likes_animations: events.filter(e => e.context?.animation_viewed).length > 5,
      needs_guidance: events.filter(e => e.context?.help_requested).length > 2
    }
  }

  /**
   * Generate personalization rules based on behavior patterns
   */
  const generatePersonalizationRules = async (pattern: UserBehaviorPattern): Promise<PersonalizationRule[]> => {
    const rules: PersonalizationRule[] = []

    // Rule 1: Layout density based on session duration
    if (pattern.session_duration > 10) {
      rules.push({
        id: 'dense_layout',
        type: 'ui_layout',
        condition: 'long_sessions',
        action: { layout_density: 'compact', show_advanced_features: true },
        confidence: 0.8,
        created_at: new Date()
      })
    }

    // Rule 2: Feature highlighting based on usage
    const topFeature = Object.entries(pattern.feature_usage)
      .sort(([,a], [,b]) => b - a)[0]

    if (topFeature && topFeature[1] > 5) {
      rules.push({
        id: 'highlight_preferred_feature',
        type: 'feature_highlight',
        condition: `high_usage_${topFeature[0]}`,
        action: { highlight_feature: topFeature[0], priority_placement: true },
        confidence: 0.7,
        created_at: new Date()
      })
    }

    // Rule 3: Content prioritization
    if (pattern.content_preferences.includes('predictive_insights')) {
      rules.push({
        id: 'prioritize_predictions',
        type: 'content_priority',
        condition: 'prediction_focused',
        action: { move_predictions_up: true, expand_prediction_detail: true },
        confidence: 0.9,
        created_at: new Date()
      })
    }

    // Rule 4: Timing optimization
    if (pattern.optimal_times.length > 0) {
      rules.push({
        id: 'optimal_timing',
        type: 'timing_optimization',
        condition: 'time_pattern_detected',
        action: { suggested_times: pattern.optimal_times, schedule_notifications: true },
        confidence: 0.6,
        created_at: new Date()
      })
    }

    return rules
  }

  /**
   * Generate personalization recommendations
   */
  const generateRecommendations = async (pattern: UserBehaviorPattern, rules: PersonalizationRule[]): Promise<PersonalizationRecommendation[]> => {
    const recommendations: PersonalizationRecommendation[] = []

    // Interface recommendations
    if (pattern.ui_preferences.prefers_detailed_views) {
      recommendations.push({
        id: 'detailed_interface',
        category: 'interface',
        title: 'Enable Detailed View Mode',
        description: 'Show more information and advanced controls based on your usage patterns',
        impact: 'medium',
        implementation: { ui_mode: 'detailed', show_tooltips: true },
        preview_available: true
      })
    }

    // Content recommendations
    if (pattern.content_preferences.includes('visual_data')) {
      recommendations.push({
        id: 'enhanced_visualizations',
        category: 'content',
        title: 'Enhanced Data Visualizations',
        description: 'Enable 3D charts and interactive visualizations for better data exploration',
        impact: 'high',
        implementation: { enable_3d_charts: true, interactive_mode: true },
        preview_available: true
      })
    }

    // Workflow recommendations
    if (pattern.interaction_patterns.completion_rate < 0.5) {
      recommendations.push({
        id: 'guided_workflow',
        category: 'workflow',
        title: 'Guided Workflow Mode',
        description: 'Enable step-by-step guidance to improve task completion rates',
        impact: 'high',
        implementation: { show_progress_indicators: true, enable_tutorials: true },
        preview_available: false
      })
    }

    // Timing recommendations
    if (pattern.optimal_times.length > 0) {
      recommendations.push({
        id: 'smart_scheduling',
        category: 'timing',
        title: 'Smart Notification Scheduling',
        description: `Optimize notifications for your peak engagement times: ${pattern.optimal_times.join(', ')}`,
        impact: 'medium',
        implementation: { optimal_notification_times: pattern.optimal_times },
        preview_available: false
      })
    }

    return recommendations
  }

  /**
   * Apply personalization rule
   */
  const applyPersonalizationRule = useCallback(async (rule: PersonalizationRule) => {
    try {
      // Update user preferences
      const newPreferences = { ...userPreferences, ...rule.action }
      setUserPreferences(newPreferences)

      // Mark rule as applied
      const updatedRules = activeRules.map(r => 
        r.id === rule.id ? { ...r, last_applied: new Date() } : r
      )
      setActiveRules(updatedRules)

      // Call callback if provided
      if (onPersonalizationChange) {
        onPersonalizationChange(rule.action)
      }

      // Store in database
      await supabase
        .from('personalization_applications')
        .insert({
          user_id: userId,
          rule_id: rule.id,
          rule_type: rule.type,
          applied_settings: rule.action,
          applied_at: new Date().toISOString()
        })

    } catch (error) {
      console.error('Error applying personalization rule:', error)
    }
  }, [userId, userPreferences, activeRules, onPersonalizationChange])

  /**
   * Apply recommendation
   */
  const applyRecommendation = useCallback(async (recommendation: PersonalizationRecommendation) => {
    try {
      // Update preferences
      const newPreferences = { ...userPreferences, ...recommendation.implementation }
      setUserPreferences(newPreferences)

      // Remove from recommendations
      setRecommendations(prev => prev.filter(r => r.id !== recommendation.id))

      // Call callback
      if (onPersonalizationChange) {
        onPersonalizationChange(recommendation.implementation)
      }

      // Store application
      await supabase
        .from('personalization_applications')
        .insert({
          user_id: userId,
          rule_id: recommendation.id,
          rule_type: 'recommendation',
          applied_settings: recommendation.implementation,
          applied_at: new Date().toISOString()
        })

    } catch (error) {
      console.error('Error applying recommendation:', error)
    }
  }, [userId, userPreferences, onPersonalizationChange])

  /**
   * Calculate personalization score
   */
  const personalizationScore = useMemo(() => {
    if (!behaviorPattern) return 0
    
    const factors = [
      Math.min(behaviorPattern.session_duration / 20, 1), // Session engagement
      Math.min(Object.keys(behaviorPattern.feature_usage).length / 8, 1), // Feature diversity
      Math.min(activeRules.length / 5, 1), // Rule coverage
      Math.min(behaviorPattern.interaction_patterns.completion_rate, 1) // Task success
    ]
    
    return Math.round(factors.reduce((sum, factor) => sum + factor, 0) / factors.length * 100)
  }, [behaviorPattern, activeRules])

  // Initialize analysis on mount
  useEffect(() => {
    if (userId) {
      analyzeBehaviorPatterns()
    }
  }, [userId, analyzeBehaviorPatterns])

  // Real-time adaptation
  useEffect(() => {
    if (!enableRealTimeAdaptation) return

    const interval = setInterval(() => {
      if (activeRules.length > 0 && Math.random() > 0.7) {
        // Randomly apply high-confidence rules
        const highConfidenceRules = activeRules.filter(r => 
          r.confidence > 0.8 && !r.last_applied
        )
        
        if (highConfidenceRules.length > 0) {
          const ruleToApply = highConfidenceRules[0]
          applyPersonalizationRule(ruleToApply)
        }
      }
    }, 60000) // Check every minute

    return () => clearInterval(interval)
  }, [enableRealTimeAdaptation, activeRules, applyPersonalizationRule])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Personalization Engine
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              AI-powered experience adaptation based on your behavior patterns
            </p>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {personalizationScore}%
              </div>
              <div className="text-xs text-gray-500">Personalized</div>
            </div>

            {isLearning && (
              <div className="flex items-center space-x-2 text-blue-600">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <CogIcon className="h-5 w-5" />
                </motion.div>
                <span className="text-sm">Learning...</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick stats */}
        {behaviorPattern && (
          <div className="grid grid-cols-4 gap-4 mt-6">
            <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <ClockIcon className="h-6 w-6 mx-auto text-blue-600 mb-1" />
              <div className="text-lg font-semibold text-blue-900 dark:text-blue-100">
                {Math.round(behaviorPattern.session_duration)}m
              </div>
              <div className="text-xs text-blue-600 dark:text-blue-400">
                Avg Session
              </div>
            </div>
            
            <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <ChartBarIcon className="h-6 w-6 mx-auto text-green-600 mb-1" />
              <div className="text-lg font-semibold text-green-900 dark:text-green-100">
                {Object.keys(behaviorPattern.feature_usage).length}
              </div>
              <div className="text-xs text-green-600 dark:text-green-400">
                Features Used
              </div>
            </div>
            
            <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <SparklesIcon className="h-6 w-6 mx-auto text-purple-600 mb-1" />
              <div className="text-lg font-semibold text-purple-900 dark:text-purple-100">
                {activeRules.length}
              </div>
              <div className="text-xs text-purple-600 dark:text-purple-400">
                Active Rules
              </div>
            </div>
            
            <div className="text-center p-3 bg-pink-50 dark:bg-pink-900/20 rounded-lg">
              <HeartIcon className="h-6 w-6 mx-auto text-pink-600 mb-1" />
              <div className="text-lg font-semibold text-pink-900 dark:text-pink-100">
                {Math.round(behaviorPattern.interaction_patterns.completion_rate * 100)}%
              </div>
              <div className="text-xs text-pink-600 dark:text-pink-400">
                Success Rate
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Personalization Recommendations
          </h3>
          
          <div className="space-y-4">
            {recommendations.map((recommendation) => (
              <motion.div
                key={recommendation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <LightBulbIcon className="h-5 w-5 text-yellow-500" />
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {recommendation.title}
                      </h4>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        recommendation.impact === 'high' ? 'bg-red-100 text-red-800' :
                        recommendation.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {recommendation.impact} impact
                      </span>
                    </div>
                    
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                      {recommendation.description}
                    </p>
                  </div>
                  
                  <div className="flex space-x-2 ml-4">
                    {recommendation.preview_available && (
                      <button className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md transition-colors">
                        <EyeIcon className="h-3 w-3 inline mr-1" />
                        Preview
                      </button>
                    )}
                    <button
                      onClick={() => applyRecommendation(recommendation)}
                      className="px-3 py-1 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Active Rules */}
      {activeRules.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Active Personalization Rules
          </h3>
          
          <div className="space-y-3">
            {activeRules.map((rule) => (
              <div
                key={rule.id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div>
                  <div className="font-medium text-gray-900 dark:text-white text-sm">
                    {rule.type.replace('_', ' ').toUpperCase()}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    Condition: {rule.condition}
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="text-xs text-gray-500">
                    {Math.round(rule.confidence * 100)}% confidence
                  </div>
                  
                  {!rule.last_applied && (
                    <button
                      onClick={() => applyPersonalizationRule(rule)}
                      className="px-2 py-1 text-xs bg-green-600 hover:bg-green-700 text-white rounded transition-colors"
                    >
                      Apply
                    </button>
                  )}
                  
                  {rule.last_applied && (
                    <span className="text-xs text-green-600 dark:text-green-400">
                      Applied
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}