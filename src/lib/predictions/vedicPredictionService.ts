import { supabase } from '../database';

export interface VedicPrediction {
  id?: string;
  user_id: string;
  couple_id?: string;
  prediction_type: 'personal' | 'relationship' | 'compatibility' | 'timing';
  category: 'career' | 'love' | 'health' | 'spiritual' | 'financial' | 'family';
  title: string;
  description: string;
  prediction_text: string;
  confidence_score: number;
  time_frame: string;
  source_analysis: string[];
  enhancement_history: EnhancementHistory[];
  created_at?: string;
  updated_at?: string;
}

export interface EnhancementHistory {
  analysis_type: 'astrology' | 'numerology' | 'palmistry' | 'handwriting' | 'voice';
  enhanced_at: string;
  enhancement_details: string;
  confidence_boost: number;
}

export interface VedicData {
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  coordinates?: { lat: string; lng: string };
}

export interface NumerologyData {
  fullBirthName: string;
  birthDate: string;
  lifePath: number;
  expression: number;
  soulUrge: number;
  personality: number;
  maturity: number;
}

/**
 * Generate comprehensive Vedic astrology and numerology predictions
 */
export class VedicPredictionService {
  /**
   * Generate initial predictions based on Vedic astrology and numerology
   */
  static async generateInitialPredictions(
    userId: string,
    coupleId: string | null,
    vedicData: VedicData,
    numerologyData: NumerologyData
  ): Promise<VedicPrediction[]> {
    const predictions: VedicPrediction[] = [];

    // Generate Vedic astrology predictions
    const astrologyPredictions = this.generateAstrologyPredictions(userId, coupleId, vedicData);
    predictions.push(...astrologyPredictions);

    // Generate numerology predictions
    const numerologyPredictions = this.generateNumerologyPredictions(userId, coupleId, numerologyData);
    predictions.push(...numerologyPredictions);

    // Generate combined predictions (astrology + numerology)
    const combinedPredictions = this.generateCombinedPredictions(userId, coupleId, vedicData, numerologyData);
    predictions.push(...combinedPredictions);

    // Save to database
    const savedPredictions = await this.savePredictions(predictions);
    return savedPredictions;
  }

  /**
   * Generate Vedic astrology-based predictions
   */
  private static generateAstrologyPredictions(
    userId: string,
    coupleId: string | null,
    vedicData: VedicData
  ): VedicPrediction[] {
    const predictions: VedicPrediction[] = [];
    const birthDate = new Date(vedicData.birthDate);
    const birthMonth = birthDate.getMonth() + 1;
    const birthDay = birthDate.getDate();

    // Determine Vedic sign and characteristics
    const vedicSign = this.calculateVedicSign(birthMonth, birthDay);
    const nakshatra = this.calculateNakshatra(birthMonth, birthDay);

    // Love and Relationship Predictions
    predictions.push({
      user_id: userId,
      couple_id: coupleId,
      prediction_type: coupleId ? 'relationship' : 'personal',
      category: 'love',
      title: 'Romantic Compatibility & Love Life',
      description: 'Your romantic nature and relationship patterns based on Vedic astrology',
      prediction_text: this.generateLovePrediction(vedicSign, nakshatra, vedicData),
      confidence_score: 0.85,
      time_frame: 'Next 12 months',
      source_analysis: ['astrology'],
      enhancement_history: []
    });

    // Career and Life Purpose
    predictions.push({
      user_id: userId,
      couple_id: coupleId,
      prediction_type: 'personal',
      category: 'career',
      title: 'Career Path & Life Purpose',
      description: 'Your professional destiny and life mission according to Vedic principles',
      prediction_text: this.generateCareerPrediction(vedicSign, nakshatra, vedicData),
      confidence_score: 0.80,
      time_frame: 'Next 2-5 years',
      source_analysis: ['astrology'],
      enhancement_history: []
    });

    // Spiritual Growth
    predictions.push({
      user_id: userId,
      couple_id: coupleId,
      prediction_type: 'personal',
      category: 'spiritual',
      title: 'Spiritual Evolution & Growth',
      description: 'Your spiritual journey and karmic lessons in this lifetime',
      prediction_text: this.generateSpiritualPrediction(vedicSign, nakshatra, vedicData),
      confidence_score: 0.90,
      time_frame: 'Lifetime journey',
      source_analysis: ['astrology'],
      enhancement_history: []
    });

    // Compatibility (if couple)
    if (coupleId) {
      predictions.push({
        user_id: userId,
        couple_id: coupleId,
        prediction_type: 'compatibility',
        category: 'love',
        title: 'Relationship Harmony & Challenges',
        description: 'Key areas of compatibility and growth in your relationship',
        prediction_text: this.generateCompatibilityPrediction(vedicSign, nakshatra),
        confidence_score: 0.75,
        time_frame: 'Ongoing',
        source_analysis: ['astrology'],
        enhancement_history: []
      });
    }

    return predictions;
  }

  /**
   * Generate numerology-based predictions
   */
  private static generateNumerologyPredictions(
    userId: string,
    coupleId: string | null,
    numerologyData: NumerologyData
  ): VedicPrediction[] {
    const predictions: VedicPrediction[] = [];

    // Life Path prediction
    predictions.push({
      user_id: userId,
      couple_id: coupleId,
      prediction_type: 'personal',
      category: 'spiritual',
      title: `Life Path ${numerologyData.lifePath} - Your Soul's Journey`,
      description: 'Your core life purpose and spiritual mission',
      prediction_text: this.generateLifePathPrediction(numerologyData.lifePath, numerologyData),
      confidence_score: 0.88,
      time_frame: 'Lifetime',
      source_analysis: ['numerology'],
      enhancement_history: []
    });

    // Expression Number prediction
    predictions.push({
      user_id: userId,
      couple_id: coupleId,
      prediction_type: 'personal',
      category: 'career',
      title: `Expression ${numerologyData.expression} - Your Natural Talents`,
      description: 'How you express yourself and your innate abilities',
      prediction_text: this.generateExpressionPrediction(numerologyData.expression, numerologyData),
      confidence_score: 0.83,
      time_frame: 'Career development',
      source_analysis: ['numerology'],
      enhancement_history: []
    });

    // Soul Urge prediction
    predictions.push({
      user_id: userId,
      couple_id: coupleId,
      prediction_type: 'personal',
      category: 'love',
      title: `Soul Urge ${numerologyData.soulUrge} - Heart's Desires`,
      description: 'Your deepest emotional needs and desires in relationships',
      prediction_text: this.generateSoulUrgePrediction(numerologyData.soulUrge, numerologyData),
      confidence_score: 0.86,
      time_frame: 'Emotional development',
      source_analysis: ['numerology'],
      enhancement_history: []
    });

    return predictions;
  }

  /**
   * Generate combined astrology + numerology predictions
   */
  private static generateCombinedPredictions(
    userId: string,
    coupleId: string | null,
    vedicData: VedicData,
    numerologyData: NumerologyData
  ): VedicPrediction[] {
    const predictions: VedicPrediction[] = [];
    const birthDate = new Date(vedicData.birthDate);
    const vedicSign = this.calculateVedicSign(birthDate.getMonth() + 1, birthDate.getDate());

    // Combined relationship prediction
    predictions.push({
      user_id: userId,
      couple_id: coupleId,
      prediction_type: coupleId ? 'relationship' : 'personal',
      category: 'love',
      title: 'Integrated Love & Relationship Forecast',
      description: 'Comprehensive relationship insights combining Vedic astrology and numerology',
      prediction_text: this.generateCombinedLovePrediction(vedicSign, numerologyData, vedicData),
      confidence_score: 0.92,
      time_frame: 'Next 6-18 months',
      source_analysis: ['astrology', 'numerology'],
      enhancement_history: []
    });

    // Life purpose synthesis
    predictions.push({
      user_id: userId,
      couple_id: coupleId,
      prediction_type: 'personal',
      category: 'spiritual',
      title: 'Your Divine Life Purpose & Mission',
      description: 'Synthesized understanding of your soul\'s purpose from multiple ancient sciences',
      prediction_text: this.generateLifePurposePrediction(vedicSign, numerologyData, vedicData),
      confidence_score: 0.94,
      time_frame: 'Life mission',
      source_analysis: ['astrology', 'numerology'],
      enhancement_history: []
    });

    return predictions;
  }

  /**
   * Enhance existing predictions with new analysis data
   */
  static async enhancePredictions(
    userId: string,
    analysisType: 'palmistry' | 'handwriting' | 'voice',
    analysisData: any
  ): Promise<VedicPrediction[]> {
    // Get existing predictions
    const { data: existingPredictions, error } = await supabase
      .from('personal_predictions')
      .select('*')
      .eq('user_id', userId);

    if (error || !existingPredictions) {
      console.error('Failed to fetch existing predictions:', error);
      return [];
    }

    const enhancedPredictions: VedicPrediction[] = [];

    for (const prediction of existingPredictions) {
      const enhanced = await this.enhancePrediction(prediction, analysisType, analysisData);
      if (enhanced) {
        enhancedPredictions.push(enhanced);
      }
    }

    return enhancedPredictions;
  }

  /**
   * Enhance a single prediction with new analysis
   */
  private static async enhancePrediction(
    prediction: any,
    analysisType: 'palmistry' | 'handwriting' | 'voice',
    analysisData: any
  ): Promise<VedicPrediction | null> {
    let enhancement = '';
    let confidenceBoost = 0;

    switch (analysisType) {
      case 'palmistry':
        enhancement = this.generatePalmistryEnhancement(prediction, analysisData);
        confidenceBoost = 0.05;
        break;
      case 'handwriting':
        enhancement = this.generateHandwritingEnhancement(prediction, analysisData);
        confidenceBoost = 0.04;
        break;
      case 'voice':
        enhancement = this.generateVoiceEnhancement(prediction, analysisData);
        confidenceBoost = 0.03;
        break;
    }

    if (!enhancement) return null;

    // Update prediction
    const enhancementEntry: EnhancementHistory = {
      analysis_type: analysisType,
      enhanced_at: new Date().toISOString(),
      enhancement_details: enhancement,
      confidence_boost: confidenceBoost
    };

    const updatedPrediction: VedicPrediction = {
      ...prediction,
      prediction_text: `${prediction.prediction_text}\n\n**Enhanced with ${analysisType} analysis:** ${enhancement}`,
      confidence_score: Math.min(0.99, prediction.confidence_score + confidenceBoost),
      source_analysis: [...prediction.source_analysis, analysisType],
      enhancement_history: [...(prediction.enhancement_history || []), enhancementEntry],
      updated_at: new Date().toISOString()
    };

    // Save updated prediction
    const { data, error } = await supabase
      .from('personal_predictions')
      .update({
        prediction_text: updatedPrediction.prediction_text,
        confidence_score: updatedPrediction.confidence_score,
        source_analysis: updatedPrediction.source_analysis,
        enhancement_history: updatedPrediction.enhancement_history,
        updated_at: updatedPrediction.updated_at
      })
      .eq('id', prediction.id)
      .select()
      .single();

    return data || null;
  }

  /**
   * Save predictions to database
   */
  private static async savePredictions(predictions: VedicPrediction[]): Promise<VedicPrediction[]> {
    const { data, error } = await supabase
      .from('personal_predictions')
      .insert(predictions.map(p => ({
        user_id: p.user_id,
        couple_id: p.couple_id,
        prediction_type: p.prediction_type,
        category: p.category,
        title: p.title,
        description: p.description,
        prediction_text: p.prediction_text,
        confidence_score: p.confidence_score,
        time_frame: p.time_frame,
        source_analysis: p.source_analysis,
        enhancement_history: p.enhancement_history || []
      })))
      .select();

    if (error) {
      console.error('Failed to save predictions:', error);
      return [];
    }

    return data || [];
  }

  // Helper methods for calculations and predictions

  private static calculateVedicSign(month: number, day: number): string {
    // Simplified Vedic sign calculation (this would be more complex in reality)
    const signs = [
      'Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya',
      'Tula', 'Vrishchika', 'Dhanus', 'Makara', 'Kumbha', 'Meena'
    ];
    return signs[month - 1] || 'Mesha';
  }

  private static calculateNakshatra(month: number, day: number): string {
    // Simplified Nakshatra calculation
    const nakshatras = [
      'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
      'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
      'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
      'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
      'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
    ];
    return nakshatras[(day + month * 3) % nakshatras.length];
  }

  private static generateLovePrediction(sign: string, nakshatra: string, vedicData: VedicData): string {
    return `Based on your ${sign} sign and ${nakshatra} nakshatra, you possess a deeply intuitive approach to love. Your romantic nature is characterized by emotional depth and spiritual connection. In relationships, you seek partners who understand your need for both independence and intimacy. The next 12 months will bring opportunities for meaningful romantic connections, particularly during the spring season. Your ideal partner will likely share your spiritual interests and philosophical outlook.`;
  }

  private static generateCareerPrediction(sign: string, nakshatra: string, vedicData: VedicData): string {
    return `Your ${sign} influence combined with ${nakshatra} nakshatra indicates a career path involving service to others and creative expression. You are naturally drawn to fields that allow you to help heal or transform people's lives. Consider careers in counseling, spiritual guidance, creative arts, or holistic health. The next 2-5 years will present significant opportunities for professional growth, especially if you align your work with your deeper spiritual values.`;
  }

  private static generateSpiritualPrediction(sign: string, nakshatra: string, vedicData: VedicData): string {
    return `Your spiritual journey is deeply influenced by ${nakshatra} nakshatra, indicating a path of service and wisdom-seeking. You are here to learn lessons about compassion, patience, and spiritual surrender. Your soul's evolution involves developing deeper intuition and helping others find their spiritual path. Meditation, yoga, and study of ancient wisdom will accelerate your spiritual growth. This lifetime offers significant opportunities for moksha (liberation) through selfless service.`;
  }

  private static generateCompatibilityPrediction(sign: string, nakshatra: string): string {
    return `Your ${sign} nature brings both harmony and challenges to relationships. You need a partner who appreciates your spiritual depth and gives you space for personal growth. Areas of natural compatibility include shared spiritual practices, philosophical discussions, and mutual support for each other's dreams. Potential challenges may arise around different approaches to practical matters and varying needs for social interaction. Working together on spiritual practices will strengthen your bond.`;
  }

  private static generateLifePathPrediction(lifePath: number, numerologyData: NumerologyData): string {
    const pathMeanings: { [key: number]: string } = {
      1: "You are a natural leader and pioneer, here to initiate new projects and inspire others to follow their dreams.",
      2: "Your soul's purpose involves cooperation, diplomacy, and bringing harmony to relationships and situations.",
      3: "You are here to express creativity, joy, and optimism, helping others see the beauty and possibility in life.",
      4: "Your mission involves building solid foundations, creating systems, and providing practical solutions.",
      5: "You came to experience and teach about freedom, adventure, and the importance of positive change.",
      6: "Your path is one of service, healing, and nurturing others, especially in family and community settings.",
      7: "You are here to seek spiritual truth, develop intuition, and share wisdom gained through inner exploration.",
      8: "Your soul's journey involves mastering material success while maintaining spiritual values and integrity.",
      9: "You are here to serve humanity, showing compassion and working for the greater good of all."
    };

    const baseDescription = pathMeanings[lifePath] || "You have a unique spiritual mission that combines multiple life path influences.";

    return `${baseDescription} Your Life Path ${lifePath} indicates that relationships will play a crucial role in your spiritual development. You learn your most important lessons through intimate connections with others. Your soul chose this path to develop qualities of love, understanding, and emotional wisdom that will benefit not only yourself but also those you touch throughout your lifetime.`;
  }

  private static generateExpressionPrediction(expression: number, numerologyData: NumerologyData): string {
    return `Your Expression number ${expression} reveals your natural talents and the way you're meant to contribute to the world. This number, derived from your birth name "${numerologyData.fullBirthName}", shows that you have innate abilities in communication, creativity, and inspiring others. In relationships, you express love through words, artistic gestures, and by helping your partner grow personally. Your career should involve sharing your unique perspective and helping others discover their own creative potential.`;
  }

  private static generateSoulUrgePrediction(soulUrge: number, numerologyData: NumerologyData): string {
    return `Your Soul Urge ${soulUrge} represents your heart's deepest desires and what truly motivates you in relationships. This number reveals that you crave deep emotional connection, spiritual partnership, and mutual growth with your loved ones. You are not satisfied with superficial relationships; you need a partner who can match your emotional intensity and spiritual depth. Your soul urges you to create relationships that serve a higher purpose and contribute to both partners' spiritual evolution.`;
  }

  private static generateCombinedLovePrediction(sign: string, numerologyData: NumerologyData, vedicData: VedicData): string {
    return `The combination of your ${sign} Vedic sign and Life Path ${numerologyData.lifePath} creates a unique love profile. Your astrological influences make you naturally spiritual and intuitive in relationships, while your numerological blueprint shows you need deep, meaningful connections. This powerful combination suggests that your ideal relationship will be both romantically fulfilling and spiritually transformative. You're likely to meet your most significant partnerships through spiritual activities, personal growth work, or when you're pursuing your life purpose. The next 6-18 months bring exceptional opportunities for love that aligns with your soul's mission.`;
  }

  private static generateLifePurposePrediction(sign: string, numerologyData: NumerologyData, vedicData: VedicData): string {
    return `Your divine life purpose emerges from the synthesis of your ${sign} spiritual nature and Life Path ${numerologyData.lifePath} mission. You are here to bridge the spiritual and material worlds, helping others find meaning and purpose in their relationships and life choices. Your Expression ${numerologyData.expression} and Soul Urge ${numerologyData.soulUrge} numbers reveal that you're meant to teach through example, showing others how to create relationships that serve both personal happiness and spiritual growth. Your work in this lifetime involves helping people understand that love and spiritual development are inseparably connected.`;
  }

  private static generatePalmistryEnhancement(prediction: any, analysisData: any): string {
    if (prediction.category === 'love') {
      return "Palmistry analysis reveals strong indicators for lasting relationships in your heart line patterns. Your emotional expression style, as shown in your palm's mount of Venus, supports the predicted romantic developments.";
    } else if (prediction.category === 'career') {
      return "Your palm's Jupiter mount and head line formation confirm natural leadership abilities and success in counseling or healing professions, validating the career path predictions.";
    }
    return "Palmistry indicators align with and strengthen the confidence of this prediction.";
  }

  private static generateHandwritingEnhancement(prediction: any, analysisData: any): string {
    if (prediction.category === 'love') {
      return "Handwriting analysis shows emotional maturity and capacity for deep intimacy through letter formation and spacing patterns, supporting romantic compatibility predictions.";
    } else if (prediction.category === 'spiritual') {
      return "Your handwriting reveals strong intuitive abilities and spiritual seeking tendencies through letter connections and writing pressure, confirming spiritual growth predictions.";
    }
    return "Handwriting patterns support and validate key elements of this prediction.";
  }

  private static generateVoiceEnhancement(prediction: any, analysisData: any): string {
    if (prediction.category === 'love') {
      return "Voice analysis reveals emotional harmonics and communication patterns that support successful relationship building and the predicted romantic developments.";
    } else if (prediction.category === 'career') {
      return "Vocal patterns indicate natural teaching and healing abilities, reinforcing career predictions in service-oriented professions.";
    }
    return "Voice patterns and communication style confirm key aspects of this prediction.";
  }
}