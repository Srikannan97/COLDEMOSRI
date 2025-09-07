// Acharya Ravikishan Sharma - AI Spiritual Advisor Chatbot Engine
// HeartConnect Phase 6: Intelligent Spiritual Guidance System

import { supabase } from '../database';
import { SpiritualKnowledgeBase } from './SpiritualKnowledgeBase';
import { ConversationManager } from './ConversationManager';
import { AnalysisInterpreter } from './AnalysisInterpreter';
import { MatchmakingAdvisor } from './MatchmakingAdvisor';
import { CulturalContextManager } from './CulturalContextManager';

export interface AcharyaResponse {
  message: string;
  intent: string;
  confidence: number;
  suggestions?: string[];
  actions?: ChatbotAction[];
  remedies?: Remedy[];
  blessings?: string;
  followUp?: string;
}

export interface ChatbotAction {
  type: 'view_analysis' | 'check_compatibility' | 'get_remedy' | 'book_consultation';
  label: string;
  data?: any;
}

export interface Remedy {
  type: 'mantra' | 'gemstone' | 'ritual' | 'charity' | 'timing';
  description: string;
  instructions: string;
  duration?: string;
  materials?: string[];
}

export interface UserContext {
  userId: string;
  currentPage?: string;
  recentAnalysis?: any;
  spiritualProfile?: any;
  conversationHistory?: Message[];
  preferences?: UserPreferences;
}

interface UserPreferences {
  language: 'en' | 'hi' | 'mixed';
  formality: 'formal' | 'casual';
  detailLevel: 'brief' | 'detailed';
  includeRemedies: boolean;
  includeSanskrit: boolean;
}

interface Message {
  id: string;
  userId: string;
  message: string;
  response: string;
  intent: string;
  timestamp: Date;
  context?: any;
}

export class AcharyaChatbotEngine {
  private knowledgeBase: SpiritualKnowledgeBase;
  private conversationManager: ConversationManager;
  private analysisInterpreter: AnalysisInterpreter;
  private matchmakingAdvisor: MatchmakingAdvisor;
  private culturalManager: CulturalContextManager;

  constructor() {
    this.knowledgeBase = new SpiritualKnowledgeBase();
    this.conversationManager = new ConversationManager();
    this.analysisInterpreter = new AnalysisInterpreter();
    this.matchmakingAdvisor = new MatchmakingAdvisor();
    this.culturalManager = new CulturalContextManager();
  }

  async processUserMessage(
    message: string, 
    userContext: UserContext
  ): Promise<AcharyaResponse> {
    try {
      // Initialize conversation if first message
      if (!userContext.conversationHistory?.length) {
        await this.conversationManager.initializeConversation(userContext.userId);
      }

      // Analyze user intent and extract entities
      const intent = await this.analyzeIntent(message, userContext);
      const entities = await this.extractEntities(message);

      // Generate contextual response based on intent
      const response = await this.generateResponse(intent, entities, userContext);

      // Store conversation for learning
      await this.storeConversation(userContext.userId, message, response);

      return response;

    } catch (error) {
      console.error('Error processing user message:', error);
      return this.generateErrorResponse();
    }
  }

  private async analyzeIntent(message: string, context: UserContext): Promise<string> {
    const lowerMessage = message.toLowerCase();
    
    // Spiritual analysis intents
    if (lowerMessage.includes('palmistry') || lowerMessage.includes('palm') || lowerMessage.includes('hand')) {
      return 'palmistry_query';
    }
    if (lowerMessage.includes('astrology') || lowerMessage.includes('horoscope') || lowerMessage.includes('kundli')) {
      return 'astrology_query';
    }
    if (lowerMessage.includes('numerology') || lowerMessage.includes('number') || lowerMessage.includes('life path')) {
      return 'numerology_query';
    }
    if (lowerMessage.includes('handwriting') || lowerMessage.includes('signature')) {
      return 'handwriting_query';
    }

    // Matchmaking intents
    if (lowerMessage.includes('compatibility') || lowerMessage.includes('match') || lowerMessage.includes('partner')) {
      return 'matchmaking_query';
    }
    if (lowerMessage.includes('pair code') || lowerMessage.includes('anonymous')) {
      return 'pair_code_query';
    }

    // Remedy intents
    if (lowerMessage.includes('remedy') || lowerMessage.includes('solution') || lowerMessage.includes('improve')) {
      return 'remedy_request';
    }
    if (lowerMessage.includes('mantra') || lowerMessage.includes('prayer') || lowerMessage.includes('chant')) {
      return 'mantra_request';
    }

    // Greeting and general intents
    if (lowerMessage.includes('namaste') || lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return 'greeting';
    }
    if (lowerMessage.includes('thank') || lowerMessage.includes('gratitude')) {
      return 'gratitude';
    }
    if (lowerMessage.includes('help') || lowerMessage.includes('guide') || message === '?') {
      return 'help_request';
    }

    // Default intent
    return 'general_spiritual_query';
  }

  private async extractEntities(message: string): Promise<any> {
    const entities = {
      numbers: message.match(/\d+/g) || [],
      dates: this.extractDates(message),
      names: this.extractNames(message),
      astrological_signs: this.extractAstrologicalSigns(message),
      spiritual_terms: this.extractSpiritualTerms(message)
    };

    return entities;
  }

  private extractDates(message: string): string[] {
    // Simple date extraction - could be enhanced with NLP library
    const datePatterns = [
      /\d{1,2}\/\d{1,2}\/\d{4}/g,
      /\d{1,2}-\d{1,2}-\d{4}/g,
      /(january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2},?\s+\d{4}/gi
    ];
    
    const dates: string[] = [];
    datePatterns.forEach(pattern => {
      const matches = message.match(pattern);
      if (matches) dates.push(...matches);
    });
    
    return dates;
  }

  private extractNames(message: string): string[] {
    // Extract capitalized words that might be names
    const namePattern = /[A-Z][a-z]+/g;
    return message.match(namePattern) || [];
  }

  private extractAstrologicalSigns(message: string): string[] {
    const signs = [
      'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
      'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'
    ];
    
    const lowerMessage = message.toLowerCase();
    return signs.filter(sign => lowerMessage.includes(sign));
  }

  private extractSpiritualTerms(message: string): string[] {
    const spiritualTerms = [
      'chakra', 'karma', 'dharma', 'mantra', 'yantra', 'tantra',
      'mudra', 'puja', 'havan', 'daan', 'vrrat', 'upvash',
      'rahu', 'ketu', 'shani', 'mangal', 'guru', 'shukra',
      'sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'
    ];
    
    const lowerMessage = message.toLowerCase();
    return spiritualTerms.filter(term => lowerMessage.includes(term));
  }

  private async generateResponse(
    intent: string, 
    entities: any, 
    context: UserContext
  ): Promise<AcharyaResponse> {
    const greeting = this.culturalManager.getGreeting(context.preferences?.language || 'en');
    
    switch (intent) {
      case 'greeting':
        return this.generateGreetingResponse(context);
      
      case 'palmistry_query':
        return await this.analysisInterpreter.interpretPalmistryQuery(entities, context);
      
      case 'astrology_query':
        return await this.analysisInterpreter.interpretAstrologyQuery(entities, context);
      
      case 'numerology_query':
        return await this.analysisInterpreter.interpretNumerologyQuery(entities, context);
      
      case 'handwriting_query':
        return await this.analysisInterpreter.interpretHandwritingQuery(entities, context);
      
      case 'matchmaking_query':
        return await this.matchmakingAdvisor.provideMatchmakingGuidance(entities, context);
      
      case 'pair_code_query':
        return await this.matchmakingAdvisor.analyzePairCodeCompatibility(entities, context);
      
      case 'remedy_request':
        return await this.knowledgeBase.suggestRemedies(entities, context);
      
      case 'mantra_request':
        return await this.knowledgeBase.suggestMantras(entities, context);
      
      case 'help_request':
        return this.generateHelpResponse(context);
      
      case 'gratitude':
        return this.generateGratitudeResponse(context);
      
      default:
        return this.generateGeneralSpiritualResponse(entities, context);
    }
  }

  private generateGreetingResponse(context: UserContext): AcharyaResponse {
    const greetings = [
      "🙏 Namaste! I am Acharya Ravikishan Sharma, your spiritual guide. How may I assist you on your spiritual journey today?",
      "🕉️ Om Shanti! Welcome, dear seeker. I am here to provide guidance on your path of spiritual growth and relationships.",
      "🙏 Blessed be your day! I am Acharya Ravikishan Sharma. Please share what weighs on your heart, and I shall guide you with ancient wisdom."
    ];

    const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];

    return {
      message: randomGreeting,
      intent: 'greeting',
      confidence: 1.0,
      suggestions: [
        "Explain my palmistry analysis",
        "Check my compatibility with someone",
        "Suggest remedies for my concerns",
        "Help me understand my astrology chart"
      ],
      blessings: "May the divine light guide your path 🌟",
      followUp: "What aspect of your spiritual journey would you like to explore today?"
    };
  }

  private generateHelpResponse(context: UserContext): AcharyaResponse {
    return {
      message: `🙏 I am here to guide you with ancient Vedic wisdom. I can help you with:

📋 **Spiritual Analysis Interpretation:**
• Palmistry readings and hand analysis
• Astrological chart explanations
• Numerology insights and life path guidance
• Handwriting analysis for personality traits

💑 **Matchmaking and Compatibility:**
• Relationship compatibility analysis
• Partner selection guidance
• Pair code compatibility checks
• Timing for relationships (Muhurat)

🔮 **Spiritual Guidance:**
• Personalized remedies and solutions
• Mantras and spiritual practices
• Gemstone recommendations
• Auspicious timing suggestions

Ask me anything about your spiritual journey, relationships, or seek guidance on life decisions. I'm here to serve with compassion and wisdom.`,
      intent: 'help_request',
      confidence: 1.0,
      suggestions: [
        "What does my palm say about my future?",
        "When is a good time to start a relationship?",
        "Suggest a mantra for peace and happiness",
        "How compatible am I with my partner?"
      ],
      followUp: "What would you like to explore first?"
    };
  }

  private generateGratitudeResponse(context: UserContext): AcharyaResponse {
    const responses = [
      "🙏 Your gratitude fills my heart with joy. It is my dharma to serve and guide. May you always walk in light and wisdom.",
      "🕉️ Om Shanti! Serving you is my privilege. Remember, gratitude itself is a powerful spiritual practice.",
      "🌟 Your thankfulness is a blessing to me. May the divine continue to shower you with grace and guidance."
    ];

    return {
      message: responses[Math.floor(Math.random() * responses.length)],
      intent: 'gratitude',
      confidence: 1.0,
      blessings: "सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः (May all beings be happy and healthy) 🙏",
      followUp: "Is there anything else I can help you with on your spiritual journey?"
    };
  }

  private generateGeneralSpiritualResponse(entities: any, context: UserContext): AcharyaResponse {
    return {
      message: `🙏 I sense you seek spiritual guidance, dear soul. While I may not have fully understood your specific concern, I am here to help with:

• **Personal Analysis:** Understanding your spiritual profile through ancient sciences
• **Relationship Guidance:** Finding compatibility and harmony in relationships  
• **Life Direction:** Using Vedic wisdom to navigate life's challenges
• **Spiritual Practices:** Mantras, remedies, and rituals for wellbeing

Please feel free to ask more specifically about palmistry, astrology, numerology, compatibility, or any spiritual concern you have.`,
      intent: 'general_spiritual_query',
      confidence: 0.7,
      suggestions: [
        "Tell me about my spiritual strengths",
        "What should I focus on for personal growth?",
        "Guide me in making an important decision",
        "Suggest daily spiritual practices"
      ],
      followUp: "How can I provide more specific guidance for your spiritual journey?"
    };
  }

  private generateErrorResponse(): AcharyaResponse {
    return {
      message: "🙏 I apologize, but I encountered a difficulty in understanding your query. As your spiritual guide, I want to provide you with the most accurate guidance. Could you please rephrase your question or ask about a specific spiritual topic?",
      intent: 'error',
      confidence: 0.0,
      suggestions: [
        "Ask about palmistry analysis",
        "Check relationship compatibility", 
        "Request spiritual remedies",
        "Get help with astrology"
      ],
      followUp: "I'm here to help - please try asking in a different way."
    };
  }

  private async storeConversation(
    userId: string, 
    userMessage: string, 
    botResponse: AcharyaResponse
  ): Promise<void> {
    try {
      await supabase
        .from('acharya_conversations')
        .insert({
          user_id: userId,
          user_message: userMessage,
          bot_response: JSON.stringify(botResponse),
          intent: botResponse.intent,
          confidence: botResponse.confidence,
          created_at: new Date().toISOString()
        });
    } catch (error) {
      console.error('Error storing conversation:', error);
    }
  }

  // Public methods for external integration
  async getUserSpiritualProfile(userId: string): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('individual_spiritual_insights')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching spiritual profile:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in getUserSpiritualProfile:', error);
      return null;
    }
  }

  async getConversationHistory(userId: string, limit = 10): Promise<Message[]> {
    try {
      const { data, error } = await supabase
        .from('acharya_conversations')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching conversation history:', error);
        return [];
      }

      return data.map(row => ({
        id: row.id,
        userId: row.user_id,
        message: row.user_message,
        response: JSON.parse(row.bot_response).message,
        intent: row.intent,
        timestamp: new Date(row.created_at),
        context: JSON.parse(row.bot_response)
      }));
    } catch (error) {
      console.error('Error in getConversationHistory:', error);
      return [];
    }
  }
}

export const acharyaChatbotEngine = new AcharyaChatbotEngine();
