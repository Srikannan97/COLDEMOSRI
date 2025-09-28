import { supabase } from '../database';

export interface PredictionEnhancement {
  analysisType: 'palmistry' | 'handwriting' | 'voice';
  enhancementText: string;
  confidenceBoost: number;
  enhancementReason: string;
}

/**
 * Service for enhancing existing predictions with additional analysis data
 */
export class PredictionEnhancementService {
  /**
   * Enhance predictions when palmistry analysis is completed
   */
  static async enhancePredictionsWithPalmistry(
    userId: string,
    palmistryData: any
  ): Promise<any[]> {
    console.log('🤲 Enhancing predictions with palmistry analysis for user:', userId);

    try {
      // Get existing predictions
      const { data: existingPredictions, error } = await supabase
        .from('personal_predictions')
        .select('*')
        .eq('user_id', userId);

      if (error || !existingPredictions) {
        console.error('Failed to fetch existing predictions:', error);
        return [];
      }

      const enhancedPredictions = [];

      for (const prediction of existingPredictions) {
        const enhancement = this.generatePalmistryEnhancement(prediction, palmistryData);
        if (enhancement) {
          const updatedPrediction = await this.applyEnhancement(prediction, enhancement);
          if (updatedPrediction) {
            enhancedPredictions.push(updatedPrediction);
          }
        }
      }

      return enhancedPredictions;
    } catch (error) {
      console.error('Error enhancing predictions with palmistry:', error);
      return [];
    }
  }

  /**
   * Enhance predictions when handwriting analysis is completed
   */
  static async enhancePredictionsWithHandwriting(
    userId: string,
    handwritingData: any
  ): Promise<any[]> {
    console.log('✍️ Enhancing predictions with handwriting analysis for user:', userId);

    try {
      const { data: existingPredictions, error } = await supabase
        .from('personal_predictions')
        .select('*')
        .eq('user_id', userId);

      if (error || !existingPredictions) {
        console.error('Failed to fetch existing predictions:', error);
        return [];
      }

      const enhancedPredictions = [];

      for (const prediction of existingPredictions) {
        const enhancement = this.generateHandwritingEnhancement(prediction, handwritingData);
        if (enhancement) {
          const updatedPrediction = await this.applyEnhancement(prediction, enhancement);
          if (updatedPrediction) {
            enhancedPredictions.push(updatedPrediction);
          }
        }
      }

      return enhancedPredictions;
    } catch (error) {
      console.error('Error enhancing predictions with handwriting:', error);
      return [];
    }
  }

  /**
   * Enhance predictions when voice analysis is completed
   */
  static async enhancePredictionsWithVoice(
    userId: string,
    voiceData: any
  ): Promise<any[]> {
    console.log('🎤 Enhancing predictions with voice analysis for user:', userId);

    try {
      const { data: existingPredictions, error } = await supabase
        .from('personal_predictions')
        .select('*')
        .eq('user_id', userId);

      if (error || !existingPredictions) {
        console.error('Failed to fetch existing predictions:', error);
        return [];
      }

      const enhancedPredictions = [];

      for (const prediction of existingPredictions) {
        const enhancement = this.generateVoiceEnhancement(prediction, voiceData);
        if (enhancement) {
          const updatedPrediction = await this.applyEnhancement(prediction, enhancement);
          if (updatedPrediction) {
            enhancedPredictions.push(updatedPrediction);
          }
        }
      }

      return enhancedPredictions;
    } catch (error) {
      console.error('Error enhancing predictions with voice:', error);
      return [];
    }
  }

  /**
   * Apply enhancement to a prediction and save to database
   */
  private static async applyEnhancement(
    prediction: any,
    enhancement: PredictionEnhancement
  ): Promise<any | null> {
    try {
      // Create enhancement history entry
      const enhancementEntry = {
        analysis_type: enhancement.analysisType,
        enhanced_at: new Date().toISOString(),
        enhancement_details: enhancement.enhancementText,
        confidence_boost: enhancement.confidenceBoost
      };

      // Update prediction text and metadata
      const newConfidenceScore = Math.min(0.99, prediction.confidence_score + enhancement.confidenceBoost);
      const enhancedText = `${prediction.prediction_text}\n\n**Enhanced with ${enhancement.analysisType} analysis:** ${enhancement.enhancementText}`;
      const updatedSourceAnalysis = [...(prediction.source_analysis || []), enhancement.analysisType];
      const updatedEnhancementHistory = [...(prediction.enhancement_history || []), enhancementEntry];

      // Save to database
      const { data, error } = await supabase
        .from('personal_predictions')
        .update({
          prediction_text: enhancedText,
          confidence_score: newConfidenceScore,
          source_analysis: updatedSourceAnalysis,
          enhancement_history: updatedEnhancementHistory,
          updated_at: new Date().toISOString()
        })
        .eq('id', prediction.id)
        .select()
        .single();

      if (error) {
        console.error('Failed to update prediction:', error);
        return null;
      }

      console.log(`✅ Enhanced prediction ${prediction.id} with ${enhancement.analysisType}`);
      return data;
    } catch (error) {
      console.error('Error applying enhancement:', error);
      return null;
    }
  }

  /**
   * Generate palmistry-specific enhancement
   */
  private static generatePalmistryEnhancement(
    prediction: any,
    palmistryData: any
  ): PredictionEnhancement | null {
    const category = prediction.category;
    const dominantHand = palmistryData.dominantHand;

    if (category === 'love') {
      return {
        analysisType: 'palmistry',
        enhancementText: `Palmistry analysis of your ${dominantHand} hand reveals strong heart line patterns indicating deep emotional capacity and loyalty in relationships. Your mount of Venus shows balanced emotional expression, supporting the predicted romantic developments. The marriage lines on your palm suggest timing that aligns with the astrological predictions for meaningful connections.`,
        confidenceBoost: 0.06,
        enhancementReason: 'Palm indicators support romantic predictions'
      };
    } else if (category === 'career') {
      return {
        analysisType: 'palmistry',
        enhancementText: `Your palm's Jupiter mount and head line formation confirm natural leadership abilities and intuitive decision-making skills. The fate line pattern indicates career success through service to others, validating the predicted path in counseling, healing, or spiritual guidance professions. Your thumb structure suggests strong willpower to achieve your professional goals.`,
        confidenceBoost: 0.05,
        enhancementReason: 'Palm features confirm career aptitudes'
      };
    } else if (category === 'spiritual') {
      return {
        analysisType: 'palmistry',
        enhancementText: `The mystic cross and intuition lines visible in your palm confirm your natural psychic abilities and spiritual sensitivity. Your Apollo line suggests artistic and spiritual talents that will develop throughout life. The formation of your life line indicates a journey of increasing spiritual awareness and service to others.`,
        confidenceBoost: 0.07,
        enhancementReason: 'Palm markings validate spiritual predictions'
      };
    }

    return null;
  }

  /**
   * Generate handwriting-specific enhancement
   */
  private static generateHandwritingEnhancement(
    prediction: any,
    handwritingData: any
  ): PredictionEnhancement | null {
    const category = prediction.category;
    const writingStyle = handwritingData.writingDetails?.writingStyle || 'mixed';

    if (category === 'love') {
      return {
        analysisType: 'handwriting',
        enhancementText: `Handwriting analysis reveals emotional maturity and capacity for deep intimacy through your letter formations and consistent spacing patterns. Your ${writingStyle} writing style indicates balanced emotional expression and good communication skills in relationships. The pressure and flow of your writing suggest you approach love with both passion and thoughtfulness, supporting successful romantic partnerships.`,
        confidenceBoost: 0.04,
        enhancementReason: 'Handwriting patterns support relationship compatibility'
      };
    } else if (category === 'career') {
      return {
        analysisType: 'handwriting',
        enhancementText: `Your handwriting reveals strong analytical thinking combined with creative expression, ideal for careers involving both logic and intuition. The organization and structure in your writing indicate natural teaching and mentoring abilities. Your signature style suggests confidence in professional settings and ability to inspire others, confirming the predicted career path in guidance or counseling roles.`,
        confidenceBoost: 0.04,
        enhancementReason: 'Writing patterns confirm professional aptitudes'
      };
    } else if (category === 'spiritual') {
      return {
        analysisType: 'handwriting',
        enhancementText: `Your handwriting reveals strong intuitive abilities and spiritual seeking tendencies through flowing letter connections and upward-slanting baseline. The rhythm and spacing in your writing indicate a meditative, contemplative nature. Your approach to forming words shows a deep thinker who processes information on multiple levels, confirming natural spiritual and psychic abilities.`,
        confidenceBoost: 0.05,
        enhancementReason: 'Handwriting indicates spiritual inclinations'
      };
    }

    return null;
  }

  /**
   * Generate voice-specific enhancement
   */
  private static generateVoiceEnhancement(
    prediction: any,
    voiceData: any
  ): PredictionEnhancement | null {
    const category = prediction.category;

    if (category === 'love') {
      return {
        analysisType: 'voice',
        enhancementText: `Voice analysis reveals emotional harmonics and communication patterns that strongly support successful relationship building. Your vocal tone indicates natural empathy and ability to create emotional safety for partners. The rhythm and cadence of your speech suggest you excel at deep, meaningful conversations that build intimate connections, reinforcing the predicted romantic developments.`,
        confidenceBoost: 0.03,
        enhancementReason: 'Voice patterns support relationship success'
      };
    } else if (category === 'career') {
      return {
        analysisType: 'voice',
        enhancementText: `Vocal analysis indicates natural teaching and healing abilities through your tone quality and speaking patterns. Your voice carries frequencies that inspire trust and confidence in others, essential for counseling or spiritual guidance roles. The clarity and warmth in your speech pattern confirm your ability to communicate complex ideas in accessible ways, supporting the predicted career path.`,
        confidenceBoost: 0.03,
        enhancementReason: 'Voice quality confirms teaching/healing abilities'
      };
    } else if (category === 'spiritual') {
      return {
        analysisType: 'voice',
        enhancementText: `Your voice carries subtle frequencies that indicate strong spiritual sensitivity and psychic awareness. The modulation and energy in your speech suggest natural channeling abilities and connection to higher wisdom. Your vocal patterns show someone who processes information intuitively before speaking, confirming the predicted spiritual gifts and path of service.`,
        confidenceBoost: 0.04,
        enhancementReason: 'Voice frequencies indicate spiritual sensitivity'
      };
    }

    return null;
  }

  /**
   * Get all predictions for a user with their enhancement history
   */
  static async getUserPredictions(userId: string): Promise<any[]> {
    try {
      const { data: predictions, error } = await supabase
        .from('personal_predictions')
        .select('*')
        .eq('user_id', userId)
        .order('confidence_score', { ascending: false });

      if (error) {
        console.error('Failed to fetch user predictions:', error);
        return [];
      }

      return predictions || [];
    } catch (error) {
      console.error('Error fetching user predictions:', error);
      return [];
    }
  }

  /**
   * Get predictions by category
   */
  static async getPredictionsByCategory(
    userId: string,
    category: 'love' | 'career' | 'spiritual' | 'health' | 'financial' | 'family'
  ): Promise<any[]> {
    try {
      const { data: predictions, error } = await supabase
        .from('personal_predictions')
        .select('*')
        .eq('user_id', userId)
        .eq('category', category)
        .order('confidence_score', { ascending: false });

      if (error) {
        console.error('Failed to fetch predictions by category:', error);
        return [];
      }

      return predictions || [];
    } catch (error) {
      console.error('Error fetching predictions by category:', error);
      return [];
    }
  }

  /**
   * Get couple predictions
   */
  static async getCouplePredictions(coupleId: string): Promise<any[]> {
    try {
      const { data: predictions, error } = await supabase
        .from('personal_predictions')
        .select('*')
        .eq('couple_id', coupleId)
        .in('prediction_type', ['relationship', 'compatibility'])
        .order('confidence_score', { ascending: false });

      if (error) {
        console.error('Failed to fetch couple predictions:', error);
        return [];
      }

      return predictions || [];
    } catch (error) {
      console.error('Error fetching couple predictions:', error);
      return [];
    }
  }
}

/**
 * Hook into palmistry data saving to enhance predictions
 */
export async function enhancePredictionsOnPalmistryComplete(
  userId: string,
  palmistryData: any
): Promise<void> {
  try {
    await PredictionEnhancementService.enhancePredictionsWithPalmistry(userId, palmistryData);
    console.log('✅ Successfully enhanced predictions with palmistry data');
  } catch (error) {
    console.error('Failed to enhance predictions with palmistry:', error);
  }
}

/**
 * Hook into handwriting data saving to enhance predictions
 */
export async function enhancePredictionsOnHandwritingComplete(
  userId: string,
  handwritingData: any
): Promise<void> {
  try {
    await PredictionEnhancementService.enhancePredictionsWithHandwriting(userId, handwritingData);
    console.log('✅ Successfully enhanced predictions with handwriting data');
  } catch (error) {
    console.error('Failed to enhance predictions with handwriting:', error);
  }
}

/**
 * Hook into voice analysis to enhance predictions
 */
export async function enhancePredictionsOnVoiceComplete(
  userId: string,
  voiceData: any
): Promise<void> {
  try {
    await PredictionEnhancementService.enhancePredictionsWithVoice(userId, voiceData);
    console.log('✅ Successfully enhanced predictions with voice data');
  } catch (error) {
    console.error('Failed to enhance predictions with voice:', error);
  }
}