import { supabase } from './supabase';
import type { Domain } from '../types/database';

interface AssessmentData {
  domain: Domain;
  partner_a_score: number;
  partner_b_score: number;
  gap: number;
}

export const generateCoachingPlan = async (coupleId: string) => {
  try {
    // Get assessment results
    const { data: domainScores, error: scoresError } = await supabase
      .from('v_partner_domain_scores')
      .select('*')
      .eq('couple_id', coupleId);

    if (scoresError) throw scoresError;

    if (!domainScores || domainScores.length === 0) {
      throw new Error('No assessment data found');
    }

    // Calculate risk index
    const { data: riskData, error: riskError } = await supabase
      .from('v_couple_risk_index')
      .select('*')
      .eq('couple_id', coupleId)
      .single();

    if (riskError && riskError.code !== 'PGRST116') throw riskError;

    // Group scores by domain and calculate gaps
    const domainAnalysis = domainScores.reduce((acc, score) => {
      if (!acc[score.domain]) {
        acc[score.domain] = { A: 0, B: 0 };
      }
      acc[score.domain][score.partner_label] = score.score_0_100;
      return acc;
    }, {} as Record<string, { A: number; B: number }>);

    const domainGaps = Object.entries(domainAnalysis).map(([domain, scores]) => ({
      domain: domain as Domain,
      partner_a_score: scores.A,
      partner_b_score: scores.B,
      gap: Math.abs(scores.A - scores.B)
    }));

    // Identify priority areas (highest gaps and lowest scores)
    const priorityDomains = domainGaps
      .sort((a, b) => {
        const aAvg = (a.partner_a_score + a.partner_b_score) / 2;
        const bAvg = (b.partner_a_score + b.partner_b_score) / 2;
        return (b.gap * 0.6 + (100 - bAvg) * 0.4) - (a.gap * 0.6 + (100 - aAvg) * 0.4);
      })
      .slice(0, 3);

    // Generate analysis insights
    const analysis = await generateAnalysisInsights(domainGaps, riskData?.risk_index_0_100 || 0);

    // Create relationship analysis record
    const { data: analysisRecord, error: analysisError } = await supabase
      .from('relationship_analysis')
      .insert({
        couple_id: coupleId,
        domain_scores: domainGaps,
        risk_index: riskData?.risk_index_0_100 || 0,
        overall_compatibility: domainGaps.reduce((sum, d) => sum + (d.partner_a_score + d.partner_b_score) / 2, 0) / domainGaps.length,
        strengths: analysis.strengths,
        growth_areas: analysis.growthAreas,
        recommendations: analysis.recommendations
      })
      .select()
      .single();

    if (analysisError) throw analysisError;

    // Create coaching plan
    const planDescription = generatePlanDescription(priorityDomains, riskData?.risk_index_0_100 || 0);
    
    const { data: coachingPlan, error: planError } = await supabase
      .from('coaching_plans')
      .insert({
        couple_id: coupleId,
        plan_type: 'automated',
        title: 'Personalized Relationship Enhancement Plan',
        description: planDescription,
        priority_domains: priorityDomains.map(d => d.domain),
        duration_weeks: calculateDurationWeeks(riskData?.risk_index_0_100 || 0),
        is_active: true
      })
      .select()
      .single();

    if (planError) throw planError;

    // Generate tasks for each partner
    await generateCoachingTasks(coupleId, coachingPlan.id, priorityDomains);

    return { coachingPlan, analysis: analysisRecord };

  } catch (error) {
    console.error('Failed to generate coaching plan:', error);
    throw error;
  }
};

const generateAnalysisInsights = async (domainGaps: AssessmentData[], riskIndex: number) => {
  const avgScore = domainGaps.reduce((sum, d) => sum + (d.partner_a_score + d.partner_b_score) / 2, 0) / domainGaps.length;
  
  // Identify strengths (high scores, low gaps)
  const strengths = domainGaps
    .filter(d => (d.partner_a_score + d.partner_b_score) / 2 > 75 && d.gap < 15)
    .map(d => `Strong ${d.domain.replace('_', ' ')} foundation`)
    .slice(0, 3);

  // Identify growth areas (low scores or high gaps)
  const growthAreas = domainGaps
    .filter(d => (d.partner_a_score + d.partner_b_score) / 2 < 60 || d.gap > 20)
    .map(d => d.gap > 20 ? 
      `Align perspectives on ${d.domain.replace('_', ' ')}` : 
      `Strengthen ${d.domain.replace('_', ' ')} skills`
    )
    .slice(0, 3);

  // Generate recommendations
  let recommendations = '';
  if (riskIndex > 50) {
    recommendations = 'Consider professional coaching support to address high-priority areas and improve relationship stability.';
  } else if (riskIndex > 20) {
    recommendations = 'Focus on the identified growth areas through regular practice and open communication.';
  } else {
    recommendations = 'Continue building on your strong foundation with consistent relationship maintenance practices.';
  }

  return { strengths, growthAreas, recommendations };
};

const generatePlanDescription = (priorityDomains: AssessmentData[], riskIndex: number) => {
  const domainNames = priorityDomains.map(d => d.domain.replace('_', ' ')).join(', ');
  
  return `This personalized plan focuses on your top priority areas: ${domainNames}. ` +
    `Based on your assessment results and ${riskIndex > 50 ? 'elevated' : riskIndex > 20 ? 'moderate' : 'low'} risk profile, ` +
    `this plan includes targeted exercises and coaching tasks to strengthen your relationship foundation.`;
};

const calculateDurationWeeks = (riskIndex: number) => {
  if (riskIndex > 50) return 12; // High risk - longer program
  if (riskIndex > 20) return 8;  // Moderate risk
  return 6; // Low risk - maintenance program
};

const generateCoachingTasks = async (coupleId: string, planId: string, priorityDomains: AssessmentData[]) => {
  const taskTemplates = {
    communication: [
      {
        title: 'Daily Check-in Practice',
        description: 'Spend 10 minutes each evening sharing highlights and challenges from your day without offering solutions.',
        duration: 10,
        priority: 'high'
      },
      {
        title: 'Active Listening Exercise',
        description: 'Practice reflecting back what you hear before responding. Take turns being speaker and listener.',
        duration: 15,
        priority: 'medium'
      }
    ],
    trust: [
      {
        title: 'Vulnerability Practice',
        description: 'Share one small fear or insecurity with your partner each week in a safe, supportive environment.',
        duration: 20,
        priority: 'high'
      },
      {
        title: 'Promise Keeping Tracker',
        description: 'Make and keep small daily promises to each other. Track completion for one week.',
        duration: 5,
        priority: 'medium'
      }
    ],
    conflict: [
      {
        title: 'Pause and Breathe Technique',
        description: 'When conflict arises, practice taking a 5-minute break before continuing the discussion.',
        duration: 5,
        priority: 'high'
      },
      {
        title: 'I-Statement Practice',
        description: 'Reframe complaints using "I feel..." statements instead of "You always..." statements.',
        duration: 15,
        priority: 'medium'
      }
    ],
    intimacy: [
      {
        title: 'Appreciation Expression',
        description: 'Express one specific thing you appreciate about your partner daily for one week.',
        duration: 5,
        priority: 'medium'
      },
      {
        title: 'Physical Affection Goal',
        description: 'Increase non-sexual physical touch (hand-holding, hugs) by 20% this week.',
        duration: 10,
        priority: 'high'
      }
    ],
    time: [
      {
        title: 'Device-Free Time',
        description: 'Establish 30 minutes of device-free quality time together daily.',
        duration: 30,
        priority: 'high'
      },
      {
        title: 'Weekly Date Planning',
        description: 'Plan and execute one meaningful date activity together this week.',
        duration: 120,
        priority: 'medium'
      }
    ]
  };

  // Get couple members to assign tasks
  const { data: members, error: membersError } = await supabase
    .from('couple_members')
    .select('user_id, label')
    .eq('couple_id', coupleId);

  if (membersError) throw membersError;

  const tasks = [];

  for (const domain of priorityDomains) {
    const templates = taskTemplates[domain.domain as keyof typeof taskTemplates] || [];
    
    for (const template of templates) {
      // Create tasks for both partners
      for (const member of members) {
        tasks.push({
          coaching_plan_id: planId,
          couple_id: coupleId,
          assigned_to: member.user_id,
          title: template.title,
          description: template.description,
          task_type: 'exercise',
          priority: template.priority,
          estimated_duration: template.duration,
          due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 week from now
          status: 'assigned'
        });
      }
    }
  }

  // Insert all tasks
  const { error: tasksError } = await supabase
    .from('coaching_tasks')
    .insert(tasks);

  if (tasksError) throw tasksError;

  return tasks;
};