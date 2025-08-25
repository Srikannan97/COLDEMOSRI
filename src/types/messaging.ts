// =====================================================
// HeartConnect Phase 3: Advanced Messaging System Types
// Comprehensive TypeScript interfaces for messaging infrastructure
// =====================================================

// Core enums and types
export type ConversationContext = 
  | 'couple_private'        // Partner ↔ Partner private messages
  | 'coach_individual'      // Coach ↔ Individual Partner  
  | 'coach_couple'          // Coach ↔ Couple (joint sessions)
  | 'emergency'             // Crisis communication
  | 'group_therapy'         // Group therapy sessions
  | 'support_group'         // Peer support groups
  | 'anonymous';            // Anonymous support conversations

export type MessageContentType = 
  | 'text'
  | 'image'
  | 'audio'
  | 'video'
  | 'file'
  | 'voice_note'
  | 'location'
  | 'contact'
  | 'exercise'              // Relationship exercise or homework
  | 'assessment_result'     // Assessment or analysis results
  | 'crisis_alert'          // Emergency/crisis message
  | 'system_notification'; // System-generated message

export type MessagePriority = 
  | 'low'
  | 'normal'
  | 'high'
  | 'urgent'
  | 'emergency';

export type DeliveryStatus = 
  | 'sent'
  | 'delivered'
  | 'read'
  | 'failed'
  | 'expired';

export type EmotionalIntensity = 
  | 'very_low'
  | 'low'
  | 'moderate'
  | 'high'
  | 'very_high';

export type ParticipantRole = 
  | 'partner'
  | 'coach'
  | 'moderator'
  | 'observer'
  | 'admin'
  | 'system';

export type ParticipantStatus = 
  | 'active'
  | 'inactive'
  | 'blocked'
  | 'left';

export type UserPresenceStatus = 
  | 'online'
  | 'away'
  | 'busy'
  | 'offline';

export type CrisisType = 
  | 'suicide_risk'
  | 'domestic_violence'
  | 'self_harm'
  | 'substance_abuse'
  | 'mental_health_crisis'
  | 'safety_concern'
  | 'emotional_distress'
  | 'content_analysis';

export type EscalationStatus = 
  | 'detected'
  | 'reviewing'
  | 'escalated'
  | 'responding'
  | 'resolved'
  | 'false_positive';

// =====================================================
// Core Messaging Interfaces
// =====================================================

export interface ConversationParticipant {
  user_id: string;
  role: ParticipantRole;
  permissions?: {
    can_send_messages?: boolean;
    can_add_participants?: boolean;
    can_remove_participants?: boolean;
    can_manage_settings?: boolean;
  };
  display_name?: string;
  avatar_url?: string;
}

export interface Conversation {
  id: string;
  title?: string;
  context: ConversationContext;
  is_active: boolean;
  is_archived: boolean;
  
  // Participants
  participants: ConversationParticipant[];
  participant_roles: Record<string, ParticipantRole>;
  
  // Privacy and settings
  privacy_level: string;
  encryption_enabled: boolean;
  read_receipts_enabled: boolean;
  typing_indicators_enabled: boolean;
  
  // Crisis and emergency
  crisis_mode: boolean;
  crisis_escalation_enabled: boolean;
  auto_coach_notification: boolean;
  
  // Metadata and statistics
  metadata: Record<string, any>;
  last_message_at?: string;
  message_count: number;
  
  // Lifecycle
  expires_at?: string;
  auto_delete_after_days?: number;
  retention_policy: Record<string, any>;
  
  // Timestamps
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sequence_number: number;
  thread_id?: string;
  reply_to_message_id?: string;
  
  // Sender information
  sender_id: string;
  sender_role: ParticipantRole;
  sender_display_name: string;
  
  // Content
  content_type: MessageContentType;
  content?: string;
  encrypted_content?: string;
  content_metadata: Record<string, any>;
  
  // Message properties
  priority: MessagePriority;
  is_edited: boolean;
  edit_history: Array<{
    edited_at: string;
    previous_content: string;
    edit_reason?: string;
  }>;
  is_deleted: boolean;
  
  // AI Analysis
  emotional_tone?: 'positive' | 'negative' | 'neutral' | 'mixed';
  emotional_intensity?: EmotionalIntensity;
  sentiment_score?: number; // -1.0 to 1.0
  crisis_indicators: string[];
  ai_analysis: {
    confidence_score?: number;
    keywords?: string[];
    topics?: string[];
    language_detected?: string;
    readability_score?: number;
  };
  requires_intervention: boolean;
  
  // Delivery and tracking
  delivery_status: DeliveryStatus;
  delivered_at?: string;
  read_by: Record<string, string>; // user_id -> timestamp
  read_receipts: Array<{
    user_id: string;
    read_at: string;
  }>;
  
  // Scheduling and expiration
  expires_at?: string;
  scheduled_for?: string;
  
  // Attachments
  has_attachments: boolean;
  attachment_count: number;
  attachments?: MessageAttachment[];
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

export interface MessageAttachment {
  id: string;
  message_id: string;
  
  // File properties
  file_name: string;
  file_size: number;
  file_type: string;
  file_extension: string;
  
  // Storage
  storage_bucket: string;
  storage_path: string;
  public_url?: string;
  
  // Security
  is_encrypted: boolean;
  encryption_key_id?: string;
  access_token_hash?: string;
  
  // Content verification
  content_hash: string;
  virus_scan_status: 'pending' | 'clean' | 'infected' | 'quarantined';
  scan_timestamp?: string;
  
  // Display
  metadata: Record<string, any>;
  alt_text?: string;
  thumbnail_url?: string;
  
  // Access tracking
  download_count: number;
  last_accessed_at?: string;
  
  created_at: string;
  updated_at: string;
}

export interface ConversationParticipantDetails {
  id: string;
  conversation_id: string;
  user_id: string;
  role: ParticipantRole;
  
  // Permissions
  permissions: Record<string, any>;
  can_send_messages: boolean;
  can_add_participants: boolean;
  can_remove_participants: boolean;
  
  // Status
  status: ParticipantStatus;
  joined_at: string;
  left_at?: string;
  
  // Read tracking
  last_read_message_id?: string;
  last_read_at?: string;
  unread_count: number;
  
  // Preferences
  notifications_enabled: boolean;
  notification_preferences: {
    push_enabled?: boolean;
    email_enabled?: boolean;
    sms_enabled?: boolean;
    sound_enabled?: boolean;
    vibration_enabled?: boolean;
  };
  
  // Display
  display_name?: string;
  custom_emoji?: string;
  
  created_at: string;
  updated_at: string;
}

// =====================================================
// Real-time Features
// =====================================================

export interface TypingIndicator {
  id: string;
  conversation_id: string;
  user_id: string;
  is_typing: boolean;
  typing_content_preview?: string;
  started_typing_at: string;
  last_activity_at: string;
  expires_at: string;
}

export interface MessageReaction {
  id: string;
  message_id: string;
  user_id: string;
  reaction_type: string; // 'like', 'love', 'support', 'concern', etc.
  emoji?: string;
  created_at: string;
}

export interface UserPresence {
  id: string;
  user_id: string;
  status: UserPresenceStatus;
  last_seen_at: string;
  
  // Device info
  device_type?: 'web' | 'mobile' | 'tablet';
  browser_info?: Record<string, any>;
  session_id?: string;
  
  // Location (if shared)
  timezone?: string;
  approximate_location?: {
    city?: string;
    state?: string;
    country?: string;
  };
  
  created_at: string;
  updated_at: string;
}

// =====================================================
// Crisis Management
// =====================================================

export interface CrisisEscalation {
  id: string;
  conversation_id: string;
  message_id?: string;
  
  // Crisis details
  crisis_type: CrisisType;
  severity_level: number; // 1-5
  confidence_score?: number;
  
  // Detection
  detected_indicators: string[];
  trigger_keywords: string[];
  
  // Response
  escalation_status: EscalationStatus;
  assigned_responder_id?: string;
  response_required_by?: string;
  
  // Actions taken
  actions_taken: Array<{
    action: string;
    taken_at: string;
    taken_by: string;
    notes?: string;
  }>;
  coach_notified: boolean;
  emergency_contacts_notified: boolean;
  
  // Resolution
  resolved_at?: string;
  resolution_notes?: string;
  
  created_at: string;
  updated_at: string;
}

// =====================================================
// Smart Routing and AI
// =====================================================

export interface MessageRoutingRule {
  id: string;
  rule_name: string;
  rule_description?: string;
  is_active: boolean;
  priority: number;
  
  // Conditions
  conditions: {
    crisis_keywords?: boolean;
    emotional_intensity?: EmotionalIntensity[];
    sender_role?: ParticipantRole[];
    message_content_type?: MessageContentType[];
    keywords?: string[];
    sentiment_threshold?: number;
    time_conditions?: {
      business_hours_only?: boolean;
      timezone?: string;
    };
  };
  
  // Actions
  routing_actions: {
    escalate?: boolean;
    notify_coaches?: boolean;
    assign_coach?: boolean;
    priority?: MessagePriority;
    immediate_notification?: boolean;
    create_task?: boolean;
    trigger_workflow?: string;
  };
  
  // Coach assignment
  auto_assign_coach: boolean;
  coach_selection_criteria: {
    specializations?: string[];
    availability_required?: boolean;
    max_current_conversations?: number;
    preferred_coaches?: string[];
  };
  
  // Escalation
  auto_escalate: boolean;
  escalation_conditions: {
    response_time_hours?: number;
    severity_threshold?: number;
    keywords?: string[];
  };
  
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface ConversationAnalytics {
  id: string;
  conversation_id: string;
  
  // Period
  analytics_date: string;
  period_start: string;
  period_end: string;
  
  // Volume metrics
  total_messages: number;
  messages_by_participant: Record<string, number>;
  average_response_time_minutes?: number;
  
  // Emotional analysis
  sentiment_distribution: {
    positive: number;
    negative: number;
    neutral: number;
    mixed: number;
  };
  emotional_intensity_trends: Record<EmotionalIntensity, number>;
  crisis_indicators_count: number;
  
  // Engagement
  active_participants: number;
  participant_engagement_scores: Record<string, number>;
  thread_engagement_rate?: number;
  
  // Content analysis
  message_types_distribution: Record<MessageContentType, number>;
  attachment_usage: {
    total_attachments: number;
    types: Record<string, number>;
  };
  keyword_trends: Record<string, number>;
  
  // Coach metrics (for coach conversations)
  coach_response_time_minutes?: number;
  coach_intervention_count: number;
  
  // AI insights
  ai_insights: {
    relationship_health_indicators?: string[];
    communication_patterns?: string[];
    recommended_interventions?: string[];
    progress_indicators?: string[];
  };
  recommendations: string[];
  
  created_at: string;
  updated_at: string;
}

// =====================================================
// Coach Management
// =====================================================

export interface CoachAvailability {
  id: string;
  coach_id: string;
  
  // Schedule
  available_days: string[]; // ['monday', 'tuesday', etc.]
  available_hours: Record<string, { start: string; end: string }[]>;
  timezone: string;
  
  // Capacity
  max_active_conversations: number;
  current_conversation_count: number;
  crisis_response_availability: boolean;
  
  // Specializations
  specializations: string[];
  conversation_preferences: {
    preferred_contexts?: ConversationContext[];
    crisis_response?: boolean;
    group_sessions?: boolean;
    couple_therapy?: boolean;
    individual_coaching?: boolean;
  };
  
  // Auto-assignment
  auto_assignment_enabled: boolean;
  priority_assignment_types: ConversationContext[];
  
  // Status
  is_available: boolean;
  away_message?: string;
  
  created_at: string;
  updated_at: string;
}

// =====================================================
// Notifications and Delivery
// =====================================================

export interface MessageDeliveryQueue {
  id: string;
  message_id: string;
  recipient_id: string;
  
  // Delivery method
  delivery_method: 'push' | 'email' | 'sms' | 'in_app';
  delivery_address?: string; // Device token, email, phone number
  
  // Status
  status: 'queued' | 'processing' | 'sent' | 'delivered' | 'failed';
  attempts: number;
  max_attempts: number;
  
  // Scheduling
  scheduled_for: string;
  process_after: string;
  
  // Error handling
  last_error?: string;
  error_count: number;
  
  created_at: string;
  updated_at: string;
  delivered_at?: string;
}

export interface MessageTemplate {
  id: string;
  name: string;
  description?: string;
  category: 'coaching' | 'crisis' | 'support' | 'assessment' | 'system';
  
  // Template content
  template_content: string;
  variables: string[]; // Variable names that can be substituted
  
  // Usage
  is_public: boolean;
  created_by: string;
  allowed_roles: ParticipantRole[];
  usage_count: number;
  last_used_at?: string;
  
  created_at: string;
  updated_at: string;
}

// =====================================================
// UI and Display Interfaces
// =====================================================

export interface ConversationSummary {
  id: string;
  title?: string;
  context: ConversationContext;
  is_active: boolean;
  crisis_mode: boolean;
  message_count: number;
  last_message_at?: string;
  created_at: string;
  
  // Participants
  participants: ConversationParticipant[];
  participant_count: number;
  
  // Last message preview
  last_message_content?: string;
  last_message_sender?: string;
  
  // Unread status
  total_unread_count: number;
  user_unread_count?: number; // For current user
  
  // Status indicators
  has_active_crisis: boolean;
  has_typing_users: boolean;
  online_participants: number;
}

export interface UserActiveConversation extends ConversationSummary {
  user_role: ParticipantRole;
  last_read_at?: string;
  notifications_enabled: boolean;
}

export interface MessageThread {
  root_message: Message;
  replies: Message[];
  total_replies: number;
  participants: string[]; // User IDs who participated in thread
  last_reply_at?: string;
}

export interface ConversationSettings {
  conversation_id: string;
  
  // Display preferences
  theme?: 'light' | 'dark' | 'auto';
  font_size?: 'small' | 'medium' | 'large';
  
  // Notification preferences
  push_notifications: boolean;
  email_notifications: boolean;
  sound_enabled: boolean;
  vibration_enabled: boolean;
  
  // Privacy settings
  read_receipts: boolean;
  typing_indicators: boolean;
  online_status: boolean;
  
  // Conversation features
  message_previews: boolean;
  media_auto_download: boolean;
  link_previews: boolean;
  
  updated_at: string;
}

// =====================================================
// API Request/Response Types
// =====================================================

export interface CreateConversationRequest {
  title?: string;
  context: ConversationContext;
  participants: ConversationParticipant[];
  privacy_level?: string;
  settings?: Partial<ConversationSettings>;
}

export interface SendMessageRequest {
  conversation_id: string;
  content?: string;
  content_type?: MessageContentType;
  priority?: MessagePriority;
  reply_to_message_id?: string;
  thread_id?: string;
  scheduled_for?: string;
  attachments?: File[];
}

export interface MessageSearchRequest {
  conversation_id?: string;
  query?: string;
  content_type?: MessageContentType;
  sender_id?: string;
  date_range?: {
    start: string;
    end: string;
  };
  has_attachments?: boolean;
  priority?: MessagePriority;
  limit?: number;
  offset?: number;
}

export interface MessageSearchResult {
  messages: Message[];
  total_count: number;
  facets: {
    content_types: Record<MessageContentType, number>;
    senders: Record<string, number>;
    date_histogram: Record<string, number>;
  };
}

// =====================================================
// Real-time Event Types
// =====================================================

export interface MessageEvent {
  type: 'message_sent' | 'message_delivered' | 'message_read' | 'message_updated' | 'message_deleted';
  conversation_id: string;
  message: Message;
  timestamp: string;
}

export interface TypingEvent {
  type: 'typing_start' | 'typing_stop';
  conversation_id: string;
  user_id: string;
  user_name: string;
  timestamp: string;
}

export interface PresenceEvent {
  type: 'user_online' | 'user_offline' | 'user_away' | 'user_busy';
  user_id: string;
  status: UserPresenceStatus;
  timestamp: string;
}

export interface ConversationEvent {
  type: 'conversation_created' | 'conversation_updated' | 'participant_added' | 'participant_removed' | 'conversation_archived';
  conversation_id: string;
  data: any;
  timestamp: string;
}

export interface CrisisEvent {
  type: 'crisis_detected' | 'crisis_escalated' | 'crisis_resolved';
  conversation_id: string;
  crisis_escalation: CrisisEscalation;
  timestamp: string;
}

// =====================================================
// Utility Types
// =====================================================

export interface PaginatedResult<T> {
  data: T[];
  total_count: number;
  page: number;
  page_size: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface MessageingError {
  code: string;
  message: string;
  details?: Record<string, any>;
  timestamp: string;
}

export interface MessageingConfig {
  features: {
    encryption_enabled: boolean;
    crisis_detection: boolean;
    ai_analysis: boolean;
    file_attachments: boolean;
    voice_messages: boolean;
    message_reactions: boolean;
    threaded_conversations: boolean;
  };
  limits: {
    max_message_length: number;
    max_attachment_size: number;
    max_attachments_per_message: number;
    message_retention_days: number;
  };
  ai_services: {
    sentiment_analysis_enabled: boolean;
    crisis_detection_enabled: boolean;
    auto_translation_enabled: boolean;
    content_moderation_enabled: boolean;
  };
}

// =====================================================
// Export all types
// =====================================================
export type {
  // Enums are already exported above via type aliases
};

// Default export for convenience
export default {
  // Re-export commonly used types
  ConversationContext,
  MessageContentType,
  MessagePriority,
  DeliveryStatus,
  EmotionalIntensity,
  ParticipantRole,
  ParticipantStatus,
  UserPresenceStatus,
  CrisisType,
  EscalationStatus,
};