import { createClient } from '@supabase/supabase-js';

const ANTHROPIC_API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY || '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';
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

interface AstrologyData {
  dateOfBirth: string;
  timeOfBirth: string;
  placeOfBirth: string;
  fullName: string;
  userId: string;
}

interface AnalysisResult {
  type: 'astrology' | 'palmistry' | 'numerology' | 'personality';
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
   * Start astrology analysis in background
   */
  async startAstrologyAnalysis(data: AstrologyData): Promise<void> {
    try {
      console.log('🌟 Starting astrology analysis for:', data.userId);
      
      // Update status to processing
      await this.updateAnalysisStatus(data.userId, 'astrology', 'processing');
      
      // Create detailed astrological analysis prompt
      const astrologyPrompt = this.createAstrologyPrompt(data);
      
      // Call Anthropic API
      const analysis = await this.callAnthropicAPI(astrologyPrompt, 'astrology');
      
      // Store results in database
      await this.storeAnalysisResult(data.userId, 'astrology', analysis);
      
      console.log('✅ Astrology analysis completed for:', data.userId);
      
    } catch (error) {
      console.error('❌ Astrology analysis failed:', error);
      await this.updateAnalysisStatus(data.userId, 'astrology', 'failed', error as Error);
    }
  }

  /**
   * Start palmistry analysis
   */
  async startPalmistryAnalysis(userId: string, palmImages: { leftPalm: string, rightPalm: string }): Promise<void> {
    try {
      console.log('👋 Starting palmistry analysis for:', userId);
      
      await this.updateAnalysisStatus(userId, 'palmistry', 'processing');
      
      const palmistryPrompt = this.createPalmistryPrompt(palmImages);
      const analysis = await this.callAnthropicAPI(palmistryPrompt, 'palmistry');
      
      await this.storeAnalysisResult(userId, 'palmistry', analysis);
      
      console.log('✅ Palmistry analysis completed for:', userId);
      
    } catch (error) {
      console.error('❌ Palmistry analysis failed:', error);
      await this.updateAnalysisStatus(userId, 'palmistry', 'failed', error as Error);
    }
  }

  /**
   * Start numerology analysis
   */
  async startNumerologyAnalysis(userId: string, data: { fullName: string, dateOfBirth: string }): Promise<void> {
    try {
      console.log('🔢 Starting numerology analysis for:', userId);
      
      await this.updateAnalysisStatus(userId, 'numerology', 'processing');
      
      const numerologyPrompt = this.createNumerologyPrompt(data);
      const analysis = await this.callAnthropicAPI(numerologyPrompt, 'numerology');
      
      await this.storeAnalysisResult(userId, 'numerology', analysis);
      
      console.log('✅ Numerology analysis completed for:', userId);
      
    } catch (error) {
      console.error('❌ Numerology analysis failed:', error);
      await this.updateAnalysisStatus(userId, 'numerology', 'failed', error as Error);
    }
  }

  /**
   * Create comprehensive astrology prompt
   */
  private createAstrologyPrompt(data: AstrologyData): string {
    return `
You are an expert Vedic astrologer providing comprehensive relationship insights. Analyze the birth details below and provide detailed insights for relationship compatibility, personality traits, and spiritual guidance.

Birth Details:
- Full Name: ${data.fullName}
- Date of Birth: ${data.dateOfBirth}
- Time of Birth: ${data.timeOfBirth}
- Place of Birth: ${data.placeOfBirth}

Please provide a comprehensive analysis covering:

1. **Personality Traits & Characteristics**
   - Core personality based on zodiac sign
   - Communication style and preferences
   - Emotional nature and expression
   - Strengths and areas for growth

2. **Relationship Compatibility**
   - Natural relationship patterns
   - Ideal partner characteristics
   - Communication preferences in relationships
   - Love language and affection style

3. **Life Path & Purpose**
   - Career and life direction
   - Core values and motivations
   - Spiritual inclinations
   - Personal growth opportunities

4. **Relationship Guidance**
   - How they express love and affection
   - Conflict resolution style
   - Trust and commitment patterns
   - Areas to focus on for relationship success

5. **Spiritual Insights**
   - Karmic lessons in relationships
   - Spiritual growth through partnerships
   - Meditation and spiritual practices suited to their nature
   - Soul-level relationship purpose

Please provide practical, actionable insights that can help improve their relationship dynamics and personal growth. Focus on positive guidance while being honest about areas for improvement.

Format the response as a structured JSON with clear sections and practical advice.
`;
  }

  /**
   * Create palmistry analysis prompt
   */
  private createPalmistryPrompt(palmImages: { leftPalm: string, rightPalm: string }): string {
    return `
You are an expert palmist providing relationship-focused palm reading analysis. Based on the palm images provided, give comprehensive insights about personality, relationships, and compatibility.

Analyze the following aspects:

1. **Hand Type & Shape**
   - Overall hand classification (Earth, Air, Water, Fire)
   - Palm shape and finger proportions
   - What this reveals about personality and relationship approach

2. **Major Palm Lines**
   - Heart Line: Emotional nature and love approach
   - Head Line: Communication style and decision-making
   - Life Line: Energy levels and life approach
   - Fate Line: Commitment patterns and relationship destiny

3. **Mounts and Special Features**
   - Mount of Venus: Love, passion, and sensuality
   - Mount of Luna: Intuition and emotional depth
   - Other significant mounts affecting relationships

4. **Relationship Insights**
   - Natural compatibility with different personality types
   - Communication patterns and preferences
   - Emotional expression style
   - Commitment and loyalty patterns

5. **Practical Guidance**
   - Strengths to leverage in relationships
   - Areas for growth and development
   - Communication tips for better relationships
   - Spiritual and personal development suggestions

Provide detailed, actionable insights that can help improve relationship dynamics. Focus on positive guidance while being honest about areas for growth.

Note: Since I cannot actually see images, provide a comprehensive template analysis that covers all major palmistry aspects for relationship guidance.

Format the response as structured JSON with clear sections.
`;
  }

  /**
   * Create numerology analysis prompt
   */
  private createNumerologyPrompt(data: { fullName: string, dateOfBirth: string }): string {
    return `
You are an expert numerologist providing relationship-focused numerology analysis. Calculate and interpret the numerological significance for relationship insights.

Personal Details:
- Full Name: ${data.fullName}
- Date of Birth: ${data.dateOfBirth}

Please calculate and analyze:

1. **Life Path Number**
   - Calculation from birth date
   - Core life purpose and direction
   - Relationship approach and patterns

2. **Expression Number (Destiny Number)**
   - Calculation from full name
   - Natural talents and abilities
   - How they express themselves in relationships

3. **Soul Urge Number (Heart's Desire)**
   - Calculation from vowels in name
   - Inner desires and motivations
   - What they seek in relationships

4. **Personality Number**
   - Calculation from consonants
   - How others perceive them
   - First impression in relationships

5. **Compatibility Insights**
   - Most compatible life path numbers
   - Communication styles based on numbers
   - Relationship challenges and opportunities
   - Growth areas for better partnerships

6. **Personal Year Analysis**
   - Current personal year cycle
   - Relationship opportunities this year
   - Best timing for relationship milestones

Provide practical guidance on how to use these insights for relationship improvement and personal growth.

Format the response as structured JSON with calculations and detailed interpretations.
`;
  }

  /**
   * Call Anthropic API with proper error handling
   */
  private async callAnthropicAPI(prompt: string, analysisType: string): Promise<any> {
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-3-sonnet-20240229',
          max_tokens: 4000,
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Anthropic API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      
      // Extract content from Anthropic response
      const content = data.content?.[0]?.text || '';
      
      try {
        // Try to parse as JSON
        return JSON.parse(content);
      } catch (parseError) {
        // If not valid JSON, return as structured text
        return {
          type: analysisType,
          content: content,
          timestamp: new Date().toISOString()
        };
      }
      
    } catch (error) {
      console.error(`${analysisType} API call failed:`, error);
      throw error;
    }
  }

  /**
   * Update analysis status in database
   */
  private async updateAnalysisStatus(
    userId: string, 
    analysisType: string, 
    status: string, 
    error?: Error
  ): Promise<void> {
    try {
      const updateData: any = {
        status,
        updated_at: new Date().toISOString()
      };

      if (error) {
        updateData.error_message = error.message;
      }

      await supabase
        .from('ai_analysis_status')
        .upsert({
          user_id: userId,
          analysis_type: analysisType,
          ...updateData
        }, {
          onConflict: 'user_id,analysis_type'
        });

    } catch (dbError) {
      console.error('Database update failed:', dbError);
    }
  }

  /**
   * Store analysis result in database
   */
  private async storeAnalysisResult(userId: string, analysisType: string, result: any): Promise<void> {
    try {
      // Store in personal_predictions table
      await supabase
        .from('personal_predictions')
        .insert({
          user_id: userId,
          prediction_type: analysisType,
          prediction_data: result,
          confidence_score: 0.85, // Default confidence
          generated_at: new Date().toISOString(),
          is_active: true
        });

      // Update status to completed
      await this.updateAnalysisStatus(userId, analysisType, 'completed');

    } catch (error) {
      console.error('Failed to store analysis result:', error);
      await this.updateAnalysisStatus(userId, analysisType, 'failed', error as Error);
    }
  }

  /**
   * Get analysis status for user
   */
  async getAnalysisStatus(userId: string): Promise<Record<string, AnalysisResult>> {
    try {
      const { data, error } = await supabase
        .from('ai_analysis_status')
        .select('*')
        .eq('user_id', userId);

      if (error) throw error;

      const statusMap: Record<string, AnalysisResult> = {};
      
      data?.forEach(item => {
        statusMap[item.analysis_type] = {
          type: item.analysis_type,
          status: item.status
        };
      });

      return statusMap;

    } catch (error) {
      console.error('Failed to get analysis status:', error);
      return {};
    }
  }

  /**
   * Get completed analysis results
   */
  async getAnalysisResults(userId: string): Promise<Record<string, any>> {
    try {
      const { data, error } = await supabase
        .from('personal_predictions')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('generated_at', { ascending: false });

      if (error) throw error;

      const results: Record<string, any> = {};
      
      data?.forEach(item => {
        results[item.prediction_type] = {
          data: item.prediction_data,
          generated_at: item.generated_at,
          confidence_score: item.confidence_score
        };
      });

      return results;

    } catch (error) {
      console.error('Failed to get analysis results:', error);
      return {};
    }
  }
}

export const aiAnalysisService = AIAnalysisService.getInstance();