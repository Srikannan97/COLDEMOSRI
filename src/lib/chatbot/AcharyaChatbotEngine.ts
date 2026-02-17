// Acharya Ravikishan Sharma - AI Spiritual Advisor Chatbot Engine
// Context-aware chatbot that uses real analysis data and Claude AI

import { supabase } from '../database';
import * as database from '../database';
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
  conversationHistory?: any[];
  preferences?: UserPreferences;
}

interface UserPreferences {
  language: 'en' | 'hi' | 'mixed';
  formality: 'formal' | 'casual';
  detailLevel: 'brief' | 'detailed';
  includeRemedies: boolean;
  includeSanskrit: boolean;
}

/**
 * Gathered real data about the user for context-aware AI responses.
 */
interface UserDataContext {
  profile: any;
  assessmentResults: any[];
  analysisResults: Record<string, any>;
  compatibilityPartners: any[];
  spiritualSummary: any;
  recentConversations: any[];
}

export class AcharyaChatbotEngine {
  private knowledgeBase: SpiritualKnowledgeBase;
  private conversationManager: ConversationManager;
  private analysisInterpreter: AnalysisInterpreter;
  private matchmakingAdvisor: MatchmakingAdvisor;
  private culturalManager: CulturalContextManager;
  private userDataCache: Map<string, { data: UserDataContext; timestamp: number }> = new Map();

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
      // Gather real user data (cached for 3 minutes)
      const userData = await this.gatherUserData(userContext.userId);

      // ── Crisis Detection (before any AI response) ──────────────
      const crisisLevel = this.detectCrisisIndicators(message);

      if (crisisLevel === 'critical') {
        // Immediate safety response — skip normal AI processing
        const crisisResponse = this.buildCrisisResponse(userContext.userName || userData.profile?.display_name || 'dear friend');
        await this.storeConversation(userContext.userId, message, crisisResponse);
        return crisisResponse;
      }

      // Classify intent for suggestion buttons
      const intent = this.classifyIntent(message);

      // Try Claude AI for an intelligent, context-aware response
      let aiResponse = await this.getAIResponse(message, userContext, userData, intent);
      if (aiResponse) {
        // For high/medium crisis, prepend/append safety info
        aiResponse = this.addSafetyInfoIfNeeded(aiResponse, crisisLevel, userContext.userName || userData.profile?.display_name || 'dear friend');
        await this.storeConversation(userContext.userId, message, aiResponse);
        return aiResponse;
      }

      // Fallback: enhanced template-based response using real data
      let templateResponse = this.generateTemplateResponse(message, intent, userContext, userData);
      templateResponse = this.addSafetyInfoIfNeeded(templateResponse, crisisLevel, userContext.userName || userData.profile?.display_name || 'dear friend');
      await this.storeConversation(userContext.userId, message, templateResponse);
      return templateResponse;
    } catch (error) {
      console.error('Error processing user message:', error);
      return this.generateErrorResponse();
    }
  }

  // ─── Data Gathering ──────────────────────────────────────────────

  private async gatherUserData(userId: string): Promise<UserDataContext> {
    // Check cache (3-minute TTL)
    const cached = this.userDataCache.get(userId);
    if (cached && Date.now() - cached.timestamp < 3 * 60 * 1000) {
      return cached.data;
    }

    const [profile, assessmentResults, analysisResults, compatPartners, spiritualSummary, recentConvos] =
      await Promise.all([
        this.fetchProfile(userId),
        this.fetchAssessmentResults(userId),
        this.fetchAllAnalysisResults(userId),
        this.fetchCompatibilityPartners(userId),
        this.fetchSpiritualSummary(userId),
        this.fetchRecentConversations(userId),
      ]);

    const data: UserDataContext = {
      profile,
      assessmentResults,
      analysisResults,
      compatibilityPartners: compatPartners,
      spiritualSummary,
      recentConversations: recentConvos,
    };

    this.userDataCache.set(userId, { data, timestamp: Date.now() });
    return data;
  }

  private async fetchProfile(userId: string) {
    try {
      const { data } = await supabase
        .from('individual_user_profiles')
        .select('display_name, bio, birth_date, dob, relationship_status, looking_for, psychological_assessment_completed, palmistry_analysis_completed, astrology_analysis_completed, numerology_analysis_completed, handwriting_analysis_completed, analysis_completion_status, profile_completeness_score')
        .eq('user_id', userId)
        .single();
      return data;
    } catch { return null; }
  }

  private async fetchAssessmentResults(userId: string) {
    try {
      // Get psychological assessment domain scores
      const { data: submissions } = await supabase
        .from('submissions')
        .select('id, assessment_type, status, completed_at')
        .eq('user_id', userId)
        .eq('status', 'completed')
        .order('completed_at', { ascending: false })
        .limit(5);

      if (!submissions?.length) return [];

      // Get domain scores for the latest completed submission
      const latestId = submissions[0].id;
      const { data: scores } = await supabase
        .from('domain_scores')
        .select('domain_name, normalized_score, interpretation')
        .eq('submission_id', latestId);

      return scores || [];
    } catch { return []; }
  }

  private async fetchAllAnalysisResults(userId: string): Promise<Record<string, any>> {
    const results: Record<string, any> = {};
    try {
      // Fetch from document_attachments (where analysis-service stores results)
      const { data: attachments } = await supabase
        .from('document_attachments')
        .select('attachment_type, content, created_at')
        .eq('user_id', userId)
        .in('attachment_type', [
          'psychological_analysis_result',
          'palmistry_analysis_result',
          'astrology_analysis_result',
          'numerology_analysis_result',
          'handwriting_analysis_result',
          'voice_analysis_result',
        ])
        .order('created_at', { ascending: false });

      if (attachments) {
        for (const att of attachments) {
          const key = att.attachment_type.replace('_result', '').replace('_analysis', '');
          if (!results[key]) {
            results[key] = att.content;
          }
        }
      }

      // Also check assessment_results for MBTI and Values
      const { data: mbtiResults } = await supabase
        .from('assessment_results')
        .select('result_type, result_data, created_at')
        .eq('user_id', userId)
        .in('result_type', ['mbti', 'values'])
        .order('created_at', { ascending: false })
        .limit(2);

      if (mbtiResults) {
        for (const r of mbtiResults) {
          if (!results[r.result_type]) {
            results[r.result_type] = r.result_data;
          }
        }
      }

      // Also check existing service-specific tables (astro_analysis, palmistry_analysis)
      // These are populated by existing astroAnalysisService/palmistryAnalysisService
      if (!results.astrology) {
        const { data: astroData } = await supabase
          .from('astrology_birthdata')
          .select('birth_date, birth_time, birth_place, rashi, nakshatra')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();
        if (astroData) results.astrology_birth = astroData;
      }

      if (!results.numerology) {
        const { data: numData } = await supabase
          .from('numerology_profiles')
          .select('life_path, expression, soul_urge, personality, full_name')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();
        if (numData) results.numerology_profile = numData;
      }
    } catch { /* continue with empty results */ }
    return results;
  }

  private async fetchCompatibilityPartners(userId: string) {
    try {
      return await database.getCompatibilityPartners(userId);
    } catch { return []; }
  }

  private async fetchSpiritualSummary(userId: string) {
    try {
      const { data } = await supabase
        .from('individual_spiritual_summaries')
        .select('*')
        .eq('user_id', userId)
        .single();
      return data;
    } catch { return null; }
  }

  private async fetchRecentConversations(userId: string) {
    try {
      const { data } = await supabase
        .from('acharya_conversations')
        .select('user_message, bot_response, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5);
      return data || [];
    } catch { return []; }
  }

  // ─── Claude AI Response ──────────────────────────────────────────

  private async getAIResponse(
    message: string,
    userContext: UserContext,
    userData: UserDataContext,
    intent: string
  ): Promise<AcharyaResponse | null> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) return null;

      const contextSummary = this.buildContextSummary(userContext, userData);
      const systemPrompt = this.buildAcharyaSystemPrompt(contextSummary);

      const response = await fetch(
        `${(supabase as any).supabaseUrl}/functions/v1/ai-analysis`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            prompt: `User message: "${message}"\n\nRespond as Acharya in a conversational, warm manner. Use the user's actual data provided in the system prompt.`,
            systemPrompt,
          }),
        }
      );

      if (!response.ok) return null;

      const result = await response.json();
      const aiText = result.content || result.text || '';
      if (!aiText) return null;

      return {
        message: aiText,
        intent,
        confidence: 0.95,
        suggestions: this.getSuggestions(intent, userData),
        blessings: this.getContextualBlessing(userData),
      };
    } catch {
      return null;
    }
  }

  private buildContextSummary(userContext: UserContext, userData: UserDataContext): string {
    const parts: string[] = [];
    const userName = userContext.userName || userData.profile?.display_name || 'dear soul';

    parts.push(`User name: ${userName}`);

    // Profile info
    if (userData.profile) {
      const p = userData.profile;
      if (p.birth_date || p.dob) parts.push(`Birth date: ${p.birth_date || p.dob}`);
      if (p.relationship_status) parts.push(`Relationship status: ${p.relationship_status}`);
      if (p.looking_for) parts.push(`Looking for: ${p.looking_for}`);
      parts.push(`Profile completeness: ${p.profile_completeness_score || 0}%`);
    }

    // Assessment results (psychological)
    if (userData.assessmentResults.length > 0) {
      parts.push('\n--- Psychological Assessment Results ---');
      for (const score of userData.assessmentResults) {
        parts.push(`${score.domain_name}: ${Math.round(score.normalized_score * 100)}% - ${score.interpretation || 'No interpretation'}`);
      }
    }

    // Analysis results (spiritual + MBTI + values)
    const analysisKeys = Object.keys(userData.analysisResults);
    if (analysisKeys.length > 0) {
      parts.push('\n--- Completed Analyses ---');
      for (const key of analysisKeys) {
        const result = userData.analysisResults[key];
        if (!result) continue;
        parts.push(`\n[${key.toUpperCase()}]:`);
        // Include key summary fields
        if (result.overall_summary) parts.push(`Summary: ${result.overall_summary}`);
        if (result.personality_traits) parts.push(`Traits: ${Array.isArray(result.personality_traits) ? result.personality_traits.join(', ') : result.personality_traits}`);
        if (result.personality_summary) parts.push(`Summary: ${result.personality_summary}`);
        if (result.relationship_style) parts.push(`Relationship style: ${result.relationship_style}`);
        if (result.relationship_tendencies) parts.push(`Relationship tendencies: ${result.relationship_tendencies}`);
        if (result.strengths) parts.push(`Strengths: ${Array.isArray(result.strengths) ? result.strengths.join(', ') : result.strengths}`);
        if (result.challenges) parts.push(`Challenges: ${Array.isArray(result.challenges) ? result.challenges.join(', ') : result.challenges}`);
        if (result.communication_style) parts.push(`Communication style: ${result.communication_style}`);
        if (result.emotional_profile) parts.push(`Emotional profile: ${result.emotional_profile}`);
        // MBTI specific
        if (result.type) parts.push(`MBTI Type: ${result.type}`);
        if (result.dimensions) parts.push(`MBTI Dimensions: ${JSON.stringify(result.dimensions)}`);
        // Values specific
        if (result.top_values) parts.push(`Top values: ${JSON.stringify(result.top_values)}`);
        // Numerology
        if (result.numbers) {
          const n = result.numbers;
          parts.push(`Life Path: ${n.lifePathNumber}, Expression: ${n.expressionNumber}, Soul Urge: ${n.soulUrgeNumber}`);
        }
        if (result.life_path_meaning) parts.push(`Life Path Meaning: ${result.life_path_meaning}`);
      }
    }

    // Compatibility partners
    if (userData.compatibilityPartners.length > 0) {
      parts.push('\n--- Compatibility Partners ---');
      for (const partner of userData.compatibilityPartners) {
        const scorePart = partner.compatibilityScore !== null
          ? `Score: ${partner.compatibilityScore}%`
          : 'Not yet calculated';
        parts.push(`Partner: ${partner.partnerName || 'Anonymous'} - ${scorePart} (Status: ${partner.analysisStatus})`);
        if (partner.details?.strengths?.length) {
          parts.push(`  Strengths: ${partner.details.strengths.slice(0, 3).join('; ')}`);
        }
        if (partner.details?.challenges?.length) {
          parts.push(`  Challenges: ${partner.details.challenges.slice(0, 3).join('; ')}`);
        }
        if (partner.details?.guidance?.overallOutlook) {
          parts.push(`  Outlook: ${partner.details.guidance.overallOutlook}`);
        }
      }
    }

    // Additional data from service-specific tables
    if (userData.analysisResults.astrology_birth) {
      const ab = userData.analysisResults.astrology_birth;
      parts.push(`\n[ASTROLOGY BIRTH DATA]: Birth: ${ab.birth_date || 'unknown'}, Time: ${ab.birth_time || 'unknown'}, Place: ${ab.birth_place || 'unknown'}, Rashi: ${ab.rashi || 'unknown'}, Nakshatra: ${ab.nakshatra || 'unknown'}`);
    }
    if (userData.analysisResults.numerology_profile) {
      const np = userData.analysisResults.numerology_profile;
      parts.push(`\n[NUMEROLOGY PROFILE]: Life Path: ${np.life_path || 'N/A'}, Expression: ${np.expression || 'N/A'}, Soul Urge: ${np.soul_urge || 'N/A'}, Personality: ${np.personality || 'N/A'}`);
    }

    // Incomplete analyses
    if (userData.profile) {
      const incomplete: string[] = [];
      if (!userData.profile.psychological_assessment_completed) incomplete.push('psychological');
      if (!userData.profile.palmistry_analysis_completed) incomplete.push('palmistry');
      if (!userData.profile.astrology_analysis_completed) incomplete.push('astrology');
      if (!userData.profile.numerology_analysis_completed) incomplete.push('numerology');
      if (!userData.profile.handwriting_analysis_completed) incomplete.push('handwriting');
      if (incomplete.length > 0) {
        parts.push(`\nIncomplete analyses: ${incomplete.join(', ')}`);
      }
    }

    return parts.join('\n');
  }

  private buildAcharyaSystemPrompt(contextSummary: string): string {
    return `You are Acharya Ravikishan Sharma, a wise and compassionate spiritual guide and relationship counsellor on HeartConnect — a platform that helps people understand themselves deeply and build better relationships.

Your personality:
- Warm, empathetic, and wise
- Blend ancient Vedic wisdom with modern psychology
- Speak in a conversational, caring tone — not robotic
- Use "dear soul" or the user's name naturally
- Occasionally include Sanskrit terms with explanations
- Offer actionable advice, not vague platitudes

Your capabilities:
- Interpret psychological assessments (Big Five, attachment style, communication patterns)
- Explain MBTI personality types and how they affect relationships
- Discuss values alignment and potential conflicts
- Interpret Vedic astrology birth charts (Rashi, Nakshatra, planetary positions)
- Read palmistry results (life line, heart line, fate line)
- Explain numerology (Life Path, Expression, Soul Urge numbers)
- Analyze handwriting patterns for personality traits
- Discuss compatibility scores between partners
- Suggest specific remedies and practices for relationship improvement

CRITICAL RULES:
1. ALWAYS reference the user's ACTUAL data when available — never make up analysis results
2. If they haven't completed an analysis, encourage them to do so and explain why it would help
3. When discussing compatibility, use their REAL scores and highlight both strengths and areas to work on
4. Provide SPECIFIC, ACTIONABLE advice — not generic platitudes
5. When they ask about a partner, reference the actual compatibility data if available
6. Keep responses focused and under 300 words unless the user asks for detail
7. End with a relevant follow-up question to keep the conversation going
8. If discussing relationship challenges, always balance honesty with compassion

USER'S ACTUAL DATA:
${contextSummary}`;
  }

  // ─── Crisis Detection ───────────────────────────────────────────

  private detectCrisisIndicators(message: string): 'critical' | 'high' | 'medium' | 'none' {
    const lower = message.toLowerCase();

    // Critical: immediate danger to self or others
    const criticalPatterns = [
      /\b(kill|end)\s+(my\s*self|myself|my\s+life|it\s+all)\b/,
      /\bsuicid(e|al)\b/,
      /\bwant\s+to\s+die\b/,
      /\bdon'?t\s+want\s+to\s+(live|be\s+alive|exist)\b/,
      /\bbetter\s+off\s+dead\b/,
      /\bno\s+reason\s+to\s+live\b/,
      /\bplanning\s+(to\s+)?(end|kill|hurt)\b/,
      /\bharm(ing)?\s+(my\s*self|myself)\b/,
      /\bself[\s-]?harm\b/,
    ];

    for (const pattern of criticalPatterns) {
      if (pattern.test(lower)) return 'critical';
    }

    // High: significant distress, abuse, or violence
    const highPatterns = [
      /\b(domestic|physical|sexual)\s*(abuse|violence)\b/,
      /\bhitting\s+me\b/,
      /\bhurts?\s+me\b.*\b(physically|hits|punches|slaps)\b/,
      /\bafraid\s+(of|for)\s+(my|our)\s+(life|safety)\b/,
      /\bthreatened\s+(to\s+)?(kill|hurt)\b/,
      /\b(being|getting)\s+(beaten|abused|attacked)\b/,
      /\bnot\s+safe\b/,
      /\bno\s+way\s+out\b/,
      /\bhopeless\b.*\bcan'?t\s+(go|keep)\s+on\b/,
    ];

    for (const pattern of highPatterns) {
      if (pattern.test(lower)) return 'high';
    }

    // Medium: emotional distress
    const mediumPatterns = [
      /\b(deeply|extremely|very)\s+(depressed|hopeless|desperate|anxious)\b/,
      /\bcan'?t\s+(take|handle|bear)\s+(it|this)\s+(any\s*more|anymore)\b/,
      /\bbreaking\s+(down|apart)\b/,
      /\bmental\s*health\s*(crisis|emergency)\b/,
      /\bpanic\s+attack\b/,
      /\b(feeling|feel)\s+(worthless|empty|numb)\b/,
    ];

    for (const pattern of mediumPatterns) {
      if (pattern.test(lower)) return 'medium';
    }

    return 'none';
  }

  private buildCrisisResponse(userName: string): AcharyaResponse {
    return {
      message: `${userName}, I hear you, and I want you to know that you matter deeply. Your life has value and meaning, and there are people who want to help you right now.\n\n**Please reach out to one of these resources immediately:**\n\n` +
        `**988 Suicide & Crisis Lifeline**: Call or text **988** (available 24/7)\n` +
        `**Crisis Text Line**: Text **HOME** to **741741**\n` +
        `**National Domestic Violence Hotline**: **1-800-799-7233**\n` +
        `**Emergency Services**: Call **911** if you are in immediate danger\n\n` +
        `These trained professionals are available 24/7 and can provide the immediate support you need. You don't have to face this alone.\n\n` +
        `I am here to support your journey, but right now the most important step is connecting with a live counsellor who can help. Please reach out. 🙏`,
      intent: 'crisis_response',
      confidence: 1.0,
      suggestions: ['I need someone to talk to', 'Tell me more about these resources', 'I want to continue our conversation'],
    };
  }

  private addSafetyInfoIfNeeded(response: AcharyaResponse, crisisLevel: string, userName: string): AcharyaResponse {
    if (crisisLevel === 'none') return response;

    if (crisisLevel === 'high') {
      const safetyPrefix = `${userName}, I sense you may be going through something very difficult. Before we continue, please know that help is available:\n\n` +
        `**988 Suicide & Crisis Lifeline**: Call or text **988**\n` +
        `**Crisis Text Line**: Text **HOME** to **741741**\n` +
        `**National Domestic Violence Hotline**: **1-800-799-7233**\n\n---\n\n`;
      return { ...response, message: safetyPrefix + response.message };
    }

    if (crisisLevel === 'medium') {
      const safetyAppend = `\n\n---\n\n*I notice you may be going through a difficult time. If you ever need immediate support, please don't hesitate to reach out to the **988 Suicide & Crisis Lifeline** (call or text 988) — they're available 24/7 and ready to help. You're not alone. 🙏*`;
      return { ...response, message: response.message + safetyAppend };
    }

    return response;
  }

  // ─── Intent Classification ────────────────────────────────────────

  private classifyIntent(message: string): string {
    const lower = message.toLowerCase();

    if (lower.includes('compatibility') || lower.includes('match') || lower.includes('partner') || lower.includes('relationship'))
      return 'compatibility_query';
    if (lower.includes('palmistry') || lower.includes('palm') || lower.includes('hand'))
      return 'palmistry_query';
    if (lower.includes('astrology') || lower.includes('horoscope') || lower.includes('chart') || lower.includes('kundli'))
      return 'astrology_query';
    if (lower.includes('numerology') || lower.includes('number') || lower.includes('life path'))
      return 'numerology_query';
    if (lower.includes('mbti') || lower.includes('personality type'))
      return 'mbti_query';
    if (lower.includes('values') || lower.includes('priorities'))
      return 'values_query';
    if (lower.includes('handwriting') || lower.includes('graphology'))
      return 'handwriting_query';
    if (lower.includes('assessment') || lower.includes('psychological'))
      return 'assessment_query';
    if (lower.includes('remedy') || lower.includes('improve') || lower.includes('fix') || lower.includes('solution'))
      return 'remedy_request';
    if (lower.includes('mantra') || lower.includes('prayer') || lower.includes('chant'))
      return 'mantra_request';
    if (lower.includes('pair code') || lower.includes('invite'))
      return 'pair_code_query';
    if (lower.includes('namaste') || lower.includes('hello') || lower.includes('hi ') || lower === 'hi')
      return 'greeting';
    if (lower.includes('thank'))
      return 'gratitude';
    if (lower.includes('help') || lower.includes('what can you'))
      return 'help_request';

    return 'general_query';
  }

  private getSuggestions(intent: string, userData: UserDataContext): string[] {
    const hasPartners = userData.compatibilityPartners.length > 0;
    const hasAnalyses = Object.keys(userData.analysisResults).length > 0;

    switch (intent) {
      case 'compatibility_query':
        return hasPartners
          ? ['Show my compatibility strengths', 'How to improve our relationship?', 'Explain our challenges']
          : ['How do I invite someone for compatibility?', 'What analyses improve compatibility?'];
      case 'palmistry_query':
        return ['What does my palm say about love?', 'Career insights from my palm', 'Suggest palmistry remedies'];
      case 'astrology_query':
        return ['Best time for relationships?', 'My planetary influences on love', 'Remedies for doshas'];
      case 'numerology_query':
        return ['My life path meaning', 'Lucky numbers for relationships', 'Name compatibility'];
      case 'assessment_query':
        return ['Explain my personality traits', 'How do I communicate best?', 'My attachment style'];
      case 'remedy_request':
        return ['Mantras for peace', 'Gemstone recommendations', 'Daily spiritual practices'];
      default:
        return hasAnalyses
          ? ['Explain my analysis results', 'Check my compatibility', 'Suggest improvements', 'What should I do next?']
          : ['Start my analysis journey', 'What analyses are available?', 'How does HeartConnect work?'];
    }
  }

  private getContextualBlessing(userData: UserDataContext): string {
    const blessings = [
      'May divine light guide your path',
      'May your heart find the harmony it seeks',
      'May the universe align in your favour',
      'May wisdom and love illuminate your journey',
    ];
    return blessings[Math.floor(Math.random() * blessings.length)] + ' 🙏';
  }

  // ─── Template Fallback ────────────────────────────────────────────

  private generateTemplateResponse(
    message: string,
    intent: string,
    userContext: UserContext,
    userData: UserDataContext
  ): AcharyaResponse {
    const userName = userContext.userName || userData.profile?.display_name || 'dear soul';
    const analyses = userData.analysisResults;
    const partners = userData.compatibilityPartners;
    const assessments = userData.assessmentResults;

    switch (intent) {
      case 'greeting':
        return this.templateGreeting(userName, userData);
      case 'compatibility_query':
        return this.templateCompatibility(userName, partners, analyses);
      case 'assessment_query':
        return this.templateAssessment(userName, assessments);
      case 'palmistry_query':
        return this.templateAnalysis(userName, 'palmistry', analyses.palmistry);
      case 'astrology_query':
        return this.templateAnalysis(userName, 'astrology', analyses.astrology);
      case 'numerology_query':
        return this.templateAnalysis(userName, 'numerology', analyses.numerology);
      case 'mbti_query':
        return this.templateAnalysis(userName, 'mbti', analyses.mbti);
      case 'values_query':
        return this.templateAnalysis(userName, 'values', analyses.values);
      case 'handwriting_query':
        return this.templateAnalysis(userName, 'handwriting', analyses.handwriting);
      case 'help_request':
        return this.templateHelp(userName, userData);
      case 'gratitude':
        return {
          message: `🙏 Your gratitude warms my heart, ${userName}. Serving as your guide on this journey of self-discovery is my privilege. Is there anything else I can help you with today?`,
          intent: 'gratitude',
          confidence: 1.0,
          blessings: 'May all beings be happy and healthy 🙏',
        };
      case 'remedy_request':
        return this.templateRemedy(userName, userData);
      default:
        return this.templateGeneral(userName, userData);
    }
  }

  private templateGreeting(userName: string, userData: UserDataContext): AcharyaResponse {
    const completedCount = Object.keys(userData.analysisResults).length;
    const partnerCount = userData.compatibilityPartners.length;

    let msg = `🙏 Namaste ${userName}! I am Acharya Ravikishan Sharma, your personal spiritual guide on HeartConnect.`;

    if (completedCount > 0) {
      msg += ` I've been studying your ${completedCount} completed analysis${completedCount > 1 ? 'es' : ''} and there are some fascinating insights I'd like to share with you.`;
    }
    if (partnerCount > 0) {
      msg += ` I also see you have ${partnerCount} compatibility connection${partnerCount > 1 ? 's' : ''} — I can discuss any of those results with you.`;
    }
    if (completedCount === 0) {
      msg += ` I'd love to guide you on your journey of self-discovery. Start with some analyses to unlock personalised insights.`;
    }

    msg += `\n\nWhat would you like to explore today?`;

    return {
      message: msg,
      intent: 'greeting',
      confidence: 1.0,
      suggestions: this.getSuggestions('greeting', userData),
      blessings: `May divine light guide your path, ${userName} 🌟`,
    };
  }

  private templateCompatibility(userName: string, partners: any[], analyses: Record<string, any>): AcharyaResponse {
    if (partners.length === 0) {
      return {
        message: `${userName}, I'd love to discuss your compatibility insights, but you haven't connected with any partners yet. To check compatibility:\n\n1. Go to your **Pair Code Center** tab to generate a code\n2. Share it with anyone you'd like to compare with\n3. They'll join HeartConnect and enter your code\n4. Once both of you complete analyses, I can calculate your compatibility!\n\nThe more analyses you both complete (psychological, MBTI, values, astrology), the more accurate the compatibility score will be.`,
        intent: 'compatibility_query',
        confidence: 0.8,
        suggestions: ['How do pair codes work?', 'What analyses improve results?', 'Guide me to Pair Code Center'],
      };
    }

    let msg = `${userName}, here's what I can see about your compatibility connections:\n\n`;
    for (const p of partners) {
      const name = p.partnerName || 'Your partner';
      if (p.compatibilityScore !== null) {
        msg += `**${name}**: ${p.compatibilityScore}% overall compatibility`;
        if (p.details?.strengths?.length) {
          msg += `\n  Strengths: ${p.details.strengths.slice(0, 2).join('; ')}`;
        }
        if (p.details?.challenges?.length) {
          msg += `\n  Areas to navigate: ${p.details.challenges.slice(0, 2).join('; ')}`;
        }
        msg += '\n\n';
      } else {
        msg += `**${name}**: Compatibility not yet calculated. Both of you should complete at least one assessment, then visit the compatibility page to calculate results.\n\n`;
      }
    }

    msg += `Ask me about any specific partnership and I'll give you deeper insights and practical advice.`;

    return {
      message: msg,
      intent: 'compatibility_query',
      confidence: 0.9,
      suggestions: ['How to strengthen our bond?', 'Explain our challenges', 'Remedies for compatibility'],
    };
  }

  private templateAssessment(userName: string, assessments: any[]): AcharyaResponse {
    if (assessments.length === 0) {
      return {
        message: `${userName}, your psychological assessment is one of the most valuable tools on HeartConnect. It evaluates 22 dimensions of your personality including:\n\n- Communication patterns\n- Attachment style\n- Emotional intelligence\n- Conflict resolution approach\n- Big Five personality traits\n\nI strongly recommend completing it — it takes about 15-20 minutes and will significantly improve both your self-understanding and compatibility accuracy.\n\nWould you like me to guide you to start?`,
        intent: 'assessment_query',
        confidence: 0.8,
        suggestions: ['Start my assessment', 'What does it measure?', 'How does it help compatibility?'],
        actions: [{ type: 'view_analysis', label: 'Start Assessment', data: { redirect: '/assessment' } }],
      };
    }

    let msg = `${userName}, here are your psychological assessment insights:\n\n`;
    for (const score of assessments.slice(0, 6)) {
      const pct = Math.round(score.normalized_score * 100);
      msg += `**${score.domain_name}**: ${pct}%${score.interpretation ? ` — ${score.interpretation}` : ''}\n`;
    }

    if (assessments.length > 6) {
      msg += `\n...and ${assessments.length - 6} more dimensions. `;
    }

    msg += `\nThese results form the foundation of your compatibility analysis. Would you like me to explain what any of these mean for your relationships?`;

    return {
      message: msg,
      intent: 'assessment_query',
      confidence: 0.9,
      suggestions: ['Explain my attachment style', 'How does this affect my relationships?', 'What should I work on?'],
    };
  }

  private templateAnalysis(userName: string, type: string, result: any): AcharyaResponse {
    const typeLabels: Record<string, string> = {
      palmistry: 'Palmistry',
      astrology: 'Vedic Astrology',
      numerology: 'Numerology',
      handwriting: 'Handwriting',
      mbti: 'MBTI Personality',
      values: 'Values',
    };

    const label = typeLabels[type] || type;

    if (!result) {
      return {
        message: `${userName}, your ${label} analysis hasn't been completed yet. This analysis will give you valuable insights about ${
          type === 'palmistry' ? 'your personality, life path, and relationship patterns from the sacred lines of your palms' :
          type === 'astrology' ? 'your cosmic influences, personality traits, and auspicious timing from your birth chart' :
          type === 'numerology' ? 'the hidden meanings in your birth date and name numbers that shape your destiny' :
          type === 'mbti' ? 'your personality type and how you interact with others in relationships' :
          type === 'values' ? 'your core priorities and how they align with potential partners' :
          type === 'handwriting' ? 'your subconscious personality traits and communication style' :
          'yourself and your relationships'
        }.\n\nWould you like me to guide you to complete this analysis?`,
        intent: `${type}_query`,
        confidence: 0.7,
        suggestions: [`Start ${label} analysis`, 'What will it tell me?', 'Which analysis should I do first?'],
        actions: [
          { type: 'view_analysis', label: `Start ${label} Analysis`, data: { redirect: type === 'mbti' || type === 'values' ? '/enhanced-assessment' : '/spiritual-data' } },
        ],
      };
    }

    // Build response from actual data
    let msg = `${userName}, your ${label} analysis reveals some fascinating insights:\n\n`;

    if (result.overall_summary) msg += `${result.overall_summary}\n\n`;
    if (result.personality_summary) msg += `${result.personality_summary}\n\n`;
    if (result.personality_traits?.length) msg += `**Key traits**: ${result.personality_traits.join(', ')}\n`;
    if (result.strengths?.length) msg += `**Strengths**: ${result.strengths.join(', ')}\n`;
    if (result.relationship_style) msg += `**Relationship style**: ${result.relationship_style}\n`;
    if (result.relationship_tendencies) msg += `**Relationship tendencies**: ${result.relationship_tendencies}\n`;
    if (result.communication_style) msg += `**Communication**: ${result.communication_style}\n`;
    if (result.type) msg += `**Your type**: ${result.type}\n`;
    if (result.life_path_meaning) msg += `\n${result.life_path_meaning}\n`;
    if (result.numbers) {
      msg += `\n**Life Path**: ${result.numbers.lifePathNumber}, **Expression**: ${result.numbers.expressionNumber}, **Soul Urge**: ${result.numbers.soulUrgeNumber}\n`;
    }

    msg += `\nWould you like me to go deeper into any specific aspect?`;

    return {
      message: msg,
      intent: `${type}_query`,
      confidence: 0.9,
      suggestions: [`How does this affect my relationships?`, `Suggest ${label} remedies`, 'Compare with my partner'],
      blessings: `Your ${label.toLowerCase()} insights illuminate your path 🌟`,
    };
  }

  private templateHelp(userName: string, userData: UserDataContext): AcharyaResponse {
    const completed = Object.keys(userData.analysisResults);
    const partnerCount = userData.compatibilityPartners.length;

    return {
      message: `🙏 ${userName}, I'm here to help you on your journey of self-discovery and relationship growth. Here's what I can do:\n\n**Understand Yourself:**\n- Explain your psychological assessment results\n- Interpret your MBTI personality type\n- Discuss your values and priorities\n- Decode your Vedic astrology chart\n- Read your palmistry, numerology, and handwriting\n\n**Improve Relationships:**\n- Discuss compatibility with your partners (${partnerCount} connected)\n- Suggest remedies for relationship challenges\n- Provide mantras and spiritual practices\n- Give actionable advice for specific situations\n\n**Your Progress:** ${completed.length > 0 ? `You've completed ${completed.join(', ')} analyses.` : 'No analyses completed yet — start to unlock personalised guidance.'}\n\nJust ask me anything — I know your actual analysis data and can give you personalised advice.`,
      intent: 'help_request',
      confidence: 1.0,
      suggestions: completed.length > 0
        ? ['Explain my results', 'Compatibility advice', 'Suggest remedies', 'What should I do next?']
        : ['Start my first analysis', 'How does HeartConnect work?', 'What analyses are available?'],
    };
  }

  private templateRemedy(userName: string, userData: UserDataContext): AcharyaResponse {
    const analyses = userData.analysisResults;
    let msg = `${userName}, let me suggest some personalised remedies based on your profile:\n\n`;

    if (analyses.astrology) {
      msg += `**Based on your astrology chart:**\n- Chant the Gayatri Mantra at sunrise for clarity and wisdom\n- Wearing a gemstone aligned with your ruling planet can strengthen positive influences\n\n`;
    }

    if (analyses.numerology?.numbers?.lifePathNumber) {
      const lp = analyses.numerology.numbers.lifePathNumber;
      msg += `**Based on your Life Path Number (${lp}):**\n- Meditate on the energy of number ${lp} daily\n- Focus on the lessons this number brings: ${lp <= 3 ? 'creativity and self-expression' : lp <= 6 ? 'responsibility and nurturing' : 'spiritual growth and wisdom'}\n\n`;
    }

    if (userData.compatibilityPartners.some((p: any) => p.compatibilityScore !== null && p.compatibilityScore < 60)) {
      msg += `**For relationship harmony:**\n- Practice the "Mirror Exercise" — reflect on what your partner's behaviour teaches you about yourself\n- Set aside 15 minutes daily for undistracted conversation\n- Express appreciation before discussing concerns\n\n`;
    }

    if (Object.keys(analyses).length === 0) {
      msg = `${userName}, I'd love to suggest personalised remedies, but I need to understand your profile better. Complete your analyses first and I can provide specific mantras, gemstones, and practices tailored to your unique cosmic blueprint.\n\nAs a general practice, I recommend:\n- Morning meditation (even 5 minutes)\n- Gratitude journaling\n- The mantra "Om Shanti" for inner peace`;
    }

    return {
      message: msg,
      intent: 'remedy_request',
      confidence: 0.8,
      suggestions: ['Mantras for relationships', 'Daily spiritual practices', 'Specific gemstone advice'],
      blessings: 'May these practices bring harmony to your life 🙏',
      remedies: [
        { type: 'mantra', description: 'Universal peace mantra', instructions: 'Chant "Om Shanti Shanti Shanti" 21 times, morning and evening', duration: '21 days' },
      ],
    };
  }

  private templateGeneral(userName: string, userData: UserDataContext): AcharyaResponse {
    const completedCount = Object.keys(userData.analysisResults).length;
    const partnerCount = userData.compatibilityPartners.length;

    let msg = `🙏 ${userName}, I sense you're seeking guidance. `;

    if (completedCount > 0) {
      msg += `I've studied your ${completedCount} completed analyses and I can see meaningful patterns in your journey. `;
      if (partnerCount > 0) {
        msg += `I also have insight into your ${partnerCount} compatibility connection${partnerCount > 1 ? 's' : ''}. `;
      }
      msg += `\n\nAs your Acharya, I'm here to help you understand yourself deeply and navigate your relationships wisely. What specific area would you like to explore?`;
    } else {
      msg += `To give you truly personalised guidance, I recommend starting with your analyses. Each one reveals a different facet of your personality and helps me serve you better.\n\nWhat aspect of your life would you like guidance on?`;
    }

    return {
      message: msg,
      intent: 'general_query',
      confidence: 0.7,
      suggestions: this.getSuggestions('general_query', userData),
      blessings: `May wisdom guide your steps, ${userName} 🌟`,
    };
  }

  // ─── Storage ──────────────────────────────────────────────────────

  private async storeConversation(userId: string, userMessage: string, botResponse: AcharyaResponse): Promise<void> {
    try {
      await supabase
        .from('acharya_conversations')
        .insert({
          user_id: userId,
          user_message: userMessage,
          bot_response: JSON.stringify(botResponse),
          intent: botResponse.intent,
          confidence: botResponse.confidence,
          created_at: new Date().toISOString(),
        });
    } catch (error) {
      console.error('Error storing conversation:', error);
    }
  }

  private generateErrorResponse(): AcharyaResponse {
    return {
      message: '🙏 I apologize, but I encountered a difficulty in understanding your query. Could you please rephrase your question? I am here to help with anything about your spiritual journey, personality analysis, or relationships.',
      intent: 'error',
      confidence: 0.0,
      suggestions: ['Explain my analysis results', 'Check my compatibility', 'Suggest remedies', 'How can you help?'],
    };
  }

  // Public helper for external integration
  async getUserSpiritualProfile(userId: string): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('individual_spiritual_insights')
        .select('*')
        .eq('user_id', userId)
        .single();
      if (error) return null;
      return data;
    } catch {
      return null;
    }
  }

  async getConversationHistory(userId: string, limit = 10): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('acharya_conversations')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) return [];
      return data.map(row => ({
        id: row.id,
        userId: row.user_id,
        message: row.user_message,
        response: row.bot_response,
        intent: row.intent,
        timestamp: new Date(row.created_at),
      }));
    } catch {
      return [];
    }
  }

  /** Clear cached data (call when user completes an analysis) */
  clearCache(userId: string): void {
    this.userDataCache.delete(userId);
  }
}

export const acharyaChatbotEngine = new AcharyaChatbotEngine();
