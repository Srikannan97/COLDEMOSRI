import type { Profile, CompatibilityResult, DimensionScore } from '../types';

const loveLanguageCompat: Record<string, Record<string, number>> = {
  words:  { words: 100, acts: 72, gifts: 62, time: 78, touch: 60 },
  acts:   { words: 72, acts: 100, gifts: 65, time: 82, touch: 72 },
  gifts:  { words: 62, acts: 65, gifts: 100, time: 68, touch: 65 },
  time:   { words: 78, acts: 82, gifts: 68, time: 100, touch: 82 },
  touch:  { words: 60, acts: 72, gifts: 65, time: 82, touch: 100 },
};

const commStyleCompat: Record<string, Record<string, number>> = {
  direct:     { direct: 100, assertive: 88, passive: 55, thoughtful: 72 },
  assertive:  { direct: 88, assertive: 90, passive: 58, thoughtful: 74 },
  passive:    { direct: 55, assertive: 58, passive: 80, thoughtful: 86 },
  thoughtful: { direct: 72, assertive: 74, passive: 86, thoughtful: 100 },
};

const goalCompat: Record<string, Record<string, number>> = {
  casual:    { casual: 100, dating: 72, serious: 38, marriage: 18 },
  dating:    { casual: 72, dating: 100, serious: 68, marriage: 48 },
  serious:   { casual: 38, dating: 68, serious: 100, marriage: 84 },
  marriage:  { casual: 18, dating: 48, serious: 84, marriage: 100 },
};

const personalityCompat: Record<string, Record<string, number>> = {
  introvert:  { introvert: 85, extrovert: 65, ambivert: 80 },
  extrovert:  { introvert: 65, extrovert: 82, ambivert: 88 },
  ambivert:   { introvert: 80, extrovert: 88, ambivert: 92 },
};

function overlapScore(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 50;
  const setA = new Set(a);
  const intersection = b.filter((x) => setA.has(x));
  const union = new Set([...a, ...b]);
  return Math.round((intersection.length / union.size) * 100);
}

function tableScore(
  table: Record<string, Record<string, number>>,
  a: string,
  b: string,
): number {
  const row = table[a?.toLowerCase()];
  if (!row) return 50;
  return row[b?.toLowerCase()] ?? 50;
}

function scoreToGrade(score: number): DimensionScore['score'] {
  return score;
}

const LOVE_LANG_NAMES: Record<string, string> = {
  words: 'Words of Affirmation',
  acts: 'Acts of Service',
  gifts: 'Receiving Gifts',
  time: 'Quality Time',
  touch: 'Physical Touch',
};

const COMM_NAMES: Record<string, string> = {
  direct: 'Direct',
  assertive: 'Assertive',
  passive: 'Passive',
  thoughtful: 'Thoughtful',
};

const GOAL_NAMES: Record<string, string> = {
  casual: 'Casual',
  dating: 'Dating',
  serious: 'Serious Relationship',
  marriage: 'Marriage-minded',
};

const PERSONALITY_NAMES: Record<string, string> = {
  introvert: 'Introvert',
  extrovert: 'Extrovert',
  ambivert: 'Ambivert',
};

function dimensionTip(dimension: string, score: number, them: string): string {
  if (score >= 80) {
    const strongTips: Record<string, string> = {
      goals: 'You share aligned relationship goals — keep nurturing this alignment as life evolves.',
      loveLanguage: `You both thrive on similar expressions of love. Keep speaking each other\'s language consistently.`,
      values: 'Shared values create a strong foundation. Celebrate what you both hold dear.',
      communication: 'You communicate naturally together. Use this strength to navigate any tension with ease.',
      personality: 'Your energy styles complement each other well. Lean into the balance.',
      interests: 'Shared passions create natural quality time. Explore new experiences together too.',
    };
    return strongTips[dimension] ?? '';
  }
  if (score >= 60) {
    const medTips: Record<string, string> = {
      goals: 'Have honest, ongoing conversations about your relationship timeline and expectations.',
      loveLanguage: `Practice expressing care in their primary love language: ${them}. Small consistent gestures matter most.`,
      values: 'Explore your values through shared experiences — common ground often emerges in action.',
      communication: 'Practice mirroring each other\'s communication style and pausing before responding.',
      personality: 'Plan a mix of social and quiet activities so both of you feel energized.',
      interests: 'Try each other\'s favourite activities with genuine curiosity — shared memories build connection.',
    };
    return medTips[dimension] ?? '';
  }
  const lowTips: Record<string, string> = {
    goals: 'Prioritize an open, honest conversation about long-term expectations before investing deeply.',
    loveLanguage: `Learn the language of ${them} intentionally — even simple acts in their language create warmth.`,
    values: 'Acknowledge your differences with respect and seek the few values you do share to build on.',
    communication: 'Agree on a "communication contract": how to slow down, signal frustration, and reconnect.',
    personality: 'Create structured alone-time and together-time so neither person feels drained or abandoned.',
    interests: 'Find one activity you both genuinely enjoy and make it a regular ritual.',
  };
  return lowTips[dimension] ?? '';
}

export function calculateCompatibility(me: Profile, them: Profile): CompatibilityResult {
  const goalsScore = scoreToGrade(tableScore(goalCompat, me.relationship_goal, them.relationship_goal));
  const loveScore = scoreToGrade(tableScore(loveLanguageCompat, me.love_language, them.love_language));
  const valuesScore = scoreToGrade(overlapScore(me.core_values, them.core_values));
  const commScore = scoreToGrade(tableScore(commStyleCompat, me.communication_style, them.communication_style));
  const personalityScore = scoreToGrade(tableScore(personalityCompat, me.personality_type, them.personality_type));
  const interestsScore = scoreToGrade(overlapScore(me.interests, them.interests));

  const overall = Math.round(
    goalsScore * 0.25 +
    loveScore * 0.20 +
    valuesScore * 0.20 +
    commScore * 0.15 +
    personalityScore * 0.10 +
    interestsScore * 0.10,
  );

  const theirLoveLang = LOVE_LANG_NAMES[them.love_language?.toLowerCase()] ?? them.love_language;
  const theirComm = COMM_NAMES[them.communication_style?.toLowerCase()] ?? them.communication_style;

  const dimensions = {
    goals: {
      score: goalsScore,
      label: 'Relationship Goals',
      description: `${GOAL_NAMES[me.relationship_goal] ?? me.relationship_goal} meets ${GOAL_NAMES[them.relationship_goal] ?? them.relationship_goal}`,
      tip: dimensionTip('goals', goalsScore, theirLoveLang),
    },
    loveLanguage: {
      score: loveScore,
      label: 'Love Language',
      description: `${LOVE_LANG_NAMES[me.love_language] ?? me.love_language} meets ${theirLoveLang}`,
      tip: dimensionTip('loveLanguage', loveScore, theirLoveLang),
    },
    values: {
      score: valuesScore,
      label: 'Core Values',
      description: `${overlapScore(me.core_values, them.core_values)}% overlap across your values`,
      tip: dimensionTip('values', valuesScore, theirLoveLang),
    },
    communication: {
      score: commScore,
      label: 'Communication Style',
      description: `${COMM_NAMES[me.communication_style] ?? me.communication_style} meets ${theirComm}`,
      tip: dimensionTip('communication', commScore, theirComm),
    },
    personality: {
      score: personalityScore,
      label: 'Personality Type',
      description: `${PERSONALITY_NAMES[me.personality_type] ?? me.personality_type} meets ${PERSONALITY_NAMES[them.personality_type] ?? them.personality_type}`,
      tip: dimensionTip('personality', personalityScore, theirLoveLang),
    },
    interests: {
      score: interestsScore,
      label: 'Shared Interests',
      description: `${overlapScore(me.interests, them.interests)}% overlap across your interests`,
      tip: dimensionTip('interests', interestsScore, theirLoveLang),
    },
  };

  const dimEntries = Object.entries(dimensions) as [string, DimensionScore][];
  const strengths = dimEntries.filter(([, d]) => d.score >= 75).map(([, d]) => d.label);
  const challenges = dimEntries.filter(([, d]) => d.score < 60).map(([, d]) => d.label);

  let grade: CompatibilityResult['grade'];
  let gradeLabel: string;
  if (overall >= 85) { grade = 'exceptional'; gradeLabel = 'Exceptional Match'; }
  else if (overall >= 70) { grade = 'strong'; gradeLabel = 'Strong Compatibility'; }
  else if (overall >= 55) { grade = 'good'; gradeLabel = 'Good Foundation'; }
  else if (overall >= 40) { grade = 'growing'; gradeLabel = 'Growth Opportunity'; }
  else { grade = 'challenging'; gradeLabel = 'Significant Differences'; }

  return { overall, grade, gradeLabel, dimensions, strengths, challenges };
}

export function gradeColor(grade: CompatibilityResult['grade']): string {
  const map = {
    exceptional: 'text-teal-600',
    strong: 'text-teal-500',
    good: 'text-gold-600',
    growing: 'text-orange-500',
    challenging: 'text-primary-600',
  };
  return map[grade];
}

export function scoreColor(score: number): string {
  if (score >= 75) return '#2A9D8F';
  if (score >= 55) return '#D4A017';
  return '#C73659';
}

export function getAvatarColors(seed: string): { bg: string; text: string } {
  const palette = [
    { bg: '#FFE0E8', text: '#C73659' },
    { bg: '#C5EEEA', text: '#227F73' },
    { bg: '#FFF3D0', text: '#A87D10' },
    { bg: '#E0E7FF', text: '#4338CA' },
    { bg: '#FCE7F3', text: '#9D174D' },
    { bg: '#D1FAE5', text: '#065F46' },
    { bg: '#FEE2E2', text: '#B91C1C' },
    { bg: '#EDE9FE', text: '#5B21B6' },
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  return palette[Math.abs(hash) % palette.length];
}
