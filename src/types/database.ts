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
