import { supabase } from './supabase';
import type {
  IndividualUserProfile,
  IndividualMatchmakingPreferences,
  IndividualSpiritualInsights,
  IndividualReadinessIndicators,
  MatchmakingRelationshipInsights,
  CoachingRelationshipPatterns
} from '../types/matchmaking';

// ============================================
// Individual Profile Management
// ============================================

export async function createIndividualProfile(userId: string, profileData: Partial<IndividualUserProfile>) {
  const { data, error } = await supabase
    .from('individual_user_profiles')
    .insert({
      user_id: userId,
      ...profileData,
      profile_completeness_score: calculateProfileCompleteness(profileData),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateIndividualProfile(userId: string, updates: Partial<IndividualUserProfile>) {
  const { data, error } = await supabase
    .from('individual_user_profiles')
    .update({
      ...updates,
      profile_completeness_score: calculateProfileCompleteness(updates),
      updated_at: new Date().toISOString()
    })
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getIndividualProfile(userId: string) {
  const { data, error } = await supabase
    .from('individual_user_profiles')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error) throw error;
  return data;
}

// ============================================
// Matchmaking Preferences
// ============================================

export async function setMatchmakingPreferences(
  userId: string, 
  preferences: Partial<IndividualMatchmakingPreferences>
) {
  const { data, error } = await supabase
    .from('individual_matchmaking_preferences')
    .upsert({
      user_id: userId,
      ...preferences,
      updated_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getMatchmakingPreferences(userId: string) {
  const { data, error } = await supabase
    .from('individual_matchmaking_preferences')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw error; // Ignore not found error
  return data;
}

// ============================================
// Spiritual Insights
// ============================================

export async function saveSpiritualInsights(
  userId: string,
  insights: Partial<IndividualSpiritualInsights>
) {
  const { data, error } = await supabase
    .from('individual_spiritual_insights')
    .upsert({
      user_id: userId,
      ...insights,
      updated_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getSpiritualInsights(userId: string) {
  const { data, error } = await supabase
    .from('individual_spiritual_insights')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function getSpiritualSummary(userId: string) {
  const { data, error } = await supabase
    .from('individual_spiritual_summary')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// ============================================
// Readiness Assessment
// ============================================

export async function assessReadiness(
  userId: string,
  indicators: Partial<IndividualReadinessIndicators>
) {
  const overallScore = calculateReadinessScore(indicators);
  
  const { data, error } = await supabase
    .from('individual_readiness_indicators')
    .upsert({
      user_id: userId,
      ...indicators,
      overall_readiness_score: overallScore,
      updated_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getReadinessIndicators(userId: string) {
  const { data, error } = await supabase
    .from('individual_readiness_indicators')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// ============================================
// Matchmaking Search
// ============================================

export async function findPotentialMatches(userId: string) {
  // Get user's preferences
  const preferences = await getMatchmakingPreferences(userId);
  const userProfile = await getIndividualProfile(userId);
  
  if (!preferences || !userProfile) {
    throw new Error('User profile or preferences not found');
  }

  // Build the query
  let query = supabase
    .from('active_matchmaking_users')
    .select('*')
    .neq('user_id', userId);

  // Apply filters based on preferences
  if (preferences.preferred_age_min && preferences.preferred_age_max) {
    const currentYear = new Date().getFullYear();
    const maxBirthYear = currentYear - preferences.preferred_age_min;
    const minBirthYear = currentYear - preferences.preferred_age_max;
    
    query = query
      .gte('birth_date', `${minBirthYear}-01-01`)
      .lte('birth_date', `${maxBirthYear}-12-31`);
  }

  if (preferences.preferred_gender?.length) {
    query = query.in('gender', preferences.preferred_gender);
  }

  if (preferences.location_radius_km && userProfile.location_city) {
    // For now, just filter by same city/state
    // In production, you'd use PostGIS for distance calculations
    query = query.or(
      `location_city.eq.${userProfile.location_city},location_state.eq.${userProfile.location_state}`
    );
  }

  const { data, error } = await query;
  
  if (error) throw error;
  return data || [];
}

// ============================================
// Relationship Insights
// ============================================

export async function saveRelationshipInsight(
  userId1: string,
  userId2: string,
  insight: Partial<MatchmakingRelationshipInsights>
) {
  const { data, error } = await supabase
    .from('matchmaking_relationship_insights')
    .insert({
      user1_id: userId1,
      user2_id: userId2,
      ...insight,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getRelationshipInsights(userId1: string, userId2: string) {
  const { data, error } = await supabase
    .from('matchmaking_relationship_insights')
    .select('*')
    .or(`user1_id.eq.${userId1},user2_id.eq.${userId1}`)
    .or(`user1_id.eq.${userId2},user2_id.eq.${userId2}`)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// ============================================
// Coaching Patterns
// ============================================

export async function identifyCoachingPatterns(userId: string) {
  const { data, error } = await supabase
    .from('coaching_relationship_patterns')
    .select('*')
    .eq('user_id', userId)
    .order('identified_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function saveCoachingPattern(
  userId: string,
  pattern: Partial<CoachingRelationshipPatterns>
) {
  const { data, error } = await supabase
    .from('coaching_relationship_patterns')
    .insert({
      user_id: userId,
      ...pattern,
      identified_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============================================
// Helper Functions
// ============================================

function calculateProfileCompleteness(profile: Partial<IndividualUserProfile>): number {
  const requiredFields = [
    'display_name',
    'bio',
    'birth_date',
    'gender',
    'location_city',
    'occupation',
    'education_level'
  ];

  const optionalFields = [
    'profile_image_url',
    'interests_hobbies',
    'values_beliefs',
    'lifestyle_preferences',
    'relationship_goals'
  ];

  let score = 0;
  let totalWeight = 0;

  // Required fields worth 70%
  requiredFields.forEach(field => {
    totalWeight += 10;
    if (profile[field as keyof IndividualUserProfile]) {
      score += 10;
    }
  });

  // Optional fields worth 30%
  optionalFields.forEach(field => {
    totalWeight += 6;
    if (profile[field as keyof IndividualUserProfile]) {
      score += 6;
    }
  });

  return score / totalWeight;
}

function calculateReadinessScore(indicators: Partial<IndividualReadinessIndicators>): number {
  const weights = {
    emotional_stability_score: 0.2,
    communication_effectiveness_score: 0.2,
    conflict_resolution_score: 0.15,
    commitment_readiness_score: 0.15,
    self_awareness_score: 0.1,
    past_relationship_resolution_score: 0.1,
    life_stability_score: 0.1
  };

  let totalScore = 0;
  let totalWeight = 0;

  Object.entries(weights).forEach(([field, weight]) => {
    const value = indicators[field as keyof IndividualReadinessIndicators];
    if (typeof value === 'number') {
      totalScore += value * weight;
      totalWeight += weight;
    }
  });

  return totalWeight > 0 ? totalScore / totalWeight : 0;
}

// ============================================
// Active User Management
// ============================================

export async function getActiveMatchmakingUsers() {
  const { data, error } = await supabase
    .from('active_matchmaking_users')
    .select('*')
    .order('last_active_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getActiveIndividualProfiles() {
  const { data, error } = await supabase
    .from('active_individual_profiles')
    .select('*')
    .order('last_active_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function updateLastActiveTime(userId: string) {
  const { error } = await supabase
    .from('individual_user_profiles')
    .update({
      last_active_at: new Date().toISOString()
    })
    .eq('user_id', userId);

  if (error) throw error;
}