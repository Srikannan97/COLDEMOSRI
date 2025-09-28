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
  userEmail?: string;
  userName?: string;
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
      // Fetch user's spiritual profile for personalized responses
      const spiritualProfile = await this.getUserSpiritualProfile(userContext.userId);
      userContext.spiritualProfile = spiritualProfile;

      // Initialize conversation if first message
      if (!userContext.conversationHistory?.length) {
        await this.conversationManager.initializeConversation(userContext.userId);
      }

      // Analyze user intent and extract entities
      const intent = await this.analyzeIntent(message, userContext);
      const entities = await this.extractEntities(message);

      // Generate contextual response based on intent
      const response = await this.generatePersonalizedResponse(intent, entities, userContext);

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

  private async generatePersonalizedResponse(
    intent: string,
    entities: any,
    context: UserContext
  ): Promise<AcharyaResponse> {
    const userName = context.userName || 'dear soul';

    switch (intent) {
      case 'greeting':
        return this.generatePersonalizedGreetingResponse(context);

      case 'palmistry_query':
        return await this.generatePersonalizedPalmistryResponse(entities, context);

      case 'astrology_query':
        return await this.generatePersonalizedAstrologyResponse(entities, context);

      case 'numerology_query':
        return await this.generatePersonalizedNumerologyResponse(entities, context);

      case 'handwriting_query':
        return await this.generatePersonalizedHandwritingResponse(entities, context);

      case 'matchmaking_query':
        return await this.generatePersonalizedMatchmakingResponse(entities, context);

      case 'pair_code_query':
        return await this.generatePersonalizedPairCodeResponse(entities, context);

      case 'remedy_request':
        return await this.generatePersonalizedRemedyResponse(entities, context);

      case 'mantra_request':
        return await this.generatePersonalizedMantraResponse(entities, context);

      case 'help_request':
        return this.generatePersonalizedHelpResponse(context);

      case 'gratitude':
        return this.generateGratitudeResponse(context);

      default:
        return this.generatePersonalizedGeneralResponse(entities, context);
    }
  }

  private generatePersonalizedGreetingResponse(context: UserContext): AcharyaResponse {
    const userName = context.userName || 'dear soul';
    const profile = context.spiritualProfile;

    let personalizedGreeting = `🙏 Namaste ${userName}! I am Acharya Ravikishan Sharma, your personal spiritual guide.`;

    if (profile) {
      if (profile.palmistry_completed) {
        personalizedGreeting += ` I've reviewed your palmistry analysis and I can see interesting patterns in your life path.`;
      }
      if (profile.astrology_completed) {
        personalizedGreeting += ` Your astrological chart reveals unique cosmic influences.`;
      }
      if (profile.numerology_completed) {
        personalizedGreeting += ` The numbers in your life carry special significance.`;
      }
    }

    personalizedGreeting += ` I sense there's something important you'd like to discuss. What's on your heart today?`;

    const suggestions = [];
    if (profile?.palmistry_completed) {
      suggestions.push("What does my palm reveal about my future?");
    } else {
      suggestions.push("Explain my palmistry analysis");
    }

    if (profile?.astrology_completed) {
      suggestions.push("Interpret my astrological influences");
    } else {
      suggestions.push("Help me understand astrology");
    }

    suggestions.push("Check my compatibility with someone", "Suggest personalized remedies");

    return {
      message: personalizedGreeting,
      intent: 'greeting',
      confidence: 1.0,
      suggestions,
      blessings: `May the divine light guide your path, ${userName} 🌟`,
      followUp: "I've been studying your spiritual profile. What aspect would you like to explore?"
    };
  }

  private async generatePersonalizedPalmistryResponse(entities: any, context: UserContext): Promise<AcharyaResponse> {
    const userName = context.userName || 'dear soul';
    const profile = context.spiritualProfile;

    if (profile?.palmistry_analysis) {
      return {
        message: `${userName}, I've carefully studied your palm lines and can see fascinating insights about your personality and destiny. Your life line suggests ${this.interpretLifeLine(profile.palmistry_analysis)}. Your heart line reveals ${this.interpretHeartLine(profile.palmistry_analysis)}.

Based on what I see, there are some specific questions I'd like to ask you: Are you currently facing any relationship challenges? Have you noticed any patterns in your career that align with what your palms suggest? I'm sensing there might be timing that's significant for you right now.`,
        intent: 'palmistry_query',
        confidence: 0.9,
        suggestions: [
          "What does my life line predict?",
          "Tell me about my love life from palmistry",
          "What career path suits my palm reading?",
          "Suggest remedies based on my palm"
        ],
        actions: [
          { type: 'view_analysis', label: 'View Full Palmistry Analysis', data: profile.palmistry_analysis }
        ],
        blessings: "Your hands hold the map of your destiny 🤲"
      };
    } else {
      return {
        message: `${userName}, I'd love to read your palm, but I notice you haven't completed your palmistry analysis yet. Once you capture your palm images, I can provide detailed insights about your personality, career prospects, relationships, and life path.

The lines on your palms are like a sacred script written by the cosmos - they reveal your strengths, challenges, and divine purpose.`,
        intent: 'palmistry_query',
        confidence: 0.8,
        suggestions: [
          "How do I start palmistry analysis?",
          "What will palmistry tell me?",
          "Guide me to palm capture",
          "Explain palmistry benefits"
        ],
        actions: [
          { type: 'view_analysis', label: 'Start Palmistry Analysis', data: { redirect: '/spiritual/palmistry' } }
        ],
        followUp: "Shall I guide you to complete your palm reading first?"
      };
    }
  }

  private async generatePersonalizedAstrologyResponse(entities: any, context: UserContext): Promise<AcharyaResponse> {
    const userName = context.userName || 'dear soul';
    const profile = context.spiritualProfile;

    if (profile?.astrology_analysis) {
      return {
        message: `${userName}, your astrological chart is quite revealing! Based on your birth details, I can see that ${this.interpretAstrologyChart(profile.astrology_analysis)}.

I'm particularly noticing some interesting planetary combinations in your chart. Let me ask you something specific - have you been feeling drawn to make any major life changes lately? There's something about timing that's coming through strongly in your chart. Are you at a crossroads in any area of your life right now?`,
        intent: 'astrology_query',
        confidence: 0.9,
        suggestions: [
          "What do my planets say about love?",
          "When is my favorable time for marriage?",
          "Career guidance from my horoscope",
          "Remedies for planetary doshas"
        ],
        remedies: this.generateAstrologyRemedies(profile.astrology_analysis),
        blessings: "The stars have aligned to guide your path ⭐"
      };
    } else {
      return {
        message: `${userName}, to provide accurate astrological guidance, I need your birth details - date, time, and place. Vedic astrology can reveal your personality traits, favorable periods, doshas, and remedies for a harmonious life.

Your birth chart is like a cosmic fingerprint that shows your karmic patterns and life purpose.`,
        intent: 'astrology_query',
        confidence: 0.7,
        suggestions: [
          "How do I provide birth details?",
          "What will astrology analysis show?",
          "Guide me to astrology section",
          "Explain Vedic astrology benefits"
        ],
        followUp: "Would you like to complete your astrological profile first?"
      };
    }
  }

  private async generatePersonalizedRemedyResponse(entities: any, context: UserContext): Promise<AcharyaResponse> {
    const userName = context.userName || 'dear soul';
    const profile = context.spiritualProfile;

    let remedies = [];
    let personalizedMessage = `${userName}, based on your spiritual profile, I can suggest specific remedies for your well-being:`;

    if (profile?.palmistry_analysis) {
      remedies.push({
        type: 'mantra',
        description: 'Palmistry-based mantra for strengthening weak lines',
        instructions: 'Chant "Om Gam Ganapataye Namaha" 108 times daily'
      });
    }

    if (profile?.astrology_analysis) {
      remedies.push({
        type: 'gemstone',
        description: 'Gemstone recommendation based on your birth chart',
        instructions: 'Wear a blue sapphire on Saturday in silver ring'
      });
    }

    if (remedies.length === 0) {
      personalizedMessage = `${userName}, I'd love to suggest personalized remedies, but I need to understand your spiritual profile better. Once you complete your analyses, I can provide specific mantras, gemstones, and rituals tailored to your cosmic blueprint.`;
    }

    return {
      message: personalizedMessage,
      intent: 'remedy_request',
      confidence: 0.8,
      remedies: remedies.length > 0 ? remedies : undefined,
      suggestions: [
        "Mantras for peace and prosperity",
        "Gemstones for my birth chart",
        "Rituals for removing obstacles",
        "Daily spiritual practices"
      ],
      blessings: "May these remedies bring divine blessings to your life 🙏"
    };
  }

  private generatePersonalizedGeneralResponse(entities: any, context: UserContext): AcharyaResponse {
    const userName = context.userName || 'dear soul';
    const profile = context.spiritualProfile;

    let completionCount = 0;
    let analyses = [];

    if (profile?.palmistry_completed) { completionCount++; analyses.push('palmistry'); }
    if (profile?.astrology_completed) { completionCount++; analyses.push('astrology'); }
    if (profile?.numerology_completed) { completionCount++; analyses.push('numerology'); }

    let message = `🙏 ${userName}, I understand you're seeking spiritual guidance. `;

    if (completionCount > 0) {
      message += `I've been studying your ${analyses.join(' and ')} analysis, and I can see you're on a meaningful spiritual journey. `;

      // Add personalized insight based on multiple analyses
      const insight = this.getPersonalizedInsight(context);
      if (insight) {
        message += `${insight}\n\n`;
      }

      // Add specific questions based on their profile
      const specificQuestions = this.askSpecificQuestionsBasedOnProfile(context);
      if (specificQuestions.length > 0) {
        const randomQuestion = specificQuestions[Math.floor(Math.random() * specificQuestions.length)];
        message += `${randomQuestion}\n\n`;
      }
    } else {
      message += `I'd love to provide personalized guidance, but I haven't seen your spiritual analyses yet. `;
    }

    message += `As your Acharya, I'm here to help you understand your divine purpose and navigate life's challenges with ancient wisdom.

I can sense there's something specific that brought you to seek guidance today, ${userName}. Don't worry about finding the perfect words - just speak from your heart. What situation or decision is making you feel uncertain right now? Is it perhaps related to a relationship, a career choice, or a deeper spiritual calling you're feeling?`;

    return {
      message,
      intent: 'general_spiritual_query',
      confidence: 0.8,
      suggestions: completionCount > 0 ? [
        "Explain my spiritual strengths",
        "Guide me in current life decisions",
        "What should I focus on now?",
        "Suggest daily spiritual practices"
      ] : [
        "Help me start my spiritual analysis",
        "What analyses should I complete?",
        "Guide me to spiritual insights",
        "Explain HeartConnect's spiritual tools"
      ],
      blessings: `Divine grace surrounds you, ${userName} 🌟`,
      followUp: "I'm sensing you didn't come here by accident today. What's the real question your soul is asking?"
    };
  }

  // Enhanced helper methods for human-like interpretation and specific questioning
  private interpretLifeLine(palmistryData: any): string {
    // This would analyze actual palmistry data - enhanced to ask specific questions
    return "strong vitality and a long, fulfilling life ahead. But I'm curious - have you been feeling unusually tired lately, or perhaps more energetic than usual? Your life line suggests some significant energy shifts";
  }

  private askSpecificQuestionsBasedOnProfile(context: UserContext): string[] {
    const questions = [];
    const profile = context.spiritualProfile;

    if (profile?.palmistry_completed) {
      questions.push("I notice something interesting in your palm pattern - have you experienced any major relationship changes in the past 6 months?");
      questions.push("Your career line suggests you might be at a decision point - are you considering any job changes or new ventures?");
    }

    if (profile?.astrology_completed) {
      questions.push("Based on your planetary positions, I sense you might be going through an internal transformation - can you feel this shift happening?");
      questions.push("Your chart shows strong intuitive abilities - have you been having any unusual dreams or gut feelings lately?");
    }

    if (profile?.numerology_completed) {
      questions.push("Your life path number suggests you're approaching a significant cycle - have you been feeling called to make any major life changes?");
      questions.push("The numbers indicate you might be meeting someone important soon - have you had any meaningful encounters recently?");
    }

    return questions;
  }

  private getPersonalizedInsight(context: UserContext): string {
    const profile = context.spiritualProfile;
    const insights = [];

    if (profile?.palmistry_completed && profile?.astrology_completed) {
      insights.push("What's fascinating is how your palm lines align perfectly with your planetary positions - this is quite rare and suggests you're exactly where you need to be spiritually.");
    }

    if (profile?.numerology_completed && profile?.palmistry_completed) {
      insights.push("The synchronicity between your numbers and palm patterns tells me you're being guided by something greater - have you been feeling this divine presence?");
    }

    return insights.length > 0 ? insights[Math.floor(Math.random() * insights.length)] : "";
  }

  private interpretHeartLine(palmistryData: any): string {
    // This would analyze actual palmistry data
    return "deep emotional capacity and the potential for lasting relationships";
  }

  private interpretAstrologyChart(astrologyData: any): string {
    // This would analyze actual astrology data
    return "Jupiter is well-placed in your chart, bringing wisdom and good fortune";
  }

  private generateAstrologyRemedies(astrologyData: any): Remedy[] {
    // This would generate remedies based on actual chart analysis
    return [
      {
        type: 'mantra',
        description: 'Remedy for planetary alignment',
        instructions: 'Chant Gayatri Mantra at sunrise',
        duration: '40 days'
      }
    ];
  }

  // Additional personalized response methods
  private async generatePersonalizedNumerologyResponse(entities: any, context: UserContext): Promise<AcharyaResponse> {
    const userName = context.userName || 'dear soul';
    const profile = context.spiritualProfile;

    if (profile?.numerology_analysis) {
      return {
        message: `${userName}, your numbers reveal profound insights! Your life path number suggests ${this.interpretNumerology(profile.numerology_analysis)}. This explains many aspects of your personality and life journey.

The vibrations of your name and birth date create a unique energy pattern that influences your relationships, career, and spiritual growth.`,
        intent: 'numerology_query',
        confidence: 0.9,
        suggestions: [
          "What does my life path number mean?",
          "Best career based on my numbers?",
          "Lucky numbers for relationships?",
          "Numerology remedies for success"
        ],
        blessings: "May the power of sacred numbers guide your path 🔢"
      };
    } else {
      return {
        message: `${userName}, numerology can reveal the hidden patterns in your life through the power of numbers. Your birth date and name carry specific vibrations that influence your destiny.

You know, even before seeing your full numerology chart, I'm curious about something - do you often find yourself drawn to certain numbers? Have you noticed any number patterns appearing frequently in your life lately? These could be the universe trying to communicate with you.`,
        intent: 'numerology_query',
        confidence: 0.7,
        suggestions: [
          "How do I start numerology analysis?",
          "What will numerology reveal?",
          "Guide me to numerology section",
          "Explain number meanings"
        ],
        followUp: "Would you like to explore your personal numbers?"
      };
    }
  }

  private async generatePersonalizedHandwritingResponse(entities: any, context: UserContext): Promise<AcharyaResponse> {
    const userName = context.userName || 'dear soul';
    const profile = context.spiritualProfile;

    if (profile?.handwriting_analysis) {
      return {
        message: `${userName}, your handwriting is like a window to your soul! The way you form letters reveals ${this.interpretHandwriting(profile.handwriting_analysis)}.

Your signature patterns and writing style show personality traits that can help in career choices and relationship compatibility.`,
        intent: 'handwriting_query',
        confidence: 0.9,
        suggestions: [
          "What does my handwriting reveal?",
          "Personality traits from my writing?",
          "Career guidance from handwriting?",
          "Improve my signature"
        ],
        blessings: "Your written words carry the energy of your spirit ✍️"
      };
    } else {
      return {
        message: `${userName}, handwriting analysis is a fascinating science that reveals personality traits, emotional patterns, and even health indicators through the way you write.

Your pen strokes, letter formations, and signature can tell me about your confidence, creativity, attention to detail, and relationship patterns.`,
        intent: 'handwriting_query',
        confidence: 0.7,
        suggestions: [
          "How do I submit handwriting sample?",
          "What will handwriting analysis show?",
          "Guide me to handwriting section",
          "Benefits of graphology"
        ],
        followUp: "Shall I guide you to complete your handwriting analysis?"
      };
    }
  }

  private async generatePersonalizedMatchmakingResponse(entities: any, context: UserContext): Promise<AcharyaResponse> {
    const userName = context.userName || 'dear soul';
    const profile = context.spiritualProfile;

    return {
      message: `${userName}, finding a compatible life partner is one of life's most important decisions. Based on ${profile ? 'your spiritual profile' : 'Vedic principles'}, I can guide you toward harmonious relationships.

${profile ? 'Your completed analyses show specific compatibility patterns that can help in finding the right match.' : 'Once you complete your spiritual analyses, I can provide much more personalized matchmaking guidance.'}

You know, the fact that you're asking about relationships tells me something significant. Are you perhaps at a point where you're questioning whether someone special is meant to be in your life? Or maybe you're wondering if the timing is right for commitment? The universe often sends us subtle signs about love - have you been noticing any lately?`,
      intent: 'matchmaking_query',
      confidence: 0.8,
      suggestions: [
        "Check compatibility with someone",
        "Best time for marriage in my chart?",
        "What partner qualities suit me?",
        "Guide me to find my pair code match"
      ],
      actions: [
        { type: 'check_compatibility', label: 'Check Partner Compatibility', data: {} }
      ],
      blessings: "May you find a soul connection blessed by the divine 💕"
    };
  }

  private async generatePersonalizedPairCodeResponse(entities: any, context: UserContext): Promise<AcharyaResponse> {
    const userName = context.userName || 'dear soul';

    return {
      message: `${userName}, our anonymous pair code system is designed to help you connect with potential matches while maintaining privacy. You can share your unique pair code with someone you're interested in, and if they're also on HeartConnect, you can check compatibility anonymously.

What I find interesting is that you're asking about this particular feature. Are you perhaps thinking of someone specific whose compatibility you'd like to check? Sometimes when we ask about anonymous matching, it's because our heart is already curious about someone. Trust your intuition - it's often wiser than we realize.`,
      intent: 'pair_code_query',
      confidence: 0.9,
      suggestions: [
        "How do I get my pair code?",
        "Check compatibility with a pair code",
        "Share my pair code safely",
        "Understand pair code results"
      ],
      actions: [
        { type: 'check_compatibility', label: 'Enter Pair Code', data: { type: 'pair_code' } }
      ],
      followUp: "Do you have someone's pair code to check compatibility with?"
    };
  }

  private async generatePersonalizedMantraResponse(entities: any, context: UserContext): Promise<AcharyaResponse> {
    const userName = context.userName || 'dear soul';
    const profile = context.spiritualProfile;

    let mantraMessage = `${userName}, mantras are powerful vibrations that can transform your life energy. `;

    if (profile) {
      if (profile.astrology_analysis) {
        mantraMessage += `Based on your astrological chart, I can see specific planetary influences that would benefit from targeted mantras. `;
      }
      if (profile.numerology_analysis) {
        mantraMessage += `Your life path number also suggests certain sound vibrations will resonate strongly with your energy. `;
      }
    }

    mantraMessage += `Tell me, ${userName} - what specific area of your life feels like it needs divine intervention right now? Is it peace of mind, abundance, relationships, or perhaps protection from negative energies?`;

    return {
      message: mantraMessage,
      intent: 'mantra_request',
      confidence: 0.8,
      suggestions: [
        "Mantra for peace and calmness",
        "Mantra for attracting love",
        "Mantra for career success",
        "Mantra for spiritual growth"
      ],
      remedies: [
        {
          type: 'mantra',
          description: 'Universal peace mantra',
          instructions: 'Om Shanti Shanti Shanti - Chant 21 times morning and evening',
          duration: '21 days'
        }
      ],
      blessings: "May the divine vibrations uplift your soul ॐ"
    };
  }

  private generatePersonalizedHelpResponse(context: UserContext): AcharyaResponse {
    const userName = context.userName || 'dear soul';
    const profile = context.spiritualProfile;

    let completionStatus = '';
    if (profile) {
      const completed = [];
      if (profile.palmistry_completed) completed.push('palmistry');
      if (profile.astrology_completed) completed.push('astrology');
      if (profile.numerology_completed) completed.push('numerology');

      if (completed.length > 0) {
        completionStatus = `\n\n📊 **Your Current Progress:**\n✅ Completed: ${completed.join(', ')}\n`;
      }
    }

    return {
      message: `🙏 ${userName}, I am your personal spiritual guide, and I'm here to serve you with ancient Vedic wisdom. Here's how I can help:

📋 **Spiritual Analysis Interpretation:**
• Explain your palmistry readings in detail
• Interpret your astrological chart and planetary influences
• Decode your numerology patterns and life path
• Analyze your handwriting for personality insights

💑 **Personalized Matchmaking Guidance:**
• Compatibility analysis based on your spiritual profile
• Partner selection guidance using Vedic principles
• Anonymous pair code matching system
• Auspicious timing for relationships (Muhurat)

🔮 **Customized Spiritual Guidance:**
• Remedies tailored to your specific chart and palm readings
• Mantras that resonate with your spiritual vibration
• Gemstone recommendations based on your birth chart
• Daily practices for your spiritual growth${completionStatus}

I speak to you not as a machine, but as a compassionate guide who has studied your unique spiritual blueprint. Every response is based on your personal journey.`,
      intent: 'help_request',
      confidence: 1.0,
      suggestions: profile ? [
        "Explain my spiritual strengths",
        "What specific remedies do I need?",
        "Guide me in my current situation",
        "What should be my next spiritual step?"
      ] : [
        "Help me complete my spiritual profile",
        "What analyses should I start with?",
        "Guide me through the spiritual sections",
        "How does personalized guidance work?"
      ],
      blessings: `I am blessed to be your guide, ${userName} 🙏`,
      followUp: "What aspect of your spiritual journey needs my immediate attention?"
    };
  }

  // Additional helper methods
  private interpretNumerology(numerologyData: any): string {
    return "you are a natural leader with strong intuitive abilities";
  }

  private interpretHandwriting(handwritingData: any): string {
    return "a creative and detail-oriented personality with strong emotional intelligence";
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
