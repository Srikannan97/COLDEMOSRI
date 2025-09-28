import { supabase } from '../lib/supabase';

interface AstrologyData {
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  fullName?: string;
  timeAccuracy?: string;
  interests?: string[];
  relationshipQuestions?: string;
}

interface PalmistryData {
  dominantHand: string;
  images: { leftPalm?: string, rightPalm?: string };
  experienceLevel?: string;
  interests?: string[];
  relationshipCuriosity?: string;
}

interface NumerologyData {
  birthDate: string;
  fullBirthName: string;
  currentName?: string;
  relationshipChallenges?: string;
}

interface HandwritingData {
  writingSamples: {
    emotional?: string;
    conflict?: string;
    future?: string;
    daily?: string;
    signature?: string;
  };
  preferredHand: string;
  writingStyle: string;
  writingSpeed: string;
  pressureLevel: string;
}

interface AnalysisResult {
  type: 'astrology' | 'palmistry' | 'numerology' | 'handwriting';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result?: any;
  error?: string;
}

export class AIAnalysisService {
  private static instance: AIAnalysisService;

  public static getInstance(): AIAnalysisService {
    if (!AIAnalysisService.instance) {
      AIAnalysisService.instance = new AIAnalysisService();
    }
    return AIAnalysisService.instance;
  }

  /**
   * Start astrology analysis using backend API with timeout
   */
  async startAstrologyAnalysis(userId: string, data: AstrologyData): Promise<void> {
    try {
      console.log('🌟 Starting astrology analysis for:', userId);

      // Call backend spiritual analysis function (no timeout - for debugging)
      const { data: result, error } = await supabase.functions.invoke('spiritual-analysis', {
        body: {
          userId,
          analysisType: 'astrology',
          data: {
            birthDate: data.birthDate,
            birthTime: data.birthTime,
            birthLocation: data.birthLocation,
            timeAccuracy: data.timeAccuracy || 'approximate',
            interests: data.interests || [],
            relationshipQuestions: data.relationshipQuestions || ''
          }
        }
      });

      if (error) {
        // Handle 404 errors gracefully - function not deployed yet
        if (error.message.includes('404') || error.message.includes('Failed to send a request')) {
          console.error('🚨 SPIRITUAL ANALYSIS FUNCTION NOT AVAILABLE 🚨');
          console.error('❌ Function Status: spiritual-analysis Edge Function is not deployed or not working');
          console.error('📍 Error Details:', error.message);
          console.warn('⚠️ Fallback Mode: Astrology data collected but analysis will be processed later');
          console.log('🔧 Action Required: Deploy spiritual-analysis Edge Function to enable real-time analysis');
          throw new Error('SPIRITUAL_ANALYSIS_UNAVAILABLE'); // Throw specific error for UI to handle
        }
        throw new Error(`Backend API error: ${error.message}`);
      }

      if (!result.success) {
        throw new Error(result.error?.message || 'Analysis failed');
      }

      console.log('✅ Astrology analysis completed for:', userId);

    } catch (error) {
      console.error('❌ Astrology analysis failed:', error);

      // Re-throw all errors so UI can handle them properly
      throw error;
    }
  }

  /**
   * Start palmistry analysis using backend API
   */
  async startPalmistryAnalysis(userId: string, data: PalmistryData): Promise<void> {
    try {
      console.log('👋 Starting palmistry analysis for:', userId);

      // Call backend spiritual analysis function
      const { data: result, error } = await supabase.functions.invoke('spiritual-analysis', {
        body: {
          userId,
          analysisType: 'palmistry',
          data: {
            dominantHand: data.dominantHand,
            images: data.images,
            experienceLevel: data.experienceLevel || 'beginner',
            interests: data.interests || [],
            relationshipCuriosity: data.relationshipCuriosity || ''
          }
        }
      });

      if (error) {
        // Handle 404 errors gracefully - function not deployed yet
        if (error.message.includes('404') || error.message.includes('Failed to send a request')) {
          console.error('🚨 SPIRITUAL ANALYSIS FUNCTION NOT AVAILABLE 🚨');
          console.error('❌ Function Status: spiritual-analysis Edge Function is not deployed or not working');
          console.error('📍 Error Details:', error.message);
          console.warn('⚠️ Fallback Mode: Palmistry data collected but analysis will be processed later');
          console.log('🔧 Action Required: Deploy spiritual-analysis Edge Function to enable real-time analysis');
          throw new Error('SPIRITUAL_ANALYSIS_UNAVAILABLE'); // Throw specific error for UI to handle
        }
        throw new Error(`Backend API error: ${error.message}`);
      }

      if (!result.success) {
        throw new Error(result.error?.message || 'Analysis failed');
      }

      console.log('✅ Palmistry analysis completed for:', userId);

    } catch (error) {
      console.error('❌ Palmistry analysis failed:', error);
      // For 404 errors, don't re-throw to avoid breaking the user flow
      if (error instanceof Error && (error.message.includes('404') || error.message.includes('Failed to send a request'))) {
        console.log('🔄 Analysis will be processed when backend function is deployed');
        return;
      }
      // Re-throw other errors
      throw error;
    }
  }

  /**
   * Start numerology analysis using backend API
   */
  async startNumerologyAnalysis(userId: string, data: NumerologyData): Promise<void> {
    try {
      console.log('🔢 Starting numerology analysis for:', userId);

      // Call backend spiritual analysis function (no timeout - for debugging)
      const { data: result, error } = await supabase.functions.invoke('spiritual-analysis', {
        body: {
          userId,
          analysisType: 'numerology',
          data: {
            birthDate: data.birthDate,
            fullBirthName: data.fullBirthName,
            currentName: data.currentName || data.fullBirthName,
            relationshipChallenges: data.relationshipChallenges || ''
          }
        }
      });

      if (error) {
        // Handle 404 errors gracefully - function not deployed yet
        if (error.message.includes('404') || error.message.includes('Failed to send a request')) {
          console.error('🚨 SPIRITUAL ANALYSIS FUNCTION NOT AVAILABLE 🚨');
          console.error('❌ Function Status: spiritual-analysis Edge Function is not deployed or not working');
          console.error('📍 Error Details:', error.message);
          console.warn('⚠️ Fallback Mode: Numerology data collected but analysis will be processed later');
          console.log('🔧 Action Required: Deploy spiritual-analysis Edge Function to enable real-time analysis');
          throw new Error('SPIRITUAL_ANALYSIS_UNAVAILABLE'); // Throw specific error for UI to handle
        }
        throw new Error(`Backend API error: ${error.message}`);
      }

      if (!result.success) {
        throw new Error(result.error?.message || 'Analysis failed');
      }

      console.log('✅ Numerology analysis completed for:', userId);

    } catch (error) {
      console.error('❌ Numerology analysis failed:', error);

      // For 404 errors, don't re-throw to avoid breaking the user flow
      if (error instanceof Error && (error.message.includes('404') || error.message.includes('Failed to send a request'))) {
        console.log('🔄 Analysis will be processed when backend function is deployed');
        return;
      }
      // Re-throw other errors
      throw error;
    }
  }

  /**
   * Start handwriting analysis using backend API
   */
  async startHandwritingAnalysis(userId: string, data: HandwritingData): Promise<void> {
    try {
      console.log('✍️ Starting handwriting analysis for:', userId);

      // Call backend spiritual analysis function
      const { data: result, error } = await supabase.functions.invoke('spiritual-analysis', {
        body: {
          userId,
          analysisType: 'handwriting',
          data: {
            writingSamples: data.writingSamples,
            preferredHand: data.preferredHand,
            writingStyle: data.writingStyle,
            writingSpeed: data.writingSpeed,
            pressureLevel: data.pressureLevel
          }
        }
      });

      if (error) {
        // Handle 404 errors gracefully - function not deployed yet
        if (error.message.includes('404') || error.message.includes('Failed to send a request')) {
          console.error('🚨 SPIRITUAL ANALYSIS FUNCTION NOT AVAILABLE 🚨');
          console.error('❌ Function Status: spiritual-analysis Edge Function is not deployed or not working');
          console.error('📍 Error Details:', error.message);
          console.warn('⚠️ Fallback Mode: Handwriting data collected but analysis will be processed later');
          console.log('🔧 Action Required: Deploy spiritual-analysis Edge Function to enable real-time analysis');
          throw new Error('SPIRITUAL_ANALYSIS_UNAVAILABLE'); // Throw specific error for UI to handle
        }
        throw new Error(`Backend API error: ${error.message}`);
      }

      if (!result.success) {
        throw new Error(result.error?.message || 'Analysis failed');
      }

      console.log('✅ Handwriting analysis completed for:', userId);

    } catch (error) {
      console.error('❌ Handwriting analysis failed:', error);
      // For 404 errors, don't re-throw to avoid breaking the user flow
      if (error instanceof Error && (error.message.includes('404') || error.message.includes('Failed to send a request'))) {
        console.log('🔄 Analysis will be processed when backend function is deployed');
        return;
      }
      // Re-throw other errors
      throw error;
    }
  }

  /**
   * Get analysis status for a user
   */
  async getAnalysisStatus(userId: string, analysisType?: string): Promise<any[]> {
    try {
      let query = supabase
        .from('ai_analysis_status')
        .select('*')
        .eq('user_id', userId);

      if (analysisType) {
        query = query.eq('analysis_type', analysisType);
      }

      const { data, error } = await query.order('updated_at', { ascending: false });

      if (error) {
        console.error('Error fetching analysis status:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getAnalysisStatus:', error);
      return [];
    }
  }

  /**
   * Get analysis results for a user
   */
  async getAnalysisResults(userId: string, analysisType?: string): Promise<any[]> {
    try {
      let query = supabase
        .from('ai_analysis_status')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'completed')
        .not('result_data', 'is', null);

      if (analysisType) {
        query = query.eq('analysis_type', analysisType);
      }

      const { data, error } = await query.order('updated_at', { ascending: false });

      if (error) {
        console.error('Error fetching analysis results:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getAnalysisResults:', error);
      return [];
    }
  }

  /**
   * Get personal predictions for a user
   */
  async getPersonalPredictions(userId: string, predictionType?: string): Promise<any[]> {
    try {
      let query = supabase
        .from('personal_predictions')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true);

      if (predictionType) {
        query = query.eq('prediction_type', predictionType);
      }

      const { data, error } = await query.order('generated_at', { ascending: false });

      if (error) {
        console.error('Error fetching personal predictions:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getPersonalPredictions:', error);
      return [];
    }
  }

  /**
   * Check if a specific analysis is completed
   */
  async isAnalysisCompleted(userId: string, analysisType: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('ai_analysis_status')
        .select('status')
        .eq('user_id', userId)
        .eq('analysis_type', analysisType)
        .single();

      if (error || !data) {
        return false;
      }

      return data.status === 'completed';
    } catch (error) {
      console.error('Error checking analysis completion:', error);
      return false;
    }
  }

  /**
   * Get analysis progress for a specific type
   */
  async getAnalysisProgress(userId: string, analysisType: string): Promise<number> {
    try {
      const { data, error } = await supabase
        .from('ai_analysis_status')
        .select('progress_percentage')
        .eq('user_id', userId)
        .eq('analysis_type', analysisType)
        .single();

      if (error || !data) {
        return 0;
      }

      return data.progress_percentage || 0;
    } catch (error) {
      console.error('Error getting analysis progress:', error);
      return 0;
    }
  }

  /**
   * Get spiritual profile completeness
   */
  async getSpiritualProfileCompleteness(userId: string): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('user_spiritual_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error || !data) {
        return {
          completeness_score: 0,
          has_palmistry: false,
          has_astrology: false,
          has_numerology: false,
          has_handwriting_analysis: false
        };
      }

      return data;
    } catch (error) {
      console.error('Error getting spiritual profile completeness:', error);
      return {
        completeness_score: 0,
        has_palmistry: false,
        has_astrology: false,
        has_numerology: false,
        has_handwriting_analysis: false
      };
    }
  }

  /**
   * Legacy method for backward compatibility
   * @deprecated Use startPalmistryAnalysis instead
   */
  async startPalmistryAnalysis_Legacy(userId: string, palmImages: { leftPalm: string, rightPalm: string }): Promise<void> {
    return this.startPalmistryAnalysis(userId, {
      dominantHand: 'right', // default
      images: palmImages,
      experienceLevel: 'beginner'
    });
  }

  /**
   * Legacy method for backward compatibility
   * @deprecated Use startNumerologyAnalysis instead
   */
  async startNumerologyAnalysis_Legacy(userId: string, data: { fullName: string, dateOfBirth: string }): Promise<void> {
    return this.startNumerologyAnalysis(userId, {
      birthDate: data.dateOfBirth,
      fullBirthName: data.fullName
    });
  }
}

// Export singleton instance
export const aiAnalysisService = AIAnalysisService.getInstance();