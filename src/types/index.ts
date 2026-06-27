export interface Profile {
  id: string;
  display_name: string;
  bio: string;
  age: number | null;
  gender: string;
  looking_for: string[];
  avatar_seed: string;
  love_language: string;
  communication_style: string;
  personality_type: string;
  lifestyle_tags: string[];
  core_values: string[];
  relationship_goal: string;
  interests: string[];
  is_complete: boolean;
  created_at: string;
  updated_at: string;
}

export interface Connection {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
}

export interface DimensionScore {
  score: number;
  label: string;
  description: string;
  tip: string;
}

export interface CompatibilityResult {
  overall: number;
  grade: 'exceptional' | 'strong' | 'good' | 'growing' | 'challenging';
  gradeLabel: string;
  dimensions: {
    goals: DimensionScore;
    loveLanguage: DimensionScore;
    values: DimensionScore;
    communication: DimensionScore;
    personality: DimensionScore;
    interests: DimensionScore;
  };
  strengths: string[];
  challenges: string[];
}

export type Page =
  | { name: 'landing' }
  | { name: 'setup' }
  | { name: 'dashboard' }
  | { name: 'browse' }
  | { name: 'compatibility'; targetId: string }
  | { name: 'profile' };
