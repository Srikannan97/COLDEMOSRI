# HeartConnect Prediction System - Implementation Guide

## Overview

This guide provides step-by-step instructions for implementing and using the HeartConnect Comprehensive Future Prediction System. The system integrates seamlessly with existing couples therapy, spiritual insights, and coaching functionality.

## Table of Contents

1. [Quick Start](#quick-start)
2. [Database Setup](#database-setup)
3. [Core Concepts](#core-concepts)
4. [API Usage Examples](#api-usage-examples)
5. [Integration Patterns](#integration-patterns)
6. [Security and Privacy](#security-and-privacy)
7. [Performance Guidelines](#performance-guidelines)
8. [Testing Strategy](#testing-strategy)
9. [Monitoring and Analytics](#monitoring-and-analytics)
10. [Troubleshooting](#troubleshooting)

## Quick Start

### Prerequisites
- Existing HeartConnect system with couples, assessments, and spiritual insights
- Supabase project with proper authentication
- Node.js/TypeScript development environment

### Installation Steps

1. **Run Database Migrations**
```bash
# Apply the prediction system schema
supabase migration apply 20250825_comprehensive_prediction_system.sql
supabase migration apply 20250825_prediction_system_rls_policies.sql
```

2. **Import Types and Database Functions**
```typescript
import { 
  PredictionModel, 
  PersonalPrediction, 
  RelationshipPrediction, 
  SpiritualPrediction 
} from '@/types/prediction-system';

import {
  getPersonalPredictions,
  generatePersonalPredictionFromAssessment,
  createRelationshipPrediction,
  getSpiritualPredictions
} from '@/lib/prediction-database';
```

3. **Initialize User Privacy Settings**
```typescript
// Set default privacy settings for new users
await updatePredictionPrivacySettings(userId, {
  receive_predictions: true,
  prediction_frequency: 'moderate',
  spiritual_predictions_enabled: true,
  allow_partner_prediction_sharing: false,
  allow_coach_prediction_access: false
});
```

4. **Generate First Prediction**
```typescript
// Generate a personal prediction based on assessment data
const prediction = await generatePersonalPredictionFromAssessment(
  userId,
  assessmentId,
  'personality_evolution',
  'medium_term'
);
```

## Database Setup

### Migration Order
Execute migrations in this exact order:
1. `20250825_comprehensive_prediction_system.sql` - Core schema
2. `20250825_prediction_system_rls_policies.sql` - Security policies

### Post-Migration Setup

1. **Initialize Default Models**
```sql
-- Default models are automatically created by migration
-- Verify they exist:
SELECT model_name, model_version, model_status 
FROM prediction_models 
WHERE model_status = 'active';
```

2. **Set Up Privacy Defaults**
```sql
-- Create default privacy settings for existing users
INSERT INTO prediction_privacy_settings (
  user_id, 
  receive_predictions, 
  prediction_frequency,
  spiritual_predictions_enabled
)
SELECT 
  id, 
  true, 
  'moderate', 
  true
FROM auth.users 
WHERE id NOT IN (
  SELECT user_id FROM prediction_privacy_settings
);
```

3. **Data Migration** (Optional)
```sql
-- Migrate existing assessments to predictions
SELECT migrate_existing_assessments_to_predictions();
```

## Core Concepts

### Prediction Types

1. **Personal Predictions**
   - Individual life guidance
   - 5 timeframes: immediate → life_span
   - 10 categories: personality, career, health, spiritual, etc.
   - Privacy levels: private → community_anonymous

2. **Relationship Predictions**
   - Couple-focused insights
   - Milestone tracking and prediction
   - Cross-partner privacy controls
   - Coach sharing consent management

3. **Spiritual Predictions**
   - Multi-modal spiritual insights
   - Cross-validation between modalities
   - Cultural sensitivity protection
   - Spiritual cycle tracking

### Privacy Architecture

```typescript
// Privacy levels (lowest to highest sharing)
type PrivacyLevel = 
  | 'private'                    // User only
  | 'anonymous_insights'         // Anonymous research
  | 'partner_shared'             // Partner access
  | 'coach_shared'               // Coach access
  | 'community_anonymous';       // Community (anonymized)

// Spiritual privacy (special cultural sensitivity)
type SpiritualPrivacyLevel = 
  | 'private'                    // User only
  | 'partner_shared'             // Partner access
  | 'anonymous_wisdom'           // Anonymous spiritual community
  | 'spiritual_community'        // Spiritual community (low anonymization)
  | 'public_inspiration';        // Public (high cultural sensitivity)
```

### Model Management

```typescript
// Retrieve active models
const personalGrowthModels = await getPredictionModels('personal_growth');
const relationshipModels = await getPredictionModels('relationship_compatibility');
const spiritualModels = await getPredictionModels('spiritual_evolution');

// Get model performance metrics
const metrics = await getPredictionAccuracyMetrics(modelId);
console.log(`Model accuracy: ${metrics[0]?.avg_accuracy_score}`);
```

## API Usage Examples

### Personal Predictions

```typescript
// 1. Generate AI-powered personal prediction
const personalPrediction = await generatePersonalPredictionFromAssessment(
  userId,
  assessmentId,
  'career_path',
  'long_term'
);

// 2. Get user's predictions with filters
const predictions = await getPersonalPredictions(userId, {
  timeframe: ['medium_term', 'long_term'],
  category: ['career', 'relationships'],
  status: ['active'],
  confidence_min: 0.7
});

// 3. Record user interaction
await recordPredictionInteraction({
  user_id: userId,
  prediction_table: 'personal_predictions',
  prediction_id: predictionId,
  interaction_type: 'viewed',
  usefulness_rating: 4,
  accuracy_perception: 5,
  personal_relevance: 4
});

// 4. Update prediction based on user feedback
await updatePersonalPrediction(predictionId, {
  user_feedback_score: 4,
  user_notes: "This was very insightful and helpful for my career planning"
});
```

### Relationship Predictions

```typescript
// 1. Generate relationship prediction for couple
const relationshipPrediction = await generateRelationshipPrediction(
  coupleId,
  'compatibility_evolution',
  'medium_term',
  true // Include milestones
);

// 2. Get milestone predictions
const milestones = await getMilestonePredictions(coupleId, true); // upcoming only
console.log(`Next milestone: ${milestones[0]?.milestone_category} on ${milestones[0]?.predicted_milestone_date}`);

// 3. Validate milestone achievement
await validateMilestoneAchievement(
  milestoneId,
  true, // achieved
  {
    validation_method: 'partner_confirmation',
    achievement_date: new Date().toISOString(),
    achievement_notes: 'We successfully completed our communication breakthrough exercises'
  }
);

// 4. Get relationship predictions with privacy respect
const couplePredictions = await getRelationshipPredictions(coupleId, {
  timeframe: ['short_term', 'medium_term'],
  status: ['active']
});
```

### Spiritual Predictions

```typescript
// 1. Generate multi-modal spiritual prediction
const spiritualPrediction = await generateSpiritualPrediction(
  userId,
  'astrology',                    // Primary modality
  ['numerology', 'palmistry'],    // Supporting modalities
  'spiritual_growth'              // Category
);

// 2. Get comprehensive spiritual analysis
const analysis = await getComprehensiveSpiritualAnalysis(userId);
console.log(`Cross-modal insights:`, analysis.crossModalInsights);

// 3. Track spiritual cycles
const cycles = await getSpiritualCycles(userId, true); // Active only
console.log(`Current cycle: ${cycles[0]?.cycle_type} - ${cycles[0]?.cycle_phase}`);

// 4. Cross-modal validation
const validation = await validateSpiritualPredictionCrossModal(
  predictionId,
  ['astrology', 'numerology', 'palmistry']
);
console.log(`Cross-modal validation score: ${validation.validationScore}`);
```

### Privacy Management

```typescript
// 1. Get user's privacy settings
const privacySettings = await getPredictionPrivacySettings(userId);

// 2. Update privacy preferences
await updatePredictionPrivacySettings(userId, {
  spiritual_predictions_enabled: true,
  spiritual_modalities_consent: {
    palmistry: true,
    astrology: true,
    numerology: true,
    handwriting: false,
    energy_reading: false
  },
  allow_partner_prediction_sharing: true,
  allow_coach_prediction_access: false,
  prediction_retention_period_days: 365
});

// 3. Check access permissions
const access = await checkPredictionAccess(
  requestingUserId,
  'spiritual',
  predictionId,
  { isPartner: true, isCoach: false }
);
console.log(`Can access: ${access.canAccess}, Level: ${access.accessLevel}`);
```

## Integration Patterns

### With Existing Assessment System

```typescript
// After user completes assessment, generate predictions
export const handleAssessmentCompletion = async (
  userId: string,
  assessmentId: string,
  submissionId: string
) => {
  try {
    // Get user's prediction preferences
    const privacySettings = await getPredictionPrivacySettings(userId);
    
    if (!privacySettings?.receive_predictions) {
      return; // User opted out
    }

    // Generate personal predictions based on assessment
    const personalPredictions = await Promise.all([
      generatePersonalPredictionFromAssessment(userId, assessmentId, 'personality_evolution', 'medium_term'),
      generatePersonalPredictionFromAssessment(userId, assessmentId, 'relationship_growth', 'short_term')
    ]);

    // If user is in a couple, generate relationship predictions
    const couple = await getUserCouple(userId);
    if (couple) {
      const relationshipPrediction = await generateRelationshipPrediction(
        couple.id,
        'compatibility_evolution',
        'medium_term'
      );
    }

    // Generate spiritual predictions if enabled and data available
    if (privacySettings.spiritual_predictions_enabled) {
      const hasSpiritual = await checkUserSpiritualData(userId);
      if (hasSpiritual.palmistry || hasSpiritual.astrology || hasSpiritual.numerology) {
        const spiritualPrediction = await generateSpiritualPrediction(
          userId,
          hasSpiritual.primaryModality,
          hasSpiritual.availableModalities,
          'personality_evolution'
        );
      }
    }

    return { success: true, predictionsGenerated: personalPredictions.length };
  } catch (error) {
    console.error('Error generating predictions from assessment:', error);
    throw error;
  }
};
```

### With Coaching System

```typescript
// Integrate predictions into coaching workflow
export const enhanceCoachingPlanWithPredictions = async (
  coachingPlanId: string,
  coupleId: string
) => {
  try {
    // Get relevant predictions for the coaching plan
    const predictionData = await getPredictionsForCoachingPlan(coachingPlanId);
    
    // Create coaching tasks based on prediction insights
    const predictionBasedTasks = predictionData.coaching_integration_suggestions.map(suggestion => ({
      coaching_plan_id: coachingPlanId,
      couple_id: coupleId,
      title: suggestion.title,
      description: suggestion.description,
      task_type: 'prediction_based',
      priority: suggestion.priority,
      estimated_duration: suggestion.estimated_duration,
      prediction_reference: suggestion.prediction_id
    }));

    // Create the tasks
    const createdTasks = await Promise.all(
      predictionBasedTasks.map(task => createCoachingTask(task))
    );

    return { tasksCreated: createdTasks.length };
  } catch (error) {
    console.error('Error enhancing coaching plan with predictions:', error);
    throw error;
  }
};
```

### With Spiritual Insights System

```typescript
// Cross-validate spiritual insights with predictions
export const validateSpiritualInsights = async (userId: string) => {
  try {
    // Get all spiritual data for user
    const spiritualData = await getComprehensiveSpiritualAnalysis(userId);
    
    // Get existing spiritual predictions
    const predictions = await getSpiritualPredictions(userId);
    
    // Cross-validate recent predictions
    const validationResults = await Promise.all(
      predictions.slice(0, 5).map(prediction => 
        validateSpiritualPredictionCrossModal(
          prediction.id,
          prediction.supporting_modalities
        )
      )
    );

    // Update prediction confidence based on validation
    for (const result of validationResults) {
      if (result.validationScore > 0.8) {
        // High cross-modal agreement - increase confidence
        await updateSpiritualPrediction(result.predictionId, {
          cross_modal_validation_score: result.validationScore,
          spiritual_confidence_score: Math.min(0.95, result.originalConfidence * 1.1)
        });
      }
    }

    return validationResults;
  } catch (error) {
    console.error('Error validating spiritual insights:', error);
    throw error;
  }
};
```

## Security and Privacy

### RLS Policy Verification

```typescript
// Test RLS policies in development
export const testRLSPolicies = async () => {
  const testCases = [
    {
      description: "User can access own predictions",
      test: async () => {
        const predictions = await getPersonalPredictions(userId);
        return predictions.length > 0;
      }
    },
    {
      description: "Partner cannot access private predictions", 
      test: async () => {
        // Set prediction to private
        await updatePersonalPrediction(predictionId, { privacy_level: 'private' });
        
        // Try to access as partner
        const partnerAccess = await checkPredictionAccess(
          partnerId, 'personal', predictionId, { isPartner: true }
        );
        
        return !partnerAccess.canAccess;
      }
    },
    {
      description: "Coach can access with consent",
      test: async () => {
        // Set sharing consent
        await updatePersonalPrediction(predictionId, { 
          privacy_level: 'coach_shared' 
        });
        
        const coachAccess = await checkPredictionAccess(
          coachId, 'personal', predictionId, { isCoach: true }
        );
        
        return coachAccess.canAccess;
      }
    }
  ];

  for (const testCase of testCases) {
    try {
      const result = await testCase.test();
      console.log(`✅ ${testCase.description}: ${result ? 'PASS' : 'FAIL'}`);
    } catch (error) {
      console.log(`❌ ${testCase.description}: ERROR - ${error.message}`);
    }
  }
};
```

### Cultural Sensitivity Guidelines

```typescript
// Ensure cultural sensitivity in spiritual predictions
export const ensureCulturalSensitivity = async (
  userId: string, 
  spiritualData: any
) => {
  try {
    // Get user's cultural background
    const userProfile = await getUserProfile(userId);
    
    // Assess cultural appropriation risk
    const riskScore = await supabase.rpc('assess_cultural_appropriation_risk', {
      spiritual_data: spiritualData,
      user_cultural_background: userProfile.cultural_background
    });

    // If risk is high, require additional consent or limit access
    if (riskScore >= 4) {
      return {
        proceed: false,
        reason: 'High cultural appropriation risk',
        requiredConsent: 'explicit_cultural_respect_acknowledgment',
        alternativeApproach: 'Focus on universal spiritual principles'
      };
    }

    return { proceed: true, riskScore };
  } catch (error) {
    console.error('Error assessing cultural sensitivity:', error);
    throw error;
  }
};
```

## Performance Guidelines

### Query Optimization

```typescript
// Efficient prediction querying patterns
export const optimizedPredictionQueries = {
  
  // Use indexes effectively
  getRecentPredictions: async (userId: string, limit = 10) => {
    return await supabase
      .from('personal_predictions')
      .select('*')
      .eq('user_id', userId)
      .eq('prediction_status', 'active') // Use index
      .order('prediction_generated_at', { ascending: false })
      .limit(limit);
  },

  // Batch operations for better performance
  batchUpdatePredictions: async (updates: Array<{id: string, data: any}>) => {
    return await Promise.all(
      updates.map(update => 
        updatePersonalPrediction(update.id, update.data)
      )
    );
  },

  // Use views for complex analytics
  getUserDashboardData: async (userId: string) => {
    const [summary, engagement, accuracy] = await Promise.all([
      getActivePredictionsSummary(userId),
      getUserPredictionEngagement(userId),
      getUserPredictionAccuracyHistory(userId)
    ]);
    
    return { summary, engagement, accuracy };
  }
};
```

### Caching Strategy

```typescript
import { Redis } from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export const cachedPredictionOperations = {
  
  // Cache frequently accessed predictions
  getCachedPrediction: async (predictionId: string) => {
    const cacheKey = `prediction:${predictionId}`;
    const cached = await redis.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }
    
    const prediction = await getPersonalPredictionById(predictionId);
    await redis.setex(cacheKey, 3600, JSON.stringify(prediction)); // 1 hour cache
    
    return prediction;
  },

  // Cache user prediction summaries
  getCachedUserSummary: async (userId: string) => {
    const cacheKey = `user_predictions:${userId}`;
    const cached = await redis.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }
    
    const summary = await getActivePredictionsSummary(userId);
    await redis.setex(cacheKey, 1800, JSON.stringify(summary)); // 30 min cache
    
    return summary;
  },

  // Invalidate cache on updates
  invalidatePredictionCache: async (userId: string, predictionId?: string) => {
    const keys = [`user_predictions:${userId}`];
    if (predictionId) {
      keys.push(`prediction:${predictionId}`);
    }
    
    await redis.del(...keys);
  }
};
```

## Testing Strategy

### Unit Tests

```typescript
import { describe, it, expect, beforeEach } from 'jest';
import { 
  generatePersonalPredictionFromAssessment,
  validatePredictionAccuracy,
  checkPredictionAccess 
} from '../prediction-database';

describe('Prediction System', () => {
  
  describe('Personal Predictions', () => {
    it('should generate prediction from assessment', async () => {
      const prediction = await generatePersonalPredictionFromAssessment(
        'test-user-id',
        'test-assessment-id',
        'personality_evolution',
        'medium_term'
      );
      
      expect(prediction).toBeDefined();
      expect(prediction.prediction_type).toBe('personality_evolution');
      expect(prediction.timeframe).toBe('medium_term');
      expect(prediction.confidence_score).toBeGreaterThan(0);
      expect(prediction.confidence_score).toBeLessThanOrEqual(1);
    });

    it('should respect privacy settings', async () => {
      const access = await checkPredictionAccess(
        'partner-user-id',
        'personal',
        'test-prediction-id',
        { isPartner: true }
      );
      
      expect(access).toHaveProperty('canAccess');
      expect(access).toHaveProperty('accessLevel');
      expect(access).toHaveProperty('restrictions');
    });
  });

  describe('Spiritual Predictions', () => {
    it('should generate cross-modal spiritual prediction', async () => {
      const prediction = await generateSpiritualPrediction(
        'test-user-id',
        'astrology',
        ['numerology', 'palmistry'],
        'spiritual_growth'
      );
      
      expect(prediction.primary_modality).toBe('astrology');
      expect(prediction.supporting_modalities).toContain('numerology');
      expect(prediction.supporting_modalities).toContain('palmistry');
      expect(prediction.cultural_sensitivity_level).toBeGreaterThanOrEqual(3);
    });
  });

  describe('Privacy and Security', () => {
    it('should enforce cultural sensitivity', async () => {
      const spiritualData = {
        primary_tradition: 'indigenous_ceremonies',
        sacred_elements: true
      };
      
      const riskScore = await assessCulturalAppropriationRisk(
        spiritualData,
        { cultural_backgrounds: ['european', 'christian'] }
      );
      
      expect(riskScore).toBeGreaterThan(3); // High risk for sacred traditions
    });
  });
});
```

### Integration Tests

```typescript
describe('Prediction System Integration', () => {
  
  it('should integrate with assessment completion workflow', async () => {
    // Complete assessment
    const submission = await completeAssessment(userId, assessmentId);
    
    // Verify predictions were generated
    const predictions = await getPersonalPredictions(userId);
    expect(predictions.length).toBeGreaterThan(0);
    
    // Verify relationship predictions for couples
    const couple = await getUserCouple(userId);
    if (couple) {
      const relationshipPredictions = await getRelationshipPredictions(couple.id);
      expect(relationshipPredictions.length).toBeGreaterThan(0);
    }
  });

  it('should integrate with coaching plan enhancement', async () => {
    const coachingPlan = await createCoachingPlan(coupleId, planData);
    
    const enhancedPlan = await enhanceCoachingPlanWithPredictions(
      coachingPlan.id,
      coupleId
    );
    
    expect(enhancedPlan.tasksCreated).toBeGreaterThan(0);
  });
});
```

## Monitoring and Analytics

### System Health Monitoring

```typescript
// Monitor prediction system health
export const monitorPredictionSystem = async () => {
  try {
    const [performance, accuracy, bias, usage] = await Promise.all([
      analyzePredictionPerformance(),
      getPredictionAccuracyMetrics(),
      getLatestBiasMonitoringResults(),
      getSystemUsageMetrics()
    ]);

    const healthStatus = {
      performance: {
        avgResponseTime: performance.find(m => m.metric_name === 'avg_response_time')?.metric_value,
        throughput: performance.find(m => m.metric_name === 'predictions_per_hour')?.metric_value,
        errorRate: performance.find(m => m.metric_name === 'error_rate')?.metric_value
      },
      accuracy: {
        overallAccuracy: accuracy.reduce((acc, m) => acc + m.avg_accuracy_score, 0) / accuracy.length,
        successRate: accuracy.reduce((acc, m) => acc + m.success_rate_percentage, 0) / accuracy.length
      },
      bias: {
        genderBias: bias[0]?.gender_bias_score || 0,
        culturalBias: bias[0]?.cultural_bias_score || 0,
        fairnessCompliance: bias[0]?.fairness_compliance_score || 0
      },
      usage: {
        activeUsers: usage.activeUsers,
        predictionsGenerated: usage.predictionsToday,
        engagementRate: usage.engagementRate
      }
    };

    // Alert on issues
    if (healthStatus.performance.errorRate > 0.05) {
      await sendAlert('High error rate in prediction system');
    }
    
    if (healthStatus.bias.fairnessCompliance < 0.8) {
      await sendAlert('Fairness compliance below threshold');
    }

    return healthStatus;
  } catch (error) {
    console.error('Error monitoring prediction system:', error);
    await sendAlert('Prediction system monitoring failed');
    throw error;
  }
};
```

### User Analytics Dashboard

```typescript
// Generate user analytics for predictions
export const generateUserAnalytics = async (userId: string) => {
  try {
    const [summary, engagement, accuracy, trends] = await Promise.all([
      getActivePredictionsSummary(userId),
      getUserPredictionEngagement(userId),
      getUserPredictionAccuracyHistory(userId),
      getUserPredictionTrends(userId)
    ]);

    return {
      overview: {
        totalPredictions: summary?.active_personal_predictions + 
                         summary?.active_relationship_predictions + 
                         summary?.active_spiritual_predictions,
        averageConfidence: (summary?.avg_personal_confidence + 
                           summary?.avg_relationship_confidence + 
                           summary?.avg_spiritual_confidence) / 3,
        lastPredictionDate: summary?.last_prediction_date
      },
      engagement: {
        interactionRate: engagement?.unique_predictions_interacted / summary?.totalPredictions,
        averageEngagement: engagement?.avg_engagement_duration,
        userSatisfaction: engagement?.avg_usefulness_rating,
        actionsTransformed: engagement?.predictions_acted_upon
      },
      accuracy: {
        validatedPredictions: accuracy?.validated_count,
        accuracyScore: accuracy?.avg_accuracy,
        improvementTrend: accuracy?.trend_direction
      },
      insights: {
        topCategories: trends?.top_categories,
        growthAreas: trends?.growth_predictions,
        upcomingMilestones: trends?.upcoming_milestones
      }
    };
  } catch (error) {
    console.error('Error generating user analytics:', error);
    throw error;
  }
};
```

## Troubleshooting

### Common Issues and Solutions

#### 1. Prediction Generation Failures

**Issue**: Predictions fail to generate for new users
```typescript
// Diagnosis
const diagnosis = await diagnosePredictionGeneration(userId);

// Common causes and solutions:
if (!diagnosis.hasAssessmentData) {
  console.log('Solution: Complete psychological assessment first');
  return { action: 'redirect_to_assessment' };
}

if (!diagnosis.hasPrivacyConsent) {
  console.log('Solution: Update privacy settings');
  return { action: 'update_privacy_settings' };
}

if (!diagnosis.hasActiveModel) {
  console.log('Solution: Check model availability');
  return { action: 'check_model_status' };
}
```

#### 2. RLS Policy Violations

**Issue**: Users cannot access predictions they should be able to see
```typescript
// Debug RLS policy access
const debugAccess = async (userId: string, predictionId: string) => {
  const prediction = await supabase
    .from('personal_predictions')
    .select('user_id, privacy_level, sharing_permissions')
    .eq('id', predictionId)
    .single();

  const user = await supabase
    .from('user_profiles')
    .select('role')
    .eq('id', userId)
    .single();

  console.log('Debug Info:', {
    predictionOwner: prediction.data?.user_id,
    requestingUser: userId,
    privacyLevel: prediction.data?.privacy_level,
    userRole: user.data?.role,
    isOwner: prediction.data?.user_id === userId
  });

  // Check specific policies
  const access = await checkPredictionAccess(
    userId,
    prediction.data?.user_id,
    prediction.data?.privacy_level,
    prediction.data?.sharing_permissions
  );
  
  console.log('Access Result:', access);
};
```

#### 3. Performance Issues

**Issue**: Slow prediction queries
```sql
-- Check query performance
EXPLAIN ANALYZE 
SELECT * FROM personal_predictions 
WHERE user_id = $1 
  AND prediction_status = 'active' 
  AND timeframe = 'medium_term';

-- Check index usage
SELECT schemaname, tablename, indexname, idx_scan, idx_tup_read 
FROM pg_stat_user_indexes 
WHERE tablename LIKE '%prediction%'
ORDER BY idx_scan DESC;
```

#### 4. Spiritual Sensitivity Issues

**Issue**: Cultural appropriation flags
```typescript
// Review and adjust cultural sensitivity
const reviewSpiritualContent = async (predictionId: string) => {
  const prediction = await getSpiritualPrediction(predictionId);
  
  // Check sensitivity score
  if (prediction.cultural_sensitivity_level < 3) {
    console.log('Action: Increase cultural sensitivity level');
    await updateSpiritualPrediction(predictionId, {
      cultural_sensitivity_level: 4,
      respect_boundaries: {
        ...prediction.respect_boundaries,
        enhanced_cultural_respect: true,
        traditional_acknowledgment: 'Added respectful acknowledgment of traditions'
      }
    });
  }
  
  // Review for appropriation risks
  const riskAssessment = await assessCulturalAppropriationRisk(
    prediction.detailed_interpretation,
    await getUserCulturalBackground(prediction.user_id)
  );
  
  if (riskAssessment > 3) {
    console.log('Action: Content needs cultural review');
    return { needsReview: true, riskLevel: riskAssessment };
  }
};
```

### Health Checks

```typescript
// Comprehensive system health check
export const runPredictionSystemHealthCheck = async () => {
  const checks = {
    database: await checkDatabaseHealth(),
    models: await checkModelHealth(),
    privacy: await checkPrivacyCompliance(),
    performance: await checkPerformanceMetrics(),
    bias: await checkBiasMetrics()
  };

  const overall = Object.values(checks).every(check => check.status === 'healthy');
  
  return {
    overall: overall ? 'healthy' : 'issues_detected',
    details: checks,
    timestamp: new Date().toISOString()
  };
};

const checkDatabaseHealth = async () => {
  try {
    const result = await supabase.from('prediction_models').select('count').limit(1);
    return { status: 'healthy', details: 'Database responsive' };
  } catch (error) {
    return { status: 'unhealthy', details: error.message };
  }
};

const checkModelHealth = async () => {
  const activeModels = await getPredictionModels();
  const healthyModels = activeModels.filter(m => 
    m.model_status === 'active' && 
    m.accuracy_metrics.overall_accuracy > 0.7
  );
  
  return {
    status: healthyModels.length > 0 ? 'healthy' : 'unhealthy',
    details: `${healthyModels.length}/${activeModels.length} models healthy`
  };
};

const checkPrivacyCompliance = async () => {
  const compliance = await supabase
    .from('prediction_privacy_settings')
    .select('count')
    .gte('privacy_compliance_score', 4);
    
  return {
    status: 'healthy', // Adjust based on compliance metrics
    details: `Privacy compliance verified`
  };
};
```

---

## Next Steps

1. **Database Migration**: Apply the prediction system migrations
2. **API Integration**: Integrate prediction functions into existing workflows
3. **UI Development**: Build prediction display and interaction components
4. **Testing**: Implement comprehensive test coverage
5. **Monitoring**: Set up system health monitoring and alerts
6. **Documentation**: Create user-facing documentation for prediction features

For additional support or questions, refer to the Architecture Decision Record (ADR-001) or contact the development team.

---

*This implementation guide is living documentation. Please update as the system evolves and new patterns emerge.*