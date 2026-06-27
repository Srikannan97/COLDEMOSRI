/**
 * Mock AI Services for Testing
 * Provides mock implementations of all AI-powered features
 */

export const mockInsightsEngine = {
  generateDailyInsights: jest.fn().mockResolvedValue([
    {
      id: 'insight-1',
      type: 'behavioral',
      title: 'Communication Improvement',
      content: 'Your communication frequency has increased by 25% this week',
      confidence: 0.89,
      timestamp: new Date().toISOString(),
      category: 'communication',
      actionable: true,
      recommendations: ['Continue this positive trend', 'Try deeper conversations']
    },
    {
      id: 'insight-2',
      type: 'predictive',
      title: 'Relationship Forecast',
      content: 'Based on recent interactions, satisfaction may improve',
      confidence: 0.76,
      timestamp: new Date().toISOString(),
      category: 'prediction',
      actionable: false,
      recommendations: []
    }
  ]),

  analyzeUserBehavior: jest.fn().mockResolvedValue({
    patterns: ['morning_communication', 'evening_quality_time'],
    insights: ['User prefers morning conversations', 'Evening activities boost satisfaction'],
    recommendations: ['Schedule important talks in mornings', 'Plan evening activities together']
  }),

  predictRelationshipTrends: jest.fn().mockResolvedValue({
    shortTerm: { trend: 'improving', confidence: 0.82 },
    longTerm: { trend: 'stable', confidence: 0.67 },
    factors: ['communication_quality', 'shared_activities', 'conflict_resolution']
  })
};

export const mockGoalEngine = {
  generateSmartGoals: jest.fn().mockResolvedValue([
    {
      id: 'goal-1',
      title: 'Daily Gratitude Practice',
      description: 'Share one thing you appreciate about your partner each day',
      category: 'communication',
      difficulty: 'easy',
      estimatedDuration: 30,
      aiReasoning: 'Based on communication patterns, expressing gratitude improves satisfaction by 23%',
      successProbability: 0.87
    },
    {
      id: 'goal-2',
      title: 'Weekly Date Night',
      description: 'Schedule uninterrupted quality time together each week',
      category: 'bonding',
      difficulty: 'medium',
      estimatedDuration: 120,
      aiReasoning: 'Your schedules show compatibility for evening activities',
      successProbability: 0.72
    }
  ]),

  analyzeGoalProgress: jest.fn().mockResolvedValue({
    completionRate: 0.65,
    insights: ['You perform better on weekdays', 'Morning goals have higher success rates'],
    streakData: { current: 7, longest: 14 },
    improvements: ['Consistency has improved 40%', 'Quality scores increased 15%']
  }),

  suggestGoalAdjustments: jest.fn().mockResolvedValue([
    'Consider reducing frequency to every other day for sustainability',
    'Try setting reminders for better consistency',
    'Add partner accountability for shared goals'
  ])
};

export const mockChatbotEngine = {
  processMessage: jest.fn().mockResolvedValue({
    response: 'Based on ancient wisdom and modern psychology, communication is the foundation of all relationships. Consider practicing active listening techniques.',
    confidence: 0.88,
    sources: ['Vedic texts', 'Modern relationship research'],
    suggestedFollowUps: [
      'How can I practice active listening?',
      'What are the signs of good communication?'
    ]
  }),

  getConversationHistory: jest.fn().mockResolvedValue([
    {
      id: 'msg-1',
      type: 'user',
      message: 'How can I improve my relationship communication?',
      timestamp: new Date().toISOString()
    },
    {
      id: 'msg-2',
      type: 'acharya',
      message: 'Communication is the bridge between hearts. Practice listening with full presence.',
      timestamp: new Date().toISOString(),
      confidence: 0.92,
      sources: ['Vedic philosophy']
    }
  ]),

  generateResponse: jest.fn().mockResolvedValue({
    text: 'In the ancient texts, it is said that understanding comes before being understood.',
    confidence: 0.85,
    cultural_context: 'Based on Vedic principles of relationship harmony',
    practical_advice: 'Try the 5-minute daily appreciation exercise'
  })
};

export const mockPredictionEngine = {
  generatePersonalPredictions: jest.fn().mockResolvedValue([
    {
      type: 'personal_growth',
      prediction: 'Your stress levels may decrease over the next 3 days',
      confidence: 0.84,
      timeframe: '3_days',
      factors: ['recent_positive_interactions', 'improved_sleep_pattern']
    },
    {
      type: 'behavioral',
      prediction: 'Likely to engage in more physical activities this week',
      confidence: 0.71,
      timeframe: '1_week',
      factors: ['seasonal_changes', 'partner_influence']
    }
  ]),

  generateRelationshipPredictions: jest.fn().mockResolvedValue([
    {
      type: 'communication',
      prediction: 'Communication quality likely to improve this week',
      confidence: 0.78,
      timeframe: '1_week',
      factors: ['recent_assessment_completion', 'positive_feedback_loop']
    },
    {
      type: 'intimacy',
      prediction: 'Emotional closeness may strengthen over the next 2 weeks',
      confidence: 0.69,
      timeframe: '2_weeks',
      factors: ['shared_activities', 'conflict_resolution_improvement']
    }
  ]),

  updatePredictionAccuracy: jest.fn().mockResolvedValue({
    accuracy_score: 0.73,
    improvements: ['Better communication pattern recognition', 'Enhanced behavioral analysis'],
    adjustments_made: ['Increased weight on recent data', 'Improved seasonal factor analysis']
  })
};

export const mockAnalyticsEngine = {
  generateCompatibilityReport: jest.fn().mockResolvedValue({
    overall_score: 85,
    domain_scores: {
      communication: 88,
      intimacy: 82,
      shared_values: 90,
      conflict_resolution: 75,
      future_goals: 87
    },
    strengths: ['Strong value alignment', 'Excellent communication patterns'],
    areas_for_growth: ['Conflict resolution techniques', 'Emotional expression'],
    detailed_analysis: {
      personality_compatibility: 0.83,
      lifestyle_compatibility: 0.79,
      communication_style_match: 0.91
    }
  }),

  trackProgressMetrics: jest.fn().mockResolvedValue({
    weekly_progress: 12.5,
    monthly_progress: 28.3,
    trend_direction: 'improving',
    milestone_achievements: ['7_day_communication_streak', 'first_major_goal_completion'],
    upcoming_milestones: ['30_day_consistency', 'assessment_follow_up']
  }),

  generateInsightCorrelations: jest.fn().mockResolvedValue([
    {
      correlation: 'high_communication_frequency_positive_mood',
      strength: 0.74,
      insight: 'More frequent communication correlates with improved mood scores'
    },
    {
      correlation: 'weather_intimacy_connection',
      strength: 0.62,
      insight: 'Rainy weather shows positive correlation with intimacy activities'
    }
  ])
};

export const mockMLModels = {
  personalityTypePredictor: jest.fn().mockResolvedValue({
    predicted_type: 'ENFJ',
    confidence: 0.87,
    breakdown: {
      extraversion: 0.72,
      intuition: 0.68,
      feeling: 0.83,
      judging: 0.79
    },
    traits: ['empathetic', 'organized', 'supportive', 'communicative']
  }),

  attachmentStyleAnalyzer: jest.fn().mockResolvedValue({
    primary_style: 'secure',
    confidence: 0.81,
    secondary_tendencies: ['slightly_anxious_in_conflict'],
    behavioral_patterns: ['seeks_reassurance_during_stress', 'comfortable_with_intimacy'],
    recommendations: ['Practice self-soothing during conflicts', 'Communicate needs clearly']
  }),

  compatibilityScorer: jest.fn().mockResolvedValue({
    compatibility_score: 0.83,
    component_scores: {
      personality: 0.79,
      values: 0.91,
      communication_style: 0.85,
      lifestyle: 0.77,
      conflict_resolution: 0.72
    },
    prediction_confidence: 0.86,
    key_factors: ['shared_values', 'complementary_personalities', 'strong_communication']
  }),

  relationshipOutcomePredictor: jest.fn().mockResolvedValue({
    success_probability: 0.78,
    risk_factors: ['occasional_communication_gaps', 'different_conflict_styles'],
    protective_factors: ['strong_shared_values', 'high_emotional_intelligence'],
    recommendations: [
      'Focus on conflict resolution skills',
      'Maintain current communication practices',
      'Consider couples workshop on handling differences'
    ],
    timeline_predictions: {
      '6_months': 0.82,
      '1_year': 0.75,
      '2_years': 0.73
    }
  })
};

// Integration helpers for test scenarios
export const mockAIIntegration = {
  simulateProcessingDelay: (ms: number = 1000) => 
    new Promise(resolve => setTimeout(resolve, ms)),

  simulateConfidenceVariation: (baseConfidence: number, variance: number = 0.1) =>
    Math.max(0, Math.min(1, baseConfidence + (Math.random() - 0.5) * variance * 2)),

  simulateServiceUnavailable: () => 
    Promise.reject(new Error('AI service temporarily unavailable')),

  simulateRateLimited: () =>
    Promise.reject(new Error('Rate limit exceeded. Please try again later.')),

  simulatePartialFailure: (successRate: number = 0.7) => {
    if (Math.random() > successRate) {
      throw new Error('Partial service failure - some features unavailable');
    }
    return { status: 'degraded', available_features: ['basic_insights', 'simple_predictions'] };
  },

  generateRealisticTimestamps: (count: number, startTime?: Date) => {
    const start = startTime || new Date();
    return Array.from({ length: count }, (_, i) => 
      new Date(start.getTime() + i * 60000 + Math.random() * 30000).toISOString()
    );
  },

  createProgressiveResults: (initial: any, steps: number = 5) => {
    const results = [initial];
    for (let i = 1; i < steps; i++) {
      const updated = {
        ...initial,
        confidence: Math.min(1, initial.confidence + i * 0.05),
        timestamp: new Date().toISOString()
      };
      results.push(updated);
    }
    return results;
  }
};

// Export all mocks as default for easy importing
export default {
  insights: mockInsightsEngine,
  goals: mockGoalEngine,
  chatbot: mockChatbotEngine,
  predictions: mockPredictionEngine,
  analytics: mockAnalyticsEngine,
  ml: mockMLModels,
  integration: mockAIIntegration
};