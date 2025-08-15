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
  | 'wellbeing';

export interface DomainScore {
  domain: Domain;
  score_a: number;
  score_b: number;
  gap: number;
}

export interface CoupleReport {
  assessment_id: string;
  domains: DomainScore[];
  risk_index: number;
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