// Smart goal setting engine with AI-powered suggestions

import { supabase } from '../database';
import type {
  SmartGoal,
  GoalSuggestion,
  GoalType,
  GoalStatus,
  MeasurableMetric,
  GoalMilestone,
  SpiritualAlignment,
  PartnerAlignment,
  SeasonalAdaptation
} from '../../types/ai-insights';
import type { Domain, RelationshipAnalysis } from '../../types/database';

// =====================================================
// Core Goal Engine
// =====================================================

export class SmartGoalEngine {
  private readonly SMART_CRITERIA = {
    specific: 'Goals must be clear, well-defined, and unambiguous',
    measurable: 'Goals must have quantifiable metrics and milestones',
    achievable: 'Goals must be realistic given current circumstances',
    relevant: 'Goals must align with relationship values and priorities',
    timebound: 'Goals must have clear deadlines and timelines'
  };

  /**
   * Generate AI-powered goal suggestions for a couple
   */
  async generateGoalSuggestions(coupleId: string, focusAreas?: Domain[]): Promise<GoalSuggestion[]> {
    try {
      // Analyze current relationship state
      const analysis = await this.analyzeCurrentState(coupleId);
      
      // Identify growth opportunities
      const opportunities = await this.identifyGrowthOpportunities(analysis, focusAreas);
      
      // Generate SMART goal suggestions
      const suggestions = await this.createSmartGoals(opportunities, analysis);
      
      // Rank by feasibility and impact
      return this.rankGoalSuggestions(suggestions);
    } catch (error) {
      console.error('Error generating goal suggestions:', error);
      throw error;
    }
  }

  /**
   * Analyze assessment gaps to suggest specific goals
   */
  async analyzeAssessmentGaps(coupleId: string): Promise<GoalSuggestion[]> {
    try {
      // Get latest assessment scores
      const { data: analysis, error } = await supabase
        .from('relationship_analysis')
        .select('*')
        .eq('couple_id', coupleId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error || !analysis) {
        console.log('No analysis found for assessment gaps');
        return [];
      }

      const suggestions: GoalSuggestion[] = [];

      // Analyze domain scores to identify gaps
      const domainScores = analysis.domain_scores as Record<Domain, number> || {};
      const lowScoreDomains = Object.entries(domainScores)
        .filter(([_, score]) => score < 70)
        .sort(([_, a], [__, b]) => a - b)
        .slice(0, 3); // Top 3 areas needing improvement

      for (const [domain, score] of lowScoreDomains) {
        const suggestion = await this.createDomainImprovementGoal(
          coupleId, 
          domain as Domain, 
          score,
          analysis
        );
        if (suggestion) suggestions.push(suggestion);
      }

      return suggestions;
    } catch (error) {
      console.error('Error analyzing assessment gaps:', error);
      return [];
    }
  }

  /**
   * Apply SMART framework with spiritual wisdom integration
   */
  async applySMARTFramework(goalIdea: string, coupleId: string): Promise<SmartGoal> {
    try {
      const analysis = await this.analyzeCurrentState(coupleId);
      const spiritualAlignment = await this.assessSpiritualAlignment(goalIdea, analysis);
      const partnerAlignment = await this.assessPartnerAlignment(goalIdea, analysis);
      const seasonalAdaptation = await this.assessSeasonalOptimization(goalIdea);

      return {
        id: this.generateGoalId(),
        couple_id: coupleId,
        goal_type: this.categorizeGoal(goalIdea),
        status: 'draft',
        
        // SMART Framework
        specific: await this.makeGoalSpecific(goalIdea, analysis),
        measurable: await this.createMeasurableMetrics(goalIdea),
        achievable: true,
        achievable_reasoning: await this.assessAchievability(goalIdea, analysis),
        relevant: await this.assessRelevance(goalIdea, analysis),
        time_bound: await this.createTimeBoundStructure(goalIdea, seasonalAdaptation),
        
        // AI Enhancements
        ai_generated: true,
        ai_confidence: 85,
        spiritual_alignment: spiritualAlignment,
        partner_alignment: partnerAlignment,
        seasonal_consideration: seasonalAdaptation,
        
        // Progress Tracking
        progress_percentage: 0,
        last_updated: new Date().toISOString(),
        
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error applying SMART framework:', error);
      throw error;
    }
  }

  /**
   * Create partner alignment algorithms for mutual goals
   */
  async analyzePartnerAlignment(coupleId: string, goalId: string): Promise<PartnerAlignment> {
    try {
      // Get couple members
      const { data: members, error } = await supabase
        .from('couple_members')
        .select('user_id, label')
        .eq('couple_id', coupleId);

      if (error || !members || members.length !== 2) {
        return this.createDefaultPartnerAlignment();
      }

      // Analyze individual preferences and motivations
      const [partnerA, partnerB] = members;
      
      const alignmentA = await this.assessIndividualAlignment(partnerA.user_id, goalId);
      const alignmentB = await this.assessIndividualAlignment(partnerB.user_id, goalId);

      const bothAligned = alignmentA.commitment > 70 && alignmentB.commitment > 70;
      const sharedMotivation = this.findSharedMotivation(alignmentA, alignmentB);

      return {
        both_partners_aligned: bothAligned,
        individual_commitment_scores: {
          partner_a: alignmentA.commitment,
          partner_b: alignmentB.commitment
        },
        shared_motivation: sharedMotivation,
        individual_motivations: {
          partner_a: alignmentA.motivation,
          partner_b: alignmentB.motivation
        }
      };
    } catch (error) {
      console.error('Error analyzing partner alignment:', error);
      return this.createDefaultPartnerAlignment();
    }
  }

  /**
   * Seasonal adaptation for relationship milestones
   */
  async optimizeForSeason(goal: SmartGoal): Promise<SmartGoal> {
    try {
      const currentSeason = this.getCurrentSeason();
      const seasonalAdaptation = await this.assessSeasonalOptimization(goal.specific);

      // Adjust timeline based on seasonal considerations
      if (seasonalAdaptation.seasonal_relevance > 70) {
        const optimizedTimeline = this.adjustTimelineForSeason(
          goal.time_bound,
          currentSeason,
          seasonalAdaptation
        );
        
        goal.time_bound = optimizedTimeline;
        goal.seasonal_consideration = seasonalAdaptation;
      }

      return goal;
    } catch (error) {
      console.error('Error optimizing goal for season:', error);
      return goal;
    }
  }

  /**
   * Store and track goal progress
   */
  async saveGoal(goal: SmartGoal): Promise<SmartGoal> {
    try {
      const { data, error } = await supabase
        .from('ai_smart_goals')
        .insert({
          id: goal.id,
          couple_id: goal.couple_id,
          created_by_user_id: goal.created_by_user_id,
          goal_data: goal,
          shared_with_coach: false
        })
        .select()
        .single();

      if (error) throw error;

      // Create initial milestone tracking
      await this.initializeMilestoneTracking(goal);

      return goal;
    } catch (error) {
      console.error('Error saving goal:', error);
      throw error;
    }
  }

  /**
   * Update goal progress with AI analysis
   */
  async updateGoalProgress(goalId: string, progressData: any): Promise<SmartGoal | null> {
    try {
      // Get current goal
      const { data: goalRecord, error } = await supabase
        .from('ai_smart_goals')
        .select('*')
        .eq('id', goalId)
        .single();

      if (error || !goalRecord) return null;

      const goal = goalRecord.goal_data as SmartGoal;
      
      // Update progress
      goal.progress_percentage = progressData.progress_percentage;
      goal.last_updated = new Date().toISOString();

      // Check for milestone completions
      if (progressData.milestone_id) {
        const milestone = goal.time_bound.milestones.find(m => m.id === progressData.milestone_id);
        if (milestone && !milestone.completed) {
          milestone.completed = true;
          milestone.completed_date = new Date().toISOString();
        }
      }

      // Mark as completed if 100% progress
      if (goal.progress_percentage >= 100 && goal.status !== 'completed') {
        goal.status = 'completed';
        goal.completion_date = new Date().toISOString();
      }

      // Update in database
      const { error: updateError } = await supabase
        .from('ai_smart_goals')
        .update({ goal_data: goal })
        .eq('id', goalId);

      if (updateError) throw updateError;

      return goal;
    } catch (error) {
      console.error('Error updating goal progress:', error);
      return null;
    }
  }

  // =====================================================
  // Private Helper Methods
  // =====================================================

  private async analyzeCurrentState(coupleId: string): Promise<any> {
    try {
      const [analysis, progress, tasks] = await Promise.all([
        this.getRelationshipAnalysis(coupleId),
        this.getRecentProgress(coupleId),
        this.getCoachingTasks(coupleId)
      ]);

      return { analysis, progress, tasks, coupleId };
    } catch (error) {
      console.error('Error analyzing current state:', error);
      return { coupleId, analysis: null, progress: [], tasks: [] };
    }
  }

  private async getRelationshipAnalysis(coupleId: string): Promise<RelationshipAnalysis | null> {
    try {
      const { data, error } = await supabase
        .from('relationship_analysis')
        .select('*')
        .eq('couple_id', coupleId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      console.error('Error getting relationship analysis:', error);
      return null;
    }
  }

  private async getRecentProgress(coupleId: string): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('progress_tracking')
        .select('*')
        .eq('couple_id', coupleId)
        .order('recorded_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting recent progress:', error);
      return [];
    }
  }

  private async getCoachingTasks(coupleId: string): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('coaching_tasks')
        .select('*')
        .eq('couple_id', coupleId)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting coaching tasks:', error);
      return [];
    }
  }

  private async identifyGrowthOpportunities(analysis: any, focusAreas?: Domain[]): Promise<any[]> {
    const opportunities = [];

    if (analysis.analysis?.growth_areas) {
      for (const area of analysis.analysis.growth_areas) {
        if (!focusAreas || focusAreas.includes(area)) {
          opportunities.push({
            domain: area,
            priority: 'high',
            reason: `Identified as growth area in relationship analysis`
          });
        }
      }
    }

    // Add opportunities from low-performing tasks
    const incompleteTasks = analysis.tasks?.filter(t => t.status !== 'completed') || [];
    for (const task of incompleteTasks.slice(0, 3)) {
      opportunities.push({
        domain: 'responsibility',
        priority: 'medium',
        reason: `Incomplete task: ${task.title}`,
        context: task
      });
    }

    return opportunities;
  }

  private async createSmartGoals(opportunities: any[], analysis: any): Promise<GoalSuggestion[]> {
    const suggestions: GoalSuggestion[] = [];

    for (const opportunity of opportunities) {
      try {
        const suggestion = await this.createGoalSuggestionFromOpportunity(opportunity, analysis);
        if (suggestion) suggestions.push(suggestion);
      } catch (error) {
        console.error('Error creating goal suggestion:', error);
      }
    }

    return suggestions;
  }

  private async createGoalSuggestionFromOpportunity(
    opportunity: any, 
    analysis: any
  ): Promise<GoalSuggestion | null> {
    const goalTemplates = this.getGoalTemplates();
    const template = goalTemplates[opportunity.domain] || goalTemplates.default;

    const suggestedGoal: Partial<SmartGoal> = {
      goal_type: this.domainToGoalType(opportunity.domain),
      specific: template.specific.replace('{context}', opportunity.reason),
      measurable: template.measurable,
      achievable: true,
      achievable_reasoning: template.achievable_reasoning,
      relevant: template.relevant,
      time_bound: {
        target_date: this.calculateTargetDate(template.duration_weeks),
        milestones: template.milestones
      },
      ai_generated: true,
      ai_confidence: 80,
      progress_percentage: 0
    };

    return {
      suggested_goal: suggestedGoal,
      reasoning: opportunity.reason,
      supporting_data: [opportunity.domain, 'relationship_analysis'],
      urgency_score: opportunity.priority === 'high' ? 80 : 60,
      feasibility_score: 75,
      impact_score: opportunity.priority === 'high' ? 85 : 70
    };
  }

  private rankGoalSuggestions(suggestions: GoalSuggestion[]): GoalSuggestion[] {
    return suggestions.sort((a, b) => {
      const scoreA = (a.urgency_score + a.feasibility_score + a.impact_score) / 3;
      const scoreB = (b.urgency_score + b.feasibility_score + b.impact_score) / 3;
      return scoreB - scoreA;
    });
  }

  private async createDomainImprovementGoal(
    coupleId: string,
    domain: Domain,
    currentScore: number,
    analysis: RelationshipAnalysis
  ): Promise<GoalSuggestion> {
    const improvement = Math.min(20, 85 - currentScore); // Target improvement
    const targetScore = currentScore + improvement;

    const domainGoals = {
      communication: {
        title: 'Enhance Daily Communication',
        description: 'Improve communication quality through structured practice',
        metrics: [{ name: 'daily_check_ins', target: 7, unit: 'per_week' }]
      },
      trust: {
        title: 'Build Deeper Trust',
        description: 'Strengthen trust through transparency and reliability',
        metrics: [{ name: 'trust_exercises', target: 2, unit: 'per_week' }]
      },
      intimacy: {
        title: 'Deepen Physical and Emotional Intimacy',
        description: 'Create more intimate connections through dedicated time',
        metrics: [{ name: 'intimate_moments', target: 3, unit: 'per_week' }]
      },
      conflict: {
        title: 'Improve Conflict Resolution',
        description: 'Learn and practice healthy conflict resolution techniques',
        metrics: [{ name: 'conflict_resolution_practice', target: 1, unit: 'per_week' }]
      }
    };

    const goal = domainGoals[domain] || domainGoals.communication;

    return {
      suggested_goal: {
        couple_id: coupleId,
        goal_type: this.domainToGoalType(domain),
        specific: goal.description,
        measurable: goal.metrics.map(m => ({
          name: m.name,
          current_value: 0,
          target_value: m.target,
          unit: m.unit,
          tracking_method: 'manual_entry'
        })),
        achievable: true,
        achievable_reasoning: `Current score of ${currentScore} shows room for ${improvement} point improvement`,
        relevant: `Addresses identified weakness in ${domain}`,
        time_bound: {
          target_date: this.calculateTargetDate(8), // 8 weeks
          milestones: [
            {
              id: 'milestone_1',
              description: `Reach ${currentScore + improvement/2} points in ${domain}`,
              target_date: this.calculateTargetDate(4),
              completed: false,
              success_criteria: [`Consistent practice for 4 weeks`]
            },
            {
              id: 'milestone_2',
              description: `Achieve ${targetScore} points in ${domain}`,
              target_date: this.calculateTargetDate(8),
              completed: false,
              success_criteria: [`Maintain practices for 8 weeks`, `Show measurable improvement`]
            }
          ]
        },
        ai_generated: true,
        ai_confidence: 88,
        progress_percentage: 0
      },
      reasoning: `${domain} scored ${currentScore}/100, indicating significant room for improvement`,
      supporting_data: [`domain_score: ${currentScore}`, 'relationship_analysis'],
      urgency_score: 100 - currentScore, // Lower scores = higher urgency
      feasibility_score: Math.max(60, currentScore), // Higher current scores = more feasible
      impact_score: 90 - (currentScore * 0.5) // Lower scores = higher potential impact
    };
  }

  private async assessSpiritualAlignment(goalIdea: string, analysis: any): Promise<SpiritualAlignment> {
    // This would integrate spiritual insights from palmistry, astrology, etc.
    return {
      alignment_score: 75,
      relevant_insights: ['Goal aligns with current spiritual energy patterns'],
      spiritual_practices: ['meditation', 'gratitude practice'],
      energy_considerations: 'Current planetary alignments support relationship growth'
    };
  }

  private async assessPartnerAlignment(goalIdea: string, analysis: any): Promise<PartnerAlignment> {
    // This would analyze both partners' likely commitment to the goal
    return {
      both_partners_aligned: true,
      individual_commitment_scores: {
        partner_a: 85,
        partner_b: 78
      },
      shared_motivation: 'Both partners want to improve relationship quality',
      individual_motivations: {
        partner_a: 'Wants better communication',
        partner_b: 'Seeks deeper connection'
      }
    };
  }

  private async assessSeasonalOptimization(goalIdea: string): Promise<SeasonalAdaptation> {
    const currentSeason = this.getCurrentSeason();
    
    const seasonalRelevance = {
      spring: 80, // New beginnings
      summer: 60, // Adventure and activity
      autumn: 70, // Reflection and deepening
      winter: 85  // Cozy connection and planning
    };

    return {
      seasonal_relevance: seasonalRelevance[currentSeason] || 60,
      optimal_seasons: [currentSeason],
      seasonal_challenges: this.getSeasonalChallenges(currentSeason),
      adaptation_strategies: this.getAdaptationStrategies(currentSeason)
    };
  }

  private getCurrentSeason(): 'spring' | 'summer' | 'autumn' | 'winter' {
    const month = new Date().getMonth() + 1;
    if (month >= 3 && month <= 5) return 'spring';
    if (month >= 6 && month <= 8) return 'summer';
    if (month >= 9 && month <= 11) return 'autumn';
    return 'winter';
  }

  private getSeasonalChallenges(season: string): string[] {
    const challenges = {
      spring: ['Busy schedules', 'Spring cleaning distractions'],
      summer: ['Vacation planning', 'Social obligations'],
      autumn: ['Back to school/work stress', 'Weather changes'],
      winter: ['Holiday stress', 'Limited daylight', 'Seasonal depression']
    };
    
    return challenges[season as keyof typeof challenges] || [];
  }

  private getAdaptationStrategies(season: string): string[] {
    const strategies = {
      spring: ['Start fresh routines', 'Plan outdoor activities'],
      summer: ['Make time during vacations', 'Use extra daylight hours'],
      autumn: ['Create cozy indoor rituals', 'Reflect on year\'s growth'],
      winter: ['Focus on intimate indoor time', 'Plan for next year']
    };
    
    return strategies[season as keyof typeof strategies] || [];
  }

  private async makeGoalSpecific(goalIdea: string, analysis: any): Promise<string> {
    // Make the goal more specific based on analysis
    return `${goalIdea} - Specific to your relationship needs and current situation`;
  }

  private async createMeasurableMetrics(goalIdea: string): Promise<MeasurableMetric[]> {
    // Create relevant metrics based on the goal
    return [{
      name: 'progress_score',
      current_value: 0,
      target_value: 100,
      unit: 'percentage',
      tracking_method: 'weekly_assessment'
    }];
  }

  private async assessAchievability(goalIdea: string, analysis: any): Promise<string> {
    return 'Goal is achievable based on current relationship strengths and available support systems';
  }

  private async assessRelevance(goalIdea: string, analysis: any): Promise<string> {
    return 'This goal directly addresses identified growth areas and aligns with relationship priorities';
  }

  private async createTimeBoundStructure(goalIdea: string, seasonal: SeasonalAdaptation): Promise<any> {
    const targetDate = this.calculateTargetDate(8); // 8 weeks default
    
    return {
      target_date: targetDate,
      milestones: [
        {
          id: 'milestone_1',
          description: 'Initial progress and habit formation',
          target_date: this.calculateTargetDate(2),
          completed: false,
          success_criteria: ['Establish routine', 'Complete initial activities']
        },
        {
          id: 'milestone_2',
          description: 'Midpoint assessment and adjustment',
          target_date: this.calculateTargetDate(4),
          completed: false,
          success_criteria: ['Review progress', 'Make necessary adjustments']
        },
        {
          id: 'milestone_3',
          description: 'Goal completion and celebration',
          target_date: targetDate,
          completed: false,
          success_criteria: ['Achieve target metrics', 'Celebrate success']
        }
      ]
    };
  }

  private calculateTargetDate(weeksFromNow: number): string {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + (weeksFromNow * 7));
    return targetDate.toISOString();
  }

  private categorizeGoal(goalIdea: string): GoalType {
    const keywords = {
      'communication_improvement': ['communicate', 'talk', 'listen', 'conversation'],
      'intimacy_enhancement': ['intimacy', 'connection', 'closeness', 'bond'],
      'trust_building': ['trust', 'honesty', 'transparency', 'reliability'],
      'conflict_resolution': ['conflict', 'argument', 'disagreement', 'resolution'],
      'spiritual_growth': ['spiritual', 'meditate', 'energy', 'growth'],
      'shared_experience': ['together', 'activity', 'experience', 'adventure']
    };

    const lowerGoal = goalIdea.toLowerCase();
    
    for (const [type, words] of Object.entries(keywords)) {
      if (words.some(word => lowerGoal.includes(word))) {
        return type as GoalType;
      }
    }
    
    return 'personal_development';
  }

  private domainToGoalType(domain: string): GoalType {
    const mapping: Record<string, GoalType> = {
      'communication': 'communication_improvement',
      'trust': 'trust_building',
      'intimacy': 'intimacy_enhancement',
      'conflict': 'conflict_resolution',
      'culture_spirituality': 'spiritual_growth',
      'responsibility': 'personal_development',
      'time': 'shared_experience'
    };
    
    return mapping[domain] || 'personal_development';
  }

  private getGoalTemplates(): Record<string, any> {
    return {
      communication: {
        specific: 'Improve daily communication through structured check-ins and active listening practices',
        measurable: [{ name: 'daily_check_ins', target: 7, unit: 'per_week' }],
        achievable_reasoning: 'Builds on existing communication foundation',
        relevant: 'Direct impact on relationship satisfaction',
        duration_weeks: 6,
        milestones: []
      },
      trust: {
        specific: 'Build trust through transparency exercises and reliability practices',
        measurable: [{ name: 'trust_building_activities', target: 3, unit: 'per_week' }],
        achievable_reasoning: 'Gradual trust building is sustainable',
        relevant: 'Essential foundation for relationship growth',
        duration_weeks: 8,
        milestones: []
      },
      default: {
        specific: 'Work on relationship improvement in identified area: {context}',
        measurable: [{ name: 'improvement_activities', target: 3, unit: 'per_week' }],
        achievable_reasoning: 'Builds on current relationship strengths',
        relevant: 'Addresses specific relationship needs',
        duration_weeks: 6,
        milestones: []
      }
    };
  }

  private generateGoalId(): string {
    return `goal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async assessIndividualAlignment(userId: string, goalId: string): Promise<any> {
    // This would analyze individual user data for goal alignment
    return {
      commitment: 80,
      motivation: 'Wants to improve relationship quality'
    };
  }

  private findSharedMotivation(alignmentA: any, alignmentB: any): string {
    return 'Both partners want to strengthen their relationship bond';
  }

  private createDefaultPartnerAlignment(): PartnerAlignment {
    return {
      both_partners_aligned: true,
      individual_commitment_scores: {
        partner_a: 75,
        partner_b: 75
      },
      shared_motivation: 'Mutual desire for relationship growth',
      individual_motivations: {
        partner_a: 'Personal growth and connection',
        partner_b: 'Relationship improvement and happiness'
      }
    };
  }

  private adjustTimelineForSeason(
    currentTimeline: any,
    season: string,
    adaptation: SeasonalAdaptation
  ): any {
    // Adjust timeline based on seasonal considerations
    return currentTimeline;
  }

  private async initializeMilestoneTracking(goal: SmartGoal): Promise<void> {
    try {
      // Initialize milestone tracking in database
      for (const milestone of goal.time_bound.milestones) {
        await supabase.from('goal_milestones').insert({
          goal_id: goal.id,
          milestone_id: milestone.id,
          description: milestone.description,
          target_date: milestone.target_date,
          completed: false
        });
      }
    } catch (error) {
      console.error('Error initializing milestone tracking:', error);
    }
  }
}

// =====================================================
// Export singleton instance
// =====================================================

export const goalEngine = new SmartGoalEngine();
export default goalEngine;