/**
 * Compatibility Engine
 * Calculates multi-dimensional compatibility scores between two users
 * and generates AI-powered relationship guidance via Claude.
 *
 * Weights: Psychological 30%, Values 25%, Vedic 20%, MBTI 15%, Communication 10%
 */

import { supabase } from './supabase';
import { logger } from './logger';
import { getNumerologyCompatibility } from './numerology-engine';

// ─── Types ──────────────────────────────────────────────────────

export interface DimensionScore {
  score: number;       // 0-100
  available: boolean;  // Both users have data for this dimension
  details: string;
}

export interface CompatibilityResult {
  overallScore: number;
  dimensions: {
    psychological: DimensionScore;
    values: DimensionScore;
    vedic: DimensionScore;
    mbti: DimensionScore;
    communication: DimensionScore;
  };
  strengths: string[];
  challenges: string[];
  guidance: RelationshipGuidance | null;
  calculatedAt: string;
}

export interface RelationshipGuidance {
  strengths: string[];
  challenges: string[];
  actionItems: string[];
  communicationTips: string[];
  overallOutlook: string;
}

interface UserAnalysisData {
  psychological: any | null;
  mbti: any | null;
  values: any | null;
  vedic: any | null;
  numerology: any | null;
  submissions: any[];
}

// ─── MBTI Compatibility Matrix ──────────────────────────────────

const MBTI_COMPAT: Record<string, Record<string, number>> = {
  // Idealist matches (high complementary scores)
  INFJ: { ENFP: 90, ENTP: 88, INFJ: 80, INTJ: 82, INFP: 78, ENFJ: 76, INTP: 74 },
  INFP: { ENFJ: 90, ENTJ: 88, INFP: 80, INFJ: 78, ENFP: 76, INTP: 74 },
  ENFJ: { INFP: 90, ISFP: 85, ENFJ: 80, INFJ: 78, ENFP: 76 },
  ENFP: { INFJ: 90, INTJ: 88, ENFP: 80, ENTP: 78, INFP: 76 },
  // Analyst matches
  INTJ: { ENFP: 88, ENTP: 85, INTJ: 80, INFJ: 82, ENTJ: 78, INTP: 76 },
  INTP: { ENTJ: 88, ENFJ: 85, INTP: 80, INTJ: 78, ENTP: 76, INFJ: 74 },
  ENTJ: { INTP: 88, INFP: 85, ENTJ: 80, INTJ: 78, ENTP: 76 },
  ENTP: { INFJ: 88, INTJ: 85, ENTP: 80, ENFP: 78, INTP: 76 },
  // Sentinel matches
  ISTJ: { ESFP: 85, ESTP: 82, ISTJ: 80, ISFJ: 78, ESTJ: 76 },
  ISFJ: { ESFP: 85, ESTP: 82, ISFJ: 80, ISTJ: 78, ESTJ: 76 },
  ESTJ: { ISFP: 85, ISTP: 82, ESTJ: 80, ISTJ: 78, ESFJ: 76 },
  ESFJ: { ISFP: 85, ISTP: 82, ESFJ: 80, ISFJ: 78, ESTJ: 76 },
  // Explorer matches
  ISTP: { ESFJ: 85, ESTJ: 82, ISTP: 80, ESTP: 78, ISFP: 76 },
  ISFP: { ENFJ: 85, ESTJ: 82, ESFJ: 80, ISFP: 78, ISTP: 76 },
  ESTP: { ISFJ: 85, ISTJ: 82, ESTP: 80, ISTP: 78, ESFP: 76 },
  ESFP: { ISFJ: 85, ISTJ: 82, ESFP: 80, ESTP: 78, ISFP: 76 },
};

// ─── Dimension Comparison Functions ─────────────────────────────

function comparePsychological(user1: any, user2: any): DimensionScore {
  if (!user1 || !user2) {
    return { score: 0, available: false, details: 'Both users need to complete the psychological assessment.' };
  }

  const scores1 = user1.domain_scores || user1;
  const scores2 = user2.domain_scores || user2;

  const domains = new Set([...Object.keys(scores1), ...Object.keys(scores2)]);
  if (domains.size === 0) {
    return { score: 0, available: false, details: 'No domain scores available.' };
  }

  let totalSimilarity = 0;
  let domainCount = 0;

  for (const domain of domains) {
    const s1 = scores1[domain];
    const s2 = scores2[domain];
    if (typeof s1 === 'number' && typeof s2 === 'number') {
      // Similarity: 100 - absolute difference (both on 0-100 scale)
      totalSimilarity += 100 - Math.abs(s1 - s2);
      domainCount++;
    }
  }

  const score = domainCount > 0 ? Math.round(totalSimilarity / domainCount) : 50;
  return {
    score,
    available: true,
    details: score >= 75
      ? 'Strong psychological alignment across multiple domains.'
      : score >= 55
      ? 'Moderate alignment with some complementary differences.'
      : 'Significant personality differences that may require conscious navigation.'
  };
}

function compareMBTI(user1: any, user2: any): DimensionScore {
  if (!user1?.type || !user2?.type) {
    return { score: 0, available: false, details: 'Both users need to complete the MBTI assessment.' };
  }

  const type1 = user1.type.toUpperCase();
  const type2 = user2.type.toUpperCase();

  // Look up in compatibility matrix
  const score = MBTI_COMPAT[type1]?.[type2]
    || MBTI_COMPAT[type2]?.[type1]
    || 65; // Default moderate compatibility

  return {
    score,
    available: true,
    details: `${type1} and ${type2}: ${
      score >= 85 ? 'Highly complementary personality types with natural harmony.'
      : score >= 75 ? 'Good personality type compatibility with growth opportunities.'
      : score >= 65 ? 'Different but potentially complementary types.'
      : 'Contrasting types that can learn from each other with effort.'
    }`
  };
}

function compareValues(user1: any, user2: any): DimensionScore {
  if (!user1?.categoryScores || !user2?.categoryScores) {
    return { score: 0, available: false, details: 'Both users need to complete the values assessment.' };
  }

  const cats1 = user1.categoryScores;
  const cats2 = user2.categoryScores;
  const allCategories = new Set([...Object.keys(cats1), ...Object.keys(cats2)]);

  let totalSimilarity = 0;
  let catCount = 0;

  for (const cat of allCategories) {
    const v1 = cats1[cat];
    const v2 = cats2[cat];
    if (typeof v1 === 'number' && typeof v2 === 'number') {
      totalSimilarity += 100 - Math.abs(v1 - v2);
      catCount++;
    }
  }

  const score = catCount > 0 ? Math.round(totalSimilarity / catCount) : 50;

  // Also check top values overlap
  const top1 = user1.topValues || [];
  const top2 = user2.topValues || [];
  const overlap = top1.filter((v: string) => top2.includes(v)).length;
  const overlapBonus = Math.min(overlap * 5, 15); // Up to 15 bonus for shared top values

  const finalScore = Math.min(score + overlapBonus, 100);

  return {
    score: finalScore,
    available: true,
    details: finalScore >= 75
      ? `Strong values alignment with ${overlap} shared top values.`
      : finalScore >= 55
      ? `Moderate values overlap. ${overlap > 0 ? `You share ${overlap} core value(s).` : 'Different priorities may need discussion.'}`
      : 'Different value priorities — open dialogue about expectations is important.'
  };
}

function compareVedic(user1: any, user2: any): DimensionScore {
  if (!user1 || !user2) {
    return { score: 0, available: false, details: 'Both users need to complete Vedic astrology analysis.' };
  }

  // Use compatibility_factors if available from AI analysis
  let score = 65; // Default moderate

  // Check numerology compatibility if available
  if (user1.numbers?.lifePathNumber && user2.numbers?.lifePathNumber) {
    const numerologyResult = getNumerologyCompatibility(
      user1.numbers.lifePathNumber,
      user2.numbers.lifePathNumber
    );
    score = numerologyResult.score;
  }

  // Adjust based on Vedic analysis compatibility factors
  if (user1.compatibility_factors && user2.compatibility_factors) {
    // Boost if both have complementary traits
    score = Math.min(score + 5, 100);
  }

  return {
    score,
    available: true,
    details: score >= 75
      ? 'Favourable Vedic alignment suggesting natural harmony.'
      : score >= 55
      ? 'Mixed Vedic indicators — some areas of harmony, others requiring attention.'
      : 'Challenging Vedic alignment — awareness of differences can help navigate them.'
  };
}

function compareCommunication(user1: any, user2: any): DimensionScore {
  // Communication compatibility is derived from psychological + MBTI data
  // Extrovert-Introvert balance, thinking-feeling patterns
  let score = 65; // Default
  let dataPoints = 0;

  if (user1?.mbti?.dimensions && user2?.mbti?.dimensions) {
    const dims1 = user1.mbti.dimensions;
    const dims2 = user2.mbti.dimensions;

    // E/I balance — moderate difference is good
    if (dims1.EI && dims2.EI) {
      const eiDiff = Math.abs(dims1.EI.percentage - dims2.EI.percentage);
      score += eiDiff < 30 ? 5 : eiDiff < 60 ? 0 : -5;
      dataPoints++;
    }

    // T/F alignment — similar approaches help communication
    if (dims1.TF && dims2.TF) {
      const tfDiff = Math.abs(dims1.TF.percentage - dims2.TF.percentage);
      score += tfDiff < 20 ? 10 : tfDiff < 40 ? 5 : 0;
      dataPoints++;
    }
  }

  // Psychological communication domain
  if (user1?.psychological?.domain_scores?.communication && user2?.psychological?.domain_scores?.communication) {
    const commDiff = Math.abs(
      user1.psychological.domain_scores.communication - user2.psychological.domain_scores.communication
    );
    score += commDiff < 15 ? 10 : commDiff < 30 ? 5 : 0;
    dataPoints++;
  }

  const finalScore = Math.min(Math.max(score, 30), 100);
  const available = dataPoints > 0;

  return {
    score: available ? finalScore : 0,
    available,
    details: !available
      ? 'Complete assessments to see communication compatibility.'
      : finalScore >= 75
      ? 'Strong communication compatibility — you naturally understand each other.'
      : finalScore >= 55
      ? 'Good communication potential with some areas to be mindful of.'
      : 'Different communication styles — active listening and patience will be key.'
  };
}

// ─── Data Gathering ─────────────────────────────────────────────

async function getUserAnalysisData(userId: string): Promise<UserAnalysisData> {
  const result: UserAnalysisData = {
    psychological: null,
    mbti: null,
    values: null,
    vedic: null,
    numerology: null,
    submissions: []
  };

  try {
    // Fetch all analysis results from document_attachments
    const { data: attachments } = await supabase
      .from('document_attachments')
      .select('attachment_type, content')
      .eq('user_id', userId)
      .in('attachment_type', [
        'psychological_analysis_result',
        'astrology_analysis_result',
        'numerology_analysis_result',
        'palmistry_analysis_result',
        'handwriting_analysis_result',
        'voice_analysis_result'
      ]);

    if (attachments) {
      for (const a of attachments) {
        const content = a.content;
        switch (a.attachment_type) {
          case 'psychological_analysis_result':
            result.psychological = content;
            break;
          case 'astrology_analysis_result':
            result.vedic = content;
            break;
          case 'numerology_analysis_result':
            result.numerology = content;
            break;
        }
      }
    }

    // Check for MBTI results in assessment_results
    const { data: mbtiResult } = await supabase
      .from('assessment_results')
      .select('result_data')
      .eq('user_id', userId)
      .eq('result_type', 'mbti')
      .limit(1)
      .maybeSingle();

    if (mbtiResult?.result_data) {
      result.mbti = mbtiResult.result_data;
    }

    // Check for values results
    const { data: valuesResult } = await supabase
      .from('assessment_results')
      .select('result_data')
      .eq('user_id', userId)
      .eq('result_type', 'values')
      .limit(1)
      .maybeSingle();

    if (valuesResult?.result_data) {
      result.values = valuesResult.result_data;
    }

    // Fall back: check submissions for psychological scores
    if (!result.psychological) {
      const { data: submissions } = await supabase
        .from('submissions')
        .select('id, status, domain_scores')
        .eq('user_id', userId)
        .eq('status', 'completed')
        .limit(1);

      if (submissions && submissions.length > 0 && submissions[0].domain_scores) {
        result.psychological = { domain_scores: submissions[0].domain_scores };
      }
      result.submissions = submissions || [];
    }
  } catch (error: any) {
    logger.warn('compatibility-engine', 'Error gathering user analysis data', { userId, error: error.message });
  }

  return result;
}

// ─── Main Compatibility Calculation ─────────────────────────────

export async function calculateCompatibility(
  userId1: string,
  userId2: string
): Promise<CompatibilityResult> {
  // 1. Gather data for both users
  const [user1Data, user2Data] = await Promise.all([
    getUserAnalysisData(userId1),
    getUserAnalysisData(userId2)
  ]);

  // 2. Calculate per-dimension scores
  const dimensions = {
    psychological: comparePsychological(user1Data.psychological, user2Data.psychological),
    values: compareValues(user1Data.values, user2Data.values),
    vedic: compareVedic(
      user1Data.vedic || user1Data.numerology,
      user2Data.vedic || user2Data.numerology
    ),
    mbti: compareMBTI(user1Data.mbti, user2Data.mbti),
    communication: compareCommunication(
      { psychological: user1Data.psychological, mbti: user1Data.mbti },
      { psychological: user2Data.psychological, mbti: user2Data.mbti }
    )
  };

  // 3. Weighted average (only count available dimensions)
  const weights: Record<string, number> = {
    psychological: 0.30,
    values: 0.25,
    vedic: 0.20,
    mbti: 0.15,
    communication: 0.10
  };

  let totalWeight = 0;
  let weightedSum = 0;

  for (const [dim, dimScore] of Object.entries(dimensions)) {
    if (dimScore.available) {
      const w = weights[dim] || 0;
      weightedSum += dimScore.score * w;
      totalWeight += w;
    }
  }

  const overallScore = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;

  // 4. Identify strengths and challenges
  const strengths: string[] = [];
  const challenges: string[] = [];

  for (const [dim, dimScore] of Object.entries(dimensions)) {
    if (!dimScore.available) continue;
    const label = dim.charAt(0).toUpperCase() + dim.slice(1);
    if (dimScore.score >= 75) {
      strengths.push(`${label}: ${dimScore.details}`);
    } else if (dimScore.score < 55) {
      challenges.push(`${label}: ${dimScore.details}`);
    }
  }

  if (strengths.length === 0 && overallScore >= 60) {
    strengths.push('Overall moderate compatibility across available dimensions.');
  }
  if (challenges.length === 0 && overallScore < 60) {
    challenges.push('Limited shared data — complete more assessments for better insights.');
  }

  // 5. Generate guidance (async, but don't block on failure)
  let guidance: RelationshipGuidance | null = null;
  try {
    guidance = await generateRelationshipGuidance(dimensions, overallScore);
  } catch (error: any) {
    logger.warn('compatibility-engine', 'Guidance generation failed, returning results without guidance', { error: error.message });
  }

  return {
    overallScore,
    dimensions,
    strengths,
    challenges,
    guidance,
    calculatedAt: new Date().toISOString()
  };
}

// ─── Relationship Guidance via Claude AI ────────────────────────

async function callGuidanceAI(prompt: string, systemPrompt: string): Promise<string> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) return '';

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

    if (!response.ok) return '';

    const result = await response.json();
    return result.content || result.text || JSON.stringify(result);
  } catch {
    return '';
  }
}

export async function generateRelationshipGuidance(
  dimensions: Record<string, DimensionScore>,
  overallScore: number
): Promise<RelationshipGuidance> {
  // Build dimension summary for AI prompt
  const dimSummary = Object.entries(dimensions)
    .filter(([, d]) => d.available)
    .map(([name, d]) => `${name}: ${d.score}/100 — ${d.details}`)
    .join('\n');

  const lowDimensions = Object.entries(dimensions)
    .filter(([, d]) => d.available && d.score < 55)
    .map(([name]) => name);

  const prompt = `Based on this compatibility assessment between two people, provide relationship guidance.

Overall Score: ${overallScore}/100

Dimension Scores:
${dimSummary}

${lowDimensions.length > 0 ? `Areas of concern: ${lowDimensions.join(', ')}` : 'No major areas of concern.'}

Provide a JSON response with:
- strengths: array of 2-4 specific strengths of this pairing
- challenges: array of 1-3 challenges with practical framing (not discouraging)
- actionItems: array of 3-5 specific actions both people can take
- communicationTips: array of 2-4 communication tips for this pairing
- overallOutlook: 2-3 sentence summary that is honest yet encouraging`;

  const systemPrompt = 'You are a relationship counsellor. Provide practical, compassionate guidance based on compatibility data. Be honest about challenges but frame them constructively. Respond in valid JSON format only.';

  const aiResponse = await callGuidanceAI(prompt, systemPrompt);

  if (aiResponse) {
    try {
      return JSON.parse(aiResponse);
    } catch {
      // Fall through to template
    }
  }

  // Template-based fallback guidance
  return buildTemplateGuidance(dimensions, overallScore, lowDimensions);
}

function buildTemplateGuidance(
  dimensions: Record<string, DimensionScore>,
  overallScore: number,
  lowDimensions: string[]
): RelationshipGuidance {
  const strengths: string[] = [];
  const challenges: string[] = [];
  const actionItems: string[] = [];
  const communicationTips: string[] = [];

  if (overallScore >= 75) {
    strengths.push('Strong natural compatibility across multiple dimensions.');
    strengths.push('You likely share similar approaches to important relationship areas.');
  } else if (overallScore >= 55) {
    strengths.push('A balanced mix of similarities and complementary differences.');
    strengths.push('Your differences can bring fresh perspectives to the relationship.');
  } else {
    strengths.push('Your differences offer significant growth opportunities.');
    strengths.push('Diverse perspectives can strengthen decision-making when respected.');
  }

  if (lowDimensions.includes('communication')) {
    challenges.push('Communication styles differ — invest time in understanding each other\'s preferred way of expressing thoughts.');
    communicationTips.push('Schedule regular check-ins where you both practice active listening.');
    communicationTips.push('When discussing sensitive topics, confirm understanding before responding.');
  }

  if (lowDimensions.includes('values')) {
    challenges.push('Core value differences require open discussion about priorities and compromise.');
    actionItems.push('Discuss your top 3 life priorities and find common ground.');
  }

  if (lowDimensions.includes('psychological')) {
    challenges.push('Different personality approaches may cause friction — awareness is the first step.');
    actionItems.push('Learn about each other\'s stress responses and support preferences.');
  }

  // Default tips
  if (communicationTips.length === 0) {
    communicationTips.push('Maintain open, honest dialogue about your needs and boundaries.');
    communicationTips.push('Celebrate your differences as opportunities to grow together.');
  }

  if (actionItems.length === 0) {
    actionItems.push('Set aside weekly time for meaningful conversation without distractions.');
    actionItems.push('Share one thing you appreciate about each other daily.');
    actionItems.push('When disagreements arise, take a pause before reacting.');
  }

  const overallOutlook = overallScore >= 75
    ? 'This pairing shows strong natural compatibility. With continued effort and communication, you have an excellent foundation for a lasting, fulfilling relationship.'
    : overallScore >= 55
    ? 'You have a solid foundation with room for growth. By being intentional about your differences and investing in communication, you can build a strong and balanced partnership.'
    : 'While your compatibility profile shows some challenges, many successful relationships thrive through conscious effort and mutual respect. Focus on understanding each other\'s perspectives and building shared goals.';

  return { strengths, challenges, actionItems, communicationTips, overallOutlook };
}

// ─── Database Integration ───────────────────────────────────────

/**
 * Save compatibility result to partner_compatibility_matches table.
 */
export async function saveCompatibilityResult(
  userId: string,
  partnerUserId: string,
  result: CompatibilityResult
): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from('partner_compatibility_matches')
      .upsert({
        user_id: userId,
        partner_user_id: partnerUserId,
        compatibility_score: result.overallScore,
        compatibility_breakdown: {
          psychological: result.dimensions.psychological.score,
          values: result.dimensions.values.score,
          spiritual: result.dimensions.vedic.score,
          communication: result.dimensions.communication.score,
          mbti: result.dimensions.mbti.score,
        },
        analysis_status: 'completed',
        compatibility_details: {
          strengths: result.strengths,
          challenges: result.challenges,
          guidance: result.guidance,
          dimensions: result.dimensions,
        },
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id,partner_user_id'
      })
      .select('id')
      .single();

    if (error) {
      logger.warn('compatibility-engine', 'Error saving compatibility result', { error: error.message });
      return null;
    }

    return data?.id || null;
  } catch (error: any) {
    logger.warn('compatibility-engine', 'Failed to save compatibility result', { error: error.message });
    return null;
  }
}

/**
 * Calculate and save compatibility between two users.
 */
export async function calculateAndSaveCompatibility(
  userId1: string,
  userId2: string
): Promise<CompatibilityResult> {
  const result = await calculateCompatibility(userId1, userId2);

  // Save in both directions for easy lookup
  await Promise.all([
    saveCompatibilityResult(userId1, userId2, result),
    saveCompatibilityResult(userId2, userId1, result)
  ]);

  return result;
}
