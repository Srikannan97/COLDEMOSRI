// Individual Profile Management Types

export interface IndividualProfileData {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  age: number;
  gender: string;
  location: string;
  bio: string;
  interests: string[];
  profile_photo_url?: string;
  
  // Additional details
  occupation?: string;
  education?: string;
  height?: string;
  exercise_frequency?: string;
  drinking?: string;
  smoking?: string;
  diet?: string;
  religion?: string;
  political_views?: string;
  languages?: string[];
  
  // Profile metadata
  profile_completeness_score?: number;
  last_active_at?: string;
  created_at: string;
  updated_at: string;
}

export interface MatchmakingPreferences {
  // Basic Demographics
  age_range: { min: number; max: number };
  gender_preference: string[];
  location_range_miles: number;
  distance_preference: 'strict' | 'flexible' | 'very-flexible' | 'relocate';
  
  // Relationship Goals
  relationship_type: string;
  timeline_expectations: string;
  family_plans: string;
  children_preference: string;
  
  // Lifestyle Compatibility
  lifestyle_importance: {
    education: number;
    occupation: number;
    income: number;
    religion: number;
    political_views: number;
    exercise_habits: number;
    social_habits: number;
    communication_style: number;
  };
  
  // Deal Breakers
  deal_breakers: string[];
  
  // Advanced Preferences
  personality_traits: string[];
  values_importance: string[];
  hobbies_match_importance: number;
  cultural_background_importance: number;
}

export interface SpiritualInsightsPreferences {
  palmistry_weight: number;
  astrology_weight: number;
  numerology_weight: number;
  handwriting_weight: number;
  compatibility_threshold: number;
}

export interface PrivacySettings {
  // Profile Visibility
  profile_visibility: 'public' | 'members_only' | 'matches_only' | 'private';
  show_last_active: boolean;
  show_distance: boolean;
  show_age_exactly: boolean;
  location_precision: 'exact' | 'city' | 'region' | 'hidden';
  
  // Data Sharing Consents
  share_with_partner: boolean;
  share_with_coach: boolean;
  allow_raw_text: boolean;
  share_media_with_coach: boolean;
  
  // Spiritual Insights Sharing
  allow_palmistry: boolean;
  allow_astrology: boolean;
  allow_numerology: boolean;
  allow_handwriting: boolean;
  spiritual_insights_visibility: 'private' | 'partner_only' | 'coach_partner' | 'full_access';
  
  // Communication Preferences
  message_privacy: 'anyone' | 'matches_only' | 'verified_only';
  allow_contact_info_sharing: boolean;
  auto_share_contact_after_days: number;
  
  // Notification Preferences
  email_notifications: {
    new_matches: boolean;
    messages: boolean;
    profile_views: boolean;
    coach_updates: boolean;
    system_updates: boolean;
  };
  
  // Data Control
  data_retention_preference: 'indefinite' | '1_year' | '6_months' | '3_months';
  allow_analytics: boolean;
  allow_marketing: boolean;
  third_party_sharing: boolean;
  
  // Advanced Privacy
  block_screenshot: boolean;
  watermark_photos: boolean;
  require_verification: boolean;
}

export interface RelationshipEntry {
  id: string;
  relationship_type: 'dating' | 'committed' | 'engaged' | 'married' | 'other';
  duration_months: number;
  ended_date: string;
  ending_reason: string;
  satisfaction_rating: number; // 1-10
  communication_quality: number; // 1-10
  conflict_resolution: number; // 1-10
  intimacy_level: number; // 1-10
  shared_values: number; // 1-10
  key_learnings: string;
  what_worked_well: string[];
  challenges_faced: string[];
  would_change: string;
  dealbreakers_discovered: string[];
  growth_areas: string[];
  patterns_noticed: string;
  is_private: boolean;
}

export interface RelationshipPatterns {
  common_challenges: string[];
  recurring_patterns: string[];
  growth_trajectory: string;
  compatibility_insights: string;
  recommendations: string[];
}

export interface ProfileValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  completionScore: number;
}

export interface CompletionSection {
  id: string;
  label: string;
  weight: number;
  completed: boolean;
  description: string;
  requiredFields?: string[];
  recommendations?: string[];
}

// Component Props Types
export interface IndividualProfileProps {
  onComplete?: () => void;
}

export interface ProfileFormProps {
  profileData: IndividualProfileData | null;
  onSave: (data: Partial<IndividualProfileData>) => Promise<void>;
  saving: boolean;
}

export interface MatchmakingPreferencesProps {
  preferences: MatchmakingPreferences | null;
  spiritualPreferences: SpiritualInsightsPreferences | null;
  onSave: (data: { 
    matchmaking_preferences: MatchmakingPreferences;
    spiritual_preferences: { spiritual_insights: SpiritualInsightsPreferences };
  }) => Promise<void>;
  saving: boolean;
}

export interface PrivacySettingsProps {
  settings: PrivacySettings | null;
  onSave: (data: { privacy_settings: PrivacySettings }) => Promise<void>;
  saving: boolean;
}

export interface RelationshipHistoryProps {
  history: RelationshipEntry[];
  onSave: (data: { relationship_history: RelationshipEntry[] }) => Promise<void>;
  saving: boolean;
}

export interface ProfileCompletionIndicatorProps {
  score: number;
  profileData?: IndividualProfileData;
  className?: string;
  showDetails?: boolean;
  onSectionClick?: (section: string) => void;
}