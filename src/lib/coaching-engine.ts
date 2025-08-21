import { supabase } from './supabase';
import * as database from './database';
import type { Domain } from '../types/database';

interface AssessmentData {
  domain: Domain;
  partner_a_score: number;
  partner_b_score: number;
  gap: number;
}

export const generateCoachingPlan = async (coupleId: string) => {
  try {
    console.log('Generating coaching plan for couple:', coupleId);

    // Get spiritual insights data for enhanced analysis
    const spiritualInsights = await gatherSpiritualInsights(coupleId);

    // Get assessment results
    const domainScores = await database.getPartnerDomainScores(coupleId);
    
    if (!domainScores || domainScores.length === 0) {
      throw new Error('No assessment data found for this couple');
    }

    // Calculate risk index
    const riskData = await database.getCoupleRiskIndex(coupleId);
    const riskIndex = riskData?.risk_index_0_100 || 0;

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
      partner_a_score: scores.A || 0,
      partner_b_score: scores.B || 0,
      gap: Math.abs((scores.A || 0) - (scores.B || 0))
    }));

    // Identify priority areas (highest gaps and lowest scores)
    const priorityDomains = domainGaps
      .sort((a, b) => {
        const aAvg = (a.partner_a_score + a.partner_b_score) / 2;
        const bAvg = (b.partner_a_score + b.partner_b_score) / 2;
        return (b.gap * 0.6 + (100 - bAvg) * 0.4) - (a.gap * 0.6 + (100 - aAvg) * 0.4);
      })
      .slice(0, 3);

    // Generate enhanced analysis insights with spiritual data
    const analysis = await generateEnhancedAnalysisInsights(domainGaps, riskIndex, spiritualInsights);

    // Create relationship analysis record
    const analysisRecord = await database.createRelationshipAnalysis({
      couple_id: coupleId,
      domain_scores: domainGaps,
      risk_index: riskIndex,
      overall_compatibility: domainGaps.reduce((sum, d) => sum + (d.partner_a_score + d.partner_b_score) / 2, 0) / domainGaps.length,
      strengths: analysis.strengths,
      growth_areas: analysis.growthAreas,
      recommendations: analysis.recommendations
    });

    // Create coaching plan
    const planDescription = generateEnhancedPlanDescription(priorityDomains, riskIndex, spiritualInsights);
    
    const coachingPlan = await database.createCoachingPlan({
      couple_id: coupleId,
      plan_type: 'automated',
      title: 'Personalized Relationship Enhancement Plan',
      description: planDescription,
      priority_domains: priorityDomains.map(d => d.domain),
      duration_weeks: calculateDurationWeeks(riskIndex)
    });

    // Generate tasks for each partner
    await generateEnhancedCoachingTasks(coupleId, coachingPlan.id, priorityDomains, spiritualInsights);

    console.log('Coaching plan generated successfully');
    return { coachingPlan, analysis: analysisRecord };

  } catch (error) {
    console.error('Failed to generate coaching plan:', error);
    throw error;
  }
};

const gatherSpiritualInsights = async (coupleId: string) => {
  try {
    const [palmistry, astrology, numerology, handwriting] = await Promise.all([
      database.supabase.from('palmistry_submissions').select('*').eq('couple_id', coupleId),
      database.supabase.from('astrology_birthdata').select('*').eq('couple_id', coupleId),
      database.supabase.from('numerology_profiles').select('*').eq('couple_id', coupleId),
      database.supabase.from('document_attachments').select('*').eq('entity_id', coupleId).eq('entity_type', 'handwriting_sample')
    ]);

    // Get additional spiritual context data
    const additionalData = await database.supabase
      .from('document_attachments')
      .select('*')
      .eq('entity_id', coupleId)
      .in('entity_type', ['palmistry_additional', 'astrology_additional', 'numerology_additional']);

    return {
      palmistry: palmistry.data || [],
      astrology: astrology.data || [],
      numerology: numerology.data || [],
      handwriting: handwriting.data || [],
      additionalContext: additionalData.data || []
    };
  } catch (error) {
    console.warn('Failed to gather spiritual insights:', error);
    return { palmistry: [], astrology: [], numerology: [], handwriting: [], additionalContext: [] };
  }
};
const generateEnhancedAnalysisInsights = async (domainGaps: AssessmentData[], riskIndex: number, spiritualInsights?: any) => {
  const avgScore = domainGaps.reduce((sum, d) => sum + (d.partner_a_score + d.partner_b_score) / 2, 0) / domainGaps.length;
  
  // Identify strengths (high scores, low gaps)
  const strengths = domainGaps
    .filter(d => (d.partner_a_score + d.partner_b_score) / 2 > 75 && d.gap < 15)
    .map(d => `Strong ${d.domain.replace('_', ' ')} foundation`)
    .slice(0, 3);

  // Enhanced spiritual insights integration
  if (spiritualInsights) {
    if (spiritualInsights.palmistry.length > 0) {
      strengths.push('Palmistry reveals complementary personality traits');
    }
    if (spiritualInsights.numerology.length > 0) {
      const numerologyData = spiritualInsights.numerology[0];
      if (numerologyData.life_path) {
        strengths.push(`Life Path ${numerologyData.life_path} supports relationship growth`);
      }
    }
    if (spiritualInsights.astrology.length > 0) {
      strengths.push('Vedic astrology indicates strong compatibility factors');
    }
    if (spiritualInsights.handwriting.length > 0) {
      strengths.push('Handwriting analysis shows compatible communication styles');
    }
  }

  // Identify growth areas (low scores or high gaps)
  const growthAreas = domainGaps
    .filter(d => (d.partner_a_score + d.partner_b_score) / 2 < 60 || d.gap > 20)
    .map(d => d.gap > 20 ? 
      `Align perspectives on ${d.domain.replace('_', ' ')}` : 
      `Strengthen ${d.domain.replace('_', ' ')} skills`
    )
    .slice(0, 3);

  // Add spiritual insights for growth areas
  if (spiritualInsights && spiritualInsights.numerology.length > 0) {
    const numerologyData = spiritualInsights.numerology[0];
    if (numerologyData.expression && numerologyData.soul_urge) {
      growthAreas.push('Align Expression and Soul Urge numbers for authentic communication');
    }
  }

  // Generate recommendations
  let recommendations = '';
  if (riskIndex > 50) {
    recommendations = 'Focus on high-priority areas with professional coaching support. Your spiritual insights reveal both challenges and hidden strengths that can accelerate healing and growth when properly understood and applied.';
  } else if (riskIndex > 20) {
    recommendations = 'Build on your solid foundation by addressing identified growth areas. Your spiritual analysis shows excellent compatibility potential - focus on practical application of these insights.';
  } else {
    recommendations = 'Your relationship shows excellent health and compatibility. Use your spiritual insights to deepen intimacy and maintain your strong connection through continued growth and appreciation practices.';
  }

  // Integrate specific spiritual recommendations
  if (spiritualInsights) {
    if (spiritualInsights.palmistry.length > 0) {
      recommendations += ' Palmistry insights can guide you in understanding each other\'s natural personality traits and working with them constructively.';
    }
    if (spiritualInsights.astrology.length > 0) {
      recommendations += ' Vedic astrology provides timing guidance for major relationship decisions and understanding cyclical patterns.';
    }
    if (spiritualInsights.handwriting.length > 0) {
      recommendations += ' Handwriting analysis reveals communication patterns that can help you adapt your styles for better understanding.';
    }
  }

  return { strengths, growthAreas, recommendations };
};

const generateEnhancedPlanDescription = (priorityDomains: AssessmentData[], riskIndex: number, spiritualInsights?: any) => {
  const domainNames = priorityDomains.map(d => d.domain.replace('_', ' ')).join(', ');
  
  let description = `This comprehensive personalized plan focuses on your top priority areas: ${domainNames}. ` +
    `Based on your assessment results and ${riskIndex > 50 ? 'elevated' : riskIndex > 20 ? 'moderate' : 'low'} risk profile, ` +
    `this plan includes targeted exercises and coaching tasks to strengthen your relationship foundation.`;

  // Add spiritual insights integration
  if (spiritualInsights) {
    const insights = [];
    if (spiritualInsights.palmistry.length > 0) insights.push('palmistry personality insights');
    if (spiritualInsights.astrology.length > 0) insights.push('Vedic astrology compatibility analysis');
    if (spiritualInsights.numerology.length > 0) insights.push('numerology life path guidance');
    if (spiritualInsights.handwriting.length > 0) insights.push('handwriting communication patterns');

    if (insights.length > 0) {
      description += ` Your plan is enhanced with ${insights.join(', ')} to provide deeper understanding and more personalized guidance.`;
    }
  }

  return description;
};

const calculateDurationWeeks = (riskIndex: number) => {
  if (riskIndex > 50) return 12; // High risk - longer program
  if (riskIndex > 20) return 8;  // Moderate risk
  return 6; // Low risk - maintenance program
};

const generateEnhancedCoachingTasks = async (coupleId: string, planId: string, priorityDomains: AssessmentData[], spiritualInsights?: any) => {
  const taskTemplates = {
    communication: [
      {
        title: 'Daily Check-in Practice',
        description: 'Spend 10 minutes each evening sharing highlights and challenges from your day without offering solutions.',
        duration: 10,
        priority: 'high',
        type: 'communication'
      },
      {
        title: 'Active Listening Exercise',
        description: 'Practice reflecting back what you hear before responding. Take turns being speaker and listener.',
        duration: 15,
        priority: 'medium',
        type: 'exercise'
      }
    ],
    trust: [
      {
        title: 'Vulnerability Practice',
        description: 'Share one small fear or insecurity with your partner each week in a safe, supportive environment.',
        duration: 20,
        priority: 'high',
        type: 'reflection'
      },
      {
        title: 'Promise Keeping Tracker',
        description: 'Make and keep small daily promises to each other. Track completion for one week.',
        duration: 5,
        priority: 'medium',
        type: 'activity'
      }
    ],
    conflict: [
      {
        title: 'Pause and Breathe Technique',
        description: 'When conflict arises, practice taking a 5-minute break before continuing the discussion.',
        duration: 5,
        priority: 'high',
        type: 'exercise'
      },
      {
        title: 'I-Statement Practice',
        description: 'Reframe complaints using "I feel..." statements instead of "You always..." statements.',
        duration: 15,
        priority: 'medium',
        type: 'communication'
      }
    ],
    intimacy: [
      {
        title: 'Appreciation Expression',
        description: 'Express one specific thing you appreciate about your partner daily for one week.',
        duration: 5,
        priority: 'medium',
        type: 'activity'
      },
      {
        title: 'Physical Affection Goal',
        description: 'Increase non-sexual physical touch (hand-holding, hugs) by 20% this week.',
        duration: 10,
        priority: 'high',
        type: 'activity'
      }
    ],
    time: [
      {
        title: 'Device-Free Time',
        description: 'Establish 30 minutes of device-free quality time together daily.',
        duration: 30,
        priority: 'high',
        type: 'activity'
      },
      {
        title: 'Weekly Date Planning',
        description: 'Plan and execute one meaningful date activity together this week.',
        duration: 120,
        priority: 'medium',
        type: 'activity'
      }
    ],
    money: [
      {
        title: 'Financial Values Discussion',
        description: 'Have a 20-minute conversation about your individual money values and find common ground.',
        duration: 20,
        priority: 'high',
        type: 'communication'
      },
      {
        title: 'Budget Review Together',
        description: 'Review your monthly budget together and identify one area for improvement.',
        duration: 30,
        priority: 'medium',
        type: 'activity'
      }
    ],
    family: [
      {
        title: 'Boundary Setting Exercise',
        description: 'Discuss and establish clear boundaries with extended family members.',
        duration: 25,
        priority: 'high',
        type: 'communication'
      },
      {
        title: 'Family Values Alignment',
        description: 'Identify your shared family values and how to honor them together.',
        duration: 20,
        priority: 'medium',
        type: 'reflection'
      }
    ],
    responsibility: [
      {
        title: 'Responsibility Audit',
        description: 'List all household and relationship responsibilities and evaluate current distribution.',
        duration: 30,
        priority: 'high',
        type: 'activity'
      },
      {
        title: 'Support System Check',
        description: 'Discuss how you can better support each other\'s individual goals.',
        duration: 15,
        priority: 'medium',
        type: 'communication'
      }
    ],
    repair: [
      {
        title: 'Forgiveness Practice',
        description: 'Practice a structured forgiveness exercise for a minor past hurt.',
        duration: 25,
        priority: 'high',
        type: 'exercise'
      },
      {
        title: 'Growth Mindset Reflection',
        description: 'Write about a recent challenge and what you learned from it as a couple.',
        duration: 15,
        priority: 'medium',
        type: 'reflection'
      }
    ],
    wellbeing: [
      {
        title: 'Individual Self-Care Plan',
        description: 'Create personal self-care routines that support your relationship.',
        duration: 20,
        priority: 'high',
        type: 'reflection'
      },
      {
        title: 'Stress Management Together',
        description: 'Practice a stress-reduction technique together (meditation, breathing, etc.).',
        duration: 15,
        priority: 'medium',
        type: 'exercise'
      }
    ]
  };

  // Add spiritual-insight enhanced tasks
  const spiritualTasks = generateSpiritualInsightTasks(spiritualInsights);

  // Get couple members to assign tasks
  const members = await database.getCoupleMembers(coupleId);
  if (!members || members.length === 0) {
    throw new Error('No couple members found');
  }

  const tasks = [];

  for (const domain of priorityDomains) {
    const templates = taskTemplates[domain.domain as keyof typeof taskTemplates] || [];
    
    for (const template of templates) {
      // Create tasks for both partners
      for (const member of members) {
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 7); // 1 week from now

        tasks.push({
          coaching_plan_id: planId,
          couple_id: coupleId,
          assigned_to: member.user_id,
          title: template.title,
          description: template.description,
          task_type: template.type,
          priority: template.priority,
          estimated_duration: template.duration,
          due_date: dueDate.toISOString().split('T')[0]
        });
      }
    }
  }

  // Add spiritual insight tasks
  for (const spiritualTask of spiritualTasks) {
    for (const member of members) {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + spiritualTask.daysFromNow);

      tasks.push({
        coaching_plan_id: planId,
        couple_id: coupleId,
        assigned_to: member.user_id,
        title: spiritualTask.title,
        description: spiritualTask.description,
        task_type: spiritualTask.type,
        priority: spiritualTask.priority,
        estimated_duration: spiritualTask.duration,
        due_date: dueDate.toISOString().split('T')[0]
      });
    }
  }

  // Insert all tasks
  for (const task of tasks) {
    await database.createCoachingTask(task);
  }

  console.log(`Generated ${tasks.length} coaching tasks`);
  return tasks;
};

const generateSpiritualInsightTasks = (spiritualInsights: any) => {
  const tasks = [];

  // Enhanced palmistry task generation
  if (spiritualInsights?.palmistry?.length > 0) {
    const palmContext = spiritualInsights.contexts?.find(c => c.entity_type === 'palmistry_context');
    let taskDescription = 'Review your palmistry analysis with your partner and discuss how the revealed personality traits show up in your relationship.';
    
    if (palmContext?.parsedData) {
      if (palmContext.parsedData.relationshipCuriosity) {
        taskDescription = `Explore your palmistry insights together, focusing specifically on: ${palmContext.parsedData.relationshipCuriosity}. Discuss how these revealed traits appear in your daily interactions and communication patterns.`;
      }
      if (palmContext.parsedData.analysisGoals) {
        taskDescription += ` Use these insights to work toward: ${palmContext.parsedData.analysisGoals}.`;
      }
    }
    
    tasks.push({
      title: 'Apply Palmistry Personality Insights',
      description: taskDescription,
      duration: 35,
      priority: 'medium',
      type: 'reflection',
      daysFromNow: 3
    });
  }

  // Enhanced astrology task generation
  if (spiritualInsights?.astrology?.length > 0) {
    const astroContext = spiritualInsights.contexts?.find(c => c.entity_type === 'astrology_context');
    let taskDescription = 'Explore your Vedic astrology compatibility results and discuss how planetary influences might affect your relationship timing and dynamics.';
    
    if (astroContext?.parsedData) {
      if (astroContext.parsedData.astrologyInterests?.includes('Relationship timing')) {
        taskDescription = 'Review your astrological timing analysis together and plan important relationship decisions during your most favorable planetary periods.';
      } else if (astroContext.parsedData.astrologyInterests?.includes('Compatibility analysis')) {
        taskDescription = 'Explore your detailed compatibility analysis and discuss how to leverage your astrological strengths while addressing challenging aspects.';
      }
      if (astroContext.parsedData.relationshipQuestions) {
        taskDescription += ` Focus particularly on: ${astroContext.parsedData.relationshipQuestions}.`;
      }
    }
    
    tasks.push({
      title: 'Integrate Astrological Relationship Guidance',
      description: taskDescription,
      duration: 50,
      priority: 'medium',
      type: 'reflection',
      daysFromNow: 5
    });
  }

  // Enhanced numerology task generation
  if (spiritualInsights?.numerology?.length > 0) {
    const numContext = spiritualInsights.contexts?.find(c => c.entity_type === 'numerology_context');
    let taskDescription = 'Discuss how your Life Path numbers complement each other and create a plan for supporting each other\'s life purposes.';
    
    if (numContext?.parsedData) {
      if (numContext.parsedData.relationshipChallenges) {
        taskDescription = `Use your comprehensive numerology insights to specifically address: ${numContext.parsedData.relationshipChallenges}. Create targeted strategies based on your Life Path, Expression, and Soul Urge number compatibility.`;
      }
      if (numContext.parsedData.specificNumbers) {
        taskDescription += ` Pay special attention to: ${numContext.parsedData.specificNumbers}.`;
      }
    }
    
    tasks.push({
      title: 'Apply Complete Numerology Analysis',
      description: taskDescription,
      duration: 40,
      priority: 'medium',
      type: 'reflection',
      daysFromNow: 7
    });
  }

  // Enhanced handwriting task generation
  if (spiritualInsights?.handwriting?.length > 0) {
    const handwritingData = spiritualInsights.handwriting[0];
    let taskDescription = 'Review your comprehensive handwriting analysis and practice adapting your communication style for optimal relationship connection.';
    
    if (handwritingData?.parsedData) {
      if (handwritingData.parsedData.goals?.relationship) {
        taskDescription = `Focus your handwriting insights on improving: ${handwritingData.parsedData.goals.relationship}. Practice conscious communication adaptations based on your detailed graphological analysis.`;
      }
      if (handwritingData.parsedData.patterns?.conflict) {
        taskDescription += ` Pay special attention to your ${handwritingData.parsedData.patterns.conflict} conflict communication style and how to optimize it for better relationship outcomes.`;
      }
      if (handwritingData.parsedData.goals?.communication) {
        taskDescription += ` Address specific communication goals: ${handwritingData.parsedData.goals.communication}.`;
      }
    }
    
    tasks.push({
      title: 'Optimize Communication Using Handwriting Insights',
      description: taskDescription,
      duration: 30,
      priority: 'medium',
      type: 'communication',
      daysFromNow: 10
    });
  }

  return tasks;
};