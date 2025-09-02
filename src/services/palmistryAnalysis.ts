import { supabase } from '../lib/supabase';
import { openaiService } from './openai';

export interface HandPhotoData {
  file: File;
  handType: 'left' | 'right';
}

export interface PalmistryAnalysisRequest {
  userId: string;
  handPhotos: HandPhotoData[];
  questionnaireData: {
    handShape: 'square' | 'rectangular' | 'pointed' | 'mixed';
    fingerLength: 'short' | 'medium' | 'long';
    palmLines: {
      lifeLine: 'clear' | 'faint' | 'broken' | 'deep';
      heartLine: 'clear' | 'faint' | 'broken' | 'deep';
      headLine: 'clear' | 'faint' | 'broken' | 'deep';
      fateLine: 'clear' | 'faint' | 'broken' | 'absent';
    };
    palmColor: 'pale' | 'pink' | 'red' | 'yellow';
    palmTexture: 'soft' | 'firm' | 'hard' | 'rough';
    dominantHand: 'left' | 'right';
    specialMarks: {
      mounts: string[];
      specialLines: string[];
      marks: string[];
    };
  };
}

export interface PalmistryAnalysisResponse {
  analysisId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  message?: string;
}

export interface PalmistryAnalysisResult {
  id: string;
  userId: string;
  handPhotos: {
    url: string;
    handType: 'left' | 'right';
    fileName: string;
  }[];
  questionnaireData: any;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  aiAnalysisResult?: {
    palmFeatures: {
      handShape: {
        type: string;
        interpretation: string;
        personality: string[];
      };
      fingerAnalysis: {
        length: string;
        interpretation: string;
        characteristics: string[];
      };
      palmTexture: {
        type: string;
        meaning: string;
        traits: string[];
      };
      dominantHand: {
        significance: string;
        activeVsPassive: string;
      };
    };
    majorLines: {
      lifeLine: {
        quality: string;
        length: string;
        interpretation: string;
        meaning: {
          health: string;
          vitality: string;
          lifeEvents: string[];
        };
      };
      heartLine: {
        quality: string;
        path: string;
        interpretation: string;
        meaning: {
          emotionalNature: string;
          relationships: string;
          loveStyle: string[];
        };
      };
      headLine: {
        quality: string;
        direction: string;
        interpretation: string;
        meaning: {
          mentalApproach: string;
          decisionMaking: string;
          intellectualTraits: string[];
        };
      };
      fateLine: {
        presence: string;
        quality: string;
        interpretation: string;
        meaning: {
          careerPath: string;
          destiny: string;
          lifePurpose: string[];
        };
      };
    };
    mounts: {
      [mountName: string]: {
        prominence: string;
        interpretation: string;
        influence: string[];
      };
    };
    specialMarks: {
      lines: Array<{
        name: string;
        significance: string;
        interpretation: string;
      }>;
      marks: Array<{
        type: string;
        location: string;
        meaning: string;
      }>;
    };
    personality: {
      coreTraits: string[];
      strengths: string[];
      challenges: string[];
      temperament: string;
      naturalTendencies: string[];
    };
    relationships: {
      loveCompatibility: {
        bestMatches: string[];
        challenges: string[];
        relationshipStyle: string;
      };
      marriage: {
        indicators: string[];
        timing: string;
        partnerTraits: string[];
      };
      family: {
        dynamics: string;
        parentingStyle: string;
        relationships: string[];
      };
    };
    career: {
      naturalTalents: string[];
      idealProfessions: string[];
      workStyle: string;
      leadership: {
        potential: string;
        style: string;
        areas: string[];
      };
      financial: {
        approach: string;
        indicators: string[];
        advice: string[];
      };
    };
    health: {
      constitution: string;
      vulnerabilities: string[];
      strengths: string[];
      wellness: {
        physical: string[];
        mental: string[];
        recommendations: string[];
      };
    };
    lifeEvents: {
      majorTransitions: Array<{
        timing: string;
        nature: string;
        significance: string;
      }>;
      challenges: Array<{
        period: string;
        type: string;
        guidance: string;
      }>;
      opportunities: Array<{
        timing: string;
        area: string;
        potential: string;
      }>;
    };
    spirituality: {
      path: string;
      gifts: string[];
      practices: string[];
      development: {
        areas: string[];
        methods: string[];
        guidance: string[];
      };
    };
    timing: {
      currentPeriod: {
        phase: string;
        opportunities: string[];
        challenges: string[];
        guidance: string[];
      };
      upcoming: Array<{
        timeframe: string;
        focus: string;
        significance: string;
      }>;
    };
    remedies: {
      gemstones: Array<{
        stone: string;
        finger: string;
        day: string;
        benefits: string[];
      }>;
      colors: {
        favorable: string[];
        avoid: string[];
        significance: string[];
      };
      practices: {
        daily: string[];
        weekly: string[];
        monthly: string[];
      };
      mantras: string[];
    };
    summary: string;
    confidence: number;
  };
  createdAt: string;
  updatedAt: string;
}

class PalmistryAnalysisService {
  async submitForAnalysis(request: PalmistryAnalysisRequest): Promise<PalmistryAnalysisResponse> {
    try {
      // First, upload the hand photos to Supabase storage
      const uploadedPhotos = await this.uploadHandPhotos(request.userId, request.handPhotos);

      // Create the analysis record in the database
      const { data, error } = await supabase
        .from('palmistry_analysis')
        .insert({
          user_id: request.userId,
          hand_photos: uploadedPhotos,
          questionnaire_data: request.questionnaireData,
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
      this.performAIAnalysis(analysisId, uploadedPhotos, request.questionnaireData).catch(error => {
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
        .from('palmistry_analysis')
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

  async getUserAnalyses(userId: string): Promise<PalmistryAnalysisResult[]> {
    try {
      const { data, error } = await supabase
        .from('palmistry_analysis')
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

  async getAnalysisById(analysisId: string): Promise<PalmistryAnalysisResult | null> {
    try {
      const { data, error } = await supabase
        .from('palmistry_analysis')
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

  private async uploadHandPhotos(userId: string, handPhotos: HandPhotoData[]): Promise<any[]> {
    const uploadedPhotos = [];

    for (const [index, photo] of handPhotos.entries()) {
      const fileExt = photo.file.name.split('.').pop();
      const fileName = `${userId}_${photo.handType}_${Date.now()}_${index}.${fileExt}`;
      const filePath = `palm-photos/${fileName}`;

      const { data, error } = await supabase.storage
        .from('spiritual-analysis')
        .upload(filePath, photo.file);

      if (error) {
        throw new Error(`Failed to upload ${photo.handType} hand photo: ${error.message}`);
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('spiritual-analysis')
        .getPublicUrl(filePath);

      uploadedPhotos.push({
        url: urlData.publicUrl,
        handType: photo.handType,
        fileName: fileName,
        filePath: filePath
      });
    }

    return uploadedPhotos;
  }

  private async performAIAnalysis(analysisId: string, handPhotos: any[], questionnaireData: any): Promise<void> {
    try {
      // Create comprehensive palmistry analysis prompt
      const prompt = this.generateAnalysisPrompt(handPhotos, questionnaireData);

      // Call OpenAI for analysis (with vision for hand photos)
      const aiResponse = await openaiService.generateResponse({
        message: prompt,
        context: 'palmistry_analysis',
        temperature: 0.7,
        images: handPhotos.map(photo => photo.url) // Pass image URLs for vision analysis
      });

      // Parse the AI response
      const analysisResult = this.parseAIResponse(aiResponse.response);

      // Update the database with the results
      const { error } = await supabase
        .from('palmistry_analysis')
        .update({
          analysis_status: 'completed',
          ai_analysis_result: analysisResult,
          updated_at: new Date().toISOString()
        })
        .eq('id', analysisId);

      if (error) {
        throw new Error('Failed to update analysis results');
      }

      console.log(`Palmistry analysis ${analysisId} completed successfully`);
    } catch (error) {
      console.error('AI palmistry analysis failed:', error);
      await this.updateAnalysisStatus(analysisId, 'failed');
      throw error;
    }
  }

  private generateAnalysisPrompt(handPhotos: any[], questionnaireData: any): string {
    return `
You are a master palmist with deep knowledge of traditional palmistry, chiromancy, and hand analysis. I've provided hand photos and questionnaire data for comprehensive palm reading analysis.

Hand Photos: ${handPhotos.length} images showing ${handPhotos.map(p => p.handType).join(' and ')} hand(s)

Questionnaire Data:
- Hand Shape: ${questionnaireData.handShape}
- Finger Length: ${questionnaireData.fingerLength} 
- Palm Color: ${questionnaireData.palmColor}
- Palm Texture: ${questionnaireData.palmTexture}
- Dominant Hand: ${questionnaireData.dominantHand}
- Line Qualities: ${JSON.stringify(questionnaireData.palmLines)}
- Special Features: ${JSON.stringify(questionnaireData.specialMarks)}

Please provide a comprehensive palmistry analysis in JSON format with the following structure:

{
  "palmFeatures": {
    "handShape": {
      "type": "Analysis of hand shape and its meaning",
      "interpretation": "What this reveals about personality",
      "personality": ["Key personality traits from hand shape"]
    },
    "fingerAnalysis": {
      "length": "Analysis of finger length relative to palm",
      "interpretation": "What finger length reveals",
      "characteristics": ["Behavioral and mental characteristics"]
    },
    "palmTexture": {
      "type": "Analysis of palm texture",
      "meaning": "What texture indicates about nature",
      "traits": ["Personality traits from texture"]
    },
    "dominantHand": {
      "significance": "Meaning of dominant vs non-dominant hand",
      "activeVsPassive": "Active (future/conscious) vs Passive (past/subconscious) nature"
    }
  },
  "majorLines": {
    "lifeLine": {
      "quality": "Assessment of life line quality",
      "length": "Analysis of life line length and path",
      "interpretation": "What the life line reveals",
      "meaning": {
        "health": "Health and vitality indicators",
        "vitality": "Energy and life force assessment",
        "lifeEvents": ["Major life events or periods indicated"]
      }
    },
    "heartLine": {
      "quality": "Heart line quality assessment",
      "path": "Path and direction of heart line",
      "interpretation": "Emotional and relationship insights",
      "meaning": {
        "emotionalNature": "Core emotional characteristics",
        "relationships": "Approach to relationships and love",
        "loveStyle": ["How they express and receive love"]
      }
    },
    "headLine": {
      "quality": "Head line quality and clarity",
      "direction": "Direction and curve of head line",
      "interpretation": "Mental and intellectual analysis",
      "meaning": {
        "mentalApproach": "How they think and process information",
        "decisionMaking": "Decision-making style and approach",
        "intellectualTraits": ["Key intellectual characteristics"]
      }
    },
    "fateLine": {
      "presence": "Fate line presence and visibility",
      "quality": "Quality and path of fate line",
      "interpretation": "Career and destiny indicators",
      "meaning": {
        "careerPath": "Career trajectory and work life",
        "destiny": "Life direction and purpose",
        "lifePurpose": ["Key life purposes and missions"]
      }
    }
  },
  "mounts": {
    "Jupiter": {"prominence": "Level", "interpretation": "Meaning", "influence": ["Key influences"]},
    "Saturn": {"prominence": "Level", "interpretation": "Meaning", "influence": ["Key influences"]},
    "Apollo": {"prominence": "Level", "interpretation": "Meaning", "influence": ["Key influences"]},
    "Mercury": {"prominence": "Level", "interpretation": "Meaning", "influence": ["Key influences"]},
    "Venus": {"prominence": "Level", "interpretation": "Meaning", "influence": ["Key influences"]},
    "Luna": {"prominence": "Level", "interpretation": "Meaning", "influence": ["Key influences"]},
    "Mars": {"prominence": "Level", "interpretation": "Meaning", "influence": ["Key influences"]}
  },
  "specialMarks": {
    "lines": [
      {
        "name": "Special line name",
        "significance": "What this line means",
        "interpretation": "Life area it affects"
      }
    ],
    "marks": [
      {
        "type": "Type of mark (star, cross, etc.)",
        "location": "Where it appears",
        "meaning": "What it signifies"
      }
    ]
  },
  "personality": {
    "coreTraits": ["5-7 core personality traits from palm analysis"],
    "strengths": ["Key personal strengths"],
    "challenges": ["Areas for growth and development"],
    "temperament": "Overall temperament and nature",
    "naturalTendencies": ["Natural behavioral tendencies"]
  },
  "relationships": {
    "loveCompatibility": {
      "bestMatches": ["Compatible personality types"],
      "challenges": ["Relationship challenges to watch for"],
      "relationshipStyle": "How they approach relationships"
    },
    "marriage": {
      "indicators": ["Marriage line analysis and timing"],
      "timing": "Best periods for marriage",
      "partnerTraits": ["Ideal partner characteristics"]
    },
    "family": {
      "dynamics": "Family relationship approach",
      "parentingStyle": "Natural parenting tendencies",
      "relationships": ["Relationship with parents, siblings, children"]
    }
  },
  "career": {
    "naturalTalents": ["Innate abilities and skills"],
    "idealProfessions": ["Best career paths based on palm"],
    "workStyle": "Preferred work environment and approach",
    "leadership": {
      "potential": "Leadership capabilities",
      "style": "Natural leadership style",
      "areas": ["Areas where leadership excels"]
    },
    "financial": {
      "approach": "Attitude toward money and wealth",
      "indicators": ["Financial success indicators from palm"],
      "advice": ["Financial guidance based on palm features"]
    }
  },
  "health": {
    "constitution": "Overall physical constitution",
    "vulnerabilities": ["Health areas to monitor"],
    "strengths": ["Physical and mental health strengths"],
    "wellness": {
      "physical": ["Physical health indicators"],
      "mental": ["Mental health and stress patterns"],
      "recommendations": ["Health and wellness recommendations"]
    }
  },
  "lifeEvents": {
    "majorTransitions": [
      {
        "timing": "Approximate age or period",
        "nature": "Type of transition",
        "significance": "What it means for life path"
      }
    ],
    "challenges": [
      {
        "period": "When challenges may arise",
        "type": "Nature of challenge",
        "guidance": "How to navigate"
      }
    ],
    "opportunities": [
      {
        "timing": "When opportunities appear",
        "area": "Life area of opportunity",
        "potential": "What can be achieved"
      }
    ]
  },
  "spirituality": {
    "path": "Natural spiritual inclination",
    "gifts": ["Spiritual or intuitive gifts"],
    "practices": ["Beneficial spiritual practices"],
    "development": {
      "areas": ["Areas for spiritual growth"],
      "methods": ["Best spiritual development methods"],
      "guidance": ["Spiritual guidance from palm"]
    }
  },
  "timing": {
    "currentPeriod": {
      "phase": "Current life phase",
      "opportunities": ["Present opportunities"],
      "challenges": ["Current challenges"],
      "guidance": ["Present guidance"]
    },
    "upcoming": [
      {
        "timeframe": "Future period",
        "focus": "Area of focus",
        "significance": "What to expect"
      }
    ]
  },
  "remedies": {
    "gemstones": [
      {
        "stone": "Recommended gemstone",
        "finger": "Which finger to wear on",
        "day": "Best day to start wearing",
        "benefits": ["Benefits and effects"]
      }
    ],
    "colors": {
      "favorable": ["Colors to wear and surround yourself with"],
      "avoid": ["Colors to minimize"],
      "significance": ["What colors mean for this person"]
    },
    "practices": {
      "daily": ["Daily practices for balance"],
      "weekly": ["Weekly spiritual or wellness practices"],
      "monthly": ["Monthly rituals or practices"]
    },
    "mantras": ["Beneficial mantras or affirmations"]
  },
  "summary": "A comprehensive 4-5 paragraph summary of the complete palm reading",
  "confidence": "Confidence level as percentage (0-100)"
}

Please ensure the analysis is:
1. Based on traditional palmistry principles and modern interpretations
2. Practical and actionable for personal development
3. Respectful and empowering in tone
4. Comprehensive covering all major aspects of life
5. Personalized to the specific palm features and questionnaire data

Analyze both the images and questionnaire data together for the most accurate reading. Return ONLY the JSON response without any additional text.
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
        error: 'Failed to parse palmistry analysis result',
        rawResponse: response,
        confidence: 0
      };
    }
  }

  private async updateAnalysisStatus(analysisId: string, status: string): Promise<void> {
    try {
      await supabase
        .from('palmistry_analysis')
        .update({
          analysis_status: status,
          updated_at: new Date().toISOString()
        })
        .eq('id', analysisId);
    } catch (error) {
      console.error('Failed to update analysis status:', error);
    }
  }

  private transformDatabaseRecord(record: any): PalmistryAnalysisResult {
    return {
      id: record.id,
      userId: record.user_id,
      handPhotos: record.hand_photos || [],
      questionnaireData: record.questionnaire_data,
      status: record.analysis_status,
      aiAnalysisResult: record.ai_analysis_result,
      createdAt: record.created_at,
      updatedAt: record.updated_at
    };
  }

  async deleteAnalysis(analysisId: string, userId: string): Promise<void> {
    try {
      // First, get the analysis to find photo paths for cleanup
      const analysis = await this.getAnalysisById(analysisId);
      
      // Delete the database record
      const { error } = await supabase
        .from('palmistry_analysis')
        .delete()
        .eq('id', analysisId)
        .eq('user_id', userId);

      if (error) {
        throw new Error('Failed to delete analysis');
      }

      // Clean up stored photos
      if (analysis && analysis.handPhotos) {
        for (const photo of analysis.handPhotos) {
          if (photo.filePath) {
            await supabase.storage
              .from('spiritual-analysis')
              .remove([photo.filePath]);
          }
        }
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
      await this.performAIAnalysis(analysisId, analysis.handPhotos, analysis.questionnaireData);
    } catch (error) {
      console.error('Error retrying analysis:', error);
      await this.updateAnalysisStatus(analysisId, 'failed');
      throw error;
    }
  }
}

export const palmistryAnalysisService = new PalmistryAnalysisService();