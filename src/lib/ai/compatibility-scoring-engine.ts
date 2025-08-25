// Compatibility Scoring Engine
// HeartConnect Phase 2: Enhanced AI Integration

import { advancedMatchmakingAlgorithm, CompatibilityScore, MatchmakingProfile } from './advanced-matchmaking-algorithm';
import { supabase } from '../config';

export interface CompatibilityAnalysis {
  score: CompatibilityScore;
  strengths: string[];
  challenges: string[];
  recommendations: string[];
  successProbability: number;
}

export class CompatibilityScoringEngine {
  async analyzeCompatibility(
    userId1: string, 
    userId2: string
  ): Promise<CompatibilityAnalysis> {
    try {
      // Get user profiles
      const profile1 = await this.getUserMatchmakingProfile(userId1);
      const profile2 = await this.getUserMatchmakingProfile(userId2);

      if (!profile1 || !profile2) {
        throw new Error('Unable to retrieve user profiles for compatibility analysis');
      }

      // Calculate compatibility score
      const score = await advancedMatchmakingAlgorithm.calculateCompatibility(profile1, profile2);

      // Generate insights
      const analysis = await this.generateInsights(score, profile1, profile2);

      // Store analysis results
      await this.storeCompatibilityAnalysis(userId1, userId2, score, analysis);

      return {
        score,
        ...analysis
      };

    } catch (error) {
      console.error('Error analyzing compatibility:', error);
      throw error;
    }
  }

  private async getUserMatchmakingProfile(userId: string): Promise<MatchmakingProfile | null> {
    try {
      // Get user profile data from multiple tables
      const [
        profile,
        spiritualInsights,
        preferences,
        relationshipHistory
      ] = await Promise.all([
        supabase.from('individual_user_profiles').select('*').eq('user_id', userId).single(),
        supabase.from('individual_spiritual_insights').select('*').eq('user_id', userId).single(),
        supabase.from('individual_matchmaking_preferences').select('*').eq('user_id', userId).single(),
        supabase.from('individual_relationship_history').select('*').eq('user_id', userId).single()
      ]);

      if (profile.error) {
        console.error('Error fetching profile:', profile.error);
        return null;
      }

      // Build comprehensive matchmaking profile
      return {
        userId,
        psychologicalProfile: {
          personality: this.parseJsonField(profile.data.personality_traits) || [],
          values: this.parseJsonField(profile.data.core_values) || [],
          relationshipGoals: this.parseJsonField(preferences.data?.relationship_goals) || [],
          emotionalIntelligence: profile.data.emotional_intelligence_score || 7,
          conflictResolutionStyle: preferences.data?.conflict_resolution_style || 'collaborative',
          loveLanguages: this.parseJsonField(preferences.data?.love_languages) || []
        },
        spiritualProfile: {
          palmistryCompatibility: spiritualInsights.data?.palmistry_compatibility_score || 0,
          astrologicalCompatibility: spiritualInsights.data?.astrological_compatibility_score || 0,
          numerologicalCompatibility: spiritualInsights.data?.numerological_compatibility_score || 0,
          handwritingCompatibility: spiritualInsights.data?.handwriting_compatibility_score || 0,
          spiritualBeliefs: this.parseJsonField(spiritualInsights.data?.spiritual_beliefs) || [],
          practicesAlignment: spiritualInsights.data?.spiritual_practices_alignment || 5
        },
        lifestylePreferences: {
          activityLevel: preferences.data?.activity_level || 5,
          socialPreferences: this.parseJsonField(preferences.data?.social_preferences) || [],
          careerImportance: preferences.data?.career_importance || 7,
          familyOrientation: preferences.data?.family_orientation || 7,
          financialValues: this.parseJsonField(preferences.data?.financial_values) || [],
          travelPreferences: this.parseJsonField(preferences.data?.travel_preferences) || []
        },
        communicationStyle: {
          expressiveness: preferences.data?.communication_expressiveness || 5,
          listeningStyle: preferences.data?.listening_style || 'active',
          conflictApproach: preferences.data?.conflict_approach || 'collaborative',
          affectionExpression: this.parseJsonField(preferences.data?.affection_expression) || [],
          humorStyle: preferences.data?.humor_style || 'balanced',
          intimacyComfort: preferences.data?.intimacy_comfort_level || 5
        },
        culturalBackground: {
          ethnicity: this.parseJsonField(profile.data.ethnicity) || [],
          religion: this.parseJsonField(profile.data.religious_beliefs) || [],
          languages: this.parseJsonField(profile.data.languages_spoken) || [],
          traditions: this.parseJsonField(profile.data.cultural_traditions) || [],
          familyValues: this.parseJsonField(profile.data.family_values) || [],
          modernityBalance: profile.data.modernity_balance || 5
        }
      };

    } catch (error) {
      console.error('Error building matchmaking profile:', error);
      return null;
    }
  }

  private parseJsonField(field: any): any[] {
    if (!field) return [];
    if (typeof field === 'string') {
      try {
        return JSON.parse(field);
      } catch {
        return [field];
      }
    }
    return Array.isArray(field) ? field : [];
  }

  private async generateInsights(
    score: CompatibilityScore, 
    profile1: MatchmakingProfile, 
    profile2: MatchmakingProfile
  ): Promise<{
    strengths: string[];
    challenges: string[];
    recommendations: string[];
    successProbability: number;
  }> {
    const strengths: string[] = [];
    const challenges: string[] = [];
    const recommendations: string[] = [];

    // Analyze psychological compatibility
    if (score.psychological > 0.8) {
      strengths.push("Excellent psychological compatibility with shared values and relationship goals");
    } else if (score.psychological < 0.5) {
      challenges.push("Significant differences in personality or core values may require extra understanding");
      recommendations.push("Focus on finding common ground and appreciating your differences");
    }

    // Analyze spiritual compatibility
    if (score.spiritual > 0.7) {
      strengths.push("Strong spiritual connection with aligned beliefs and practices");
    } else if (score.spiritual < 0.4) {
      challenges.push("Different spiritual perspectives may need open communication");
      recommendations.push("Explore how your spiritual differences can complement each other");
    }

    // Analyze lifestyle compatibility
    if (score.lifestyle > 0.8) {
      strengths.push("Very compatible lifestyle preferences and life goals");
    } else if (score.lifestyle < 0.5) {
      challenges.push("Different lifestyle preferences may require compromise");
      recommendations.push("Discuss how to blend your different lifestyle approaches");
    }

    // Analyze communication compatibility
    if (score.communication > 0.8) {
      strengths.push("Excellent communication compatibility for healthy relationship dynamics");
    } else if (score.communication < 0.5) {
      challenges.push("Different communication styles may require extra attention");
      recommendations.push("Practice active listening and learn each other's communication preferences");
    }

    // Analyze cultural compatibility
    if (score.cultural > 0.7) {
      strengths.push("Good cultural alignment with shared traditions and values");
    } else if (score.cultural < 0.4) {
      challenges.push("Cultural differences may require mutual respect and understanding");
      recommendations.push("Embrace cultural diversity as an opportunity for growth");
    }

    // Calculate success probability based on multiple factors
    const successProbability = this.calculateSuccessProbability(score);

    // Add general recommendations based on overall score
    if (score.overall > 0.8) {
      recommendations.push("Your compatibility is excellent - focus on building deep emotional connection");
    } else if (score.overall > 0.6) {
      recommendations.push("Good compatibility with areas for growth - communication will be key");
    } else {
      recommendations.push("Lower compatibility suggests you'll need extra effort and understanding");
    }

    return {
      strengths,
      challenges,
      recommendations,
      successProbability
    };
  }

  private calculateSuccessProbability(score: CompatibilityScore): number {
    // Advanced probability calculation considering multiple factors
    const baseScore = score.overall;
    const confidenceBonus = score.confidence * 0.1;
    const balanceBonus = this.calculateBalanceBonus(score) * 0.05;
    
    // Apply machine learning adjustments based on historical data
    const mlAdjustment = this.applyMLAdjustments(score);
    
    const probability = Math.min(0.95, Math.max(0.05, 
      baseScore + confidenceBonus + balanceBonus + mlAdjustment
    ));
    
    return Math.round(probability * 100) / 100;
  }

  private calculateBalanceBonus(score: CompatibilityScore): number {
    // Bonus for balanced compatibility across all dimensions
    const scores = [
      score.psychological, 
      score.spiritual, 
      score.lifestyle, 
      score.communication, 
      score.cultural
    ];
    
    const mean = scores.reduce((a, b) => a + b) / scores.length;
    const variance = scores.reduce((sum, s) => sum + Math.pow(s - mean, 2), 0) / scores.length;
    
    return Math.max(0, 1 - Math.sqrt(variance));
  }

  private applyMLAdjustments(score: CompatibilityScore): number {
    // Placeholder for machine learning model adjustments
    // This would use trained models to adjust predictions based on historical data
    return 0; // Would be implemented with actual ML models
  }

  private async storeCompatibilityAnalysis(
    userId1: string, 
    userId2: string, 
    score: CompatibilityScore,
    analysis: any
  ): Promise<void> {
    try {
      await supabase
        .from('compatibility_analyses')
        .insert({
          user_id_1: userId1,
          user_id_2: userId2,
          overall_score: score.overall,
          psychological_score: score.psychological,
          spiritual_score: score.spiritual,
          lifestyle_score: score.lifestyle,
          communication_score: score.communication,
          cultural_score: score.cultural,
          confidence_score: score.confidence,
          success_probability: analysis.successProbability,
          strengths: JSON.stringify(analysis.strengths),
          challenges: JSON.stringify(analysis.challenges),
          recommendations: JSON.stringify(analysis.recommendations),
          created_at: new Date().toISOString()
        });
    } catch (error) {
      console.error('Error storing compatibility analysis:', error);
    }
  }
}

export const compatibilityScoringEngine = new CompatibilityScoringEngine();
