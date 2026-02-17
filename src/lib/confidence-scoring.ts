/**
 * Confidence Scoring Engine
 * Calculates per-modality reliability scores (0-100) based on
 * data completeness, consistency, recency, and cross-validation.
 */

import { supabase } from './supabase';

export interface ModalityConfidence {
  modality: string;
  score: number;          // 0-100
  factors: {
    completeness: number;   // 0-100
    consistency: number;    // 0-100
    recency: number;        // 0-100
    crossValidation: number; // 0-100
  };
  recommendation?: string;
}

// Expected question/field counts per modality
const EXPECTED_COUNTS: Record<string, number> = {
  psychological: 76,
  mbti: 60,
  values: 40,
  astrology: 6,   // date, time, place, lat, lng, preferences
  palmistry: 8,   // hand shape, dominant hand, heart/head/life/fate lines, finger length, mounts
  numerology: 3,  // birth date, full name, current name
  handwriting: 6, // hand, style, speed, pressure, slant, size
  voice: 5,       // pace, tone, volume, emotion, qualities
};

/**
 * Calculate confidence scores for all modalities for a user.
 */
export async function calculateModalityConfidence(userId: string): Promise<ModalityConfidence[]> {
  const modalities = Object.keys(EXPECTED_COUNTS);
  const results: ModalityConfidence[] = [];

  // Fetch all data in parallel
  const [
    submissions,
    responses,
    assessmentResults,
    attachments,
    workflows,
    astrologyData,
    palmistryData,
    numerologyData,
    handwritingData,
  ] = await Promise.all([
    supabase.from('submissions').select('id, status, created_at').eq('user_id', userId),
    supabase.from('responses').select('submission_id, value, created_at').eq('user_id', userId),
    supabase.from('assessment_results').select('result_type, result_data, created_at').eq('user_id', userId),
    supabase.from('document_attachments').select('attachment_type, content, created_at').eq('user_id', userId).like('attachment_type', '%_analysis_result'),
    supabase.from('analysis_workflow_status').select('analysis_type, status, completed_at, updated_at').eq('user_id', userId),
    supabase.from('astrology_birthdata').select('birth_date, birth_time, birth_place, latitude, longitude, created_at').eq('user_id', userId).limit(1),
    supabase.from('palmistry_submissions').select('id, created_at').eq('user_id', userId).limit(1),
    supabase.from('numerology_profiles').select('life_path, expression, soul_urge, full_name, created_at').eq('user_id', userId).limit(1),
    supabase.from('handwriting_submissions').select('id, created_at').eq('user_id', userId).limit(1),
  ]);

  const responseData = responses.data || [];
  const submissionData = submissions.data || [];
  const resultData = assessmentResults.data || [];
  const attachmentData = attachments.data || [];
  const workflowData = workflows.data || [];

  // Track which modalities have results for cross-validation
  const completedModalities: string[] = [];

  for (const modality of modalities) {
    let completeness = 0;
    let consistency = 80; // Default to decent consistency
    let latestTimestamp: string | null = null;

    switch (modality) {
      case 'psychological': {
        const completed = submissionData.filter(s => s.status === 'completed');
        if (completed.length > 0) {
          const totalResponses = responseData.filter(r =>
            completed.some(s => s.id === r.submission_id)
          ).length;
          completeness = Math.min((totalResponses / EXPECTED_COUNTS.psychological) * 100, 100);
          latestTimestamp = completed[0]?.created_at;
          if (completeness > 0) completedModalities.push(modality);
        }
        break;
      }
      case 'mbti': {
        const mbtiResult = resultData.find(r => r.result_type === 'mbti');
        if (mbtiResult?.result_data) {
          completeness = mbtiResult.result_data.type ? 100 : 50;
          latestTimestamp = mbtiResult.created_at;
          if (completeness > 0) completedModalities.push(modality);
          // Check dimension strength — weak dimensions lower consistency
          const dims = mbtiResult.result_data.dimensions;
          if (dims) {
            const percentages = Object.values(dims).map((d: any) => d.percentage || 50);
            const avgStrength = percentages.reduce((a: number, b: number) => a + b, 0) / percentages.length;
            consistency = Math.min(avgStrength + 20, 100);
          }
        }
        break;
      }
      case 'values': {
        const valuesResult = resultData.find(r => r.result_type === 'values');
        if (valuesResult?.result_data) {
          const categories = Object.keys(valuesResult.result_data.categoryScores || {});
          completeness = Math.min((categories.length / 8) * 100, 100);
          latestTimestamp = valuesResult.created_at;
          if (completeness > 0) completedModalities.push(modality);
        }
        break;
      }
      case 'astrology': {
        const astro = astrologyData.data?.[0];
        if (astro) {
          let fields = 0;
          if (astro.birth_date) fields++;
          if (astro.birth_time) fields++;
          if (astro.birth_place) fields++;
          if (astro.latitude) fields++;
          if (astro.longitude) fields++;
          completeness = (fields / 5) * 100;
          latestTimestamp = astro.created_at;
          // Without birth time, astrology is much less reliable
          if (!astro.birth_time) consistency = 50;
          if (completeness > 0) completedModalities.push(modality);
        }
        break;
      }
      case 'palmistry': {
        const palm = palmistryData.data?.[0];
        if (palm) {
          completeness = 80; // Submission exists = substantial data
          latestTimestamp = palm.created_at;
          completedModalities.push(modality);
        }
        break;
      }
      case 'numerology': {
        const num = numerologyData.data?.[0];
        if (num) {
          let fields = 0;
          if (num.life_path) fields++;
          if (num.expression) fields++;
          if (num.soul_urge) fields++;
          if (num.full_name) fields++;
          completeness = (fields / 4) * 100;
          latestTimestamp = num.created_at;
          consistency = 95; // Numerology is deterministic
          if (completeness > 0) completedModalities.push(modality);
        }
        break;
      }
      case 'handwriting': {
        const hw = handwritingData.data?.[0];
        if (hw) {
          completeness = 75;
          latestTimestamp = hw.created_at;
          completedModalities.push(modality);
        }
        break;
      }
      case 'voice': {
        const voiceAttachment = attachmentData.find(a => a.attachment_type === 'voice_analysis_result');
        if (voiceAttachment) {
          completeness = 70;
          latestTimestamp = voiceAttachment.created_at;
          completedModalities.push(modality);
        }
        break;
      }
    }

    // Also check document_attachments for completed analysis results
    const hasResult = attachmentData.some(a => a.attachment_type === `${modality}_analysis_result`);
    if (hasResult && completeness < 60) completeness = Math.max(completeness, 60);

    // Check workflow status
    const workflow = workflowData.find(w => w.analysis_type === modality);
    if (workflow?.status === 'completed' && completeness < 50) completeness = 50;
    if (workflow?.completed_at && !latestTimestamp) latestTimestamp = workflow.completed_at;

    // Calculate recency (100 if < 1 month, halves every 6 months)
    let recency = 0;
    if (latestTimestamp) {
      const ageMs = Date.now() - new Date(latestTimestamp).getTime();
      const ageMonths = ageMs / (30 * 24 * 60 * 60 * 1000);
      if (ageMonths < 1) recency = 100;
      else if (ageMonths < 3) recency = 90;
      else if (ageMonths < 6) recency = 75;
      else if (ageMonths < 12) recency = 50;
      else recency = 25;
    }

    // Cross-validation: boost if multiple modalities completed
    const crossValidation = completeness > 0
      ? Math.min(completedModalities.length * 15, 100)
      : 0;

    // Overall score: weighted average of factors
    const score = completeness > 0
      ? Math.round(
          completeness * 0.40 +
          consistency * 0.20 +
          recency * 0.25 +
          crossValidation * 0.15
        )
      : 0;

    // Generate recommendation
    let recommendation: string | undefined;
    if (completeness === 0) {
      recommendation = `Complete your ${modality} analysis to unlock this confidence score.`;
    } else if (completeness < 80) {
      recommendation = `Answer more ${modality} questions to improve data completeness.`;
    } else if (recency < 50) {
      recommendation = `Your ${modality} data is over 6 months old. Consider re-taking for fresher insights.`;
    } else if (score < 70) {
      recommendation = `Complete additional analyses to boost cross-validation confidence.`;
    }

    results.push({
      modality,
      score,
      factors: {
        completeness: Math.round(completeness),
        consistency: Math.round(consistency),
        recency: Math.round(recency),
        crossValidation: Math.round(crossValidation),
      },
      recommendation,
    });
  }

  return results;
}

/**
 * Get overall profile confidence (average across all completed modalities).
 */
export async function getOverallProfileConfidence(userId: string): Promise<number> {
  const confidences = await calculateModalityConfidence(userId);
  const completed = confidences.filter(c => c.score > 0);
  if (completed.length === 0) return 0;
  return Math.round(completed.reduce((sum, c) => sum + c.score, 0) / completed.length);
}
