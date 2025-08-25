// Professional Development Platform Type Definitions

export interface ProfessionalProgram {
  id: string;
  title: string;
  description: string;
  program_type: 'spiritual_integration' | 'cultural_competency' | 'ethics' | 'ai_coaching' | 'research_methods';
  difficulty_level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  duration_hours: number;
  prerequisites: string[];
  learning_objectives: string[];
  certification_credits: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CertificationType {
  id: string;
  name: string;
  description: string;
  requirements: CertificationRequirements;
  total_credits_required: number;
  continuing_education_credits: number;
  validity_period_months: number;
  assessment_criteria: AssessmentCriteria;
  is_active: boolean;
  created_at: string;
}

export interface CertificationRequirements {
  programs: string[];
  assessments: string[];
  portfolio_items: number | string[];
  experience_hours?: number;
  peer_reviews?: number;
}

export interface AssessmentCriteria {
  minimum_scores: Record<string, number>;
  required_competencies: string[];
  evaluation_methods: string[];
}

export interface UserCertification {
  id: string;
  user_id: string;
  certification_type_id: string;
  status: 'in_progress' | 'completed' | 'expired' | 'suspended';
  earned_credits: number;
  issued_date?: string;
  expiry_date?: string;
  last_activity: string;
  portfolio_data: PortfolioData;
  created_at: string;
  updated_at: string;
  certification_types?: CertificationType;
}

export interface PortfolioData {
  items: PortfolioItem[];
  case_studies: CaseStudyItem[];
  certifications: CertificationItem[];
  professional_development: ProfessionalDevelopmentItem[];
}

export interface PortfolioItem {
  id: string;
  type: 'case_study' | 'research' | 'certification' | 'achievement' | 'publication';
  title: string;
  description: string;
  date: string;
  attachments?: FileAttachment[];
  verification_status: 'pending' | 'verified' | 'rejected';
}

export interface CaseStudyItem {
  id: string;
  title: string;
  client_type: 'individual' | 'couple' | 'family';
  intervention_used: string;
  outcome_achieved: string;
  lessons_learned: string;
  anonymized: boolean;
  supervisor_review?: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuing_organization: string;
  date_earned: string;
  expiry_date?: string;
  certificate_url?: string;
}

export interface ProfessionalDevelopmentItem {
  id: string;
  type: 'workshop' | 'conference' | 'webinar' | 'course' | 'supervision';
  title: string;
  provider: string;
  hours: number;
  date_completed: string;
  certificate_url?: string;
}

export interface FileAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploaded_at: string;
}

export interface LearningModule {
  id: string;
  program_id: string;
  title: string;
  description: string;
  module_order: number;
  content_type: 'video' | 'text' | 'interactive' | 'assessment' | 'case_study' | 'simulation';
  content_data: ModuleContentData;
  estimated_time_minutes: number;
  prerequisites: string[];
  learning_resources: LearningResource[];
  is_required: boolean;
  created_at: string;
}

export interface ModuleContentData {
  content?: string;
  video_url?: string;
  interactive_elements?: InteractiveElement[];
  questions?: AssessmentQuestion[];
  case_study_data?: CaseStudyData;
}

export interface InteractiveElement {
  type: 'quiz' | 'simulation' | 'role_play' | 'reflection';
  title: string;
  instructions: string;
  data: any;
}

export interface LearningResource {
  type: 'reading' | 'video' | 'website' | 'tool';
  title: string;
  url: string;
  description?: string;
}

export interface UserProgress {
  id: string;
  user_id: string;
  program_id?: string;
  module_id?: string;
  status: 'not_started' | 'in_progress' | 'completed' | 'failed';
  progress_percentage: number;
  time_spent_minutes: number;
  completion_date?: string;
  score?: number;
  attempts: number;
  notes?: string;
  interaction_data: InteractionData;
  created_at: string;
  updated_at: string;
}

export interface InteractionData {
  last_accessed: string;
  bookmarks: string[];
  notes: ProgressNote[];
  quiz_attempts: QuizAttempt[];
}

export interface ProgressNote {
  id: string;
  content: string;
  timestamp: string;
  module_section?: string;
}

export interface QuizAttempt {
  attempt_number: number;
  score: number;
  timestamp: string;
  answers: Record<string, any>;
}

export interface Assessment {
  id: string;
  module_id?: string;
  title: string;
  assessment_type: 'quiz' | 'practical' | 'case_analysis' | 'peer_review' | 'simulation' | 'portfolio';
  questions: AssessmentQuestion[];
  scoring_criteria: ScoringCriteria;
  passing_score: number;
  max_attempts: number;
  time_limit_minutes?: number;
  is_active: boolean;
  created_at: string;
}

export interface AssessmentQuestion {
  id: string;
  type: 'multiple_choice' | 'true_false' | 'short_answer' | 'essay' | 'practical' | 'case_study';
  question: string;
  options?: string[];
  correct_answer?: string | string[];
  points: number;
  explanation?: string;
  media?: MediaAttachment;
  rubric?: AssessmentRubric;
}

export interface MediaAttachment {
  type: 'image' | 'video' | 'audio';
  url: string;
  caption?: string;
}

export interface AssessmentRubric {
  criteria: RubricCriterion[];
}

export interface RubricCriterion {
  name: string;
  levels: RubricLevel[];
}

export interface RubricLevel {
  level: string;
  description: string;
  points: number;
}

export interface ScoringCriteria {
  total_points: number;
  weighted_sections?: WeightedSection[];
  bonus_points?: number;
  partial_credit: boolean;
}

export interface WeightedSection {
  section: string;
  weight: number;
}

export interface AssessmentSubmission {
  id: string;
  user_id: string;
  assessment_id: string;
  submission_data: SubmissionData;
  score?: number;
  feedback?: string;
  grading_status: 'pending' | 'graded' | 'needs_review';
  graded_by?: string;
  submission_date: string;
  graded_date?: string;
  attempt_number: number;
  time_taken_minutes?: number;
}

export interface SubmissionData {
  answers: Record<string, any>;
  time_taken_minutes: number;
  submitted_at: string;
}

export interface ResearchStudy {
  id: string;
  researcher_id: string;
  title: string;
  description: string;
  research_type: 'outcome_study' | 'methodology_analysis' | 'case_series' | 'comparative_analysis';
  study_status: 'planning' | 'recruiting' | 'active' | 'analysis' | 'completed' | 'published';
  methodology: StudyMethodology;
  participants_target: number;
  participants_current: number;
  data_collection_start?: string;
  data_collection_end?: string;
  preliminary_findings: StudyFindings;
  final_results: StudyFindings;
  publications: Publication[];
  ethics_approval_status: 'pending' | 'approved' | 'rejected' | 'not_required';
  created_at: string;
  updated_at: string;
}

export interface StudyMethodology {
  design: string;
  inclusion_criteria: string[];
  exclusion_criteria: string[];
  data_collection_methods: string[];
  analysis_plan: string;
  ethical_considerations: string[];
}

export interface StudyFindings {
  summary: string;
  key_findings: string[];
  statistical_results?: StatisticalResult[];
  limitations: string[];
  implications: string[];
}

export interface StatisticalResult {
  measure: string;
  value: number;
  confidence_interval?: [number, number];
  p_value?: number;
  effect_size?: number;
}

export interface Publication {
  id: string;
  title: string;
  journal: string;
  publication_date?: string;
  doi?: string;
  status: 'submitted' | 'under_review' | 'accepted' | 'published';
  authors: string[];
}

export interface ResearchParticipant {
  id: string;
  study_id: string;
  participant_code: string;
  demographic_data: DemographicData;
  baseline_measures: BaselineMeasures;
  intervention_data: InterventionData;
  outcome_measures: OutcomeMeasures;
  follow_up_data: FollowUpData;
  participation_status: 'enrolled' | 'active' | 'completed' | 'withdrawn' | 'lost_to_followup';
  consent_date?: string;
  enrollment_date: string;
  completion_date?: string;
}

export interface DemographicData {
  age_group: string;
  gender?: string;
  relationship_status?: string;
  relationship_duration?: string;
  previous_therapy?: boolean;
  [key: string]: any;
}

export interface BaselineMeasures {
  relationship_satisfaction: number;
  communication_quality: number;
  conflict_resolution: number;
  intimacy_level: number;
  [key: string]: any;
}

export interface InterventionData {
  intervention_type: string;
  sessions_attended: number;
  homework_completion: number;
  engagement_level: number;
  [key: string]: any;
}

export interface OutcomeMeasures {
  post_intervention: BaselineMeasures;
  improvement_scores: Record<string, number>;
  goal_achievement: string[];
}

export interface FollowUpData {
  follow_up_periods: FollowUpPeriod[];
}

export interface FollowUpPeriod {
  period: string; // e.g., '3_months', '6_months', '1_year'
  measures: BaselineMeasures;
  maintenance_of_gains: boolean;
  additional_support_needed: boolean;
}

export interface AICoachingSession {
  id: string;
  coach_id: string;
  client_id?: string;
  session_type: 'individual' | 'couple' | 'group' | 'consultation';
  session_context: SessionContext;
  ai_suggestions: AISuggestion[];
  interventions_used: InterventionUsed[];
  effectiveness_ratings: EffectivenessRating;
  coach_feedback: string;
  client_outcomes: ClientOutcome;
  session_notes: string;
  duration_minutes?: number;
  session_date: string;
  created_at: string;
}

export interface SessionContext {
  client_background?: string;
  presenting_concerns: string[];
  session_goals: string[];
  previous_sessions_summary?: string;
  relevant_assessments?: string[];
}

export interface AISuggestion {
  id: string;
  type: 'intervention' | 'assessment' | 'referral' | 'technique';
  confidence: number;
  title: string;
  description: string;
  rationale: string;
  timing: 'immediate' | 'next_session' | 'future';
  accepted: boolean;
}

export interface InterventionUsed {
  id: string;
  name: string;
  category: string;
  description: string;
  duration_minutes: number;
  client_response: 'positive' | 'neutral' | 'negative' | 'mixed';
  effectiveness_rating: number; // 1-10 scale
}

export interface EffectivenessRating {
  overall_session: number; // 1-10 scale
  client_engagement: number;
  goal_progress: number;
  technique_effectiveness: Record<string, number>;
}

export interface ClientOutcome {
  immediate_response: string;
  mood_change: 'improved' | 'stable' | 'declined';
  insight_gained: boolean;
  homework_assigned: string[];
  next_session_goals: string[];
}

export interface PeerCaseStudy {
  id: string;
  author_id: string;
  title: string;
  case_description: string;
  intervention_applied: string;
  outcomes_achieved: string;
  lessons_learned: string;
  tags: string[];
  anonymized_data: AnonymizedCaseData;
  sharing_level: 'private' | 'peers' | 'certified' | 'public';
  approval_status: 'draft' | 'submitted' | 'approved' | 'rejected';
  peer_ratings: PeerRating[];
  discussion_threads: DiscussionThread[];
  created_at: string;
  updated_at: string;
}

export interface AnonymizedCaseData {
  client_demographics: Partial<DemographicData>;
  presenting_issues: string[];
  treatment_approach: string;
  session_count: number;
  outcome_measures: Partial<OutcomeMeasures>;
}

export interface PeerRating {
  rater_id: string;
  rating: number; // 1-5 scale
  feedback: string;
  helpful_votes: number;
  created_at: string;
}

export interface DiscussionThread {
  id: string;
  author_id: string;
  comment: string;
  replies: DiscussionReply[];
  created_at: string;
}

export interface DiscussionReply {
  id: string;
  author_id: string;
  reply: string;
  created_at: string;
}

export interface ProfessionalPortfolio {
  id: string;
  user_id: string;
  portfolio_data: PortfolioData;
  certifications: CertificationItem[];
  case_studies: CaseStudyItem[];
  research_contributions: ResearchContribution[];
  continuing_education: ProfessionalDevelopmentItem[];
  professional_achievements: Achievement[];
  peer_endorsements: PeerEndorsement[];
  visibility_settings: VisibilitySettings;
  last_updated: string;
  created_at: string;
}

export interface ResearchContribution {
  id: string;
  type: 'publication' | 'presentation' | 'study_participation' | 'peer_review';
  title: string;
  description: string;
  date: string;
  verification_url?: string;
}

export interface Achievement {
  id: string;
  type: 'certification' | 'award' | 'recognition' | 'milestone';
  title: string;
  description: string;
  issuing_organization: string;
  date_earned: string;
  verification_url?: string;
}

export interface PeerEndorsement {
  id: string;
  endorser_id: string;
  endorser_name: string;
  skill_area: string;
  endorsement_text: string;
  relationship: 'colleague' | 'supervisor' | 'student' | 'collaborator';
  created_at: string;
}

export interface VisibilitySettings {
  public: boolean;
  peers: boolean;
  mentors: boolean;
  specific_sections: Record<string, boolean>;
}

export interface CaseStudyData {
  scenario: string;
  client_background: string;
  presenting_issues: string[];
  assessment_data: Record<string, any>;
  learning_questions: string[];
  discussion_points: string[];
}

// API Response Types
export interface ProfessionalDashboardData {
  stats: {
    activeCertifications: number;
    completedPrograms: number;
    earnedCredits: number;
    researchStudies: number;
    coachingSessions: number;
    peerCaseStudies: number;
  };
  recentActivity: RecentActivity[];
  upcomingDeadlines: Deadline[];
}

export interface RecentActivity {
  id: string;
  type: 'certification' | 'training' | 'research' | 'coaching';
  title: string;
  description: string;
  date: string;
  status: 'completed' | 'in_progress' | 'pending';
}

export interface Deadline {
  id: string;
  type: 'certification_renewal' | 'ce_requirement' | 'assessment_due';
  title: string;
  description: string;
  due_date: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
}