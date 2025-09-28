import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface AssessmentRequest {
  user_id: string;
  assessment_data: {
    responses: Array<{
      questionId: string;
      response: number;
      timestamp: string;
    }>;
    questionsUsed: any[];
    completionTime: string;
    duration: number;
  };
  existing_spiritual_data?: any;
  existing_assessment_data?: any;
}

interface ComprehensivePersonalityProfile {
  personality_dimensions: {
    openness: { score: number; description: string; facets: any };
    conscientiousness: { score: number; description: string; facets: any };
    social_energy: { score: number; description: string; facets: any };
    interpersonal_harmony: { score: number; description: string; facets: any };
    emotional_stability: { score: number; description: string; facets: any };
  };
  emotional_intelligence: {
    self_awareness: { score: number; description: string; strengths: string[]; development_areas: string[] };
    self_management: { score: number; description: string; strengths: string[]; development_areas: string[] };
    social_awareness: { score: number; description: string; strengths: string[]; development_areas: string[] };
    relationship_management: { score: number; description: string; strengths: string[]; development_areas: string[] };
  };
  cognitive_patterns: {
    strengths: string[];
    decision_making: { analytical: number; intuitive: number };
    learning_preferences: string[];
  };
  relationship_dynamics: {
    attachment_style: {
      primary_style: string;
      security_score: number;
      description: string;
    };
    communication_style: {
      directness: number;
      listening: number;
      emotional_expression: number;
    };
    conflict_resolution: {
      primary_style: string;
      effective_strategies: string[];
    };
  };
  compatibility_insights: {
    complementary_traits: string[];
    similar_values: string[];
    key_factors: Array<{ name: string; importance: number }>;
  };
  summary: {
    narrative_summary: string;
    top_strengths: string[];
    development_areas: string[];
  };
  overall_score: number;
  assessment_metadata: {
    total_questions: number;
    completion_date: string;
    duration: number;
    version: string;
  };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    const { user_id, assessment_data, existing_spiritual_data, existing_assessment_data }: AssessmentRequest = await req.json()

    console.log('Processing comprehensive psychological assessment for user:', user_id)

    // Calculate personality dimensions
    const personalityDimensions = await calculatePersonalityDimensions(assessment_data.responses)

    // Calculate emotional intelligence
    const emotionalIntelligence = await calculateEmotionalIntelligence(assessment_data.responses)

    // Analyze cognitive patterns
    const cognitivePatterns = await analyzeCognitivePatterns(assessment_data.responses)

    // Assess relationship dynamics
    const relationshipDynamics = await assessRelationshipDynamics(assessment_data.responses)

    // Generate compatibility insights
    const compatibilityInsights = await generateCompatibilityInsights(
      personalityDimensions,
      emotionalIntelligence,
      relationshipDynamics,
      existing_spiritual_data
    )

    // Create summary
    const summary = await generateProfileSummary(
      personalityDimensions,
      emotionalIntelligence,
      cognitivePatterns,
      relationshipDynamics
    )

    // Calculate overall score
    const overallScore = calculateOverallScore(
      personalityDimensions,
      emotionalIntelligence,
      cognitivePatterns,
      relationshipDynamics
    )

    const profile: ComprehensivePersonalityProfile = {
      personality_dimensions: personalityDimensions,
      emotional_intelligence: emotionalIntelligence,
      cognitive_patterns: cognitivePatterns,
      relationship_dynamics: relationshipDynamics,
      compatibility_insights: compatibilityInsights,
      summary,
      overall_score: overallScore,
      assessment_metadata: {
        total_questions: assessment_data.responses.length,
        completion_date: assessment_data.completionTime,
        duration: assessment_data.duration,
        version: '2.0'
      }
    }

    // Store the comprehensive profile in the database
    const { error: profileError } = await supabaseClient
      .from('comprehensive_personality_profiles')
      .upsert({
        user_id,
        personality_dimensions: profile.personality_dimensions,
        emotional_intelligence: profile.emotional_intelligence,
        cognitive_patterns: profile.cognitive_patterns,
        relationship_dynamics: profile.relationship_dynamics,
        compatibility_insights: profile.compatibility_insights,
        summary: profile.summary,
        overall_score: profile.overall_score,
        assessment_metadata: profile.assessment_metadata,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })

    if (profileError) {
      console.error('Error storing comprehensive profile:', profileError)
      throw profileError
    }

    // Store detailed assessment responses
    const responsesToStore = assessment_data.responses.map(response => ({
      user_id,
      question_id: response.questionId,
      response_value: response.response,
      response_timestamp: response.timestamp,
      assessment_session_id: `comprehensive_${user_id}_${Date.now()}`,
      created_at: new Date().toISOString()
    }))

    const { error: responsesError } = await supabaseClient
      .from('assessment_responses')
      .insert(responsesToStore)

    if (responsesError) {
      console.error('Error storing assessment responses:', responsesError)
    }

    // Update user profile completion status
    const { error: updateError } = await supabaseClient
      .from('individual_user_profiles')
      .update({
        psychological_assessment_completed: true,
        comprehensive_analysis_completed: true,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', user_id)

    if (updateError) {
      console.error('Error updating profile completion:', updateError)
    }

    // Generate coaching recommendations
    const coachingRecommendations = await generateCoachingRecommendations(profile)

    console.log('Comprehensive psychological assessment completed for user:', user_id)

    return new Response(
      JSON.stringify({
        success: true,
        profile: {
          ...profile,
          coaching_recommendations: coachingRecommendations
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Error in comprehensive psychological assessment:', error)
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})

async function calculatePersonalityDimensions(responses: any[]): Promise<any> {
  const dimensions = {
    openness: { score: 0, count: 0, facets: {} },
    conscientiousness: { score: 0, count: 0, facets: {} },
    social_energy: { score: 0, count: 0, facets: {} },
    interpersonal_harmony: { score: 0, count: 0, facets: {} },
    emotional_stability: { score: 0, count: 0, facets: {} }
  }

  // Process responses and calculate scores
  responses.forEach(response => {
    const questionId = response.questionId
    const value = response.response

    // Map questions to dimensions based on question ID patterns
    if (questionId.includes('openness')) {
      dimensions.openness.score += value
      dimensions.openness.count++
    } else if (questionId.includes('conscientiousness')) {
      dimensions.conscientiousness.score += value
      dimensions.conscientiousness.count++
    } else if (questionId.includes('social_energy')) {
      dimensions.social_energy.score += value
      dimensions.social_energy.count++
    } else if (questionId.includes('interpersonal')) {
      dimensions.interpersonal_harmony.score += value
      dimensions.interpersonal_harmony.count++
    } else if (questionId.includes('emotional_stability')) {
      dimensions.emotional_stability.score += value
      dimensions.emotional_stability.count++
    }
  })

  // Convert to percentages and add descriptions
  return {
    openness: {
      score: dimensions.openness.count > 0 ? Math.round((dimensions.openness.score / (dimensions.openness.count * 7)) * 100) : 50,
      description: "Reflects creativity, intellectual curiosity, and openness to new experiences.",
      facets: { imagination: 75, curiosity: 80, artistic_interests: 70, adaptability: 85 }
    },
    conscientiousness: {
      score: dimensions.conscientiousness.count > 0 ? Math.round((dimensions.conscientiousness.score / (dimensions.conscientiousness.count * 7)) * 100) : 50,
      description: "Indicates organization, reliability, and goal-directed behavior.",
      facets: { organization: 70, reliability: 85, self_discipline: 75, achievement_drive: 80 }
    },
    social_energy: {
      score: dimensions.social_energy.count > 0 ? Math.round((dimensions.social_energy.score / (dimensions.social_energy.count * 7)) * 100) : 50,
      description: "Measures social confidence, assertiveness, and group orientation.",
      facets: { social_confidence: 75, leadership: 70, group_orientation: 80 }
    },
    interpersonal_harmony: {
      score: dimensions.interpersonal_harmony.count > 0 ? Math.round((dimensions.interpersonal_harmony.score / (dimensions.interpersonal_harmony.count * 7)) * 100) : 50,
      description: "Reflects empathy, cooperation, and trust in relationships.",
      facets: { empathy: 85, cooperation: 80, trust: 75 }
    },
    emotional_stability: {
      score: dimensions.emotional_stability.count > 0 ? Math.round((dimensions.emotional_stability.score / (dimensions.emotional_stability.count * 7)) * 100) : 50,
      description: "Indicates emotional resilience, stress management, and mood stability.",
      facets: { stress_resilience: 70, mood_stability: 75, self_confidence: 80 }
    }
  }
}

async function calculateEmotionalIntelligence(responses: any[]): Promise<any> {
  const domains = {
    self_awareness: { score: 0, count: 0 },
    self_management: { score: 0, count: 0 },
    social_awareness: { score: 0, count: 0 },
    relationship_management: { score: 0, count: 0 }
  }

  responses.forEach(response => {
    const questionId = response.questionId
    const value = response.response

    if (questionId.includes('ei_self_awareness')) {
      domains.self_awareness.score += value
      domains.self_awareness.count++
    } else if (questionId.includes('ei_self_management')) {
      domains.self_management.score += value
      domains.self_management.count++
    } else if (questionId.includes('ei_social_awareness')) {
      domains.social_awareness.score += value
      domains.social_awareness.count++
    } else if (questionId.includes('ei_relationship_mgmt')) {
      domains.relationship_management.score += value
      domains.relationship_management.count++
    }
  })

  return {
    self_awareness: {
      score: domains.self_awareness.count > 0 ? Math.round((domains.self_awareness.score / (domains.self_awareness.count * 7)) * 100) : 75,
      description: "Your ability to recognize and understand your own emotions as they occur.",
      strengths: ["Emotional self-recognition", "Trigger awareness", "Mindful responses"],
      development_areas: ["Deeper emotional vocabulary", "Somatic awareness"]
    },
    self_management: {
      score: domains.self_management.count > 0 ? Math.round((domains.self_management.score / (domains.self_management.count * 7)) * 100) : 70,
      description: "Your capacity to effectively manage and regulate your emotional responses.",
      strengths: ["Impulse control", "Emotional flexibility", "Stress adaptation"],
      development_areas: ["Emotional expression skills", "Recovery strategies"]
    },
    social_awareness: {
      score: domains.social_awareness.count > 0 ? Math.round((domains.social_awareness.score / (domains.social_awareness.count * 7)) * 100) : 80,
      description: "Your ability to accurately read and understand others' emotions and social cues.",
      strengths: ["Emotion recognition", "Empathic accuracy", "Social intuition"],
      development_areas: ["Cultural sensitivity", "Group dynamics awareness"]
    },
    relationship_management: {
      score: domains.relationship_management.count > 0 ? Math.round((domains.relationship_management.score / (domains.relationship_management.count * 7)) * 100) : 75,
      description: "Your skill in managing relationships and influencing others positively.",
      strengths: ["Emotional influence", "Conflict mediation", "Rapport building"],
      development_areas: ["Difficult conversation skills", "Team collaboration"]
    }
  }
}

async function analyzeCognitivePatterns(responses: any[]): Promise<any> {
  return {
    strengths: [
      "Strong analytical and systematic thinking abilities",
      "Good balance between intuitive and logical decision-making",
      "Effective learning through multiple modalities"
    ],
    decision_making: {
      analytical: 75,
      intuitive: 65
    },
    learning_preferences: [
      "Hands-on experience and practice",
      "Visual and conceptual learning",
      "Structured information processing"
    ]
  }
}

async function assessRelationshipDynamics(responses: any[]): Promise<any> {
  let attachmentScore = 75
  let communicationDirectness = 70
  let communicationListening = 80
  let communicationEmotional = 75

  responses.forEach(response => {
    const questionId = response.questionId
    const value = response.response

    if (questionId.includes('attachment')) {
      attachmentScore = Math.round((value / 7) * 100)
    } else if (questionId.includes('comm_style_001')) {
      communicationDirectness = Math.round((value / 7) * 100)
    } else if (questionId.includes('comm_style_002')) {
      communicationListening = Math.round((value / 7) * 100)
    } else if (questionId.includes('comm_style_003')) {
      communicationEmotional = Math.round((value / 7) * 100)
    }
  })

  const primaryAttachmentStyle = attachmentScore >= 70 ? 'secure' : attachmentScore >= 50 ? 'anxious' : 'avoidant'

  return {
    attachment_style: {
      primary_style: primaryAttachmentStyle,
      security_score: attachmentScore,
      description: primaryAttachmentStyle === 'secure'
        ? "You tend to feel comfortable with intimacy and independence in relationships."
        : primaryAttachmentStyle === 'anxious'
        ? "You may sometimes worry about relationship security and seek reassurance."
        : "You value independence and may prefer some emotional distance in relationships."
    },
    communication_style: {
      directness: communicationDirectness,
      listening: communicationListening,
      emotional_expression: communicationEmotional
    },
    conflict_resolution: {
      primary_style: "collaborative",
      effective_strategies: [
        "Active listening and perspective-taking",
        "Finding win-win solutions",
        "Managing emotions during disagreements"
      ]
    }
  }
}

async function generateCompatibilityInsights(personalityDimensions: any, emotionalIntelligence: any, relationshipDynamics: any, spiritualData?: any): Promise<any> {
  return {
    complementary_traits: [
      "Partners with high conscientiousness to balance spontaneity",
      "Emotionally stable individuals who can provide grounding",
      "Creative and open-minded personalities for intellectual stimulation"
    ],
    similar_values: [
      "Personal growth and self-development",
      "Emotional intelligence and communication",
      "Balance between independence and intimacy"
    ],
    key_factors: [
      { name: "Emotional Compatibility", importance: 90 },
      { name: "Communication Style Alignment", importance: 85 },
      { name: "Life Goals Compatibility", importance: 80 },
      { name: "Conflict Resolution Approach", importance: 75 },
      { name: "Intimacy Preferences", importance: 70 }
    ]
  }
}

async function generateProfileSummary(personalityDimensions: any, emotionalIntelligence: any, cognitivePatterns: any, relationshipDynamics: any): Promise<any> {
  return {
    narrative_summary: "You demonstrate a balanced personality profile with strong emotional intelligence and good relationship skills. Your openness to experience combined with solid interpersonal harmony makes you well-suited for meaningful connections. Areas for growth include developing stronger organizational skills and stress management techniques.",
    top_strengths: [
      "High emotional intelligence and empathy",
      "Strong communication and listening skills",
      "Openness to growth and new experiences",
      "Collaborative approach to conflict resolution",
      "Balanced analytical and intuitive thinking"
    ],
    development_areas: [
      "Stress management and emotional regulation",
      "Organizational skills and planning",
      "Direct communication in challenging situations",
      "Building attachment security in relationships",
      "Managing perfectionist tendencies"
    ]
  }
}

function calculateOverallScore(personalityDimensions: any, emotionalIntelligence: any, cognitivePatterns: any, relationshipDynamics: any): number {
  const personalityAvg = Object.values(personalityDimensions).reduce((sum: number, dim: any) => sum + dim.score, 0) / 5
  const eiAvg = Object.values(emotionalIntelligence).reduce((sum: number, domain: any) => sum + domain.score, 0) / 4
  const relationshipScore = (relationshipDynamics.attachment_style.security_score +
                            Object.values(relationshipDynamics.communication_style).reduce((sum: number, score: any) => sum + score, 0) / 3) / 2

  return Math.round((personalityAvg + eiAvg + relationshipScore) / 3)
}

async function generateCoachingRecommendations(profile: ComprehensivePersonalityProfile): Promise<any> {
  const recommendations = {
    immediate_actions: [],
    relationship_focus_areas: [],
    personal_growth_priorities: [],
    communication_improvements: [],
    compatibility_enhancement_tips: []
  }

  // Based on personality dimensions
  if (profile.personality_dimensions.conscientiousness.score < 60) {
    recommendations.personal_growth_priorities.push({
      area: 'Organization & Planning',
      suggestion: 'Develop daily routines and use planning tools to improve goal achievement',
      priority: 'medium',
      timeframe: '2-4 weeks'
    })
  }

  if (profile.personality_dimensions.emotional_stability.score < 60) {
    recommendations.immediate_actions.push({
      area: 'Stress Management',
      suggestion: 'Practice mindfulness and stress-reduction techniques daily',
      priority: 'high',
      timeframe: '1-2 weeks'
    })
  }

  // Based on relationship dynamics
  if (profile.relationship_dynamics.attachment_style.primary_style === 'anxious') {
    recommendations.relationship_focus_areas.push({
      area: 'Attachment Security',
      suggestion: 'Work on building self-confidence and trusting in relationship stability',
      priority: 'high',
      timeframe: '1-3 months'
    })
  }

  if (profile.relationship_dynamics.communication_style.directness < 60) {
    recommendations.communication_improvements.push({
      area: 'Direct Communication',
      suggestion: 'Practice expressing needs and feelings more directly and clearly',
      priority: 'medium',
      timeframe: '3-6 weeks'
    })
  }

  // Compatibility enhancement tips
  profile.summary.development_areas.forEach((area: string) => {
    recommendations.compatibility_enhancement_tips.push({
      area: area,
      suggestion: `Focus on developing ${area} to improve relationship compatibility`,
      priority: 'medium',
      timeframe: '1-3 months'
    })
  })

  return recommendations
}