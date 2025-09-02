import { supabase } from '../lib/supabase';
import { openaiService } from './openai';

export interface AstroAnalysisRequest {
  userId: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  timezone: string;
}

export interface AstroAnalysisResponse {
  analysisId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  message?: string;
}

export interface AstroAnalysisResult {
  id: string;
  userId: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  timezone: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  aiAnalysisResult?: {
    birthChart: {
      sunSign: string;
      moonSign: string;
      risingSign: string;
      planets: Array<{
        planet: string;
        sign: string;
        house: number;
        degree: number;
        interpretation: string;
      }>;
    };
    personality: {
      coreTraits: string[];
      strengths: string[];
      challenges: string[];
      lifeTheme: string;
      soulPurpose: string;
    };
    relationships: {
      loveStyle: string;
      compatibility: {
        bestMatches: string[];
        challengingMatches: string[];
        tips: string[];
      };
      marriageIndicators: string[];
      familyDynamics: string;
    };
    career: {
      naturalTalents: string[];
      idealCareerPaths: string[];
      workStyle: string;
      leadership: string;
      financialTendencies: string;
    };
    spirituality: {
      spiritualPath: string;
      karmicLessons: string[];
      pastLifeInfluences: string[];
      meditationStyle: string;
    };
    timing: {
      currentTransits: Array<{
        planet: string;
        aspect: string;
        house: number;
        significance: string;
        timeframe: string;
      }>;
      majorLifeCycles: Array<{
        age: number;
        phase: string;
        description: string;
        opportunities: string[];
      }>;
    };
    remedies: {
      gemstones: Array<{
        stone: string;
        purpose: string;
        howToWear: string;
      }>;
      mantras: string[];
      colors: {
        lucky: string[];
        avoid: string[];
      };
      favorable: {
        days: string[];
        numbers: number[];
        directions: string[];
      };
    };
    summary: string;
    confidence: number;
  };
  createdAt: string;
  updatedAt: string;
}

class AstroAnalysisService {
  async submitForAnalysis(request: AstroAnalysisRequest): Promise<AstroAnalysisResponse> {
    try {
      // First, create the analysis record in the database
      const { data, error } = await supabase
        .from('astro_analysis')
        .insert({
          user_id: request.userId,
          birth_date: request.birthDate,
          birth_time: request.birthTime,
          birth_place: request.birthPlace,
          timezone: request.timezone,
          analysis_status: 'pending'
        })
        .select('id')
        .single();

      if (error) {
        console.error('Database error:', error);
        throw new Error('Failed to create analysis record');
      }

      const analysisId = data.id;

      // Update status to processing
      await this.updateAnalysisStatus(analysisId, 'processing');

      // Start background AI analysis
      this.performAIAnalysis(analysisId, request).catch(error => {
        console.error('Background AI analysis failed:', error);
        this.updateAnalysisStatus(analysisId, 'failed');
      });

      return {
        analysisId,
        status: 'processing',
        message: 'Analysis started successfully'
      };
    } catch (error) {
      console.error('Error submitting analysis:', error);
      throw error;
    }
  }

  async getAnalysisStatus(analysisId: string): Promise<{ status: string; result?: any }> {
    try {
      const { data, error } = await supabase
        .from('astro_analysis')
        .select('analysis_status, ai_analysis_result')
        .eq('id', analysisId)
        .single();

      if (error) {
        throw new Error('Failed to fetch analysis status');
      }

      return {
        status: data.analysis_status,
        result: data.ai_analysis_result
      };
    } catch (error) {
      console.error('Error getting analysis status:', error);
      throw error;
    }
  }

  async getUserAnalyses(userId: string): Promise<AstroAnalysisResult[]> {
    try {
      const { data, error } = await supabase
        .from('astro_analysis')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error('Failed to fetch user analyses');
      }

      return data.map(this.transformDatabaseRecord);
    } catch (error) {
      console.error('Error getting user analyses:', error);
      throw error;
    }
  }

  async getAnalysisById(analysisId: string): Promise<AstroAnalysisResult | null> {
    try {
      const { data, error } = await supabase
        .from('astro_analysis')
        .select('*')
        .eq('id', analysisId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // Record not found
        }
        throw new Error('Failed to fetch analysis');
      }

      return this.transformDatabaseRecord(data);
    } catch (error) {
      console.error('Error getting analysis by ID:', error);
      throw error;
    }
  }

  private async performAIAnalysis(analysisId: string, request: AstroAnalysisRequest): Promise<void> {
    try {
      // Create comprehensive astrological analysis prompt
      const prompt = this.generateAnalysisPrompt(request);

      // Call OpenAI for analysis
      const aiResponse = await openaiService.generateResponse({
        message: prompt,
        context: 'astrological_analysis',
        temperature: 0.7
      });

      // Parse the AI response
      const analysisResult = this.parseAIResponse(aiResponse.response);

      // Update the database with the results
      const { error } = await supabase
        .from('astro_analysis')
        .update({
          analysis_status: 'completed',
          ai_analysis_result: analysisResult,
          updated_at: new Date().toISOString()
        })
        .eq('id', analysisId);

      if (error) {
        throw new Error('Failed to update analysis results');
      }

      console.log(`Analysis ${analysisId} completed successfully`);
    } catch (error) {
      console.error('AI analysis failed:', error);
      await this.updateAnalysisStatus(analysisId, 'failed');
      throw error;
    }
  }

  private generateAnalysisPrompt(request: AstroAnalysisRequest): string {
    return `
You are a master astrologer with deep knowledge of Vedic and Western astrology. Please provide a comprehensive astrological analysis for someone born on ${request.birthDate} at ${request.birthTime} in ${request.birthPlace} (timezone: ${request.timezone}).

Please provide a detailed analysis in JSON format with the following structure:

{
  "birthChart": {
    "sunSign": "Primary zodiac sign",
    "moonSign": "Moon sign",
    "risingSign": "Ascendant sign",
    "planets": [
      {
        "planet": "Planet name",
        "sign": "Sign placement",
        "house": "House number (1-12)",
        "degree": "Degree within sign",
        "interpretation": "Meaning of this placement"
      }
    ]
  },
  "personality": {
    "coreTraits": ["List of 5-7 core personality traits"],
    "strengths": ["List of 5-7 key strengths"],
    "challenges": ["List of 3-5 potential challenges"],
    "lifeTheme": "Primary life theme or purpose",
    "soulPurpose": "Deeper spiritual purpose"
  },
  "relationships": {
    "loveStyle": "How they approach love and relationships",
    "compatibility": {
      "bestMatches": ["Signs that are most compatible"],
      "challengingMatches": ["Signs that may be challenging"],
      "tips": ["Relationship advice"]
    },
    "marriageIndicators": ["Signs of successful marriage from chart"],
    "familyDynamics": "How they interact with family"
  },
  "career": {
    "naturalTalents": ["Innate abilities and talents"],
    "idealCareerPaths": ["Suitable career paths"],
    "workStyle": "How they prefer to work",
    "leadership": "Leadership qualities and style",
    "financialTendencies": "Approach to money and wealth"
  },
  "spirituality": {
    "spiritualPath": "Natural spiritual inclinations",
    "karmicLessons": ["Key lessons to learn in this lifetime"],
    "pastLifeInfluences": ["Potential past life influences"],
    "meditationStyle": "Best meditation or spiritual practices"
  },
  "timing": {
    "currentTransits": [
      {
        "planet": "Planet in transit",
        "aspect": "Type of aspect or transit",
        "house": "House being affected",
        "significance": "What this means",
        "timeframe": "When this influence is strongest"
      }
    ],
    "majorLifeCycles": [
      {
        "age": "Age range",
        "phase": "Life phase name",
        "description": "What to expect during this period",
        "opportunities": ["Key opportunities in this period"]
      }
    ]
  },
  "remedies": {
    "gemstones": [
      {
        "stone": "Gemstone name",
        "purpose": "What it helps with",
        "howToWear": "Instructions for wearing"
      }
    ],
    "mantras": ["Beneficial mantras or prayers"],
    "colors": {
      "lucky": ["Colors to favor"],
      "avoid": ["Colors to avoid"]
    },
    "favorable": {
      "days": ["Most auspicious days of the week"],
      "numbers": ["Lucky numbers"],
      "directions": ["Favorable directions for important activities"]
    }
  },
  "summary": "A comprehensive 3-4 paragraph summary of the overall analysis",
  "confidence": "Confidence level as percentage (0-100)"
}

Please ensure the analysis is:
1. Spiritually insightful and practical
2. Culturally sensitive and respectful
3. Focused on growth and positive transformation
4. Based on traditional astrological principles
5. Personalized to the specific birth details provided

Return ONLY the JSON response without any additional text or explanation.
    `;
  }

  private parseAIResponse(response: string): any {
    try {
      // Remove any markdown formatting if present
      const cleanedResponse = response
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();

      return JSON.parse(cleanedResponse);
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      // Return a fallback structure if parsing fails
      return {
        error: 'Failed to parse analysis result',
        rawResponse: response,
        confidence: 0
      };
    }
  }

  private async updateAnalysisStatus(analysisId: string, status: string): Promise<void> {
    try {
      await supabase
        .from('astro_analysis')
        .update({
          analysis_status: status,
          updated_at: new Date().toISOString()
        })
        .eq('id', analysisId);
    } catch (error) {
      console.error('Failed to update analysis status:', error);
    }
  }

  private transformDatabaseRecord(record: any): AstroAnalysisResult {
    return {
      id: record.id,
      userId: record.user_id,
      birthDate: record.birth_date,
      birthTime: record.birth_time,
      birthPlace: record.birth_place,
      timezone: record.timezone,
      status: record.analysis_status,
      aiAnalysisResult: record.ai_analysis_result,
      createdAt: record.created_at,
      updatedAt: record.updated_at
    };
  }

  async deleteAnalysis(analysisId: string, userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('astro_analysis')
        .delete()
        .eq('id', analysisId)
        .eq('user_id', userId);

      if (error) {
        throw new Error('Failed to delete analysis');
      }
    } catch (error) {
      console.error('Error deleting analysis:', error);
      throw error;
    }
  }

  async retryAnalysis(analysisId: string): Promise<void> {
    try {
      // Get the original request data
      const analysis = await this.getAnalysisById(analysisId);
      if (!analysis) {
        throw new Error('Analysis not found');
      }

      // Reset status to processing
      await this.updateAnalysisStatus(analysisId, 'processing');

      // Retry the AI analysis
      const request: AstroAnalysisRequest = {
        userId: analysis.userId,
        birthDate: analysis.birthDate,
        birthTime: analysis.birthTime,
        birthPlace: analysis.birthPlace,
        timezone: analysis.timezone
      };

      await this.performAIAnalysis(analysisId, request);
    } catch (error) {
      console.error('Error retrying analysis:', error);
      await this.updateAnalysisStatus(analysisId, 'failed');
      throw error;
    }
  }
}

export const astroAnalysisService = new AstroAnalysisService();