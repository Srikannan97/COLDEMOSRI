/**
 * Analysis Service
 * Provides AI-powered analysis for all modalities using Anthropic Claude
 * via Supabase Edge Functions. Called by AgenticAnalysisManager.
 */

import { supabase } from './supabase';
import { logger } from './logger';
import {
  calculateNumerologyProfile,
  getLifePathMeaning
} from './numerology-engine';

// Types for analysis results
export interface AnalysisResult {
  success: boolean;
  data: any;
  error?: string;
}

type AnalysisType = 'psychological' | 'mbti' | 'values' | 'astrology' | 'palmistry' | 'numerology' | 'handwriting' | 'voice';

/**
 * Call the AI analysis edge function (Anthropic Claude on server side).
 * Falls back to template-based analysis if edge function is unavailable.
 */
async function callAnalysisAI(prompt: string, systemPrompt: string): Promise<string> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) {
      throw new Error('Authentication required');
    }

    const response = await fetch(
      `${(supabase as any).supabaseUrl}/functions/v1/ai-analysis`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ prompt, systemPrompt }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`AI analysis failed: ${errText}`);
    }

    const result = await response.json();
    return result.content || result.text || JSON.stringify(result);
  } catch (error: any) {
    logger.warn('analysis-service', 'AI edge function unavailable, using template analysis', { error: error.message });
    return '';  // Caller handles empty response with template fallback
  }
}

// ─── Psychological Analysis ──────────────────────────────────────

export async function analyzeAssessmentResponses(userId: string, responses: any[]): Promise<AnalysisResult> {
  try {
    // Group responses by domain
    const domainScores: Record<string, { total: number; count: number }> = {};
    for (const r of responses) {
      const domain = r.domain || 'general';
      if (!domainScores[domain]) domainScores[domain] = { total: 0, count: 0 };
      domainScores[domain].total += typeof r.value === 'number' ? r.value : 0;
      domainScores[domain].count += 1;
    }

    // Calculate normalized scores per domain
    const scores: Record<string, number> = {};
    for (const [domain, { total, count }] of Object.entries(domainScores)) {
      scores[domain] = Math.round((total / (count * 5)) * 100); // Assuming 5-point scale
    }

    // Try AI enhancement
    const aiPrompt = `Analyze these psychological assessment domain scores and provide personality insights:\n${JSON.stringify(scores, null, 2)}\n\nProvide: personality_summary, strengths (array), growth_areas (array), communication_style, attachment_tendency, emotional_intelligence_level (1-100).`;
    const aiResponse = await callAnalysisAI(aiPrompt, 'You are a clinical psychologist analyzing personality assessment results. Respond in JSON format.');

    let aiInsights = {};
    if (aiResponse) {
      try { aiInsights = JSON.parse(aiResponse); } catch { /* use scores only */ }
    }

    return {
      success: true,
      data: {
        domain_scores: scores,
        total_responses: responses.length,
        ...aiInsights,
        analyzed_at: new Date().toISOString()
      }
    };
  } catch (error: any) {
    return { success: false, data: null, error: error.message };
  }
}

// ─── MBTI Scoring ────────────────────────────────────────────────

interface MBTIDimension {
  letter: string;
  score: number;
  percentage: number;
}

export function calculateMBTIType(responses: Array<{ questionId: string; value: number; dimension?: string }>): {
  type: string;
  dimensions: Record<string, MBTIDimension>;
} {
  // Each MBTI question maps to a dimension pair: E/I, S/N, T/F, J/P
  // value >= 3 favors first letter, < 3 favors second
  const tallies: Record<string, { first: number; second: number }> = {
    'EI': { first: 0, second: 0 },
    'SN': { first: 0, second: 0 },
    'TF': { first: 0, second: 0 },
    'JP': { first: 0, second: 0 }
  };

  // Map question dimensions (from enhanced assessment MBTI section)
  for (const r of responses) {
    const dim = r.dimension || guessDimensionFromIndex(r.questionId);
    if (dim && tallies[dim]) {
      if (typeof r.value === 'number') {
        if (r.value >= 3) tallies[dim].first++;
        else tallies[dim].second++;
      }
    }
  }

  const dimensions: Record<string, MBTIDimension> = {};
  let type = '';

  for (const [pair, { first, second }] of Object.entries(tallies)) {
    const total = first + second || 1;
    const firstLetter = pair[0];
    const secondLetter = pair[1];
    const dominant = first >= second ? firstLetter : secondLetter;
    const dominantScore = first >= second ? first : second;

    type += dominant;
    dimensions[pair] = {
      letter: dominant,
      score: dominantScore,
      percentage: Math.round((dominantScore / total) * 100)
    };
  }

  return { type, dimensions };
}

// MBTI question-to-dimension mapping based on EnhancedAssessmentModule sections
// The MBTI section contains 16 questions, 4 per dimension pair
const MBTI_DIMENSION_MAP: Record<string, string> = {
  'mbti_1': 'EI', 'mbti_2': 'EI', 'mbti_3': 'EI', 'mbti_4': 'EI',
  'mbti_5': 'SN', 'mbti_6': 'SN', 'mbti_7': 'SN', 'mbti_8': 'SN',
  'mbti_9': 'TF', 'mbti_10': 'TF', 'mbti_11': 'TF', 'mbti_12': 'TF',
  'mbti_13': 'JP', 'mbti_14': 'JP', 'mbti_15': 'JP', 'mbti_16': 'JP'
};

function guessDimensionFromIndex(questionId: string): string {
  // Check explicit mapping first
  if (MBTI_DIMENSION_MAP[questionId]) return MBTI_DIMENSION_MAP[questionId];

  // For numeric IDs, map based on question range (groups of 4)
  const idx = parseInt(questionId.replace(/\D/g, ''), 10);
  if (!isNaN(idx) && idx >= 1) {
    if (idx <= 4) return 'EI';
    if (idx <= 8) return 'SN';
    if (idx <= 12) return 'TF';
    if (idx <= 16) return 'JP';
  }

  // Final fallback: distribute evenly
  const dims = ['EI', 'SN', 'TF', 'JP'];
  return dims[(idx || 0) % 4];
}

// ─── Values Scoring ──────────────────────────────────────────────

export interface ValuesResult {
  categoryScores: Record<string, number>;
  topValues: string[];
  valueProfile: string;
}

// Values question-to-category mapping based on EnhancedAssessmentModule sections
const VALUES_CATEGORY_MAP: Record<string, string> = {
  'values_1': 'family_relationships',
  'values_2': 'career_achievement',
  'values_3': 'financial_security',
  'values_4': 'personal_growth',
  'values_5': 'adventure_excitement',
  'values_6': 'health_wellness',
  'values_7': 'social_impact',
  'values_8': 'creative_expression'
};

export function calculateValuesProfile(responses: Array<{ category?: string; questionId?: string; value: number }>): ValuesResult {
  const categories: Record<string, { total: number; count: number }> = {};

  for (const r of responses) {
    const cat = r.category || (r.questionId && VALUES_CATEGORY_MAP[r.questionId]) || 'general';
    if (!categories[cat]) categories[cat] = { total: 0, count: 0 };
    categories[cat].total += r.value;
    categories[cat].count += 1;
  }

  const categoryScores: Record<string, number> = {};
  for (const [cat, { total, count }] of Object.entries(categories)) {
    categoryScores[cat] = Math.round((total / (count * 5)) * 100);
  }

  // Rank and get top 5
  const sorted = Object.entries(categoryScores).sort((a, b) => b[1] - a[1]);
  const topValues = sorted.slice(0, 5).map(([cat]) => cat);

  // Determine profile label
  const topCategory = sorted[0]?.[0] || 'balanced';
  const profileLabels: Record<string, string> = {
    'family_relationships': 'Family-Centered',
    'career_achievement': 'Achievement-Driven',
    'financial_security': 'Security-Focused',
    'personal_growth': 'Growth-Oriented',
    'adventure_excitement': 'Adventure-Seeking',
    'health_wellness': 'Wellness-Focused',
    'social_impact': 'Purpose-Driven',
    'creative_expression': 'Creativity-Led'
  };

  return {
    categoryScores,
    topValues,
    valueProfile: profileLabels[topCategory] || 'Balanced'
  };
}

// ─── Astrology Analysis ──────────────────────────────────────────

export async function analyzeAstrologyData(userId: string, birthData: {
  date: string;
  time?: string;
  place?: string;
  latitude?: number;
  longitude?: number;
}): Promise<AnalysisResult> {
  try {
    const prompt = `Perform a Vedic astrology (Jyotish) analysis for a person born on ${birthData.date}${birthData.time ? ` at ${birthData.time}` : ''}${birthData.place ? ` in ${birthData.place}` : ''}.

Provide a comprehensive analysis in JSON format with these fields:
- sun_sign, moon_sign, rising_sign (if time available)
- nakshatra (birth star)
- personality_traits (array of 5-7 traits)
- strengths (array), challenges (array)
- relationship_tendencies (string description)
- career_inclinations (array)
- spiritual_path (string)
- compatibility_factors (object with venus_placement, mars_energy, moon_harmony descriptions)
- remedies (array of gemstone, mantra, or practice suggestions)
- overall_summary (2-3 sentence overview)`;

    const systemPrompt = 'You are a Vedic astrology (Jyotish) expert. Provide insightful analysis based on traditional Jyotish principles. Respond in valid JSON format only.';
    const aiResponse = await callAnalysisAI(prompt, systemPrompt);

    let analysis: any = {
      birth_data: birthData,
      analyzed_at: new Date().toISOString()
    };

    if (aiResponse) {
      try { analysis = { ...analysis, ...JSON.parse(aiResponse) }; } catch { /* keep base */ }
    } else {
      // Template fallback
      analysis = {
        ...analysis,
        sun_sign: 'Calculated based on birth date',
        personality_traits: ['intuitive', 'determined', 'compassionate'],
        strengths: ['emotional depth', 'natural leadership'],
        challenges: ['tendency to overthink', 'need for validation'],
        relationship_tendencies: 'Seeks deep, meaningful connections with intellectual compatibility.',
        spiritual_path: 'Path of self-discovery through relationships',
        overall_summary: 'Your birth chart suggests a person of depth and sensitivity who thrives in meaningful relationships.',
        status: 'template_analysis'
      };
    }

    // Save results
    await supabase
      .from('document_attachments')
      .insert({
        user_id: userId,
        attachment_type: 'astrology_analysis_result',
        content: analysis,
        created_at: new Date().toISOString()
      });

    return { success: true, data: analysis };
  } catch (error: any) {
    return { success: false, data: null, error: error.message };
  }
}

// ─── Palmistry Analysis ──────────────────────────────────────────

export async function analyzePalmistryData(userId: string, palmData: any): Promise<AnalysisResult> {
  try {
    const prompt = `Analyze palmistry data for a person with these hand characteristics:
- Dominant hand: ${palmData.dominant_hand || 'right'}
- Hand shape: ${palmData.hand_shape || 'not specified'}
- Finger proportions: ${palmData.finger_length || 'not specified'}
- Heart line: ${palmData.heart_line || 'not specified'}
- Head line: ${palmData.head_line || 'not specified'}
- Life line: ${palmData.life_line || 'not specified'}
- Fate line: ${palmData.fate_line || 'not specified'}
- Additional notes: ${JSON.stringify(palmData.additional || {})}

Provide analysis in JSON format with:
- personality_insights (array of traits)
- emotional_profile (description)
- relationship_indicators (array)
- communication_style (description)
- strengths (array), growth_areas (array)
- life_path_tendency (description)
- compatibility_factors (what to look for in a partner)
- overall_summary (2-3 sentences)`;

    const systemPrompt = 'You are an expert palmist (Hast Rekha Vigyan specialist). Analyze hand characteristics for personality and relationship insights. Respond in valid JSON format only.';
    const aiResponse = await callAnalysisAI(prompt, systemPrompt);

    let analysis: any = { palm_data: palmData, analyzed_at: new Date().toISOString() };

    if (aiResponse) {
      try { analysis = { ...analysis, ...JSON.parse(aiResponse) }; } catch { /* keep base */ }
    } else {
      analysis = {
        ...analysis,
        personality_insights: ['empathetic', 'creative', 'resilient'],
        emotional_profile: 'Emotionally aware with good self-regulation.',
        relationship_indicators: ['committed partner', 'values trust', 'needs emotional connection'],
        overall_summary: 'Your palm features suggest a person with strong emotional intelligence and commitment to meaningful relationships.',
        status: 'template_analysis'
      };
    }

    await supabase
      .from('document_attachments')
      .insert({
        user_id: userId,
        attachment_type: 'palmistry_analysis_result',
        content: analysis,
        created_at: new Date().toISOString()
      });

    return { success: true, data: analysis };
  } catch (error: any) {
    return { success: false, data: null, error: error.message };
  }
}

// ─── Numerology Analysis ─────────────────────────────────────────

export async function analyzeNumerologyData(userId: string, data: {
  birthDate: string;
  fullName: string;
  currentName?: string;
}): Promise<AnalysisResult> {
  try {
    // Calculate numbers (deterministic, no AI needed)
    const profile = calculateNumerologyProfile(data.birthDate, data.fullName);
    const lifePathMeaning = getLifePathMeaning(profile.lifePathNumber);

    // Get AI interpretation of the number combination
    const prompt = `Interpret this numerology profile for relationship and personality insights:
- Life Path Number: ${profile.lifePathNumber} (${lifePathMeaning})
- Expression Number: ${profile.expressionNumber}
- Soul Urge Number: ${profile.soulUrgeNumber}
- Personality Number: ${profile.personalityNumber}
- Personal Year: ${profile.personalYear}
- Name: ${data.fullName}

Provide JSON with:
- personality_summary (paragraph)
- relationship_style (description of how they relate to partners)
- ideal_partner_numbers (array of compatible life path numbers)
- year_forecast (what the personal year number means for relationships)
- strengths (array), challenges (array)
- growth_advice (string)`;

    const systemPrompt = 'You are a numerology expert. Provide insightful personality and relationship analysis based on numerological principles. Respond in valid JSON format only.';
    const aiResponse = await callAnalysisAI(prompt, systemPrompt);

    let analysis: any = {
      numbers: profile,
      life_path_meaning: lifePathMeaning,
      analyzed_at: new Date().toISOString()
    };

    if (aiResponse) {
      try { analysis = { ...analysis, ...JSON.parse(aiResponse) }; } catch { /* keep base */ }
    } else {
      analysis = {
        ...analysis,
        personality_summary: `As a Life Path ${profile.lifePathNumber}, ${lifePathMeaning}`,
        relationship_style: 'Your number combination suggests someone who values depth in relationships.',
        strengths: ['self-aware', 'purposeful', 'growth-oriented'],
        status: 'template_analysis'
      };
    }

    // Update numerology profile with calculated numbers
    await supabase
      .from('numerology_profiles')
      .update({
        life_path: profile.lifePathNumber,
        expression: profile.expressionNumber,
        soul_urge: profile.soulUrgeNumber,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId);

    await supabase
      .from('document_attachments')
      .insert({
        user_id: userId,
        attachment_type: 'numerology_analysis_result',
        content: analysis,
        created_at: new Date().toISOString()
      });

    return { success: true, data: analysis };
  } catch (error: any) {
    return { success: false, data: null, error: error.message };
  }
}

// ─── Handwriting Analysis ────────────────────────────────────────

export async function analyzeHandwritingData(userId: string, data: any): Promise<AnalysisResult> {
  try {
    const samples = data.writing_samples || {};
    const details = data.writing_details || {};

    const prompt = `Analyze handwriting characteristics for personality insights:
- Writing hand: ${details.hand || 'right'}
- Writing style: ${details.style || 'not specified'}
- Speed: ${details.speed || 'moderate'}
- Pressure: ${details.pressure || 'medium'}
- Slant: ${details.slant || 'slight right'}
- Size: ${details.size || 'medium'}
- Spacing: ${details.spacing || 'regular'}
- Number of writing samples provided: ${Object.keys(samples).length}
- Sample contexts: ${Object.keys(samples).join(', ')}

Provide graphology analysis in JSON format with:
- personality_traits (array of 5-7 traits)
- emotional_patterns (description)
- communication_style (description)
- stress_indicators (description)
- relationship_behavior (how they behave in relationships)
- strengths (array), growth_areas (array)
- compatibility_notes (what kind of partner complements them)
- overall_summary (2-3 sentences)`;

    const systemPrompt = 'You are a certified graphologist. Analyze handwriting characteristics to reveal personality traits, emotional patterns, and relationship tendencies. Respond in valid JSON format only.';
    const aiResponse = await callAnalysisAI(prompt, systemPrompt);

    let analysis: any = { writing_details: details, analyzed_at: new Date().toISOString() };

    if (aiResponse) {
      try { analysis = { ...analysis, ...JSON.parse(aiResponse) }; } catch { /* keep base */ }
    } else {
      analysis = {
        ...analysis,
        personality_traits: ['detail-oriented', 'emotionally expressive', 'independent thinker'],
        emotional_patterns: 'Shows healthy emotional expression with good self-regulation.',
        communication_style: 'Thoughtful communicator who values clarity.',
        relationship_behavior: 'Committed and attentive partner who values open communication.',
        overall_summary: 'Your handwriting suggests a thoughtful, emotionally aware individual who values depth in relationships.',
        status: 'template_analysis'
      };
    }

    await supabase
      .from('document_attachments')
      .insert({
        user_id: userId,
        attachment_type: 'handwriting_analysis_result',
        content: analysis,
        created_at: new Date().toISOString()
      });

    return { success: true, data: analysis };
  } catch (error: any) {
    return { success: false, data: null, error: error.message };
  }
}

// ─── Voice Analysis ──────────────────────────────────────────────

export async function analyzeVoiceData(userId: string, data: {
  speakingPace?: string;
  toneDescription?: string;
  volume?: string;
  emotionalExpression?: string;
  voiceQualities?: string[];
}): Promise<AnalysisResult> {
  try {
    const prompt = `Analyze these self-reported vocal characteristics for personality insights:
- Speaking pace: ${data.speakingPace || 'moderate'}
- Tone description: ${data.toneDescription || 'warm and even'}
- Volume: ${data.volume || 'moderate'}
- Emotional expression: ${data.emotionalExpression || 'balanced'}
- Voice qualities: ${(data.voiceQualities || []).join(', ') || 'not specified'}

Based on Swar Vigyan (voice science) principles, provide JSON with:
- personality_indicators (array of traits inferred from voice)
- emotional_baseline (description)
- communication_effectiveness (description)
- relationship_voice_patterns (how voice characteristics affect relationships)
- strengths (array), areas_for_awareness (array)
- partner_communication_tips (array of tips for communicating with this voice type)
- overall_summary (2-3 sentences)`;

    const systemPrompt = 'You are a voice analysis expert trained in Swar Vigyan. Analyze vocal characteristics for personality and communication insights. Respond in valid JSON format only.';
    const aiResponse = await callAnalysisAI(prompt, systemPrompt);

    let analysis: any = { voice_data: data, analyzed_at: new Date().toISOString() };

    if (aiResponse) {
      try { analysis = { ...analysis, ...JSON.parse(aiResponse) }; } catch { /* keep base */ }
    } else {
      analysis = {
        ...analysis,
        personality_indicators: ['empathetic listener', 'clear communicator', 'emotionally attuned'],
        communication_effectiveness: 'Good baseline for effective relationship communication.',
        overall_summary: 'Your vocal characteristics suggest a person who communicates with warmth and clarity.',
        status: 'template_analysis'
      };
    }

    await supabase
      .from('document_attachments')
      .insert({
        user_id: userId,
        attachment_type: 'voice_analysis_result',
        content: analysis,
        created_at: new Date().toISOString()
      });

    return { success: true, data: analysis };
  } catch (error: any) {
    return { success: false, data: null, error: error.message };
  }
}

// ─── Get Analysis Results ────────────────────────────────────────

export async function getAnalysisResults(userId: string, type: AnalysisType): Promise<any | null> {
  try {
    const { data, error } = await supabase
      .from('document_attachments')
      .select('content, created_at')
      .eq('user_id', userId)
      .eq('attachment_type', `${type}_analysis_result`)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error) return null;
    return data?.content || null;
  } catch {
    return null;
  }
}

/**
 * Get all analysis statuses for a user.
 */
export async function getAllAnalysisStatuses(userId: string): Promise<Record<AnalysisType, {
  status: string;
  progress: number;
  completedAt?: string;
  hasResults: boolean;
}>> {
  const types: AnalysisType[] = ['psychological', 'mbti', 'values', 'astrology', 'palmistry', 'numerology', 'handwriting', 'voice'];

  const statuses: any = {};
  for (const t of types) {
    statuses[t] = { status: 'not_started', progress: 0, hasResults: false };
  }

  try {
    // Check workflow status table
    const { data: workflows } = await supabase
      .from('analysis_workflow_status')
      .select('analysis_type, status, progress_percentage, completed_at')
      .eq('user_id', userId);

    if (workflows) {
      for (const w of workflows) {
        if (statuses[w.analysis_type]) {
          statuses[w.analysis_type] = {
            status: w.status,
            progress: w.progress_percentage,
            completedAt: w.completed_at,
            hasResults: w.status === 'completed'
          };
        }
      }
    }

    // Check for results in document_attachments
    const { data: results } = await supabase
      .from('document_attachments')
      .select('attachment_type')
      .eq('user_id', userId)
      .like('attachment_type', '%_analysis_result');

    if (results) {
      for (const r of results) {
        const type = r.attachment_type.replace('_analysis_result', '') as AnalysisType;
        if (statuses[type]) {
          statuses[type].hasResults = true;
          if (statuses[type].status === 'not_started') {
            statuses[type].status = 'completed';
            statuses[type].progress = 100;
          }
        }
      }
    }

    // Check submissions table for psychological assessment
    const { data: submissions } = await supabase
      .from('submissions')
      .select('status')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .limit(1);

    if (submissions && submissions.length > 0) {
      statuses.psychological.status = 'completed';
      statuses.psychological.progress = 100;
      statuses.psychological.hasResults = true;
    }
  } catch (error: any) {
    logger.warn('analysis-service', 'Error fetching analysis statuses', { error: error.message });
  }

  return statuses;
}
