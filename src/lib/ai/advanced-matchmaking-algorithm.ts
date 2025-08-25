// Advanced Matchmaking Algorithm with Multi-dimensional Compatibility Scoring
// HeartConnect Phase 2: Enhanced AI Integration

import { supabase } from '../config';

export interface CompatibilityScore {
  overall: number;
  psychological: number;
  spiritual: number;
  lifestyle: number;
  communication: number;
  cultural: number;
  confidence: number;
}

export interface MatchmakingProfile {
  userId: string;
  psychologicalProfile: PsychologicalProfile;
  spiritualProfile: SpiritualProfile;
  lifestylePreferences: LifestylePreferences;
  communicationStyle: CommunicationStyle;
  culturalBackground: CulturalBackground;
}

interface PsychologicalProfile {
  personality: string[];
  values: string[];
  relationshipGoals: string[];
  emotionalIntelligence: number;
  conflictResolutionStyle: string;
  loveLanguages: string[];
}

interface SpiritualProfile {
  palmistryCompatibility: number;
  astrologicalCompatibility: number;
  numerologicalCompatibility: number;
  handwritingCompatibility: number;
  spiritualBeliefs: string[];
  practicesAlignment: number;
}

interface LifestylePreferences {
  activityLevel: number;
  socialPreferences: string[];
  careerImportance: number;
  familyOrientation: number;
  financialValues: string[];
  travelPreferences: string[];
}

interface CommunicationStyle {
  expressiveness: number;
  listeningStyle: string;
  conflictApproach: string;
  affectionExpression: string[];
  humorStyle: string;
  intimacyComfort: number;
}

interface CulturalBackground {
  ethnicity: string[];
  religion: string[];
  languages: string[];
  traditions: string[];
  familyValues: string[];
  modernityBalance: number;
}

export class AdvancedMatchmakingAlgorithm {
  private weights = {
    psychological: 0.35,
    spiritual: 0.25,
    lifestyle: 0.20,
    communication: 0.15,
    cultural: 0.05
  };

  constructor() {
    // Initialize machine learning models for pattern recognition
    this.initializeModels();
  }

  private async initializeModels() {
    // Initialize compatibility prediction models
    // This would typically load pre-trained models
    console.log('🧠 Initializing AI models for compatibility prediction...');
  }

  async calculateCompatibility(
    profile1: MatchmakingProfile, 
    profile2: MatchmakingProfile
  ): Promise<CompatibilityScore> {
    try {
      // Calculate individual compatibility scores
      const psychological = await this.calculatePsychologicalCompatibility(
        profile1.psychologicalProfile, 
        profile2.psychologicalProfile
      );
      
      const spiritual = await this.calculateSpiritualCompatibility(
        profile1.spiritualProfile, 
        profile2.spiritualProfile
      );
      
      const lifestyle = await this.calculateLifestyleCompatibility(
        profile1.lifestylePreferences, 
        profile2.lifestylePreferences
      );
      
      const communication = await this.calculateCommunicationCompatibility(
        profile1.communicationStyle, 
        profile2.communicationStyle
      );
      
      const cultural = await this.calculateCulturalCompatibility(
        profile1.culturalBackground, 
        profile2.culturalBackground
      );

      // Calculate weighted overall score
      const overall = (
        psychological * this.weights.psychological +
        spiritual * this.weights.spiritual +
        lifestyle * this.weights.lifestyle +
        communication * this.weights.communication +
        cultural * this.weights.cultural
      );

      // Calculate confidence based on data completeness and consistency
      const confidence = await this.calculateConfidence([
        psychological, spiritual, lifestyle, communication, cultural
      ]);

      return {
        overall: Math.round(overall * 100) / 100,
        psychological: Math.round(psychological * 100) / 100,
        spiritual: Math.round(spiritual * 100) / 100,
        lifestyle: Math.round(lifestyle * 100) / 100,
        communication: Math.round(communication * 100) / 100,
        cultural: Math.round(cultural * 100) / 100,
        confidence: Math.round(confidence * 100) / 100
      };

    } catch (error) {
      console.error('Error calculating compatibility:', error);
      throw error;
    }
  }

  private async calculatePsychologicalCompatibility(
    profile1: PsychologicalProfile, 
    profile2: PsychologicalProfile
  ): Promise<number> {
    // Advanced psychological compatibility using multiple factors
    let score = 0;
    let factors = 0;

    // Personality compatibility (Myers-Briggs style)
    const personalityMatch = this.calculateArrayOverlap(profile1.personality, profile2.personality);
    score += personalityMatch * 0.3;
    factors++;

    // Values alignment
    const valuesMatch = this.calculateArrayOverlap(profile1.values, profile2.values);
    score += valuesMatch * 0.3;
    factors++;

    // Relationship goals alignment
    const goalsMatch = this.calculateArrayOverlap(profile1.relationshipGoals, profile2.relationshipGoals);
    score += goalsMatch * 0.2;
    factors++;

    // Emotional intelligence compatibility
    const eiDifference = Math.abs(profile1.emotionalIntelligence - profile2.emotionalIntelligence);
    const eiCompatibility = Math.max(0, 1 - (eiDifference / 10));
    score += eiCompatibility * 0.1;
    factors++;

    // Love languages compatibility
    const loveLanguageMatch = this.calculateArrayOverlap(profile1.loveLanguages, profile2.loveLanguages);
    score += loveLanguageMatch * 0.1;
    factors++;

    return factors > 0 ? score / factors : 0;
  }

  private async calculateSpiritualCompatibility(
    profile1: SpiritualProfile, 
    profile2: SpiritualProfile
  ): Promise<number> {
    let score = 0;
    let factors = 0;

    // Palmistry compatibility (if both have data)
    if (profile1.palmistryCompatibility > 0 && profile2.palmistryCompatibility > 0) {
      score += (profile1.palmistryCompatibility + profile2.palmistryCompatibility) / 2;
      factors++;
    }

    // Astrological compatibility
    if (profile1.astrologicalCompatibility > 0 && profile2.astrologicalCompatibility > 0) {
      score += (profile1.astrologicalCompatibility + profile2.astrologicalCompatibility) / 2;
      factors++;
    }

    // Numerological compatibility
    if (profile1.numerologicalCompatibility > 0 && profile2.numerologicalCompatibility > 0) {
      score += (profile1.numerologicalCompatibility + profile2.numerologicalCompatibility) / 2;
      factors++;
    }

    // Handwriting compatibility
    if (profile1.handwritingCompatibility > 0 && profile2.handwritingCompatibility > 0) {
      score += (profile1.handwritingCompatibility + profile2.handwritingCompatibility) / 2;
      factors++;
    }

    // Spiritual beliefs alignment
    const beliefsMatch = this.calculateArrayOverlap(profile1.spiritualBeliefs, profile2.spiritualBeliefs);
    score += beliefsMatch;
    factors++;

    // Practices alignment
    const practicesCompatibility = Math.abs(profile1.practicesAlignment - profile2.practicesAlignment);
    score += Math.max(0, 1 - (practicesCompatibility / 10));
    factors++;

    return factors > 0 ? score / factors : 0;
  }

  private async calculateLifestyleCompatibility(
    profile1: LifestylePreferences, 
    profile2: LifestylePreferences
  ): Promise<number> {
    let score = 0;
    let factors = 0;

    // Activity level compatibility
    const activityDifference = Math.abs(profile1.activityLevel - profile2.activityLevel);
    const activityCompatibility = Math.max(0, 1 - (activityDifference / 10));
    score += activityCompatibility * 0.2;
    factors++;

    // Social preferences
    const socialMatch = this.calculateArrayOverlap(profile1.socialPreferences, profile2.socialPreferences);
    score += socialMatch * 0.2;
    factors++;

    // Career importance alignment
    const careerDifference = Math.abs(profile1.careerImportance - profile2.careerImportance);
    const careerCompatibility = Math.max(0, 1 - (careerDifference / 10));
    score += careerCompatibility * 0.2;
    factors++;

    // Family orientation
    const familyDifference = Math.abs(profile1.familyOrientation - profile2.familyOrientation);
    const familyCompatibility = Math.max(0, 1 - (familyDifference / 10));
    score += familyCompatibility * 0.2;
    factors++;

    // Financial values
    const financialMatch = this.calculateArrayOverlap(profile1.financialValues, profile2.financialValues);
    score += financialMatch * 0.1;
    factors++;

    // Travel preferences
    const travelMatch = this.calculateArrayOverlap(profile1.travelPreferences, profile2.travelPreferences);
    score += travelMatch * 0.1;
    factors++;

    return factors > 0 ? score / factors : 0;
  }

  private async calculateCommunicationCompatibility(
    profile1: CommunicationStyle, 
    profile2: CommunicationStyle
  ): Promise<number> {
    let score = 0;
    let factors = 0;

    // Expressiveness balance
    const expressivenessDifference = Math.abs(profile1.expressiveness - profile2.expressiveness);
    const expressivenessCompatibility = Math.max(0, 1 - (expressivenessDifference / 10));
    score += expressivenessCompatibility * 0.25;
    factors++;

    // Conflict approach compatibility
    const conflictCompatibility = profile1.conflictApproach === profile2.conflictApproach ? 1 : 0.5;
    score += conflictCompatibility * 0.25;
    factors++;

    // Affection expression
    const affectionMatch = this.calculateArrayOverlap(profile1.affectionExpression, profile2.affectionExpression);
    score += affectionMatch * 0.2;
    factors++;

    // Humor style compatibility
    const humorCompatibility = profile1.humorStyle === profile2.humorStyle ? 1 : 0.6;
    score += humorCompatibility * 0.15;
    factors++;

    // Intimacy comfort
    const intimacyDifference = Math.abs(profile1.intimacyComfort - profile2.intimacyComfort);
    const intimacyCompatibility = Math.max(0, 1 - (intimacyDifference / 10));
    score += intimacyCompatibility * 0.15;
    factors++;

    return factors > 0 ? score / factors : 0;
  }

  private async calculateCulturalCompatibility(
    profile1: CulturalBackground, 
    profile2: CulturalBackground
  ): Promise<number> {
    let score = 0;
    let factors = 0;

    // Ethnicity compatibility (can be complementary)
    const ethnicityMatch = this.calculateArrayOverlap(profile1.ethnicity, profile2.ethnicity);
    score += Math.max(ethnicityMatch, 0.7); // Diversity can be positive
    factors++;

    // Religious compatibility
    const religionMatch = this.calculateArrayOverlap(profile1.religion, profile2.religion);
    score += religionMatch;
    factors++;

    // Language compatibility
    const languageMatch = this.calculateArrayOverlap(profile1.languages, profile2.languages);
    score += languageMatch;
    factors++;

    // Traditions alignment
    const traditionsMatch = this.calculateArrayOverlap(profile1.traditions, profile2.traditions);
    score += traditionsMatch;
    factors++;

    // Family values
    const familyValuesMatch = this.calculateArrayOverlap(profile1.familyValues, profile2.familyValues);
    score += familyValuesMatch;
    factors++;

    // Modernity balance
    const modernityDifference = Math.abs(profile1.modernityBalance - profile2.modernityBalance);
    const modernityCompatibility = Math.max(0, 1 - (modernityDifference / 10));
    score += modernityCompatibility;
    factors++;

    return factors > 0 ? score / factors : 0;
  }

  private calculateArrayOverlap(arr1: string[], arr2: string[]): number {
    if (arr1.length === 0 || arr2.length === 0) return 0;
    
    const intersection = arr1.filter(item => arr2.includes(item));
    const union = [...new Set([...arr1, ...arr2])];
    
    return intersection.length / union.length;
  }

  private async calculateConfidence(scores: number[]): Promise<number> {
    // Calculate confidence based on score consistency and data completeness
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    const variance = scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / scores.length;
    const stdDev = Math.sqrt(variance);
    
    // Higher confidence for more consistent scores
    const consistency = Math.max(0, 1 - (stdDev * 2));
    
    // Data completeness factor (could be enhanced based on actual data availability)
    const completeness = Math.min(1, scores.filter(s => s > 0).length / scores.length);
    
    return (consistency + completeness) / 2;
  }

  // Machine learning integration for continuous improvement
  async updateModelWithFeedback(
    compatibility: CompatibilityScore, 
    actualOutcome: 'success' | 'failure',
    userFeedback: number
  ): Promise<void> {
    try {
      // Store feedback for model training
      await supabase
        .from('matchmaking_feedback')
        .insert({
          compatibility_score: compatibility.overall,
          psychological_score: compatibility.psychological,
          spiritual_score: compatibility.spiritual,
          lifestyle_score: compatibility.lifestyle,
          communication_score: compatibility.communication,
          cultural_score: compatibility.cultural,
          confidence_score: compatibility.confidence,
          actual_outcome: actualOutcome,
          user_feedback: userFeedback,
          created_at: new Date().toISOString()
        });

      console.log('✅ Feedback stored for model improvement');
    } catch (error) {
      console.error('Error storing feedback:', error);
    }
  }
}

export const advancedMatchmakingAlgorithm = new AdvancedMatchmakingAlgorithm();
