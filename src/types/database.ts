export interface AppUser {
  user_id: string;
  full_name?: string;
  role?: 'partner' | 'coach' | 'admin';
  created_at: string;
  updated_at: string;
}

export interface Couple {
  id: string;
  pair_code: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface CoupleMembers {
  id: string;
  couple_id: string;
  user_id: string;
  label: 'A' | 'B';
  created_at: string;
}

export interface Assessment {
  id: string;
  title: string;
  version: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  questions: Question[];
}

export interface Question {
  id: string;
  assessment_id: string;
  domain: Domain;
  qtype: 'likert' | 'multi' | 'text';
  prompt: string;
  weight: number;
  required: boolean;
  position: number;
  question_options?: QuestionOption[];
  metadata?: any;
}

export interface QuestionOption {
  id: string;
  question_id: string;
  label: string;
  value: number;
}

export interface Submission {
  id: string;
  assessment_id: string;
  user_id: string;
  status: 'in_progress' | 'complete';
  started_at: string;
  completed_at?: string;
}

export interface Response {
  id: string;
  assessment_id: string;
  submission_id: string;
  question_id: string;
  user_id: string;
  value_numeric?: number;
  value_text?: string;
  created_at: string;
}

export type Domain = 
  | 'communication'
  | 'trust' 
  | 'conflict'
  | 'intimacy'
  | 'time'
  | 'money'
  | 'family'
  | 'responsibility'
  | 'repair'
  | 'wellbeing'
  // Expanded domains
  | 'sexual_intimacy'
  | 'affection'
  | 'power_equity'
  | 'boundaries'
  | 'digital_life'
  | 'parenting'
  | 'household'
  | 'culture_spirituality'
  | 'mental_health'
  | 'substance_use'
  | 'safety'
  | 'commitment';

export interface DomainScore {
  domain: Domain;
  partner_label: 'A' | 'B';
  score_0_100: number;
}

export interface CoupleRiskIndex {
  couple_id: string;
  assessment_id: string;
  risk_index_0_100: number;
}

export interface RelationshipAnalysis {
  id: string;
  couple_id: string;
  domain_scores: any;
  risk_index: number;
  overall_compatibility: number;
  strengths: string[];
  growth_areas: string[];
  recommendations: string;
  created_at: string;
}

export interface CoachingPlan {
  id: string;
  couple_id: string;
  plan_type: 'automated' | 'custom';
  title: string;
  description: string;
  priority_domains: Domain[];
  duration_weeks: number;
  progress_percentage: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  coaching_tasks?: CoachingTask[];
}

export interface CoachingTask {
  id: string;
  coaching_plan_id: string;
  couple_id: string;
  assigned_to: string;
  title: string;
  description: string;
  task_type: string;
  priority: 'low' | 'medium' | 'high';
  status: 'assigned' | 'in_progress' | 'completed' | 'skipped';
  progress_percentage: number;
  due_date?: string;
  estimated_duration?: number;
  coach_notes?: string;
  partner_notes?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface PartnerMessage {
  id: string;
  couple_id: string;
  from_user_id: string;
  to_user_id: string;
  content: string;
  message_type: string;
  task_id?: string;
  read_at?: string;
  created_at: string;
  from_user: {
    id: string;
    first_name: string;
    last_name: string;
    role: string;
  };
  to_user: {
    id: string;
    first_name: string;
    last_name: string;
    role: string;
  };
}

export interface Session {
  id: string;
  couple_id: string;
  assessment_id?: string;
  title: string;
  session_date: string;
  status: 'planned' | 'completed' | 'cancelled';
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface Homework {
  id: string;
  couple_id: string;
  session_id?: string;
  domain?: Domain;
  title: string;
  description?: string;
  assigned_at: string;
  due_date?: string;
  assigned_by: string;
  status: 'assigned' | 'in_progress' | 'done' | 'skipped';
  progress_note?: string;
}

export interface Consents {
  id: string;
  couple_id: string;
  user_id: string;
  share_with_partner: boolean;
  share_with_coach: boolean;
  allow_raw_text: boolean;
  allow_palmistry: boolean;
  allow_astrology: boolean;
  allow_numerology: boolean;
  allow_handwriting: boolean;
  share_media_with_coach: boolean;
  updated_at: string;
}

export interface Message {
  id: string;
  couple_id: string;
  from_role: 'partner' | 'coach';
  user_id?: string;
  body: string;
  is_private_to_coach: boolean;
  created_at: string;
}

export interface PalmistrySubmission {
  id: string;
  couple_id: string;
  user_id: string;
  dominant_hand: 'left' | 'right';
  left_palm_path?: string;
  right_palm_path?: string;
  notes?: string;
  created_at: string;
}

export interface AstrologyBirthdata {
  id: string;
  couple_id: string;
  user_id: string;
  dob: string;
  tob: string;
  pob: string;
  tz_offset_minutes?: number;
  created_at: string;
}

export interface NumerologyProfile {
  id: string;
  couple_id: string;
  user_id: string;
  dob: string;
  life_path?: number;
  expression?: number;
  soul_urge?: number;
  summary?: string;
  created_at: string;
}

export interface ProgressTracking {
  id: string;
  couple_id: string;
  tracking_type: string;
  metric_name: string;
  metric_value: number;
  notes?: string;
  recorded_at: string;
  recorded_by?: string;
}

// =====================================================
// Individual User Profile System Interfaces
// =====================================================

export interface IndividualUserProfile {
  id: string;
  user_id: string;
  
  // Basic Profile Information
  display_name?: string;
  bio?: string;
  profile_image_url?: string;
  birth_date?: string;
  gender?: 'man' | 'woman' | 'non_binary' | 'prefer_not_to_say' | 'other';
  location_city?: string;
  location_state?: string;
  location_country?: string;
  occupation?: string;
  education_level?: string;
  
  // Matchmaking Status
  matchmaking_status: 'available' | 'busy' | 'paused' | 'inactive' | 'in_relationship';
  relationship_status: 'single' | 'dating' | 'in_relationship' | 'married' | 'separated' | 'divorced' | 'widowed' | 'its_complicated';
  looking_for: 'friendship' | 'casual_dating' | 'serious_dating' | 'long_term' | 'marriage' | 'not_sure';
  
  // Profile Completeness Tracking
  profile_completeness_score: number;
  profile_completion_steps: any;
  
  // Analysis Completion Status
  psychological_assessment_completed: boolean;
  palmistry_analysis_completed: boolean;
  astrology_analysis_completed: boolean;
  numerology_analysis_completed: boolean;
  handwriting_analysis_completed: boolean;
  analysis_completion_status: any;
  
  // Spiritual Insights Preferences
  spiritual_insights_preferences: any;
  
  // Personality and Lifestyle
  personality_traits: any;
  interests_hobbies: any[];
  values_beliefs: any;
  lifestyle_preferences: any;
  
  // Relationship Goals and History
  relationship_goals: any;
  relationship_history_summary: any;
  communication_style: any;
  
  // Personal Development
  personal_growth_areas: any[];
  therapy_openness: any;
  coaching_preferences: any;
  
  // Timestamps
  created_at: string;
  updated_at: string;
  last_active_at: string;
  
  // Verification Status
  email_verified: boolean;
  phone_verified: boolean;
  identity_verified: boolean;
  background_check_status: string;
}

export interface IndividualMatchmakingPreferences {
  id: string;
  user_id: string;
  
  // Demographic Preferences
  preferred_age_min: number;
  preferred_age_max: number;
  preferred_gender: any[];
  preferred_location_distance: number;
  location_flexibility: 'local' | 'regional' | 'national' | 'international';
  
  // Physical Preferences
  height_preferences: any;
  body_type_preferences: any[];
  physical_attraction_importance: number;
  
  // Lifestyle Preferences
  smoking_preference: 'no_preference' | 'non_smoker_only' | 'smoker_ok' | 'smoker_preferred';
  drinking_preference: 'no_preference' | 'non_drinker_only' | 'social_drinker_ok' | 'regular_drinker_ok';
  exercise_importance: number;
  diet_preferences: any[];
  
  // Family and Children
  has_children?: boolean;
  wants_children?: 'yes' | 'no' | 'maybe' | 'already_have_enough';
  children_importance: number;
  
  // Values and Beliefs
  religion_importance: number;
  political_alignment_importance: number;
  cultural_background_importance: number;
  
  // Education and Career
  education_importance: number;
  career_ambition_importance: number;
  income_importance: number;
  
  // Communication and Personality
  communication_style_preferences: any;
  personality_type_preferences: any[];
  emotional_intelligence_importance: number;
  
  // Spiritual and Personal Growth
  spiritual_compatibility_importance: number;
  personal_growth_importance: number;
  therapy_openness_importance: number;
  
  // Deal Breakers and Must Haves
  deal_breakers: any[];
  must_haves: any[];
  flexible_preferences: any[];
  
  // Matching Algorithm Settings
  compatibility_weight_psychological: number;
  compatibility_weight_spiritual: number;
  compatibility_weight_lifestyle: number;
  compatibility_weight_values: number;
  
  // Learning and Adaptation
  learning_enabled: boolean;
  feedback_history: any[];
  preference_evolution: any;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

export interface IndividualSpiritualInsights {
  id: string;
  user_id: string;
  
  // Insight Type
  insight_type: 'palmistry' | 'astrology' | 'numerology' | 'handwriting';
  
  // Raw Data Storage
  raw_data: any;
  analysis_context: any;
  
  // Analysis Results
  analysis_summary?: string;
  personality_insights: any;
  relationship_insights: any;
  compatibility_factors: any;
  
  // Privacy and Sharing
  sharing_level: 'private' | 'anonymous_analysis_only' | 'anonymous_shareable' | 'identifiable_shareable';
  shared_with_matches: boolean;
  
  // Analysis Metadata
  analysis_version: string;
  analysis_confidence_score: number;
  analysis_completeness_score: number;
  
  // File References
  file_references: any[];
  
  // Timestamps
  created_at: string;
  updated_at: string;
  expires_at?: string;
}

export interface IndividualRelationshipHistory {
  id: string;
  user_id: string;
  
  // Relationship Details
  relationship_type: 'dating' | 'serious_relationship' | 'engagement' | 'marriage' | 'domestic_partnership';
  duration_months?: number;
  end_reason?: 'mutual' | 'initiated_by_me' | 'initiated_by_partner' | 'external_factors' | 'prefer_not_to_say';
  
  // Learned Preferences
  what_worked: any[];
  what_didnt_work: any[];
  lessons_learned?: string;
  
  // Communication and Conflict Patterns
  communication_patterns: any;
  conflict_resolution_patterns: any;
  intimacy_patterns: any;
  
  // Growth and Healing
  healing_status: 'healing' | 'mostly_healed' | 'healed' | 'not_applicable';
  therapy_involvement: boolean;
  personal_growth_from_relationship?: string;
  
  // Privacy
  include_in_matching: boolean;
  sharing_comfort_level: 'private' | 'summary_only' | 'general_patterns' | 'detailed_insights';
  
  // Timestamps
  relationship_start_date?: string;
  relationship_end_date?: string;
  created_at: string;
  updated_at: string;
}

export interface IndividualReadinessIndicators {
  id: string;
  user_id: string;
  
  // Emotional Readiness
  emotional_healing_score: number;
  attachment_style?: 'secure' | 'anxious' | 'avoidant' | 'disorganized' | 'unknown';
  emotional_intelligence_score: number;
  
  // Communication Readiness
  communication_skills_score: number;
  conflict_resolution_skills: number;
  active_listening_score: number;
  
  // Personal Development
  self_awareness_score: number;
  personal_growth_commitment: number;
  therapy_openness_score: number;
  
  // Relationship Skills
  intimacy_readiness_score: number;
  trust_building_ability: number;
  commitment_readiness_score: number;
  
  // Life Stability
  life_stability_score: number;
  career_satisfaction_score: number;
  financial_readiness_score: number;
  
  // Overall Readiness
  overall_readiness_score: number;
  readiness_assessment_date: string;
  readiness_factors: any;
  
  // Coaching and Support Needs
  suggested_coaching_areas: any[];
  support_resources_recommended: any[];
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

export interface IndividualPrivacySettings {
  id: string;
  user_id: string;
  
  // Profile Visibility
  profile_visibility: 'hidden' | 'anonymous' | 'limited' | 'full';
  photo_visibility: 'hidden' | 'blurred' | 'matches_only' | 'verified_users' | 'all_users';
  
  // Contact and Discovery
  discoverable_in_search: boolean;
  allow_contact_from: 'no_one' | 'matches_only' | 'verified_users' | 'all_users';
  show_last_active: boolean;
  show_online_status: boolean;
  
  // Data Sharing Levels
  psychological_data_sharing: 'private' | 'summary_only' | 'detailed_insights' | 'full_access';
  spiritual_data_sharing: 'private' | 'anonymous_analysis_only' | 'summary_insights' | 'full_insights';
  relationship_history_sharing: 'private' | 'patterns_only' | 'general_insights' | 'detailed_history';
  
  // Location Privacy
  location_precision: 'hidden' | 'country_only' | 'state_only' | 'city_only' | 'approximate' | 'exact';
  location_sharing_radius: number;
  
  // Communication Privacy
  require_match_to_message: boolean;
  allow_voice_messages: boolean;
  allow_video_calls: boolean;
  message_encryption_required: boolean;
  
  // Analytics and Learning
  allow_profile_analytics: boolean;
  contribute_to_research: boolean;
  personalized_recommendations: boolean;
  
  // Third Party Integrations
  allow_social_media_linking: boolean;
  allow_background_checks: boolean;
  allow_reference_verification: boolean;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

// View Types for Common Queries
export interface ActiveIndividualProfile {
  user_id: string;
  display_name?: string;
  birth_date?: string;
  age: number;
  gender?: string;
  location_city?: string;
  location_state?: string;
  matchmaking_status: string;
  relationship_status: string;
  profile_completeness_score: number;
  psychological_assessment_completed: boolean;
  overall_readiness_score?: number;
  profile_visibility?: string;
  discoverable_in_search?: boolean;
  last_active_at: string;
}

export interface IndividualSpiritualSummary {
  user_id: string;
  total_insights: number;
  has_palmistry: boolean;
  has_astrology: boolean;
  has_numerology: boolean;
  has_handwriting: boolean;
  avg_confidence?: number;
  last_analysis_date: string;
}

// =====================================================
// Anonymous Messaging System Types
// =====================================================

/**
 * Conversation status enum for anonymous conversations
 */
export type ConversationStatus = 
  | 'active'
  | 'paused' 
  | 'archived'
  | 'expired'
  | 'reported'
  | 'blocked';

/**
 * Conversation type enum for different messaging contexts
 */
export type ConversationType = 
  | 'matchmaking'
  | 'support'
  | 'coaching'
  | 'therapy'
  | 'anonymous_advice'
  | 'spiritual_guidance';

/**
 * Message type enum for different content types
 */
export type MessageType = 
  | 'text'
  | 'image'
  | 'audio'
  | 'video'
  | 'file'
  | 'location'
  | 'contact'
  | 'system_notification';

/**
 * Message delivery status enum
 */
export type MessageDeliveryStatus = 
  | 'sent'
  | 'delivered'
  | 'read'
  | 'failed'
  | 'expired';

/**
 * Participant role in anonymous conversations
 */
export type ParticipantRole = 
  | 'participant'
  | 'moderator'
  | 'observer'
  | 'coach'
  | 'support';

/**
 * Participation status enum
 */
export type ParticipationStatus = 
  | 'active'
  | 'inactive'
  | 'banned'
  | 'left'
  | 'invited'
  | 'blocked';

/**
 * Anonymous conversation with E2E encryption
 */
export interface AnonymousConversation {
  id: string;
  conversation_reference: string;
  conversation_hash: string;
  participant_a_encrypted: string;
  participant_b_encrypted: string;
  participant_a_token: string;
  participant_b_token: string;
  encryption_method: string;
  key_derivation_salt: string;
  conversation_key_hash: string;
  conversation_type: ConversationType;
  conversation_status: ConversationStatus;
  parent_conversation_id?: string;
  thread_level: number;
  thread_order: number;
  auto_delete_after_days: number;
  expires_at: string;
  last_activity_at: string;
  message_limit: number;
  current_message_count: number;
  moderation_flags: any;
  engagement_metrics: any;
  created_at: string;
  updated_at: string;
}

/**
 * End-to-end encrypted anonymous message
 */
export interface AnonymousMessage {
  id: string;
  conversation_id: string;
  message_sequence_number: number;
  thread_id?: string;
  reply_to_message_id?: string;
  sender_encrypted_id: string;
  sender_verification_hash: string;
  encrypted_content: string;
  content_encryption_method: string;
  content_iv: string;
  content_auth_tag: string;
  encrypted_metadata: any;
  message_type: MessageType;
  content_hash: string;
  safety_score: number;
  moderation_status: 'pending' | 'approved' | 'flagged' | 'blocked' | 'deleted';
  delivery_status: MessageDeliveryStatus;
  delivered_at?: string;
  read_at?: string;
  auto_delete_after_hours: number;
  expires_at: string;
  has_attachments: boolean;
  attachment_count: number;
  created_at: string;
  updated_at: string;
}

/**
 * Secure participant mapping for anonymous conversations
 */
export interface AnonymousParticipant {
  id: string;
  user_id: string;
  conversation_id: string;
  participant_anonymous_id: string;
  participant_role: ParticipantRole;
  access_token_hash: string;
  access_permissions: any;
  encrypted_conversation_key: string;
  key_version: number;
  participation_status: ParticipationStatus;
  joined_at: string;
  last_seen_at: string;
  last_read_message_id?: string;
  unread_message_count: number;
  visibility_preference: 'anonymous' | 'pseudonymous' | 'verified_anonymous';
  notification_preferences: any;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

/**
 * Privacy-compliant message delivery tracking
 */
export interface MessageDeliveryStatus {
  id: string;
  message_id: string;
  conversation_id: string;
  recipient_anonymous_id: string;
  recipient_verification_hash: string;
  delivery_status: MessageDeliveryStatus;
  delivery_attempt_count: number;
  last_delivery_attempt?: string;
  sent_at?: string;
  delivered_at?: string;
  read_at?: string;
  failure_reason?: string;
  failure_details: any;
  tracking_disabled: boolean;
  anonymous_read_confirmation: boolean;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

/**
 * Encrypted file attachments for messages
 */
export interface AnonymousMessageAttachment {
  id: string;
  message_id: string;
  conversation_id: string;
  file_reference: string;
  encrypted_file_path: string;
  file_encryption_key_hash: string;
  encrypted_filename: string;
  encrypted_file_type: string;
  file_size_bytes: number;
  content_hash: string;
  virus_scan_status: 'pending' | 'clean' | 'infected' | 'failed' | 'quarantined';
  scan_timestamp?: string;
  access_token_hash: string;
  download_limit: number;
  download_count: number;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

/**
 * System configuration for messaging
 */
export interface AnonymousMessagingConfig {
  id: string;
  config_key: string;
  config_value: any;
  config_description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Conversation overview for UI display
 */
export interface ConversationOverview {
  id: string;
  conversation_reference: string;
  conversation_type: ConversationType;
  conversation_status: ConversationStatus;
  current_message_count: number;
  last_activity_at: string;
  expires_at: string;
  participant_count: number;
  last_message_at?: string;
}

/**
 * User's active conversations view
 */
export interface UserActiveConversation {
  user_id: string;
  conversation_id: string;
  participant_anonymous_id: string;
  unread_message_count: number;
  last_seen_at: string;
  conversation_type: ConversationType;
  conversation_status: ConversationStatus;
  last_activity_at: string;
  expires_at: string;
}

/**
 * Decrypted message for client-side display
 */
export interface DecryptedMessage {
  id: string;
  conversation_id: string;
  message_sequence_number: number;
  sender_anonymous_id: string;
  content: string; // Decrypted content
  message_type: MessageType;
  delivery_status: MessageDeliveryStatus;
  created_at: string;
  thread_id?: string;
  reply_to_message_id?: string;
  attachments?: AnonymousMessageAttachment[];
}

/**
 * Client-side conversation with decrypted messages
 */
export interface ClientConversation {
  id: string;
  conversation_reference: string;
  conversation_type: ConversationType;
  conversation_status: ConversationStatus;
  participant_role: ParticipantRole;
  unread_count: number;
  last_activity_at: string;
  expires_at: string;
  messages: DecryptedMessage[];
  participants: {
    anonymous_id: string;
    role: ParticipantRole;
    last_seen_at: string;
  }[];
}

// =====================================================
// Relationship History Types
// =====================================================

/**
 * Relationship type enum for relationship history
 */
export type RelationshipType = 
  | 'romantic'
  | 'marriage'
  | 'engagement'
  | 'dating'
  | 'casual'
  | 'friendship'
  | 'other';

/**
 * Ending reason enum for relationships
 */
export type EndingReason = 
  | 'mutual'
  | 'initiate_breakup'
  | 'partner_breakup'
  | 'distance'
  | 'incompatibility'
  | 'life_changes'
  | 'cheating'
  | 'abuse'
  | 'family_issues'
  | 'still_active'
  | 'other';

/**
 * Conflict resolution style enum
 */
export type ConflictResolutionStyle = 
  | 'avoidant'
  | 'aggressive'
  | 'assertive'
  | 'collaborative'
  | 'passive_aggressive'
  | 'varies';

/**
 * Entry completion status for relationship history
 */
export interface EntryCompletionStatus {
  basic_info: boolean;
  dynamics_assessment: boolean;
  insights_reflection: boolean;
  compatibility_analysis: boolean;
}

/**
 * Compatibility scores structure for relationship history
 */
export interface RelationshipCompatibilityScores {
  overall_compatibility?: number;
  communication?: number;
  intimacy?: number;
  values_alignment?: number;
  lifestyle_fit?: number;
  conflict_resolution?: number;
  emotional_connection?: number;
  spiritual_connection?: number;
}

/**
 * Relationship readiness indicators
 */
export interface RelationshipReadinessIndicators {
  emotional_readiness_score?: number;
  attachment_style?: 'secure' | 'anxious' | 'avoidant' | 'disorganized' | null;
  healing_progress?: 'early' | 'progressing' | 'stable' | 'complete' | null;
  growth_mindset_score?: number;
  communication_skills_confidence?: number;
  past_trauma_resolution?: 'unaddressed' | 'processing' | 'resolved' | null;
  self_awareness_level?: number;
  last_assessment?: string;
}

/**
 * Relationship history summary for user profiles
 */
export interface RelationshipHistorySummary {
  total_relationships: number;
  longest_relationship_months: number;
  average_relationship_duration: number;
  most_common_ending_reason?: EndingReason;
  key_learning_themes: string[];
  recurring_strengths: string[];
  recurring_challenges: string[];
  last_updated?: string;
}

/**
 * User relationship history entry
 */
export interface UserRelationshipHistory {
  id: string;
  user_id: string;
  
  // Basic relationship information
  relationship_type: RelationshipType;
  relationship_duration_months?: number;
  ended_date?: string;
  ending_reason?: EndingReason;
  
  // Relationship dynamics and patterns
  communication_quality?: number; // 1-10 scale
  conflict_resolution_style?: ConflictResolutionStyle;
  intimacy_satisfaction?: number; // 1-10 scale
  trust_level?: number; // 1-10 scale
  
  // Learning and growth insights
  relationship_strengths: string[]; // Array of strength areas
  relationship_challenges: string[]; // Array of challenge areas
  lessons_learned?: string;
  personal_growth_areas?: string;
  partner_positive_qualities: string[];
  deal_breaker_discoveries: string[];
  
  // Compatibility insights
  compatibility_scores: RelationshipCompatibilityScores;
  spiritual_compatibility_notes?: string;
  lifestyle_compatibility_notes?: string;
  values_alignment_score?: number; // 1-10 scale
  
  // Privacy and sharing preferences
  share_for_matching: boolean;
  share_for_coaching: boolean;
  anonymize_details: boolean;
  
  // Metadata and tracking
  entry_completion_status: EntryCompletionStatus;
  reflection_confidence_level: number; // 1-10 scale
  last_reflection_update: string;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

/**
 * Relationship history preferences for matchmaking
 */
export interface RelationshipHistoryPreferences {
  partner_relationship_experience?: 'no_preference' | 'similar_experience' | 'more_experience' | 'less_experience';
  acceptable_relationship_gaps: string[];
  experience_level_importance: number; // 1-10 scale
  learning_oriented_matching: boolean;
  growth_focused_compatibility: boolean;
  past_challenges_acceptance: string[];
}

/**
 * Learning-based matching preferences
 */
export interface LearningBasedMatching {
  seek_complementary_strengths: boolean;
  avoid_repeated_patterns: boolean;
  growth_opportunity_matching: boolean;
  challenge_comfort_level: number; // 1-10 scale
  coaching_openness: boolean;
}

// =====================================================
// Matchmaking System Types
// =====================================================

/**
 * Matchmaking status enum for individual users
 */
export type MatchmakingStatus = 'available' | 'busy' | 'paused' | 'inactive';

/**
 * Privacy setting levels for user profile visibility
 */
export type ProfileVisibility = 'hidden' | 'anonymous' | 'limited' | 'full';

/**
 * Data sharing levels for user privacy preferences
 */
export type DataSharingLevel = 'none' | 'basic' | 'full' | 'custom';

/**
 * Communication preferences for privacy settings
 */
export type CommunicationPreferences = 'no_contact' | 'anonymous_only' | 'full';

/**
 * Spiritual sharing preferences
 */
export type SpiritualSharing = 'private' | 'anonymous_analysis_only' | 'shareable';

/**
 * Discovery settings for matchmaking
 */
export type DiscoverySettings = 'undiscoverable' | 'anonymous_only' | 'discoverable';

/**
 * Location privacy levels
 */
export type LocationPrivacy = 'hidden' | 'city_only' | 'approximate' | 'exact';

/**
 * Photo sharing preferences
 */
export type PhotoSharing = 'none' | 'anonymous' | 'identifiable';

/**
 * Relationship goal categories
 */
export type RelationshipGoalCategory = 
  | 'casual_dating'
  | 'serious_relationship'
  | 'marriage'
  | 'companionship'
  | 'friendship_first'
  | 'exploring_options'
  | 'life_partnership';

/**
 * Spiritual insights preferences for users
 */
export interface SpiritualInsightsPreferences {
  palmistry?: boolean;
  astrology?: boolean;
  numerology?: boolean;
  handwriting_analysis?: boolean;
  energy_reading?: boolean;
  compatibility_analysis?: boolean;
}

/**
 * Personal information structure for user profiles
 */
export interface PersonalInformation {
  age?: number;
  location?: {
    city?: string;
    state?: string;
    country?: string;
  };
  occupation?: string;
  education?: string;
  interests?: string[];
  bio?: string;
  photos?: string[];
}

/**
 * Relationship goals structure
 */
export interface RelationshipGoals {
  primary_goal: RelationshipGoalCategory;
  secondary_goals?: RelationshipGoalCategory[];
  timeline?: 'immediate' | 'short_term' | 'long_term' | 'flexible';
  commitment_level?: 'low' | 'medium' | 'high';
  family_plans?: 'no_children' | 'want_children' | 'have_children' | 'undecided';
}

/**
 * Individual user profile for matchmaking system
 */
export interface IndividualUserProfile {
  id: string;
  user_id: string;
  matchmaking_status: MatchmakingStatus;
  profile_completeness_score: number;
  analysis_completion_status: Record<string, boolean>;
  spiritual_insights_preferences: SpiritualInsightsPreferences;
  relationship_goals: RelationshipGoals;
  personal_information: PersonalInformation;
  relationship_history_summary: RelationshipHistorySummary;
  relationship_readiness_indicators: RelationshipReadinessIndicators;
  created_at: string;
  updated_at: string;
}

/**
 * Demographic preferences structure
 */
export interface DemographicPreferences {
  age_range?: {
    min: number;
    max: number;
  };
  location_radius?: number;
  education_level?: string[];
  occupation_types?: string[];
}

/**
 * Lifestyle preferences structure
 */
export interface LifestylePreferences {
  activity_level?: 'low' | 'moderate' | 'high' | 'very_high';
  social_lifestyle?: 'homebody' | 'social' | 'balanced' | 'very_social';
  travel_frequency?: 'rarely' | 'occasionally' | 'frequently' | 'constantly';
  dietary_preferences?: string[];
  exercise_habits?: string[];
  hobbies?: string[];
}

/**
 * Value alignment preferences structure
 */
export interface ValueAlignmentPreferences {
  political_views?: 'liberal' | 'moderate' | 'conservative' | 'apolitical';
  religious_importance?: 'not_important' | 'somewhat_important' | 'very_important' | 'essential';
  family_values?: 'traditional' | 'modern' | 'flexible' | 'mixed';
  financial_values?: string[];
  environmental_consciousness?: 'low' | 'moderate' | 'high' | 'very_high';
}

/**
 * Physical preferences structure
 */
export interface PhysicalPreferences {
  height_preference?: {
    min?: number;
    max?: number;
  };
  body_type_preferences?: string[];
  appearance_importance?: 'not_important' | 'somewhat_important' | 'important' | 'very_important';
}

/**
 * Relationship preferences structure
 */
export interface RelationshipPreferences {
  communication_style?: 'direct' | 'gentle' | 'humorous' | 'analytical';
  conflict_resolution?: 'discussion' | 'space_first' | 'compromise' | 'professional_help';
  affection_level?: 'low' | 'moderate' | 'high' | 'very_high';
  independence_level?: 'very_independent' | 'somewhat_independent' | 'interdependent' | 'dependent';
}

/**
 * Spiritual preferences structure
 */
export interface SpiritualPreferences {
  spiritual_importance?: 'not_important' | 'somewhat_important' | 'important' | 'very_important';
  practices?: string[];
  openness_to_exploration?: boolean;
  shared_practices_importance?: 'not_important' | 'nice_to_have' | 'important' | 'essential';
}

/**
 * User matchmaking preferences for the matchmaking system
 */
export interface UserMatchmakingPreferences {
  id: string;
  user_id: string;
  demographic_preferences: DemographicPreferences;
  lifestyle_preferences: LifestylePreferences;
  value_alignment_preferences: ValueAlignmentPreferences;
  communication_preferences: Record<string, any>;
  physical_preferences: PhysicalPreferences;
  relationship_preferences: RelationshipPreferences;
  spiritual_preferences: SpiritualPreferences;
  deal_breakers: string[];
  must_haves: string[];
  preference_weights: Record<string, number>;
  learning_enabled: boolean;
  relationship_history_preferences: RelationshipHistoryPreferences;
  learning_based_matching: LearningBasedMatching;
  created_at: string;
  updated_at: string;
}

/**
 * User privacy settings for the matchmaking system
 */
export interface UserPrivacySettings {
  id: string;
  user_id: string;
  profile_visibility: ProfileVisibility;
  data_sharing_level: DataSharingLevel;
  communication_preferences: CommunicationPreferences;
  spiritual_sharing: SpiritualSharing;
  discovery_settings: DiscoverySettings;
  location_privacy: LocationPrivacy;
  photo_sharing: PhotoSharing;
  created_at: string;
  updated_at: string;
}

/**
 * Relationship history entry structure
 */
export interface RelationshipHistoryEntry {
  relationship_type: 'dating' | 'engagement' | 'marriage' | 'partnership' | 'other';
  duration_months?: number;
  end_reason?: 'mutual' | 'incompatibility' | 'life_circumstances' | 'other';
  lessons_learned?: string;
  satisfaction_level?: 1 | 2 | 3 | 4 | 5;
}

/**
 * User relationship history for better matchmaking
 */
export interface UserRelationshipHistory {
  id: string;
  user_id: string;
  relationship_experience_level: 'new_to_dating' | 'some_experience' | 'experienced' | 'very_experienced';
  longest_relationship_months?: number;
  recent_relationships: RelationshipHistoryEntry[];
  relationship_patterns?: string[];
  growth_areas?: string[];
  therapy_experience?: {
    individual_therapy: boolean;
    couples_therapy: boolean;
    coaching_experience: boolean;
  };
  created_at: string;
  updated_at: string;
}
