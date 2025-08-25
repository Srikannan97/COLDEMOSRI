import { supabase } from './supabase';
import type {
  PersonalPrediction,
  RelationshipPrediction,
  MLModelOutput,
  PredictionType,
  ModelType,
  PredictionTimeframe
} from '../types/predictions';

// ============================================
// Personal Predictions
// ============================================

export async function createPersonalPrediction(
  userId: string,
  prediction: Omit<PersonalPrediction, 'id' | 'created_at' | 'updated_at'>
) {
  const { data, error } = await supabase
    .from('personal_predictions')
    .insert({
      ...prediction,
      user_id: userId,
      created_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getPersonalPredictions(
  userId: string,
  options?: {
    predictionType?: PredictionType;
    timeframe?: PredictionTimeframe;
    isActive?: boolean;
    limit?: number;
  }
) {
  let query = supabase
    .from('personal_predictions')
    .select('*')
    .eq('user_id', userId);

  if (options?.predictionType) {
    query = query.eq('prediction_type', options.predictionType);
  }

  if (options?.timeframe) {
    query = query.eq('timeframe', options.timeframe);
  }

  if (options?.isActive !== undefined) {
    query = query.eq('is_active', options.isActive);
  }

  query = query.order('confidence_score', { ascending: false });

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  
  if (error) throw error;
  return data || [];
}

export async function updatePersonalPrediction(
  predictionId: string,
  updates: Partial<PersonalPrediction>
) {
  const { data, error } = await supabase
    .from('personal_predictions')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', predictionId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function recordPredictionFeedback(
  predictionId: string,
  feedback: {
    was_accurate?: boolean;
    user_rating?: number;
    feedback_notes?: string;
  }
) {
  const { data, error } = await supabase
    .from('personal_predictions')
    .update({
      feedback_data: feedback,
      updated_at: new Date().toISOString()
    })
    .eq('id', predictionId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============================================
// Relationship Predictions
// ============================================

export async function createRelationshipPrediction(
  coupleId: string,
  prediction: Omit<RelationshipPrediction, 'id' | 'created_at' | 'updated_at'>
) {
  const { data, error } = await supabase
    .from('relationship_predictions')
    .insert({
      ...prediction,
      couple_id: coupleId,
      created_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getRelationshipPredictions(
  coupleId: string,
  options?: {
    predictionType?: PredictionType;
    timeframe?: PredictionTimeframe;
    isActive?: boolean;
    limit?: number;
  }
) {
  let query = supabase
    .from('relationship_predictions')
    .select('*')
    .eq('couple_id', coupleId);

  if (options?.predictionType) {
    query = query.eq('prediction_type', options.predictionType);
  }

  if (options?.timeframe) {
    query = query.eq('timeframe', options.timeframe);
  }

  if (options?.isActive !== undefined) {
    query = query.eq('is_active', options.isActive);
  }

  query = query.order('confidence_score', { ascending: false });

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  
  if (error) throw error;
  return data || [];
}

export async function getPartnerPredictions(userId: string) {
  // First get the couple_id for the user
  const { data: coupleData, error: coupleError } = await supabase
    .from('couple_members')
    .select('couple_id')
    .eq('user_id', userId)
    .single();

  if (coupleError) throw coupleError;
  if (!coupleData) return [];

  // Get relationship predictions for the couple
  return getRelationshipPredictions(coupleData.couple_id);
}

export async function updateRelationshipPrediction(
  predictionId: string,
  updates: Partial<RelationshipPrediction>
) {
  const { data, error } = await supabase
    .from('relationship_predictions')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', predictionId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============================================
// ML Model Outputs
// ============================================

export async function saveModelOutput(
  output: Omit<MLModelOutput, 'id' | 'created_at'>
) {
  const { data, error } = await supabase
    .from('ml_model_outputs')
    .insert({
      ...output,
      created_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getModelOutputs(
  options?: {
    modelType?: ModelType;
    entityType?: 'user' | 'couple';
    entityId?: string;
    limit?: number;
  }
) {
  let query = supabase
    .from('ml_model_outputs')
    .select('*');

  if (options?.modelType) {
    query = query.eq('model_type', options.modelType);
  }

  if (options?.entityType) {
    query = query.eq('entity_type', options.entityType);
  }

  if (options?.entityId) {
    query = query.eq('entity_id', options.entityId);
  }

  query = query.order('created_at', { ascending: false });

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  
  if (error) throw error;
  return data || [];
}

export async function getLatestModelOutput(
  entityType: 'user' | 'couple',
  entityId: string,
  modelType: ModelType
) {
  const { data, error } = await supabase
    .from('ml_model_outputs')
    .select('*')
    .eq('entity_type', entityType)
    .eq('entity_id', entityId)
    .eq('model_type', modelType)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// ============================================
// Prediction Generation
// ============================================

export async function generatePredictions(
  userId: string,
  modelType: ModelType = 'compatibility_v2'
) {
  // Get user's data for prediction
  const { data: profile } = await supabase
    .from('individual_user_profiles')
    .select('*')
    .eq('user_id', userId)
    .single();

  const { data: spiritual } = await supabase
    .from('individual_spiritual_insights')
    .select('*')
    .eq('user_id', userId)
    .single();

  const { data: readiness } = await supabase
    .from('individual_readiness_indicators')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (!profile) {
    throw new Error('User profile not found');
  }

  // Prepare input features
  const inputFeatures = {
    profile_completeness: profile.profile_completeness_score || 0,
    has_spiritual_insights: !!spiritual,
    readiness_score: readiness?.overall_readiness_score || 0,
    age: profile.birth_date ? 
      new Date().getFullYear() - new Date(profile.birth_date).getFullYear() : null,
    education_level: profile.education_level,
    relationship_status: profile.relationship_status,
    looking_for: profile.looking_for,
    spiritual_data: spiritual || {},
    readiness_data: readiness || {}
  };

  // Save model input/output
  const modelOutput = await saveModelOutput({
    model_type: modelType,
    model_version: '2.0.0',
    entity_type: 'user',
    entity_id: userId,
    input_features: inputFeatures,
    output_predictions: {}, // This would be filled by actual ML model
    confidence_scores: {},
    performance_metrics: {
      inference_time_ms: 0,
      model_accuracy: 0
    }
  });

  // Generate predictions based on the model output
  // In a real implementation, this would call an ML service
  const predictions = await generateMockPredictions(userId, inputFeatures);

  return {
    modelOutput,
    predictions
  };
}

async function generateMockPredictions(
  userId: string,
  features: any
): Promise<PersonalPrediction[]> {
  // This is a mock implementation
  // In production, this would call your ML service
  
  const predictions: Omit<PersonalPrediction, 'id' | 'created_at' | 'updated_at'>[] = [
    {
      user_id: userId,
      prediction_type: 'compatibility',
      prediction_content: 'High compatibility potential with partners who value emotional intelligence',
      confidence_score: 0.85,
      timeframe: 'short_term',
      supporting_data: features,
      recommended_actions: [
        'Focus on emotional awareness exercises',
        'Practice active listening techniques'
      ],
      is_active: true
    },
    {
      user_id: userId,
      prediction_type: 'growth_area',
      prediction_content: 'Communication skills will significantly improve relationship satisfaction',
      confidence_score: 0.78,
      timeframe: 'medium_term',
      supporting_data: features,
      recommended_actions: [
        'Join communication workshop',
        'Practice daily gratitude sharing'
      ],
      is_active: true
    }
  ];

  // Save predictions to database
  const savedPredictions = await Promise.all(
    predictions.map(p => createPersonalPrediction(userId, p))
  );

  return savedPredictions;
}

// ============================================
// Prediction Privacy
// ============================================

export async function updatePredictionPrivacy(
  userId: string,
  settings: {
    share_personal_predictions?: boolean;
    share_relationship_predictions?: boolean;
    share_with_coach?: boolean;
    share_with_partner?: boolean;
    anonymize_in_research?: boolean;
  }
) {
  const { data, error } = await supabase
    .from('prediction_privacy_settings')
    .upsert({
      user_id: userId,
      ...settings,
      updated_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getPredictionPrivacySettings(userId: string) {
  const { data, error } = await supabase
    .from('prediction_privacy_settings')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  
  // Return defaults if no settings exist
  return data || {
    share_personal_predictions: false,
    share_relationship_predictions: false,
    share_with_coach: true,
    share_with_partner: false,
    anonymize_in_research: true
  };
}

// ============================================
// Prediction Analytics
// ============================================

export async function getPredictionAccuracy(
  userId?: string,
  predictionType?: PredictionType
) {
  let query = supabase
    .from('personal_predictions')
    .select('confidence_score, feedback_data');

  if (userId) {
    query = query.eq('user_id', userId);
  }

  if (predictionType) {
    query = query.eq('prediction_type', predictionType);
  }

  const { data, error } = await query;
  
  if (error) throw error;
  if (!data || data.length === 0) return null;

  // Calculate accuracy metrics
  const withFeedback = data.filter(p => p.feedback_data?.was_accurate !== undefined);
  const accurate = withFeedback.filter(p => p.feedback_data?.was_accurate === true);
  
  return {
    totalPredictions: data.length,
    predictionsWithFeedback: withFeedback.length,
    accuratePredictions: accurate.length,
    accuracy: withFeedback.length > 0 ? accurate.length / withFeedback.length : null,
    averageConfidence: data.reduce((acc, p) => acc + (p.confidence_score || 0), 0) / data.length
  };
}

export async function getModelPerformance(modelType: ModelType) {
  const { data, error } = await supabase
    .from('ml_model_outputs')
    .select('performance_metrics')
    .eq('model_type', modelType)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) throw error;
  if (!data || data.length === 0) return null;

  // Aggregate performance metrics
  const metrics = data.map(d => d.performance_metrics);
  const avgInferenceTime = metrics.reduce((acc, m) => acc + (m?.inference_time_ms || 0), 0) / metrics.length;
  const avgAccuracy = metrics.reduce((acc, m) => acc + (m?.model_accuracy || 0), 0) / metrics.length;

  return {
    modelType,
    samplesAnalyzed: data.length,
    averageInferenceTime: avgInferenceTime,
    averageAccuracy: avgAccuracy,
    lastUpdated: new Date().toISOString()
  };
}