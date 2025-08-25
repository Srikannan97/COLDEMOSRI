// Community Platform Types

// Peer Support Groups
export interface PeerSupportGroup {
  id: string;
  name: string;
  description: string;
  type: 'public' | 'private';
  category: string;
  creator_id: string;
  active: boolean;
  guidelines?: string;
  member_count: number;
  created_at: string;
  last_activity: string;
  is_member?: boolean;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  joined_at: string;
  role: 'member' | 'moderator';
  anonymous_name: string;
}

export interface GroupMessage {
  id: string;
  group_id: string;
  user_id: string;
  anonymous_name: string;
  content: string;
  created_at: string;
  edited_at?: string;
  reactions: Record<string, number>;
  is_flagged: boolean;
  deleted: boolean;
}

// Expert Workshops
export interface ExpertWorkshop {
  id: string;
  title: string;
  description: string;
  expert_name: string;
  expert_bio: string;
  expert_credentials: string;
  scheduled_at: string;
  duration_minutes: number;
  max_participants: number;
  category: string;
  workshop_type: 'live' | 'recorded';
  recording_url?: string;
  materials_url?: string;
  created_at: string;
  is_active: boolean;
}

export interface WorkshopRegistration {
  id: string;
  workshop_id: string;
  user_id: string;
  registered_at: string;
  preferences: {
    email_reminders: boolean;
    anonymous: boolean;
    share_contact: boolean;
  };
  questions?: string;
}

export interface WorkshopReview {
  id: string;
  workshop_id: string;
  user_id: string;
  rating: number;
  review?: string;
  created_at: string;
}

// Community Forums
export interface ForumCategory {
  id: string;
  name: string;
  description: string;
  color: string;
  display_order: number;
  active: boolean;
}

export interface ForumPost {
  id: string;
  title: string;
  content: string;
  category: string;
  user_id: string;
  anonymous_name: string;
  created_at: string;
  last_activity: string;
  is_pinned: boolean;
  is_solved: boolean;
  vote_score: number;
  reply_count: number;
  deleted: boolean;
}

export interface ForumReply {
  id: string;
  post_id: string;
  parent_reply_id?: string;
  user_id: string;
  anonymous_name: string;
  content: string;
  created_at: string;
  is_solution: boolean;
  vote_score: number;
  deleted: boolean;
}

export interface ForumVote {
  id: string;
  post_id?: string;
  reply_id?: string;
  user_id: string;
  vote_type: 'up' | 'down';
  created_at: string;
}

// Anonymous Chat
export interface ChatRoom {
  id: string;
  name: string;
  description: string;
  max_users: number;
  is_active: boolean;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  room_id: string;
  user_id: string;
  anonymous_name: string;
  content: string;
  message_type: 'text' | 'system' | 'support';
  created_at: string;
  is_flagged: boolean;
  deleted: boolean;
}

export interface ChatRoomUser {
  id: string;
  room_id: string;
  user_id: string;
  anonymous_name: string;
  status: 'online' | 'away' | 'busy';
  joined_at: string;
  last_seen: string;
}

// Moderation & Safety
export interface ModerationQueue {
  id: string;
  type: 'message_flag' | 'user_report' | 'post_flag' | 'chat_message_flag';
  content_id: string;
  reporter_id?: string;
  reason: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  created_at: string;
  reviewed_at?: string;
  reviewer_id?: string;
  action_taken?: string;
}

export interface MessageFlag {
  id: string;
  message_id: string;
  flagger_id: string;
  reason: string;
  description?: string;
  created_at: string;
}

export interface ModerationLog {
  id: string;
  moderator_id: string;
  action: string;
  target_type: string;
  target_id: string;
  reason: string;
  timestamp: string;
}

// Engagement & Gamification
export interface UserEngagement {
  id: string;
  user_id: string;
  total_points: number;
  contributions_count: number;
  helpful_votes_count: number;
  streak_days: number;
  current_rank: number;
  last_activity: string;
  created_at: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  condition_type: string;
  condition_value: number;
  points_reward: number;
  created_at: string;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  earned_at: string;
}

export interface CommunityChallenge {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'monthly' | 'special';
  target: number;
  points_reward: number;
  expires_at: string;
  active: boolean;
  created_at: string;
}

export interface UserChallengeProgress {
  id: string;
  user_id: string;
  challenge_id: string;
  progress: number;
  completed_at?: string;
  created_at: string;
}

// Community Analytics
export interface CommunityActivity {
  id: string;
  action: string;
  user_id?: string;
  anonymous_id?: string;
  group_id?: string;
  post_id?: string;
  workshop_id?: string;
  metadata?: Record<string, any>;
  timestamp: string;
}

export interface CommunityStats {
  total_members: number;
  active_groups: number;
  upcom_workshops: number;
  forum_posts: number;
  online_members: number;
  growth_rate: number;
}

// Community Member Management
export interface CommunityMember {
  id: string;
  user_id: string;
  anonymous_name: string;
  role: 'member' | 'moderator' | 'expert' | 'admin';
  status: 'active' | 'suspended' | 'banned';
  joined_at: string;
  suspended_until?: string;
  ban_reason?: string;
  last_seen: string;
}

// Crisis Intervention
export interface CrisisAlert {
  id: string;
  user_id: string;
  content_id?: string;
  content_type?: string;
  alert_type: 'self_harm' | 'suicide_ideation' | 'violence' | 'substance_abuse';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'new' | 'triaged' | 'in_progress' | 'resolved';
  assigned_counselor?: string;
  created_at: string;
  resolved_at?: string;
  notes?: string;
}

export interface CrisisResource {
  id: string;
  name: string;
  description: string;
  category: 'hotline' | 'text_support' | 'online_chat' | 'emergency';
  contact_info: string;
  website?: string;
  availability: string;
  location?: string;
  language: string;
  is_active: boolean;
}

// Video Streaming for Workshops
export interface WorkshopStream {
  id: string;
  workshop_id: string;
  stream_url: string;
  recording_url?: string;
  status: 'scheduled' | 'live' | 'ended' | 'recorded';
  viewer_count: number;
  started_at?: string;
  ended_at?: string;
  quality_settings: {
    resolution: string;
    bitrate: number;
    frame_rate: number;
  };
}

export interface StreamViewer {
  id: string;
  stream_id: string;
  user_id: string;
  anonymous_name: string;
  joined_at: string;
  left_at?: string;
  watch_duration: number;
}

// Privacy and Security
export interface PrivacySettings {
  id: string;
  user_id: string;
  anonymous_participation: boolean;
  data_sharing_consent: boolean;
  marketing_communications: boolean;
  crisis_intervention_consent: boolean;
  updated_at: string;
}