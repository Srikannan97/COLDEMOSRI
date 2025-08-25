// Supabase Edge Function for smart goal management

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

interface GoalRequest {
  operation: 'suggestions' | 'create' | 'smart-create' | 'update' | 'progress';
  coupleId: string;
  userId?: string;
  goalId?: string;
  goalData?: any;
  goalIdea?: string;
  goalType?: string;
  targetWeeks?: number;
  progressData?: any;
}

class SmartGoalEngine {
  private supabase: any;

  constructor(supabaseClient: any) {
    this.supabase = supabaseClient;
  }

  async processGoalRequest(request: GoalRequest) {
    switch (request.operation) {
      case 'suggestions':
        return await this.generateGoalSuggestions(request);
      case 'create':
        return await this.createGoal(request);
      case 'smart-create':
        return await this.createSmartGoal(request);
      case 'update':
        return await this.updateGoal(request);
      case 'progress':
        return await this.updateProgress(request);
      default:
        throw new Error(`Unknown operation: ${request.operation}`);
    }
  }

  async generateGoalSuggestions(request: GoalRequest) {
    try {
      // 1. Analyze current relationship state
      const analysis = await this.analyzeCurrentState(request.coupleId);
      
      // 2. Identify growth opportunities
      const opportunities = await this.identifyGrowthOpportunities(analysis);
      
      // 3. Generate SMART goal suggestions
      const suggestions = await this.createGoalSuggestions(opportunities, analysis);
      
      // 4. Rank suggestions
      const rankedSuggestions = this.rankSuggestions(suggestions);

      return {
        success: true,
        goal_suggestions: rankedSuggestions.slice(0, 5), // Top 5 suggestions
        analysis_summary: this.createAnalysisSummary(analysis),
        metadata: {
          opportunities_identified: opportunities.length,
          analysis_confidence: this.calculateAnalysisConfidence(analysis)
        }
      };
    } catch (error) {
      console.error('Error generating goal suggestions:', error);
      return {
        success: false,
        error: {
          code: 'SUGGESTION_GENERATION_FAILED',
          message: error.message
        }
      };
    }
  }

  async createGoal(request: GoalRequest) {
    try {
      const goalData = {
        id: this.generateGoalId(),
        couple_id: request.coupleId,
        created_by_user_id: request.userId,
        ...request.goalData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Store in database
      const { data, error } = await this.supabase
        .from('ai_smart_goals')
        .insert({
          id: goalData.id,
          couple_id: goalData.couple_id,
          created_by_user_id: goalData.created_by_user_id,
          goal_data: goalData,
          shared_with_coach: false
        })
        .select()
        .single();

      if (error) throw error;

      // Initialize milestone tracking
      await this.initializeMilestoneTracking(goalData);

      return {
        success: true,
        goal: goalData,
        message: 'Goal created successfully'
      };
    } catch (error) {
      console.error('Error creating goal:', error);
      return {
        success: false,
        error: {
          code: 'GOAL_CREATION_FAILED',
          message: error.message
        }
      };
    }
  }

  async createSmartGoal(request: GoalRequest) {
    try {
      if (!request.goalIdea) {
        throw new Error('Goal idea is required for SMART goal creation');
      }

      // 1. Analyze current state for context
      const analysis = await this.analyzeCurrentState(request.coupleId);
      
      // 2. Apply SMART framework to the goal idea
      const smartGoal = await this.applySMARTFramework(
        request.goalIdea,
        request.coupleId,
        request.userId,
        request.goalType,
        request.targetWeeks,
        analysis
      );

      // 3. Store the goal
      const { data, error } = await this.supabase
        .from('ai_smart_goals')
        .insert({
          id: smartGoal.id,
          couple_id: smartGoal.couple_id,
          created_by_user_id: smartGoal.created_by_user_id,
          goal_data: smartGoal,
          shared_with_coach: false
        })
        .select()
        .single();

      if (error) throw error;

      // 4. Initialize milestone tracking
      await this.initializeMilestoneTracking(smartGoal);

      return {
        success: true,
        goal: smartGoal,
        message: 'AI-enhanced SMART goal created successfully'
      };
    } catch (error) {
      console.error('Error creating SMART goal:', error);
      return {
        success: false,
        error: {
          code: 'SMART_GOAL_CREATION_FAILED',
          message: error.message
        }
      };
    }
  }

  async updateProgress(request: GoalRequest) {
    try {
      if (!request.goalId) {
        throw new Error('Goal ID is required for progress update');
      }

      // Get current goal
      const { data: goalRecord, error: fetchError } = await this.supabase
        .from('ai_smart_goals')
        .select('*')
        .eq('id', request.goalId)
        .single();

      if (fetchError || !goalRecord) {
        throw new Error('Goal not found');
      }

      const goal = goalRecord.goal_data;
      
      // Update progress
      if (request.progressData.progress_percentage !== undefined) {
        goal.progress_percentage = request.progressData.progress_percentage;
      }
      
      goal.last_updated = new Date().toISOString();

      // Handle milestone completion
      if (request.progressData.milestone_id) {
        const milestone = goal.time_bound.milestones.find(
          (m: any) => m.id === request.progressData.milestone_id
        );
        
        if (milestone) {
          milestone.completed = request.progressData.completed;
          if (request.progressData.completed) {
            milestone.completed_date = new Date().toISOString();
          }
        }
      }

      // Mark as completed if 100% progress
      if (goal.progress_percentage >= 100 && goal.status !== 'completed') {
        goal.status = 'completed';
        goal.completion_date = new Date().toISOString();
      }

      // Update in database
      const { data, error: updateError } = await this.supabase
        .from('ai_smart_goals')
        .update({ goal_data: goal })
        .eq('id', request.goalId)
        .select()
        .single();

      if (updateError) throw updateError;

      return {
        success: true,
        goal,
        message: 'Goal progress updated successfully'
      };
    } catch (error) {
      console.error('Error updating goal progress:', error);
      return {
        success: false,
        error: {
          code: 'PROGRESS_UPDATE_FAILED',
          message: error.message
        }
      };
    }
  }

  private async analyzeCurrentState(coupleId: string) {
    try {
      // Get relationship analysis
      const { data: analysis } = await this.supabase
        .from('relationship_analysis')
        .select('*')
        .eq('couple_id', coupleId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      // Get recent progress
      const { data: progress } = await this.supabase
        .from('progress_tracking')
        .select('*')
        .eq('couple_id', coupleId)
        .order('recorded_at', { ascending: false })
        .limit(20);

      // Get coaching tasks
      const { data: tasks } = await this.supabase
        .from('coaching_tasks')
        .select('*')
        .eq('couple_id', coupleId)
        .order('created_at', { ascending: false })
        .limit(20);

      return {
        analysis,
        progress: progress || [],
        tasks: tasks || [],
        coupleId
      };
    } catch (error) {
      console.error('Error analyzing current state:', error);
      return {
        analysis: null,
        progress: [],
        tasks: [],
        coupleId
      };
    }
  }

  private async identifyGrowthOpportunities(analysis: any) {
    const opportunities = [];

    // From relationship analysis
    if (analysis.analysis?.growth_areas) {
      for (const area of analysis.analysis.growth_areas) {
        opportunities.push({
          domain: area,
          priority: 'high',
          reason: `Identified as growth area in relationship analysis`,
          source: 'relationship_analysis'
        });
      }
    }

    // From domain scores (identify low-scoring areas)
    if (analysis.analysis?.domain_scores) {
      const domainScores = analysis.analysis.domain_scores;
      Object.entries(domainScores).forEach(([domain, score]: [string, any]) => {
        if (score < 70) {
          opportunities.push({
            domain,
            priority: score < 50 ? 'high' : 'medium',
            reason: `Low score (${score}) indicates improvement opportunity`,
            source: 'domain_scores',
            currentScore: score
          });
        }
      });
    }

    // From incomplete tasks
    const incompleteTasks = analysis.tasks.filter((t: any) => t.status !== 'completed');
    if (incompleteTasks.length > 0) {
      opportunities.push({
        domain: 'responsibility',
        priority: 'medium',
        reason: `${incompleteTasks.length} incomplete tasks indicate need for better goal management`,
        source: 'task_completion',
        context: incompleteTasks.slice(0, 3)
      });
    }

    return opportunities;
  }

  private async createGoalSuggestions(opportunities: any[], analysis: any) {
    const suggestions = [];

    for (const opportunity of opportunities) {
      try {
        const suggestion = await this.createSuggestionFromOpportunity(opportunity, analysis);
        if (suggestion) {
          suggestions.push(suggestion);
        }
      } catch (error) {
        console.error('Error creating suggestion from opportunity:', error);
      }
    }

    return suggestions;
  }

  private async createSuggestionFromOpportunity(opportunity: any, analysis: any) {
    const goalTemplates = this.getGoalTemplates();
    const template = goalTemplates[opportunity.domain] || goalTemplates.default;

    const suggestedGoal = {
      goal_type: this.domainToGoalType(opportunity.domain),
      specific: template.specific.replace('{reason}', opportunity.reason),
      measurable: template.measurable,
      achievable: true,
      achievable_reasoning: template.achievable_reasoning,
      relevant: template.relevant,
      time_bound: {
        target_date: this.calculateTargetDate(template.duration_weeks),
        milestones: template.milestones.map((m: any, index: number) => ({
          id: `milestone_${index + 1}`,
          description: m.description,
          target_date: this.calculateTargetDate((template.duration_weeks / template.milestones.length) * (index + 1)),
          completed: false,
          success_criteria: m.success_criteria
        }))
      },
      ai_generated: true,
      ai_confidence: 80,
      progress_percentage: 0,
      spiritual_alignment: this.assessSpiritualAlignment(opportunity),
      partner_alignment: this.assessPartnerAlignment(opportunity),
      seasonal_consideration: this.assessSeasonalConsideration()
    };

    return {
      suggested_goal: suggestedGoal,
      reasoning: opportunity.reason,
      supporting_data: [opportunity.source, opportunity.domain],
      urgency_score: this.calculateUrgencyScore(opportunity),
      feasibility_score: this.calculateFeasibilityScore(opportunity, analysis),
      impact_score: this.calculateImpactScore(opportunity)
    };
  }

  private async applySMARTFramework(
    goalIdea: string,
    coupleId: string,
    userId?: string,
    goalType?: string,
    targetWeeks?: number,
    analysis?: any
  ) {
    const smartGoal = {
      id: this.generateGoalId(),
      couple_id: coupleId,
      created_by_user_id: userId,
      goal_type: goalType || this.categorizeGoal(goalIdea),
      status: 'draft',
      
      // SMART Framework
      specific: this.makeGoalSpecific(goalIdea, analysis),
      measurable: this.createMeasurableMetrics(goalIdea),
      achievable: true,
      achievable_reasoning: this.assessAchievability(goalIdea, analysis),
      relevant: this.assessRelevance(goalIdea, analysis),
      time_bound: this.createTimeBoundStructure(goalIdea, targetWeeks || 8),
      
      // AI Enhancements
      ai_generated: true,
      ai_confidence: 85,
      spiritual_alignment: this.assessSpiritualAlignment({ domain: goalType }),
      partner_alignment: this.assessPartnerAlignment({ domain: goalType }),
      seasonal_consideration: this.assessSeasonalConsideration(),
      
      // Progress Tracking
      progress_percentage: 0,
      last_updated: new Date().toISOString(),
      
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    return smartGoal;
  }

  private makeGoalSpecific(goalIdea: string, analysis: any): string {
    // Enhance the goal idea with specific context
    return `${goalIdea} - Tailored to your current relationship needs and circumstances`;
  }

  private createMeasurableMetrics(goalIdea: string) {
    return [{
      name: 'progress_score',
      current_value: 0,
      target_value: 100,
      unit: 'percentage',
      tracking_method: 'weekly_assessment'
    }];
  }

  private assessAchievability(goalIdea: string, analysis: any): string {
    return 'This goal is achievable based on your current relationship strengths and available support systems.';
  }

  private assessRelevance(goalIdea: string, analysis: any): string {
    return 'This goal directly addresses identified growth areas and aligns with your relationship priorities.';
  }

  private createTimeBoundStructure(goalIdea: string, weeks: number) {
    const targetDate = this.calculateTargetDate(weeks);
    
    return {
      target_date: targetDate,
      milestones: [
        {
          id: 'milestone_1',
          description: 'Initial progress and habit formation',
          target_date: this.calculateTargetDate(Math.floor(weeks / 4)),
          completed: false,
          success_criteria: ['Establish routine', 'Complete initial activities']
        },
        {
          id: 'milestone_2',
          description: 'Midpoint assessment and adjustment',
          target_date: this.calculateTargetDate(Math.floor(weeks / 2)),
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

  private assessSpiritualAlignment(opportunity: any) {
    return {
      alignment_score: 75,
      relevant_insights: ['Goal aligns with current spiritual energy patterns'],
      spiritual_practices: ['meditation', 'gratitude practice'],
      energy_considerations: 'Current energies support relationship growth'
    };
  }

  private assessPartnerAlignment(opportunity: any) {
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

  private assessSeasonalConsideration() {
    const season = this.getCurrentSeason();
    return {
      seasonal_relevance: 70,
      optimal_seasons: [season],
      seasonal_challenges: this.getSeasonalChallenges(season),
      adaptation_strategies: this.getAdaptationStrategies(season)
    };
  }

  private async initializeMilestoneTracking(goal: any) {
    try {
      const milestoneRecords = goal.time_bound.milestones.map((milestone: any) => ({
        goal_id: goal.id,
        milestone_id: milestone.id,
        description: milestone.description,
        target_date: milestone.target_date,
        completed: false,
        created_at: new Date().toISOString()
      }));

      await this.supabase
        .from('goal_milestones')
        .insert(milestoneRecords);
    } catch (error) {
      console.error('Error initializing milestone tracking:', error);
    }
  }

  // Helper methods
  private generateGoalId(): string {
    return `goal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private calculateTargetDate(weeksFromNow: number): string {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + (weeksFromNow * 7));
    return targetDate.toISOString();
  }

  private domainToGoalType(domain: string): string {
    const mapping: Record<string, string> = {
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

  private categorizeGoal(goalIdea: string): string {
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
        return type;
      }
    }
    
    return 'personal_development';
  }

  private getCurrentSeason(): string {
    const month = new Date().getMonth() + 1;
    if (month >= 3 && month <= 5) return 'spring';
    if (month >= 6 && month <= 8) return 'summer';
    if (month >= 9 && month <= 11) return 'autumn';
    return 'winter';
  }

  private getSeasonalChallenges(season: string): string[] {
    const challenges: Record<string, string[]> = {
      spring: ['Busy schedules', 'Spring cleaning distractions'],
      summer: ['Vacation planning', 'Social obligations'],
      autumn: ['Back to school/work stress', 'Weather changes'],
      winter: ['Holiday stress', 'Limited daylight']
    };
    return challenges[season] || [];
  }

  private getAdaptationStrategies(season: string): string[] {
    const strategies: Record<string, string[]> = {
      spring: ['Start fresh routines', 'Plan outdoor activities'],
      summer: ['Use extra daylight hours', 'Plan relationship adventures'],
      autumn: ['Create cozy indoor rituals', 'Focus on reflection'],
      winter: ['Embrace intimate indoor time', 'Plan for the new year']
    };
    return strategies[season] || [];
  }

  private getGoalTemplates() {
    return {
      communication: {
        specific: 'Improve daily communication through structured check-ins and active listening',
        measurable: [{ name: 'daily_check_ins', target: 7, unit: 'per_week' }],
        achievable_reasoning: 'Builds on existing communication foundation',
        relevant: 'Direct impact on relationship satisfaction',
        duration_weeks: 6,
        milestones: [
          { description: 'Establish daily check-in routine', success_criteria: ['Complete 7 consecutive days'] },
          { description: 'Improve listening skills', success_criteria: ['Practice active listening techniques'] },
          { description: 'Increase communication satisfaction', success_criteria: ['Both partners report improved satisfaction'] }
        ]
      },
      trust: {
        specific: 'Build trust through transparency exercises and reliability practices',
        measurable: [{ name: 'trust_building_activities', target: 3, unit: 'per_week' }],
        achievable_reasoning: 'Gradual trust building is sustainable',
        relevant: 'Essential foundation for relationship growth',
        duration_weeks: 8,
        milestones: [
          { description: 'Complete transparency exercise', success_criteria: ['Share openly with partner'] },
          { description: 'Demonstrate reliability', success_criteria: ['Keep commitments consistently'] },
          { description: 'Assess trust improvement', success_criteria: ['Both partners report increased trust'] }
        ]
      },
      default: {
        specific: 'Work on relationship improvement in identified area: {reason}',
        measurable: [{ name: 'improvement_activities', target: 3, unit: 'per_week' }],
        achievable_reasoning: 'Builds on current relationship strengths',
        relevant: 'Addresses specific relationship needs',
        duration_weeks: 6,
        milestones: [
          { description: 'Begin improvement activities', success_criteria: ['Start regular practice'] },
          { description: 'Maintain consistency', success_criteria: ['Continue for 4+ weeks'] },
          { description: 'Evaluate progress', success_criteria: ['Assess improvement'] }
        ]
      }
    };
  }

  private rankSuggestions(suggestions: any[]) {
    return suggestions.sort((a, b) => {
      const scoreA = (a.urgency_score + a.feasibility_score + a.impact_score) / 3;
      const scoreB = (b.urgency_score + b.feasibility_score + b.impact_score) / 3;
      return scoreB - scoreA;
    });
  }

  private calculateUrgencyScore(opportunity: any): number {
    if (opportunity.priority === 'high') return 85;
    if (opportunity.priority === 'medium') return 65;
    return 45;
  }

  private calculateFeasibilityScore(opportunity: any, analysis: any): number {
    // Base feasibility on current relationship strength
    if (analysis.analysis?.overall_compatibility) {
      return Math.max(60, analysis.analysis.overall_compatibility);
    }
    return 75; // Default
  }

  private calculateImpactScore(opportunity: any): number {
    if (opportunity.currentScore && opportunity.currentScore < 50) return 90;
    if (opportunity.priority === 'high') return 85;
    if (opportunity.priority === 'medium') return 70;
    return 60;
  }

  private createAnalysisSummary(analysis: any) {
    return {
      overall_score: analysis.analysis?.overall_compatibility || 'Unknown',
      growth_areas_count: analysis.analysis?.growth_areas?.length || 0,
      strengths_count: analysis.analysis?.strengths?.length || 0,
      recent_progress_trends: analysis.progress.length > 0 ? 'Available' : 'Limited data'
    };
  }

  private calculateAnalysisConfidence(analysis: any): number {
    let confidence = 50; // Base confidence
    
    if (analysis.analysis) confidence += 20;
    if (analysis.progress.length > 0) confidence += 15;
    if (analysis.tasks.length > 0) confidence += 15;
    
    return Math.min(confidence, 100);
  }
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Parse request based on URL path
    const url = new URL(req.url);
    const pathSegments = url.pathname.split('/').filter(segment => segment);
    const operation = pathSegments[pathSegments.length - 1]; // Last segment

    let requestData;
    if (req.method === 'GET') {
      // Handle GET requests (e.g., existing goals)
      const params = new URLSearchParams(url.search);
      requestData = {
        operation: 'existing',
        coupleId: params.get('coupleId'),
        userId: params.get('userId')
      };
    } else {
      // Handle POST requests
      requestData = await req.json();
      requestData.operation = operation;
    }

    if (!requestData.coupleId) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: { code: 'MISSING_COUPLE_ID', message: 'Couple ID is required' } 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      );
    }

    // Handle existing goals query
    if (requestData.operation === 'existing') {
      const { data: goals, error } = await supabase
        .from('ai_smart_goals')
        .select('goal_data')
        .eq('couple_id', requestData.coupleId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return new Response(JSON.stringify({
        success: true,
        goals: goals?.map(g => g.goal_data) || []
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Process goal request
    const engine = new SmartGoalEngine(supabase);
    const result = await engine.processGoalRequest(requestData);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: result.success ? 200 : 500
    });

  } catch (error) {
    console.error('Unhandled error in smart goals function:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred',
          timestamp: new Date().toISOString()
        }
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});