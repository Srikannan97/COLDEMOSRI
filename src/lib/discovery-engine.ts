/**
 * Discovery Engine
 * Finds and ranks potential matches by estimated compatibility score
 * using available assessment data (MBTI, values, psychological).
 */

import { supabase } from './supabase';
import { findPotentialMatches } from './individual-matchmaking';
import { logger } from './logger';

// Re-use MBTI compatibility matrix from compatibility-engine
const MBTI_COMPAT: Record<string, Record<string, number>> = {
  INFJ: { ENFP: 90, ENTP: 88, INFJ: 80, INTJ: 82, INFP: 78, ENFJ: 76, INTP: 74 },
  INFP: { ENFJ: 90, ENTJ: 88, INFP: 80, INFJ: 78, ENFP: 76, INTP: 74 },
  ENFJ: { INFP: 90, ISFP: 85, ENFJ: 80, INFJ: 78, ENFP: 76 },
  ENFP: { INFJ: 90, INTJ: 88, ENFP: 80, ENTP: 78, INFP: 76 },
  INTJ: { ENFP: 88, ENTP: 85, INTJ: 80, INFJ: 82, ENTJ: 78, INTP: 76 },
  INTP: { ENTJ: 88, ENFJ: 85, INTP: 80, INTJ: 78, ENTP: 76, INFJ: 74 },
  ENTJ: { INTP: 88, INFP: 85, ENTJ: 80, INTJ: 78, ENTP: 76 },
  ENTP: { INFJ: 88, INTJ: 85, ENTP: 80, ENFP: 78, INTP: 76 },
  ISTJ: { ESFP: 85, ESTP: 82, ISTJ: 80, ISFJ: 78, ESTJ: 76 },
  ISFJ: { ESFP: 85, ESTP: 82, ISFJ: 80, ISTJ: 78, ESTJ: 76 },
  ESTJ: { ISFP: 85, ISTP: 82, ESTJ: 80, ISTJ: 78, ESFJ: 76 },
  ESFJ: { ISFP: 85, ISTP: 82, ESFJ: 80, ISFJ: 78, ESTJ: 76 },
  ISTP: { ESFJ: 85, ESTJ: 82, ISTP: 80, ESTP: 78, ISFP: 76 },
  ISFP: { ENFJ: 85, ESTJ: 82, ESFJ: 80, ISFP: 78, ISTP: 76 },
  ESTP: { ISFJ: 85, ISTJ: 82, ESTP: 80, ISTP: 78, ESFP: 76 },
  ESFP: { ISFJ: 85, ISTJ: 82, ESFP: 80, ESTP: 78, ISFP: 76 },
};

export interface DiscoveryMatch {
  userId: string;
  displayName: string;
  estimatedCompatibility: number;  // 0-100
  matchReasons: string[];
  profileCompleteness: number;
  bio?: string;
  age?: number;
  location?: string;
}

/**
 * Discover and rank compatible users for a given user.
 */
export async function discoverCompatibleUsers(
  userId: string,
  limit: number = 20
): Promise<DiscoveryMatch[]> {
  try {
    // 1. Get filtered candidates from existing matchmaking system
    let candidates: any[];
    try {
      candidates = await findPotentialMatches(userId);
    } catch {
      // Fallback: get all active matchmaking users if preferences aren't set
      const { data } = await supabase
        .from('active_matchmaking_users')
        .select('*')
        .neq('user_id', userId)
        .order('last_active_at', { ascending: false })
        .limit(50);
      candidates = data || [];
    }

    if (candidates.length === 0) return [];

    // 2. Get current user's assessment data for comparison
    const userData = await getUserQuickData(userId);

    // 3. Score each candidate
    const scored: DiscoveryMatch[] = [];

    for (const candidate of candidates) {
      const candidateId = candidate.user_id;
      const candidateData = await getUserQuickData(candidateId);

      const { score, reasons } = estimateCompatibility(userData, candidateData);

      const age = candidate.birth_date
        ? Math.floor((Date.now() - new Date(candidate.birth_date).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
        : undefined;

      scored.push({
        userId: candidateId,
        displayName: candidate.display_name || 'Anonymous',
        estimatedCompatibility: score,
        matchReasons: reasons,
        profileCompleteness: candidate.profile_completeness_score || 0,
        bio: candidate.bio,
        age,
        location: candidate.location_city || candidate.location_state,
      });
    }

    // 4. Sort by compatibility score (highest first)
    scored.sort((a, b) => b.estimatedCompatibility - a.estimatedCompatibility);

    return scored.slice(0, limit);
  } catch (error: any) {
    logger.warn('discovery-engine', 'Error discovering compatible users', { error: error.message });
    return [];
  }
}

// ─── Quick Data Fetch ────────────────────────────────────────────

interface QuickUserData {
  mbtiType: string | null;
  topValues: string[];
  psychScores: Record<string, number>;
}

// Cache quick data for 5 minutes to avoid repeated queries during batch scoring
const quickDataCache = new Map<string, { data: QuickUserData; ts: number }>();

async function getUserQuickData(userId: string): Promise<QuickUserData> {
  const cached = quickDataCache.get(userId);
  if (cached && Date.now() - cached.ts < 5 * 60 * 1000) {
    return cached.data;
  }

  const result: QuickUserData = { mbtiType: null, topValues: [], psychScores: {} };

  try {
    // MBTI type
    const { data: mbtiResult } = await supabase
      .from('assessment_results')
      .select('result_data')
      .eq('user_id', userId)
      .eq('result_type', 'mbti')
      .limit(1)
      .maybeSingle();

    if (mbtiResult?.result_data?.type) {
      result.mbtiType = mbtiResult.result_data.type.toUpperCase();
    }

    // Values top 5
    const { data: valuesResult } = await supabase
      .from('assessment_results')
      .select('result_data')
      .eq('user_id', userId)
      .eq('result_type', 'values')
      .limit(1)
      .maybeSingle();

    if (valuesResult?.result_data?.topValues) {
      result.topValues = valuesResult.result_data.topValues;
    }

    // Psychological domain scores (from latest completed submission)
    const { data: submission } = await supabase
      .from('submissions')
      .select('id')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .order('completed_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (submission) {
      const { data: scores } = await supabase
        .from('domain_scores')
        .select('domain_name, normalized_score')
        .eq('submission_id', submission.id);

      if (scores) {
        for (const s of scores) {
          result.psychScores[s.domain_name] = s.normalized_score;
        }
      }
    }
  } catch {
    // Return whatever we have
  }

  quickDataCache.set(userId, { data: result, ts: Date.now() });
  return result;
}

// ─── Quick Compatibility Estimation ──────────────────────────────

function estimateCompatibility(
  user1: QuickUserData,
  user2: QuickUserData
): { score: number; reasons: string[] } {
  let totalWeight = 0;
  let weightedSum = 0;
  const reasons: string[] = [];

  // MBTI compatibility (weight: 0.35)
  if (user1.mbtiType && user2.mbtiType) {
    const mbtiScore = MBTI_COMPAT[user1.mbtiType]?.[user2.mbtiType]
      || MBTI_COMPAT[user2.mbtiType]?.[user1.mbtiType]
      || 65;
    weightedSum += mbtiScore * 0.35;
    totalWeight += 0.35;

    if (mbtiScore >= 85) {
      reasons.push('Highly compatible personality types');
    } else if (mbtiScore >= 75) {
      reasons.push('Complementary personality types');
    }
  }

  // Values overlap (weight: 0.35)
  if (user1.topValues.length > 0 && user2.topValues.length > 0) {
    const overlap = user1.topValues.filter(v => user2.topValues.includes(v)).length;
    const maxPossible = Math.min(user1.topValues.length, user2.topValues.length);
    const valuesScore = maxPossible > 0
      ? Math.round(50 + (overlap / maxPossible) * 50) // 50-100 range
      : 60;

    weightedSum += valuesScore * 0.35;
    totalWeight += 0.35;

    if (overlap >= 3) {
      reasons.push(`Share ${overlap} core values`);
    } else if (overlap >= 1) {
      reasons.push('Some shared core values');
    }
  }

  // Psychological trait similarity (weight: 0.30)
  if (Object.keys(user1.psychScores).length > 0 && Object.keys(user2.psychScores).length > 0) {
    const commonDomains = Object.keys(user1.psychScores).filter(d => d in user2.psychScores);
    if (commonDomains.length > 0) {
      let similarity = 0;
      for (const domain of commonDomains) {
        const diff = Math.abs(user1.psychScores[domain] - user2.psychScores[domain]);
        similarity += 1 - diff; // Both are 0-1 normalized
      }
      const psychScore = Math.round((similarity / commonDomains.length) * 100);
      weightedSum += psychScore * 0.30;
      totalWeight += 0.30;

      if (psychScore >= 75) {
        reasons.push('Strong psychological alignment');
      }
    }
  }

  // Calculate final score
  const score = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 50;

  // If no data at all, give a neutral score with reason
  if (reasons.length === 0) {
    reasons.push('Complete more assessments for better match insights');
  }

  return { score, reasons };
}

/**
 * Get match reasons between two specific users (for detailed view).
 */
export async function getMatchReasons(userId1: string, userId2: string): Promise<string[]> {
  const data1 = await getUserQuickData(userId1);
  const data2 = await getUserQuickData(userId2);
  const { reasons } = estimateCompatibility(data1, data2);
  return reasons;
}
