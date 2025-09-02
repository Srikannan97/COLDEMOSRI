// OpenAI Service for HeartConnect
// This service handles AI-powered analysis requests

interface OpenAIRequest {
  message: string;
  context?: string;
  temperature?: number;
  maxTokens?: number;
}

interface OpenAIResponse {
  response: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  model?: string;
}

class OpenAIService {
  private apiKey: string | undefined;
  private baseUrl: string = 'https://api.openai.com/v1';
  
  constructor() {
    this.apiKey = this.getApiKey();
  }

  private getApiKey(): string | undefined {
    // Check multiple sources for API key
    if (typeof globalThis !== 'undefined' && globalThis.importMeta?.env) {
      return globalThis.importMeta.env.VITE_OPENAI_API_KEY;
    }
    
    if (typeof process !== 'undefined' && process.env) {
      return process.env.VITE_OPENAI_API_KEY || process.env.OPENAI_API_KEY;
    }
    
    try {
      return import.meta.env.VITE_OPENAI_API_KEY;
    } catch {
      return undefined;
    }
  }

  async generateResponse(request: OpenAIRequest): Promise<OpenAIResponse> {
    if (!this.apiKey) {
      // For development/demo purposes, return a mock response
      console.warn('OpenAI API key not found. Using mock response for development.');
      return this.getMockResponse(request);
    }

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4-turbo-preview',
          messages: [
            {
              role: 'system',
              content: this.getSystemPrompt(request.context || 'general')
            },
            {
              role: 'user',
              content: request.message
            }
          ],
          temperature: request.temperature || 0.7,
          max_tokens: request.maxTokens || 4000
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        response: data.choices[0]?.message?.content || 'No response generated',
        usage: data.usage,
        model: data.model
      };
    } catch (error) {
      console.error('OpenAI API request failed:', error);
      
      // Fallback to mock response in case of API failure
      console.warn('Falling back to mock response due to API error.');
      return this.getMockResponse(request);
    }
  }

  private getMockResponse(request: OpenAIRequest): OpenAIResponse {
    // Generate a comprehensive mock astrological analysis for development
    if (request.context === 'astrological_analysis') {
      const mockAnalysis = {
        "birthChart": {
          "sunSign": "Leo",
          "moonSign": "Cancer",
          "risingSign": "Virgo",
          "planets": [
            {
              "planet": "Sun",
              "sign": "Leo",
              "house": 12,
              "degree": 15.5,
              "interpretation": "Your Sun in Leo in the 12th house suggests a strong creative spirit that finds expression through service to others and spiritual pursuits."
            },
            {
              "planet": "Moon",
              "sign": "Cancer",
              "house": 11,
              "degree": 8.2,
              "interpretation": "Moon in Cancer in the 11th house indicates deep emotional connections with friends and groups, with a natural ability to nurture community bonds."
            },
            {
              "planet": "Mercury",
              "sign": "Virgo",
              "house": 1,
              "degree": 22.1,
              "interpretation": "Mercury in Virgo in the 1st house gives you a methodical and analytical approach to communication and self-expression."
            }
          ]
        },
        "personality": {
          "coreTraits": [
            "Compassionate and nurturing",
            "Creative with strong artistic inclinations",
            "Analytical and detail-oriented",
            "Natural leader with humble approach",
            "Intuitive and emotionally intelligent",
            "Service-oriented with healing abilities"
          ],
          "strengths": [
            "Excellent ability to inspire and motivate others",
            "Strong emotional intelligence and empathy",
            "Natural healing and counseling abilities",
            "Creative problem-solving skills",
            "Ability to see the big picture while managing details",
            "Strong moral compass and integrity"
          ],
          "challenges": [
            "Tendency to be overly critical of self and others",
            "May struggle with perfectionism",
            "Can be emotionally sensitive to criticism",
            "May have difficulty setting boundaries"
          ],
          "lifeTheme": "Your life theme centers around creative expression through service to others, combining your natural leadership abilities with a deep desire to heal and nurture.",
          "soulPurpose": "To use your creative gifts and emotional intelligence to help others transform their lives, serving as a bridge between the material and spiritual worlds."
        },
        "relationships": {
          "loveStyle": "You approach love with deep emotional intensity and loyalty. You seek partners who can match your emotional depth and share your values of service and personal growth.",
          "compatibility": {
            "bestMatches": ["Sagittarius", "Aries", "Gemini", "Scorpio"],
            "challengingMatches": ["Aquarius", "Taurus"],
            "tips": [
              "Look for partners who appreciate your nurturing nature",
              "Seek someone who shares your spiritual and creative interests",
              "Find balance between giving and receiving in relationships",
              "Communicate your needs clearly rather than expecting partners to intuit them"
            ]
          },
          "marriageIndicators": [
            "Strong 7th house influences suggest marriage-minded nature",
            "Venus aspects indicate harmonious partnerships",
            "Jupiter placement favors long-term committed relationships",
            "Your nurturing nature makes you an excellent life partner"
          ],
          "familyDynamics": "You likely play the role of the emotional caretaker in family situations, with a natural ability to bring family members together and resolve conflicts."
        },
        "career": {
          "naturalTalents": [
            "Healing and therapeutic abilities",
            "Creative and artistic expression",
            "Leadership and inspiration",
            "Teaching and mentoring",
            "Analytical and research skills",
            "Community building and organization"
          ],
          "idealCareerPaths": [
            "Healthcare and healing professions",
            "Creative arts and entertainment",
            "Education and training",
            "Counseling and psychology",
            "Non-profit and humanitarian work",
            "Spiritual and metaphysical fields"
          ],
          "workStyle": "You work best in environments that allow for creative expression and meaningful service to others. You prefer collaborative settings where you can both lead and nurture.",
          "leadership": "Your leadership style is inspirational and nurturing. You lead by example and have a natural ability to bring out the best in others.",
          "financialTendencies": "You tend to prioritize meaning over money, but your natural talents can bring significant financial rewards when properly channeled."
        },
        "spirituality": {
          "spiritualPath": "Your spiritual path involves integrating creative expression with service to others. You are naturally drawn to healing modalities and transformational work.",
          "karmicLessons": [
            "Learning to balance self-care with service to others",
            "Developing healthy boundaries while maintaining compassion",
            "Integrating analytical mind with intuitive wisdom",
            "Finding confidence in your unique creative gifts"
          ],
          "pastLifeInfluences": [
            "Possible past lives as a healer or spiritual teacher",
            "Connection to ancient wisdom traditions",
            "Experience in creative or artistic pursuits",
            "Leadership roles in spiritual communities"
          ],
          "meditationStyle": "You respond well to heart-centered meditation practices, visualization techniques, and meditations that incorporate creative elements like music or art."
        },
        "timing": {
          "currentTransits": [
            {
              "planet": "Jupiter",
              "aspect": "Trine Sun",
              "house": 5,
              "significance": "Excellent time for creative projects and self-expression. Recognition and opportunities in creative fields.",
              "timeframe": "Next 6-8 months"
            },
            {
              "planet": "Saturn",
              "aspect": "Sextile Moon",
              "house": 2,
              "significance": "Building emotional security and stable foundations. Good time for financial planning and emotional maturity.",
              "timeframe": "Next 12 months"
            }
          ],
          "majorLifeCycles": [
            {
              "age": 29,
              "phase": "Saturn Return",
              "description": "Major life restructuring and commitment to authentic path. Time to establish lasting foundations.",
              "opportunities": ["Career advancement", "Serious relationship commitment", "Spiritual awakening", "Personal responsibility"]
            },
            {
              "age": 36,
              "phase": "Node Return",
              "description": "Spiritual awakening and alignment with soul purpose. Major shifts in life direction.",
              "opportunities": ["Teaching or healing work", "Spiritual leadership", "Creative breakthrough", "Karmic relationship connections"]
            }
          ]
        },
        "remedies": {
          "gemstones": [
            {
              "stone": "Ruby",
              "purpose": "Enhances confidence and leadership abilities, supports heart chakra",
              "howToWear": "Wear on ring finger of right hand, preferably in gold setting"
            },
            {
              "stone": "Moonstone",
              "purpose": "Balances emotions and enhances intuition",
              "howToWear": "Wear as pendant close to heart or on left wrist"
            }
          ],
          "mantras": [
            "Om Suryaya Namaha (for Sun energy and confidence)",
            "Om Chandraya Namaha (for Moon energy and emotional balance)",
            "So Hum (I am That - for spiritual connection)"
          ],
          "colors": {
            "lucky": ["Gold", "Orange", "White", "Silver", "Light Blue"],
            "avoid": ["Dark Red", "Black", "Dark Brown"]
          },
          "favorable": {
            "days": ["Sunday", "Monday", "Wednesday"],
            "numbers": [1, 2, 6, 15, 24],
            "directions": ["East", "Northeast", "North"]
          }
        },
        "summary": "Your astrological chart reveals a beautiful combination of Leo's creative fire, Cancer's nurturing water, and Virgo's practical earth energy. You are here to serve others through your creative gifts and emotional wisdom. Your greatest strength lies in your ability to inspire and heal others while maintaining a grounded, practical approach to life. The key to your fulfillment is finding ways to express your creativity in service to others, whether through healing, teaching, or artistic endeavors. Your emotional intelligence and natural leadership abilities make you a powerful force for positive change in the world.",
        "confidence": 85
      };

      return {
        response: JSON.stringify(mockAnalysis, null, 2),
        usage: {
          prompt_tokens: 500,
          completion_tokens: 1200,
          total_tokens: 1700
        },
        model: 'mock-gpt-4'
      };
    }

    // Default mock response for other contexts
    return {
      response: "This is a mock response for development purposes. Please configure your OpenAI API key for actual AI responses.",
      usage: {
        prompt_tokens: 10,
        completion_tokens: 20,
        total_tokens: 30
      },
      model: 'mock-gpt-3.5'
    };
  }

  private getSystemPrompt(context: string): string {
    const systemPrompts = {
      astrological_analysis: `You are a master astrologer with deep knowledge of both Vedic and Western astrology. You provide comprehensive, insightful, and practical astrological readings that help people understand themselves and their life path. Your analysis should be spiritually insightful, culturally sensitive, and focused on growth and positive transformation. Always provide specific, actionable guidance while maintaining respect for different belief systems.`,
      
      relationship_guidance: `You are a relationship counselor and astrologer specializing in compatibility analysis. You provide thoughtful, balanced insights about relationship dynamics using astrological principles. Your guidance should be constructive, non-judgmental, and focused on helping people build healthier, more fulfilling relationships.`,
      
      spiritual_guidance: `You are a spiritual counselor with expertise in various wisdom traditions. You provide gentle, wise guidance that honors different spiritual paths while offering practical insights for personal growth and transformation.`,
      
      general: `You are a helpful, knowledgeable assistant with expertise in astrology, relationships, and personal development. You provide thoughtful, balanced responses that are both informative and supportive.`
    };

    return systemPrompts[context] || systemPrompts.general;
  }
}

export const openaiService = new OpenAIService();