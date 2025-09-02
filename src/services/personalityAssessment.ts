/**
 * Personality Assessment Service
 * HeartConnect: Comprehensive personality assessment and compatibility analysis
 */

import { supabase } from '../lib/supabase';
import type {
  PersonalityAssessment,
  AssessmentQuestion,
  AnswerValue,
  PersonalityResults,
  CompatibilityAnalysis,
  QuestionBank,
  PersonalityType,
  CommunicationStyle,
  ConflictResolutionStyle,
  AttachmentStyle,
  LoveLanguage,
  ValidationResult
} from '../types/personalityAssessment';

export class PersonalityAssessmentService {
  /**
   * Get or create a personality assessment for a user
   */
  static async getOrCreateAssessment(userId: string): Promise<PersonalityAssessment> {
    try {
      // First, try to get existing incomplete or recent assessment
      const { data: existing, error: fetchError } = await supabase
        .from('personality_assessments')
        .select('*')
        .eq('user_id', userId)
        .in('completion_status', ['not_started', 'in_progress'])
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (existing && !fetchError) {
        return existing;
      }

      // Create new assessment
      const { data: newAssessment, error: createError } = await supabase
        .from('personality_assessments')
        .insert({
          user_id: userId,
          assessment_type: 'personality_compatibility',
          assessment_version: 1,
          questions_data: [],
          answers: {},
          personality_results: {},
          score_breakdown: {},
          compatibility_insights: {},
          completion_status: 'not_started',
          current_question: 0,
          total_questions: 25,
          progress_percentage: 0,
          compatibility_preferences: {},
          improvement_recommendations: []
        })
        .select()
        .single();

      if (createError) throw createError;
      return newAssessment;
    } catch (error) {
      console.error('Error getting or creating assessment:', error);
      throw error;
    }
  }

  /**
   * Get the complete question bank
   */
  static async getQuestionBank(): Promise<QuestionBank> {
    try {
      const { data: questions, error } = await supabase
        .from('assessment_question_bank')
        .select('*')
        .eq('is_active', true)
        .order('question_order', { ascending: true });

      if (error) throw error;

      const categories = [...new Set(questions?.map(q => q.question_category) || [])];
      
      return {
        questions: questions || [],
        categories,
        total_questions: questions?.length || 0,
        estimated_duration: Math.ceil((questions?.length || 0) * 1.5) // 1.5 minutes per question
      };
    } catch (error) {
      console.error('Error fetching question bank:', error);
      throw error;
    }
  }

  /**
   * Save an answer to a question
   */
  static async saveAnswer(
    assessmentId: string,
    questionId: string,
    answer: Omit<AnswerValue, 'answered_at'>
  ): Promise<PersonalityAssessment> {
    try {
      // Get current assessment
      const { data: assessment, error: fetchError } = await supabase
        .from('personality_assessments')
        .select('*')
        .eq('id', assessmentId)
        .single();

      if (fetchError) throw fetchError;

      // Update answers
      const updatedAnswers = {
        ...assessment.answers,
        [questionId]: {
          ...answer,
          answered_at: new Date().toISOString()
        }
      };

      // Update assessment
      const { data: updatedAssessment, error: updateError } = await supabase
        .from('personality_assessments')
        .update({
          answers: updatedAnswers,
          last_answered_at: new Date().toISOString()
        })
        .eq('id', assessmentId)
        .select()
        .single();

      if (updateError) throw updateError;

      return updatedAssessment;
    } catch (error) {
      console.error('Error saving answer:', error);
      throw error;
    }
  }

  /**
   * Complete the assessment and calculate results
   */
  static async completeAssessment(assessmentId: string): Promise<PersonalityAssessment> {
    try {
      // Get current assessment with answers
      const { data: assessment, error: fetchError } = await supabase
        .from('personality_assessments')
        .select('*')
        .eq('id', assessmentId)
        .single();

      if (fetchError) throw fetchError;

      // Calculate personality results
      const personalityResults = await this.calculatePersonalityResults(assessment);
      const compatibilityInsights = await this.generateCompatibilityInsights(personalityResults);
      const recommendations = await this.generateRecommendations(personalityResults);

      // Update assessment with results
      const { data: completedAssessment, error: updateError } = await supabase
        .from('personality_assessments')
        .update({
          completion_status: 'completed',
          completed_at: new Date().toISOString(),
          personality_results: personalityResults,
          compatibility_insights: compatibilityInsights,
          improvement_recommendations: recommendations,
          openness_score: personalityResults.big_five.openness,
          conscientiousness_score: personalityResults.big_five.conscientiousness,
          extraversion_score: personalityResults.big_five.extraversion,
          agreeableness_score: personalityResults.big_five.agreeableness,
          neuroticism_score: personalityResults.big_five.neuroticism,
          communication_style: personalityResults.relationship_traits.communication_style,
          conflict_resolution_style: personalityResults.relationship_traits.conflict_resolution_style,
          attachment_style: personalityResults.relationship_traits.attachment_style,
          love_language_primary: personalityResults.relationship_traits.love_language_primary,
          love_language_secondary: personalityResults.relationship_traits.love_language_secondary,
          personality_type: personalityResults.personality_type,
          relationship_readiness_score: compatibilityInsights.relationship_readiness
        })
        .eq('id', assessmentId)
        .select()
        .single();

      if (updateError) throw updateError;
      return completedAssessment;
    } catch (error) {
      console.error('Error completing assessment:', error);
      throw error;
    }
  }

  /**
   * Calculate personality results from answers
   */
  private static async calculatePersonalityResults(assessment: PersonalityAssessment): Promise<PersonalityResults> {
    try {
      // Get question bank for scoring rules
      const { data: questions, error } = await supabase
        .from('assessment_question_bank')
        .select('*')
        .eq('is_active', true);

      if (error) throw error;

      const questionMap = new Map(questions?.map(q => [q.question_id, q]) || []);
      
      // Initialize dimension scores
      const dimensionScores = {
        openness: { total: 0, count: 0 },
        conscientiousness: { total: 0, count: 0 },
        extraversion: { total: 0, count: 0 },
        agreeableness: { total: 0, count: 0 },
        neuroticism: { total: 0, count: 0 }
      };

      const relationshipTraits = {
        communication: { scores: [] as number[], styles: [] as string[] },
        conflict_resolution: { scores: [] as number[], styles: [] as string[] },
        attachment: { scores: [] as number[], styles: [] as string[] },
        love_language: { scores: [] as { language: LoveLanguage; score: number }[] }
      };

      // Process each answer
      Object.entries(assessment.answers).forEach(([questionId, answer]) => {
        const question = questionMap.get(questionId);
        if (!question) return;

        const score = typeof answer.score === 'number' ? answer.score : 0;
        const weight = question.weight || 1;

        // Add to dimension scores
        if (question.measures_openness) {
          dimensionScores.openness.total += score * weight;
          dimensionScores.openness.count += weight;
        }
        if (question.measures_conscientiousness) {
          dimensionScores.conscientiousness.total += score * weight;
          dimensionScores.conscientiousness.count += weight;
        }
        if (question.measures_extraversion) {
          dimensionScores.extraversion.total += score * weight;
          dimensionScores.extraversion.count += weight;
        }
        if (question.measures_agreeableness) {
          dimensionScores.agreeableness.total += score * weight;
          dimensionScores.agreeableness.count += weight;
        }
        if (question.measures_neuroticism) {
          dimensionScores.neuroticism.total += score * weight;
          dimensionScores.neuroticism.count += weight;
        }

        // Collect relationship trait data
        if (question.measures_communication) {
          relationshipTraits.communication.scores.push(score);
          // Add style based on answer (simplified logic)
          if (score >= 4) relationshipTraits.communication.styles.push('direct');
          else if (score >= 3) relationshipTraits.communication.styles.push('assertive');
          else relationshipTraits.communication.styles.push('indirect');
        }

        if (question.measures_love_language) {
          // Map answer to love language (simplified)
          const loveLangMap: Record<string, LoveLanguage> = {
            'words': 'words_of_affirmation',
            'time': 'quality_time',
            'gifts': 'receiving_gifts',
            'service': 'acts_of_service',
            'touch': 'physical_touch'
          };
          
          const answerText = answer.value?.toString().toLowerCase() || '';
          Object.entries(loveLangMap).forEach(([key, language]) => {
            if (answerText.includes(key)) {
              relationshipTraits.love_language.scores.push({ language, score });
            }
          });
        }
      });

      // Calculate final Big Five scores (0-100 scale)
      const bigFive = {
        openness: dimensionScores.openness.count > 0 
          ? Math.round((dimensionScores.openness.total / dimensionScores.openness.count) * 20) 
          : 50,
        conscientiousness: dimensionScores.conscientiousness.count > 0 
          ? Math.round((dimensionScores.conscientiousness.total / dimensionScores.conscientiousness.count) * 20) 
          : 50,
        extraversion: dimensionScores.extraversion.count > 0 
          ? Math.round((dimensionScores.extraversion.total / dimensionScores.extraversion.count) * 20) 
          : 50,
        agreeableness: dimensionScores.agreeableness.count > 0 
          ? Math.round((dimensionScores.agreeableness.total / dimensionScores.agreeableness.count) * 20) 
          : 50,
        neuroticism: dimensionScores.neuroticism.count > 0 
          ? Math.round((dimensionScores.neuroticism.total / dimensionScores.neuroticism.count) * 20) 
          : 50
      };

      // Determine personality type
      const personalityType = this.determinePersonalityType(bigFive);
      
      // Determine relationship traits
      const communicationStyle = this.determineCommunicationStyle(relationshipTraits.communication);
      const conflictResolutionStyle = this.determineConflictStyle(bigFive);
      const attachmentStyle = this.determineAttachmentStyle(bigFive);
      const loveLanguages = this.determineLoveLanguages(relationshipTraits.love_language.scores);

      return {
        personality_type: personalityType,
        type_description: this.getPersonalityTypeDescription(personalityType),
        key_traits: this.getKeyTraits(bigFive),
        strengths: this.getStrengths(bigFive),
        growth_areas: this.getGrowthAreas(bigFive),
        big_five: bigFive,
        relationship_traits: {
          communication_style: communicationStyle,
          conflict_resolution_style: conflictResolutionStyle,
          attachment_style: attachmentStyle,
          love_language_primary: loveLanguages.primary,
          love_language_secondary: loveLanguages.secondary
        }
      };
    } catch (error) {
      console.error('Error calculating personality results:', error);
      throw error;
    }
  }

  /**
   * Determine personality type from Big Five scores
   */
  private static determinePersonalityType(bigFive: Record<string, number>): PersonalityType {
    const { extraversion, agreeableness, conscientiousness, neuroticism, openness } = bigFive;
    
    // Simplified MBTI-inspired typing
    if (conscientiousness > 60 && agreeableness > 60) {
      if (extraversion > 60) return 'ENFJ'; // The Protagonist
      else return 'INFJ'; // The Advocate
    } else if (openness > 60 && conscientiousness > 60) {
      if (extraversion > 60) return 'ENTJ'; // The Commander
      else return 'INTJ'; // The Architect
    } else if (extraversion > 60 && agreeableness > 60) {
      return 'ESFJ'; // The Consul
    } else if (neuroticism < 40 && conscientiousness > 60) {
      return 'ISTJ'; // The Logistician
    } else if (openness > 60 && agreeableness > 60) {
      return 'INFP'; // The Mediator
    } else if (extraversion > 60 && openness > 60) {
      return 'ENFP'; // The Campaigner
    }
    
    // Fallback to HeartConnect-specific types
    if (agreeableness > 70) return 'HARMONIZER';
    if (openness > 70) return 'ADVENTURER';
    if (conscientiousness > 70) return 'NURTURER';
    return 'LEADER';
  }

  /**
   * Determine communication style
   */
  private static determineCommunicationStyle(communication: { scores: number[]; styles: string[] }): CommunicationStyle {
    if (communication.styles.length === 0) return 'direct';
    
    const styleCount = communication.styles.reduce((acc, style) => {
      acc[style] = (acc[style] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const dominantStyle = Object.entries(styleCount).reduce((a, b) => a[1] > b[1] ? a : b)[0];
    return dominantStyle as CommunicationStyle;
  }

  /**
   * Determine conflict resolution style from Big Five
   */
  private static determineConflictStyle(bigFive: Record<string, number>): ConflictResolutionStyle {
    const { agreeableness, conscientiousness, extraversion } = bigFive;
    
    if (agreeableness > 70 && conscientiousness > 60) return 'collaborative';
    if (extraversion > 70 && agreeableness < 40) return 'competitive';
    if (agreeableness > 70) return 'accommodating';
    if (extraversion < 40) return 'avoiding';
    return 'compromising';
  }

  /**
   * Determine attachment style from Big Five
   */
  private static determineAttachmentStyle(bigFive: Record<string, number>): AttachmentStyle {
    const { neuroticism, agreeableness, extraversion } = bigFive;
    
    if (neuroticism < 40 && agreeableness > 60) return 'secure';
    if (neuroticism > 60 && extraversion > 60) return 'anxious_preoccupied';
    if (agreeableness < 40 && extraversion < 40) return 'dismissive_avoidant';
    if (neuroticism > 60 && extraversion < 40) return 'fearful_avoidant';
    return 'secure';
  }

  /**
   * Determine love languages from scores
   */
  private static determineLoveLanguages(scores: { language: LoveLanguage; score: number }[]): {
    primary: LoveLanguage;
    secondary?: LoveLanguage;
  } {
    if (scores.length === 0) {
      return { primary: 'quality_time' };
    }
    
    const languageScores = scores.reduce((acc, { language, score }) => {
      acc[language] = (acc[language] || 0) + score;
      return acc;
    }, {} as Record<LoveLanguage, number>);
    
    const sortedLanguages = Object.entries(languageScores)
      .sort(([, a], [, b]) => b - a)
      .map(([lang]) => lang as LoveLanguage);
    
    return {
      primary: sortedLanguages[0],
      secondary: sortedLanguages[1]
    };
  }

  /**
   * Get personality type description
   */
  private static getPersonalityTypeDescription(type: PersonalityType): string {
    const descriptions: Record<PersonalityType, string> = {
      INTJ: "The Architect - Strategic thinkers who prefer planning and independence in relationships.",
      INTP: "The Thinker - Analytical minds who value intellectual connection and personal space.",
      ENTJ: "The Commander - Natural leaders who bring structure and ambition to relationships.",
      ENTP: "The Debater - Innovative communicators who thrive on intellectual stimulation.",
      INFJ: "The Advocate - Intuitive nurturers who seek deep, meaningful connections.",
      INFP: "The Mediator - Empathetic idealists who value authenticity and personal growth.",
      ENFJ: "The Protagonist - Charismatic supporters who excel at understanding others' needs.",
      ENFP: "The Campaigner - Enthusiastic connectors who bring energy and creativity to relationships.",
      ISTJ: "The Logistician - Reliable traditionalists who value stability and commitment.",
      ISFJ: "The Protector - Caring supporters who prioritize their partner's well-being.",
      ESTJ: "The Executive - Organized leaders who bring structure and decisiveness to partnerships.",
      ESFJ: "The Consul - Warm caregivers who excel at creating harmony and connection.",
      ISTP: "The Virtuoso - Independent problem-solvers who show love through actions.",
      ISFP: "The Adventurer - Gentle free spirits who value flexibility and personal expression.",
      ESTP: "The Entrepreneur - Energetic realists who bring spontaneity and fun to relationships.",
      ESFP: "The Entertainer - Enthusiastic performers who create joy and excitement in partnerships.",
      HARMONIZER: "The Harmonizer - Natural peacemakers who excel at creating balanced, nurturing relationships.",
      ADVENTURER: "The Adventurer - Open-minded explorers who bring curiosity and growth to partnerships.",
      NURTURER: "The Nurturer - Dedicated caregivers who prioritize stability and emotional support.",
      LEADER: "The Leader - Confident guides who take initiative in building strong relationships."
    };
    
    return descriptions[type] || descriptions.HARMONIZER;
  }

  /**
   * Get key traits from Big Five scores
   */
  private static getKeyTraits(bigFive: Record<string, number>): string[] {
    const traits: string[] = [];
    
    if (bigFive.openness > 70) traits.push('Creative and open-minded');
    else if (bigFive.openness < 30) traits.push('Practical and traditional');
    
    if (bigFive.conscientiousness > 70) traits.push('Organized and responsible');
    else if (bigFive.conscientiousness < 30) traits.push('Flexible and spontaneous');
    
    if (bigFive.extraversion > 70) traits.push('Outgoing and social');
    else if (bigFive.extraversion < 30) traits.push('Reflective and private');
    
    if (bigFive.agreeableness > 70) traits.push('Compassionate and cooperative');
    else if (bigFive.agreeableness < 30) traits.push('Direct and competitive');
    
    if (bigFive.neuroticism > 70) traits.push('Emotionally sensitive');
    else if (bigFive.neuroticism < 30) traits.push('Emotionally stable');
    
    return traits.length > 0 ? traits : ['Balanced personality'];
  }

  /**
   * Get strengths from Big Five scores
   */
  private static getStrengths(bigFive: Record<string, number>): string[] {
    const strengths: string[] = [];
    
    if (bigFive.openness > 60) strengths.push('Adaptable to new experiences');
    if (bigFive.conscientiousness > 60) strengths.push('Reliable and goal-oriented');
    if (bigFive.extraversion > 60) strengths.push('Strong social connector');
    if (bigFive.agreeableness > 60) strengths.push('Excellent at cooperation');
    if (bigFive.neuroticism < 40) strengths.push('Emotionally resilient');
    
    return strengths.length > 0 ? strengths : ['Well-rounded individual'];
  }

  /**
   * Get growth areas from Big Five scores
   */
  private static getGrowthAreas(bigFive: Record<string, number>): string[] {
    const growthAreas: string[] = [];
    
    if (bigFive.openness < 30) growthAreas.push('Being more open to new ideas');
    if (bigFive.conscientiousness < 30) growthAreas.push('Developing better organization skills');
    if (bigFive.extraversion < 30) growthAreas.push('Building social connections');
    if (bigFive.agreeableness < 30) growthAreas.push('Practicing empathy and cooperation');
    if (bigFive.neuroticism > 70) growthAreas.push('Managing emotional reactions');
    
    return growthAreas;
  }

  /**
   * Generate compatibility insights
   */
  private static async generateCompatibilityInsights(personalityResults: PersonalityResults): Promise<any> {
    const { big_five, relationship_traits } = personalityResults;
    
    // Calculate relationship readiness based on personality factors
    const stabilityScore = (100 - big_five.neuroticism + big_five.conscientiousness) / 2;
    const socialScore = (big_five.extraversion + big_five.agreeableness) / 2;
    const adaptabilityScore = (big_five.openness + big_five.agreeableness) / 2;
    
    const relationshipReadiness = Math.round((stabilityScore + socialScore + adaptabilityScore) / 3);
    
    return {
      relationship_readiness: relationshipReadiness,
      communication_preference: this.getCommunicationPreference(relationship_traits.communication_style),
      conflict_management: this.getConflictManagement(relationship_traits.conflict_resolution_style),
      emotional_needs: this.getEmotionalNeeds(big_five),
      relationship_goals: this.getRelationshipGoals(personalityResults),
      deal_breakers: this.getDealBreakers(big_five),
      ideal_partner_traits: this.getIdealPartnerTraits(big_five)
    };
  }

  /**
   * Generate improvement recommendations
   */
  private static async generateRecommendations(personalityResults: PersonalityResults): Promise<any[]> {
    const recommendations: any[] = [];
    const { big_five } = personalityResults;
    
    // Communication recommendations
    if (big_five.extraversion < 40) {
      recommendations.push({
        area: 'Communication',
        recommendation: 'Practice expressing your thoughts and feelings more openly with your partner.',
        priority: 'medium',
        resources: ['Communication workshops', 'Couple therapy sessions'],
        exercises: ['Daily check-ins', 'Active listening practice']
      });
    }
    
    // Emotional stability recommendations
    if (big_five.neuroticism > 60) {
      recommendations.push({
        area: 'Emotional Regulation',
        recommendation: 'Develop coping strategies for managing stress and emotional reactions.',
        priority: 'high',
        resources: ['Mindfulness apps', 'Stress management courses'],
        exercises: ['Deep breathing techniques', 'Meditation practice']
      });
    }
    
    // Relationship maintenance recommendations
    if (big_five.conscientiousness < 40) {
      recommendations.push({
        area: 'Relationship Maintenance',
        recommendation: 'Establish routines and systems to nurture your relationship consistently.',
        priority: 'medium',
        resources: ['Relationship planning tools', 'Goal-setting workshops'],
        exercises: ['Weekly relationship meetings', 'Shared calendar management']
      });
    }
    
    return recommendations;
  }

  // Helper methods for compatibility insights
  private static getCommunicationPreference(style: CommunicationStyle): string {
    const preferences: Record<CommunicationStyle, string> = {
      direct: 'Prefers clear, straightforward communication',
      indirect: 'Values subtle, nuanced communication',
      assertive: 'Communicates confidently while respecting others',
      passive: 'Tends to avoid conflict in communication',
      aggressive: 'May dominate conversations',
      passive_aggressive: 'May express dissatisfaction indirectly',
      diplomatic: 'Skilled at tactful, considerate communication',
      expressive: 'Communicates with enthusiasm and emotion'
    };
    return preferences[style];
  }

  private static getConflictManagement(style: ConflictResolutionStyle): string {
    const management: Record<ConflictResolutionStyle, string> = {
      collaborative: 'Works together to find win-win solutions',
      competitive: 'Focuses on winning arguments',
      accommodating: 'Tends to yield to partner\'s preferences',
      avoiding: 'Prefers to sidestep conflicts',
      compromising: 'Seeks middle-ground solutions',
      confrontational: 'Addresses issues head-on, sometimes aggressively',
      mediating: 'Helps facilitate resolution between parties'
    };
    return management[style];
  }

  private static getEmotionalNeeds(bigFive: Record<string, number>): string[] {
    const needs: string[] = [];
    
    if (bigFive.extraversion > 60) needs.push('Social connection and shared activities');
    else needs.push('Quality one-on-one time and deep conversations');
    
    if (bigFive.neuroticism > 60) needs.push('Emotional support and reassurance');
    if (bigFive.openness > 60) needs.push('Intellectual stimulation and new experiences');
    if (bigFive.agreeableness > 60) needs.push('Harmony and mutual understanding');
    if (bigFive.conscientiousness > 60) needs.push('Structure and shared goals');
    
    return needs;
  }

  private static getRelationshipGoals(personalityResults: PersonalityResults): string[] {
    const goals: string[] = ['Building a lasting partnership'];
    const { big_five } = personalityResults;
    
    if (big_five.openness > 60) goals.push('Growing together through new experiences');
    if (big_five.conscientiousness > 60) goals.push('Creating a stable, organized life together');
    if (big_five.agreeableness > 60) goals.push('Maintaining harmony and mutual support');
    if (big_five.extraversion > 60) goals.push('Building a rich social life together');
    
    return goals;
  }

  private static getDealBreakers(bigFive: Record<string, number>): string[] {
    const dealBreakers: string[] = [];
    
    if (bigFive.agreeableness > 70) dealBreakers.push('Chronic dishonesty or manipulation');
    if (bigFive.conscientiousness > 70) dealBreakers.push('Lack of reliability or commitment');
    if (bigFive.openness > 70) dealBreakers.push('Rigid thinking or unwillingness to grow');
    if (bigFive.neuroticism < 30) dealBreakers.push('Excessive drama or emotional instability');
    
    return dealBreakers.length > 0 ? dealBreakers : ['Lack of mutual respect'];
  }

  private static getIdealPartnerTraits(bigFive: Record<string, number>): string[] {
    const traits: string[] = [];
    
    if (bigFive.extraversion > 60) traits.push('Social and outgoing');
    else traits.push('Thoughtful and introspective');
    
    if (bigFive.openness > 60) traits.push('Creative and adventurous');
    if (bigFive.conscientiousness > 60) traits.push('Responsible and organized');
    if (bigFive.agreeableness > 60) traits.push('Kind and understanding');
    if (bigFive.neuroticism < 40) traits.push('Emotionally stable');
    
    return traits.length > 0 ? traits : ['Compatible and caring'];
  }

  /**
   * Get user's latest assessment
   */
  static async getUserAssessment(userId: string): Promise<PersonalityAssessment | null> {
    try {
      const { data, error } = await supabase
        .from('personality_assessments')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
        throw error;
      }

      return data || null;
    } catch (error) {
      console.error('Error fetching user assessment:', error);
      return null;
    }
  }

  /**
   * Validate assessment answers
   */
  static async validateAssessment(assessment: PersonalityAssessment): Promise<ValidationResult> {
    try {
      const errors: any[] = [];
      const warnings: string[] = [];

      // Get question bank
      const questionBank = await this.getQuestionBank();
      const requiredQuestions = questionBank.questions.filter(q => q.is_required);

      // Check for missing required answers
      requiredQuestions.forEach(question => {
        if (!assessment.answers[question.question_id]) {
          errors.push({
            question_id: question.question_id,
            field: 'answer',
            message: `Required question "${question.question_text}" is not answered`,
            severity: 'error'
          });
        }
      });

      // Check for incomplete assessment
      if (Object.keys(assessment.answers).length < questionBank.total_questions * 0.8) {
        warnings.push('Assessment is less than 80% complete. Results may be less accurate.');
      }

      return {
        is_valid: errors.length === 0,
        errors,
        warnings
      };
    } catch (error) {
      console.error('Error validating assessment:', error);
      return {
        is_valid: false,
        errors: [{
          question_id: 'validation',
          field: 'system',
          message: 'Unable to validate assessment',
          severity: 'error'
        }],
        warnings: []
      };
    }
  }

  /**
   * Get compatibility analysis between two users
   */
  static async getCompatibilityAnalysis(user1Id: string, user2Id: string): Promise<CompatibilityAnalysis | null> {
    try {
      const { data, error } = await supabase
        .from('compatibility_analysis')
        .select('*')
        .or(`and(user1_id.eq.${user1Id},user2_id.eq.${user2Id}),and(user1_id.eq.${user2Id},user2_id.eq.${user1Id})`)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      return data || null;
    } catch (error) {
      console.error('Error fetching compatibility analysis:', error);
      return null;
    }
  }
}

export default PersonalityAssessmentService;